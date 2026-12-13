const { AppError } = require('./errors');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+()\d\s.-]{7,20}$/;

function requiredText(value, label, maxLength) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new AppError(400, `${label} es obligatorio y debe tener máximo ${maxLength} caracteres.`);
  }
  return value.trim();
}

function email(value) {
  const normalized = requiredText(value, 'El correo', 150).toLowerCase();
  if (!emailPattern.test(normalized)) throw new AppError(400, 'Ingrese un correo electrónico válido.');
  return normalized;
}

function phone(value) {
  const normalized = requiredText(value, 'El teléfono', 20);
  if (!phonePattern.test(normalized)) throw new AppError(400, 'Ingrese un teléfono válido.');
  return normalized;
}

function positiveNumber(value, label, allowZero) {
  const number = Number(value);
  if (!Number.isFinite(number) || (allowZero ? number < 0 : number <= 0)) {
    throw new AppError(400, `${label} debe ser ${allowZero ? 'un número igual o mayor que cero' : 'mayor que cero'}.`);
  }
  return number;
}

function validDate(value, label) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new AppError(400, `${label} debe ser una fecha válida.`);
  }
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new AppError(400, `${label} debe ser una fecha válida.`);
  }
  return value;
}

module.exports = { requiredText, email, phone, positiveNumber, validDate };
