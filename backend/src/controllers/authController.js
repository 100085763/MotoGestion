const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authModel = require('../models/authModel');
const { AppError } = require('../middlewares/errors');
const { requiredText } = require('../middlewares/validation');

async function login(req, res, next) {
  try {
    const username = requiredText(req.body.username, 'El usuario', 80);
    const password = requiredText(req.body.password, 'La contraseña', 200);
    const user = await authModel.findUser(username);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new AppError(401, 'Usuario o contraseña incorrectos.');
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    return res.json({ ok: true, data: { token, usuario: { id: user.id, username: user.username } } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { login };
