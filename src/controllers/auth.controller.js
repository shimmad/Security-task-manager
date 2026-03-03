const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const UserModel = require('../models/user.model');

const SALT_ROUNDS = 12; // 12 es el balance ideal seguridad/performance

const register = async (req, res) => {
  // 1. Validar inputs
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { username, email, password } = req.body;

  try {
    // 2. Verificar que no exista el usuario
    const existingEmail = UserModel.findByEmail(email);
    if (existingEmail) {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }

    const existingUsername = UserModel.findByUsername(username);
    if (existingUsername) {
      return res.status(409).json({ error: 'El nombre de usuario ya existe' });
    }

    // 3. Hashear la contraseña — NUNCA guardar en texto plano
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 4. Guardar usuario
    const result = UserModel.create(username, email, passwordHash);

    // 5. Responder sin exponer datos sensibles
    res.status(201).json({
      message: 'Usuario creado correctamente',
      userId: result.lastInsertRowid
    });

  } catch (err) {
    console.error('Error en registro:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    // 1. Buscar usuario
    const user = UserModel.findByEmail(email);

    // 2. Respuesta genérica — no revelar si el email existe o no
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 3. Comparar contraseña con el hash
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 4. Actualizar último login
    UserModel.updateLastLogin(user.id);

    // 5. Generar JWT — solo incluir lo necesario en el payload
    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });

  } catch (err) {
    console.error('Error en login:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { register, login };