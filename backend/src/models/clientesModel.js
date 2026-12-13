const pool = require('../config/db');

async function list(search) {
  const term = `%${search}%`;
  const [rows] = await pool.execute(
    `SELECT id, nombre, cedula, telefono, correo, direccion, creado_en
     FROM clientes
     WHERE (? = '' OR nombre LIKE ? OR cedula LIKE ?)
     ORDER BY nombre`,
    [search, term, term]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM clientes WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create(client) {
  const [result] = await pool.execute(
    'INSERT INTO clientes (nombre, cedula, telefono, correo, direccion) VALUES (?, ?, ?, ?, ?)',
    [client.nombre, client.cedula, client.telefono, client.correo, client.direccion]
  );
  return findById(result.insertId);
}

async function update(id, client) {
  await pool.execute(
    'UPDATE clientes SET nombre = ?, cedula = ?, telefono = ?, correo = ?, direccion = ? WHERE id = ?',
    [client.nombre, client.cedula, client.telefono, client.correo, client.direccion, id]
  );
  return findById(id);
}

module.exports = { list, findById, create, update };
