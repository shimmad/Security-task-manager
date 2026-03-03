const rateLimit = require('express-rate-limit');

// Límite general para la API
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // ventana de 15 minutos
  max: 100,
  message: { error: 'Demasiadas peticiones, intentá más tarde' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Límite estricto para login/register (anti brute-force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // solo 10 intentos cada 15 minutos
  message: { error: 'Demasiados intentos de autenticación, esperá 15 minutos' },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { generalLimiter, authLimiter };