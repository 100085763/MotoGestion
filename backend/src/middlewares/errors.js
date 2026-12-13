class AppError extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

function notFound(req, res, next) {
  next(new AppError(404, 'Recurso no encontrado.'));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({ ok: false, mensaje: 'El valor indicado ya está registrado y debe ser único.' });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ ok: false, mensaje: 'La referencia indicada no existe.' });
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({ ok: false, mensaje: 'No se puede eliminar el registro porque tiene información relacionada.' });
  }

  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({
    ok: false,
    mensaje: status >= 500 ? 'Ocurrió un error interno. Intente nuevamente.' : error.message
  });
}

module.exports = { AppError, notFound, errorHandler };
