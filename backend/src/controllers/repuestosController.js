const model = require('../models/repuestosModel');
const asyncHandler = require('../middlewares/asyncHandler');
const { AppError } = require('../middlewares/errors');
const { requiredText, positiveNumber } = require('../middlewares/validation');
const { enteroNoNegativo } = require('../utils/validaciones');

function validate(body) {
  const existencias = enteroNoNegativo(body.existencias, 'Las existencias');
  return {
    nombre: requiredText(body.nombre, 'El nombre', 150),
    codigo: requiredText(body.codigo, 'El código', 60).toUpperCase(),
    descripcion: body.descripcion ? requiredText(body.descripcion, 'La descripción', 300) : null,
    precio: positiveNumber(body.precio, 'El precio', true),
    existencias
  };
}

const list = asyncHandler(async (req, res) => res.json({ ok: true, data: await model.list() }));
const create = asyncHandler(async (req, res) => res.status(201).json({ ok: true, data: await model.create(validate(req.body)) }));
const update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const part = await model.update(id, validate(req.body));
  if (!part) throw new AppError(404, 'Repuesto no encontrado.');
  res.json({ ok: true, data: part });
});

module.exports = { list, create, update };
