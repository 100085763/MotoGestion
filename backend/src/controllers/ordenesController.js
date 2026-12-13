const model = require('../models/ordenesModel');
const asyncHandler = require('../middlewares/asyncHandler');
const { AppError } = require('../middlewares/errors');
const { requiredText, positiveNumber, validDate } = require('../middlewares/validation');

function validId(value, label) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError(400, `${label} no es válido.`);
  return id;
}

const list = asyncHandler(async (req, res) => {
  const motorcycleId = req.query.motocicletaId === undefined
    ? null
    : validId(req.query.motocicletaId, 'El identificador de motocicleta');
  res.json({ ok: true, data: await model.list(motorcycleId) });
});

const get = asyncHandler(async (req, res) => {
  const order = await model.findById(validId(req.params.id, 'El identificador de orden'));
  if (!order) throw new AppError(404, 'Orden no encontrada.');
  res.json({ ok: true, data: { ...order, ...(await model.getDetails(order.id)) } });
});

const create = asyncHandler(async (req, res) => {
  const order = {
    motocicleta_id: validId(req.body.motocicleta_id, 'La motocicleta'),
    descripcion_problema: requiredText(req.body.descripcion_problema, 'La descripción del problema', 3000),
    fecha_entrada: validDate(req.body.fecha_entrada, 'La fecha de entrada')
  };
  res.status(201).json({ ok: true, data: await model.create(order) });
});

const updateStatus = asyncHandler(async (req, res) => {
  if (!model.estados.includes(req.body.estado)) throw new AppError(400, 'Seleccione un estado de reparación válido.');
  const order = await model.updateStatus(validId(req.params.id, 'El identificador de orden'), req.body.estado);
  if (!order) throw new AppError(404, 'Orden no encontrada.');
  res.json({ ok: true, data: order });
});

const addWork = asyncHandler(async (req, res) => {
  const id = validId(req.params.id, 'El identificador de orden');
  if (!await model.findById(id)) throw new AppError(404, 'Orden no encontrada.');
  const job = {
    descripcion: requiredText(req.body.descripcion, 'La descripción del trabajo', 500),
    costo: req.body.costo === undefined || req.body.costo === '' ? 0 : positiveNumber(req.body.costo, 'El costo', true)
  };
  res.status(201).json({ ok: true, data: await model.addWork(id, job) });
});

const addPart = asyncHandler(async (req, res) => {
  const id = validId(req.params.id, 'El identificador de orden');
  const quantity = Number(req.body.cantidad);
  if (!Number.isInteger(quantity) || quantity <= 0) throw new AppError(400, 'La cantidad debe ser un entero mayor que cero.');
  const partId = validId(req.body.repuesto_id, 'El repuesto');
  const result = await model.addPart(id, {
    repuesto_id: partId,
    cantidad: quantity,
    costo_unitario: req.body.costo_unitario === undefined || req.body.costo_unitario === ''
      ? undefined
      : positiveNumber(req.body.costo_unitario, 'El costo unitario', true)
  });
  if (result.missingOrder) throw new AppError(404, 'Orden no encontrada.');
  if (result.missingPart) throw new AppError(404, 'Repuesto no encontrado.');
  if (result.insufficientStock) throw new AppError(400, `Existencias insuficientes. Disponibles: ${result.disponibles}.`);
  res.status(201).json({ ok: true, data: result });
});

const history = asyncHandler(async (req, res) => {
  const motoId = validId(req.params.motocicletaId, 'El identificador de motocicleta');
  res.json({ ok: true, data: await model.history(motoId) });
});

module.exports = { list, get, create, updateStatus, addWork, addPart, history };
