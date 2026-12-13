const pool = require('../config/db');

const estados = ['Pendiente', 'En diagnóstico', 'En reparación', 'Esperando repuesto', 'Finalizada', 'Entregada'];

async function list(motocicletaId) {
  const [rows] = await pool.execute(
    `SELECT o.*, m.placa, m.marca, m.modelo, c.nombre AS cliente_nombre
     FROM ordenes o
     JOIN motocicletas m ON m.id = o.motocicleta_id
     JOIN clientes c ON c.id = m.cliente_id
     WHERE (? IS NULL OR o.motocicleta_id = ?)
     ORDER BY o.fecha_entrada DESC, o.id DESC`,
    [motocicletaId, motocicletaId]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT o.*, m.placa, m.marca, m.modelo, c.nombre AS cliente_nombre
     FROM ordenes o
     JOIN motocicletas m ON m.id = o.motocicleta_id
     JOIN clientes c ON c.id = m.cliente_id
     WHERE o.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function create(order) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      'INSERT INTO ordenes (motocicleta_id, descripcion_problema, fecha_entrada) VALUES (?, ?, ?)',
      [order.motocicleta_id, order.descripcion_problema, order.fecha_entrada]
    );
    await connection.execute(
      'INSERT INTO cambios_estado (orden_id, estado) VALUES (?, ?)',
      [result.insertId, 'Pendiente']
    );
    await connection.commit();
    return findById(result.insertId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function updateStatus(id, estado) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute('SELECT id FROM ordenes WHERE id = ? FOR UPDATE', [id]);
    if (!rows.length) {
      await connection.rollback();
      return null;
    }
    await connection.execute('UPDATE ordenes SET estado = ? WHERE id = ?', [estado, id]);
    await connection.execute('INSERT INTO cambios_estado (orden_id, estado) VALUES (?, ?)', [id, estado]);
    await connection.commit();
    return findById(id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getDetails(id) {
  const [states] = await pool.execute(
    'SELECT estado, fecha_cambio FROM cambios_estado WHERE orden_id = ? ORDER BY fecha_cambio, id',
    [id]
  );
  const [jobs] = await pool.execute(
    'SELECT descripcion, costo, creado_en FROM trabajos WHERE orden_id = ? ORDER BY creado_en, id',
    [id]
  );
  const [parts] = await pool.execute(
    `SELECT r.nombre, r.codigo, op.cantidad, op.costo_unitario, op.creado_en
     FROM orden_repuestos op JOIN repuestos r ON r.id = op.repuesto_id
     WHERE op.orden_id = ? ORDER BY op.creado_en, op.id`,
    [id]
  );
  return { cambios_estado: states, trabajos: jobs, repuestos: parts };
}

async function addWork(id, job) {
  const [result] = await pool.execute(
    'INSERT INTO trabajos (orden_id, descripcion, costo) VALUES (?, ?, ?)',
    [id, job.descripcion, job.costo]
  );
  const [rows] = await pool.execute('SELECT * FROM trabajos WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function addPart(id, part) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [orderRows] = await connection.execute('SELECT id FROM ordenes WHERE id = ? FOR UPDATE', [id]);
    if (!orderRows.length) {
      await connection.rollback();
      return { missingOrder: true };
    }
    const [partRows] = await connection.execute(
      'SELECT id, precio, existencias FROM repuestos WHERE id = ? FOR UPDATE',
      [part.repuesto_id]
    );
    if (!partRows.length) {
      await connection.rollback();
      return { missingPart: true };
    }
    if (partRows[0].existencias < part.cantidad) {
      await connection.rollback();
      return { insufficientStock: true, disponibles: partRows[0].existencias };
    }
    await connection.execute('UPDATE repuestos SET existencias = existencias - ? WHERE id = ?', [
      part.cantidad,
      part.repuesto_id
    ]);
    const [result] = await connection.execute(
      'INSERT INTO orden_repuestos (orden_id, repuesto_id, cantidad, costo_unitario) VALUES (?, ?, ?, ?)',
      [id, part.repuesto_id, part.cantidad, part.costo_unitario === undefined ? partRows[0].precio : part.costo_unitario]
    );
    const [rows] = await connection.execute('SELECT * FROM orden_repuestos WHERE id = ?', [result.insertId]);
    await connection.commit();
    return rows[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function history(motocicletaId) {
  const orders = await list(motocicletaId);
  return Promise.all(orders.map(async (order) => ({
    ...order,
    ...(await getDetails(order.id))
  })));
}

module.exports = { estados, list, findById, create, updateStatus, getDetails, addWork, addPart, history };
