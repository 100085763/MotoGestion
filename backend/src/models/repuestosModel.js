const pool = require('../config/db');

async function list() {
  const [rows] = await pool.execute('SELECT * FROM repuestos ORDER BY nombre');
  return rows;
}

async function create(part) {
  const [result] = await pool.execute(
    'INSERT INTO repuestos (nombre, codigo, descripcion, precio, existencias) VALUES (?, ?, ?, ?, ?)',
    [part.nombre, part.codigo, part.descripcion, part.precio, part.existencias]
  );
  const [rows] = await pool.execute('SELECT * FROM repuestos WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function update(id, part) {
  await pool.execute(
    'UPDATE repuestos SET nombre = ?, codigo = ?, descripcion = ?, precio = ?, existencias = ? WHERE id = ?',
    [part.nombre, part.codigo, part.descripcion, part.precio, part.existencias, id]
  );
  const [rows] = await pool.execute('SELECT * FROM repuestos WHERE id = ?', [id]);
  return rows[0] || null;
}

module.exports = { list, create, update };
