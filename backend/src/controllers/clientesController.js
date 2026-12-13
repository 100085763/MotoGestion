const model = require('../models/clientesModel');
const asyncHandler = require('../middlewares/asyncHandler');
const { AppError } = require('../middlewares/errors');
const { requiredText, email, phone } = require('../middlewares/validation');

function validate(body) {
  return {
    nombre: requiredText(body.nombre, 'El nombre', 150),
    cedula: requiredText(body.cedula, 'La cédula', 30),
    telefono: phone(body.telefono),
    correo: email(body.correo),
    direccion: body.direccion ? requiredText(body.direccion, 'La dirección', 250) : null
  };
}

const list = asyncHandler(async (req, res) => {
  const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  res.json({ ok: true, data: await model.list(search) });
});

const get = asyncHandler(async (req, res) => {
  const client = await model.findById(Number(req.params.id));
  if (!client) throw new AppError(404, 'Cliente no encontrado.');
  res.json({ ok: true, data: client });
});

const create = asyncHandler(async (req, res) => {
  res.status(201).json({ ok: true, data: await model.create(validate(req.body)) });
});

const update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!await model.findById(id)) throw new AppError(404, 'Cliente no encontrado.');
  res.json({ ok: true, data: await model.update(id, validate(req.body)) });
});

module.exports = { list, get, create, update };
