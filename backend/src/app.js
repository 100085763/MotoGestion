require('dotenv').config();
const express = require('express');
const path = require('path');
const authenticate = require('./middlewares/auth');
const { notFound, errorHandler } = require('./middlewares/errors');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) req.body = {};
  next();
});
app.use(express.static(path.join(__dirname, '../../frontend')));

app.get('/api/salud', (req, res) => res.json({ ok: true, data: { estado: 'disponible' } }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/clientes', authenticate, require('./routes/clientesRoutes'));
app.use('/api/motocicletas', authenticate, require('./routes/motocicletasRoutes'));
app.use('/api/ordenes', authenticate, require('./routes/ordenesRoutes'));
app.use('/api/repuestos', authenticate, require('./routes/repuestosRoutes'));
app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
