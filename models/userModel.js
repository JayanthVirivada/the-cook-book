// models/userModel.js
const { all, get, run } = require('./db');

const UserModel = {
    findByEmail: async (email) =>
        get('SELECT * FROM users WHERE email = ?', [email]),

    findById: async (id) =>
        get('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [id]),

    create: async ({ name, email, hashedPassword }) => {
        const r = run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword]);
        return r.lastInsertRowid;
    },

    update: async (id, { name, email }) =>
        run('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, id]),

    updatePassword: async (id, hashedPassword) =>
        run('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]),

    delete: async (id) =>
        run('DELETE FROM users WHERE id = ?', [id]),

    getAll: async () =>
        all('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC')
};

module.exports = UserModel;
