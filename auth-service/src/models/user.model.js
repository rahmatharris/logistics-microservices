const pool = require('../config/db');

const User = {
  create: async (email, password, role) => {
    const query = 'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role';
    const values = [email, password, role];
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  findByEmail: async (email) => {
    const query = 'SELECT * FROM users WHERE email = $1';
    const { rows } = await pool.query(query, [email]);
    return rows[0];
  },

  findById: async (id) => {
    const query = 'SELECT id, email, role FROM users WHERE id = $1';
    const { rows } = await pool.query(query, [id]);
    return rows[0];
  }
};

module.exports = User;