const { validationResult } = require('express-validator');
const TaskModel = require('../models/task.model');

const getAllTasks = (req, res) => {
  try {
    // req.user viene del middleware auth.js — contiene el id del usuario logueado
    const tasks = TaskModel.findAllByUser(req.user.id);
    res.json({ tasks });
  } catch (err) {
    console.error('Error obteniendo tareas:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const createTask = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, description, priority } = req.body;

  try {
    const result = TaskModel.create(req.user.id, title, description, priority || 'medium');
    res.status(201).json({
      message: 'Tarea creada',
      taskId: result.lastInsertRowid
    });
  } catch (err) {
    console.error('Error creando tarea:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const updateTask = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { title, description, priority, status } = req.body;

  try {
    // Primero verificamos que la tarea existe Y pertenece al usuario
    // Esto previene que un usuario modifique tareas de otro (IDOR)
    const existing = TaskModel.findByIdAndUser(id, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    TaskModel.update(id, req.user.id, {
      title: title || existing.title,
      description: description ?? existing.description,
      priority: priority || existing.priority,
      status: status || existing.status
    });

    res.json({ message: 'Tarea actualizada' });
  } catch (err) {
    console.error('Error actualizando tarea:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const deleteTask = (req, res) => {
  const { id } = req.params;

  try {
    // Igual que en update — siempre filtramos por user_id
    const existing = TaskModel.findByIdAndUser(id, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    TaskModel.delete(id, req.user.id);
    res.json({ message: 'Tarea eliminada' });
  } catch (err) {
    console.error('Error eliminando tarea:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAllTasks, createTask, updateTask, deleteTask };