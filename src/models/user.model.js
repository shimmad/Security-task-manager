const db = require('../config/database');

const UserModel = {

  create: (username, email, passwordHash) => {
    const stmt = db.prepare(`
      INSERT INTO users (username, email, password_hash)
      VALUES (?, ?, ?)
    `);
    return stmt.run(username, email, passwordHash);
  },

  findByEmail: (email) => {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  findByUsername: (username) => {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  },

  findById: (id) => {
    return db.prepare('SELECT id, username, email, created_at FROM users WHERE id = ?').get(id);
  },

  updateLastLogin: (id) => {
    return db.prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(id);
  }

};

module.exports = UserModel;