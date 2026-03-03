const db = require('../config/database');

const TaskModel = {

  create: (userId, title, description, priority) => {
    return db.prepare(`
      INSERT INTO tasks (user_id, title, description, priority)
      VALUES (?, ?, ?, ?)
    `).run(userId, title, description, priority);
  },

  // CRÍTICO: siempre filtramos por user_id
  // Un usuario jamás puede ver tareas de otro
  findAllByUser: (userId) => {
    return db.prepare(`
      SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC
    `).all(userId);
  },

  findByIdAndUser: (id, userId) => {
    return db.prepare(`
      SELECT * FROM tasks WHERE id = ? AND user_id = ?
    `).get(id, userId);
  },

  update: (id, userId, fields) => {
    return db.prepare(`
      UPDATE tasks
      SET title = ?, description = ?, priority = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(fields.title, fields.description, fields.priority, fields.status, id, userId);
  },

  delete: (id, userId) => {
    return db.prepare(`
      DELETE FROM tasks WHERE id = ? AND user_id = ?
    `).run(id, userId);
  }

};

module.exports = TaskModel;