const pool = require('../config/db');

async function findUser(username) {
  const [rows] = await pool.execute(
    'SELECT id, username, password_hash FROM usuarios WHERE username = ? AND activo = 1 LIMIT 1',
    [username]
  );
  return rows[0] || null;
}

module.exports = { findUser };
