const model = require('../models/motocicletasModel');
const asyncHandler = require('../middlewares/asyncHandler');
const { AppError } = require('../middlewares/errors');
const { requiredText } = require('../middlewares/validation');

const list = asyncHandler(async (req, res) => {
  let clienteId = null;
  if (req.query.clienteId !== undefined) {
    clienteId = Number(req.query.clienteId);
    if (!Number.isInteger(clienteId) || clienteId < 1) throw new AppError(400, 'El cliente indicado no es válido.');
  }
  res.json({ ok: true, data: await model.list(clienteId) });
});

const get = asyncHandler(async (req, res) => {
  const moto = await model.findById(Number(req.params.id));
  if (!moto) throw new AppError(404, 'Motocicleta no encontrada.');
  res.json({ ok: true, data: moto });
});

const create = asyncHandler(async (req, res) => {
  const year = req.body.anio === '' || req.body.anio === null || req.body.anio === undefined
    ? null
    : Number(req.body.anio);
  if (year !== null && (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() + 1)) {
    throw new AppError(400, 'El año de la motocicleta no es válido.');
  }
  const clienteId = Number(req.body.cliente_id);
  if (!Number.isInteger(clienteId) || clienteId < 1) throw new AppError(400, 'Seleccione un cliente válido.');
  const moto = {
    cliente_id: clienteId,
    placa: requiredText(req.body.placa, 'La placa', 20).toUpperCase(),
    numero_chasis: requiredText(req.body.numero_chasis, 'El número de chasis', 50).toUpperCase(),
    marca: requiredText(req.body.marca, 'La marca', 80),
    modelo: requiredText(req.body.modelo, 'El modelo', 80),
    anio: year,
    color: req.body.color ? requiredText(req.body.color, 'El color', 50) : null
  };
  res.status(201).json({ ok: true, data: await model.create(moto) });
});

module.exports = { list, get, create };
