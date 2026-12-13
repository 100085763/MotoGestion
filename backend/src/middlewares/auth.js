const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return res.status(401).json({ ok: false, mensaje: 'Debe iniciar sesión para continuar.' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    return res.status(401).json({ ok: false, mensaje: 'La sesión expiró o no es válida. Inicie sesión nuevamente.' });
  }
}

module.exports = authenticate;
