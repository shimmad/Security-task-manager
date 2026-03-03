
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { verifyToken } = require('../middleware/auth');
const { generalLimiter } = require('../middleware/rateLimiter');
const { getAllTasks, createTask, updateTask, deleteTask } = require('../controllers/tasks.controller');
const { sanitizeInputs } = require('../middleware/sanitize');

const taskValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('El título es requerido')
    .isLength({ max: 100 }).withMessage('Título demasiado largo'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Descripción demasiado larga'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Prioridad inválida'),
  body('status')
    .optional()
    .isIn(['pending', 'in_progress', 'done']).withMessage('Estado inválido'),
];

// verifyToken protege TODAS las rutas de tareas
// Sin JWT válido, ninguna de estas rutas responde
router.use(verifyToken);
router.use(generalLimiter);
router.use(sanitizeInputs);


router.get('/', getAllTasks);
router.post('/', taskValidation, createTask);
router.put('/:id', taskValidation, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;