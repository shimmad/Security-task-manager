const { body, validationResult } = require('express-validator');

// Elimina tags HTML de un string
// Previene que un usuario guarde "<script>alert('xss')</script>" como título
const { JSDOM } = require('jsdom');
const DOMPurify = require('dompurify')(new JSDOM('').window);

const stripHtml = (value) => {
  if (typeof value !== 'string') return value;
  // DOMPurify elimina tags Y su contenido malicioso
  return DOMPurify.sanitize(value, { ALLOWED_TAGS: [] }).trim();
};

const sanitizeInputs = (req, res, next) => {
  // Si no hay body (como en GET requests), saltear
  if (!req.body) return next();

  const fieldsToSanitize = ['title', 'description', 'username'];

  fieldsToSanitize.forEach(field => {
    if (req.body[field]) {
      req.body[field] = stripHtml(req.body[field]);
    }
  });

  next();
};

module.exports = { sanitizeInputs };
module.exports = { sanitizeInputs };