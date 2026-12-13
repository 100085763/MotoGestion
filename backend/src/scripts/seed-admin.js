require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seedAdmin() {
  const username = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password || password.length < 10) {
    throw new Error('Defina ADMIN_USER y ADMIN_PASSWORD (mínimo 10 caracteres) en backend/.env.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await pool.execute(
    `INSERT INTO usuarios (username, password_hash) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), activo = 1`,
    [username, passwordHash]
  );
  console.log(`Usuario ${username} creado o actualizado.`);
}

seedAdmin()
  .catch((error) => {
    console.error('No fue posible crear el usuario inicial:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
