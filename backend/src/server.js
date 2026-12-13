require('dotenv').config();
const app = require('./app');
const pool = require('./config/db');

const port = Number(process.env.PORT || 3000);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  throw new Error('JWT_SECRET debe estar configurado y tener al menos 24 caracteres.');
}

pool.query('SELECT 1')
  .then(() => {
    app.listen(port, () => console.log(`MotoGestión disponible en http://localhost:${port}`));
  })
  .catch((error) => {
    console.error('No fue posible conectar con MySQL:', error);
    process.exit(1);
  });
