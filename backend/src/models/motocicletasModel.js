const pool = require('../config/db');

async function list(clienteId) {
  const [rows] = await pool.execute(
    `SELECT m.*, c.nombre AS cliente_nombre
     FROM motocicletas m JOIN clientes c ON c.id = m.cliente_id
     WHERE (? IS NULL OR m.cliente_id = ?)
     ORDER BY m.creado_en DESC`,
    [clienteId, clienteId]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT m.*, c.nombre AS cliente_nombre, c.telefono AS cliente_telefono
     FROM motocicletas m JOIN clientes c ON c.id = m.cliente_id
     WHERE m.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function create(moto) {
  const [result] = await pool.execute(
    `INSERT INTO motocicletas
     (cliente_id, placa, numero_chasis, marca, modelo, anio, color)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [moto.cliente_id, moto.placa, moto.numero_chasis, moto.marca, moto.modelo, moto.anio, moto.color]
  );
  return findById(result.insertId);
}

module.exports = { list, findById, create };
