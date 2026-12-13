const { AppError } = require('../middlewares/errors');

function enteroNoNegativo(value, label = 'El valor') {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw new AppError(400, `${label} debe ser un entero igual o mayor que cero.`);
  }
  return number;
}

module.exports = { enteroNoNegativo };