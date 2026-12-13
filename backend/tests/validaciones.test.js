const {
  requiredText,
  email,
  phone,
  positiveNumber,
  validDate
} = require('../src/middlewares/validation');
const { enteroNoNegativo } = require('../src/utils/validaciones');

describe('Validaciones de MotoGestión', () => {
  test('normaliza texto requerido', () => {
    expect(requiredText('  Aceite  ', 'Nombre', 20)).toBe('Aceite');
  });

  test('rechaza texto requerido vacío', () => {
    expect(() => requiredText('   ', 'Nombre', 20)).toThrow('Nombre');
  });

  test('normaliza correo electronico', () => {
    expect(email('  Usuario@Ejemplo.COM ')).toBe('usuario@ejemplo.com');
  });

  test('rechaza correo electronico invalido', () => {
    expect(() => email('correo-invalido')).toThrow('correo electrónico válido');
  });

  test('valida formato de telefono', () => {
    expect(phone('+1 (809) 555-0199')).toBe('+1 (809) 555-0199');
  });

  test('rechaza telefono invalido', () => {
    expect(() => phone('123')).toThrow('teléfono válido');
  });

  test('valida numero positivo y permite cero cuando corresponde', () => {
    expect(positiveNumber('125.50', 'Precio', true)).toBe(125.5);
    expect(positiveNumber('0', 'Existencias', true)).toBe(0);
  });

  test('rechaza numero negativo', () => {
    expect(() => positiveNumber('-1', 'Precio', true)).toThrow('igual o mayor que cero');
  });

  test('valida fechas reales en formato ISO', () => {
    expect(validDate('2026-02-28', 'Fecha')).toBe('2026-02-28');
  });

  test('rechaza fecha imposible', () => {
    expect(() => validDate('2026-02-30', 'Fecha')).toThrow('fecha válida');
  });

  test('valida existencias como entero no negativo', () => {
    expect(enteroNoNegativo('12', 'Las existencias')).toBe(12);
  });

  test('rechaza existencias decimales', () => {
    expect(() => enteroNoNegativo('2.5', 'Las existencias')).toThrow('entero igual o mayor');
  });
});