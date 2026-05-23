// models/recipeModel.js
const { all, get, run } = require('./db');

const RecipeModel = {

    getAll: async () => all(`
        SELECT r.*, c.name AS category_name, c.icon AS category_icon,
               u.name AS author_name,
               COALESCE(AVG(rt.rating), 0) AS avg_rating,
               COUNT(DISTINCT rt.id) AS rating_count
        FROM recipes r
        LEFT JOIN categories c ON r.category_id = c.id
        LEFT JOIN users u      ON r.created_by = u.id
        LEFT JOIN ratings rt   ON rt.recipe_id = r.id
        GROUP BY r.id ORDER BY r.created_at DESC`),

    getById: async (id) => get(`
        SELECT r.*, c.name AS category_name, c.icon AS category_icon,
               u.name AS author_name,
               COALESCE(AVG(rt.rating), 0) AS avg_rating,
               COUNT(DISTINCT rt.id) AS rating_count
        FROM recipes r
        LEFT JOIN categories c ON r.category_id = c.id
        LEFT JOIN users u      ON r.created_by = u.id
        LEFT JOIN ratings rt   ON rt.recipe_id = r.id
        WHERE r.id = ? GROUP BY r.id`, [id]),

    getIngredients: async (recipeId) =>
        all('SELECT * FROM ingredients WHERE recipe_id = ? ORDER BY id', [recipeId]),

    search: async (keyword) => {
        const q = `%${keyword}%`;
        return all(`
            SELECT r.*, c.name AS category_name, c.icon AS category_icon,
                   COALESCE(AVG(rt.rating), 0) AS avg_rating
            FROM recipes r
            LEFT JOIN categories c ON r.category_id = c.id
            LEFT JOIN ratings rt   ON rt.recipe_id = r.id
            WHERE r.title LIKE ? OR r.description LIKE ? OR c.name LIKE ?
            GROUP BY r.id ORDER BY r.title ASC`, [q, q, q]);
    },

    getByCategory: async (categoryId) => all(`
        SELECT r.*, c.name AS category_name, c.icon AS category_icon,
               COALESCE(AVG(rt.rating), 0) AS avg_rating
        FROM recipes r
        LEFT JOIN categories c ON r.category_id = c.id
        LEFT JOIN ratings rt   ON rt.recipe_id = r.id
        WHERE r.category_id = ?
        GROUP BY r.id ORDER BY r.created_at DESC`, [categoryId]),

    getFeatured: async (limit = 6) => all(`
        SELECT r.*, c.name AS category_name, c.icon AS category_icon,
               COALESCE(AVG(rt.rating), 0) AS avg_rating
        FROM recipes r
        LEFT JOIN categories c ON r.category_id = c.id
        LEFT JOIN ratings rt   ON rt.recipe_id = r.id
        GROUP BY r.id ORDER BY avg_rating DESC, r.created_at DESC
        LIMIT ?`, [limit]),

    create: async ({ title, description, categoryId, prepTime, cookTime, servings, difficulty, imageUrl, instructions, createdBy }) => {
        const r = run(`INSERT INTO recipes
            (title, description, category_id, prep_time, cook_time, servings, difficulty, image_url, instructions, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, description, categoryId, prepTime, cookTime, servings, difficulty, imageUrl, instructions, createdBy]);
        return r.lastInsertRowid;
    },

    update: async (id, { title, description, categoryId, prepTime, cookTime, servings, difficulty, imageUrl, instructions }) =>
        run(`UPDATE recipes SET title=?, description=?, category_id=?, prep_time=?,
             cook_time=?, servings=?, difficulty=?, image_url=?, instructions=? WHERE id=?`,
            [title, description, categoryId, prepTime, cookTime, servings, difficulty, imageUrl, instructions, id]),

    delete: async (id) => run('DELETE FROM recipes WHERE id = ?', [id]),

    addIngredient: async (recipeId, { name, quantity, unit }) =>
        run('INSERT INTO ingredients (recipe_id, name, quantity, unit) VALUES (?, ?, ?, ?)', [recipeId, name, quantity, unit]),

    deleteIngredients: async (recipeId) => run('DELETE FROM ingredients WHERE recipe_id = ?', [recipeId]),

    getCategories: async () => all('SELECT * FROM categories ORDER BY id'),

    getCategoryCounts: async () => all(`
        SELECT c.id, c.name, c.icon, COUNT(r.id) AS recipe_count
        FROM categories c LEFT JOIN recipes r ON r.category_id = c.id
        GROUP BY c.id ORDER BY c.id`),

    getReviews: async (recipeId) => all(`
        SELECT rt.*, u.name AS user_name FROM ratings rt
        JOIN users u ON u.id = rt.user_id
        WHERE rt.recipe_id = ? ORDER BY rt.created_at DESC`, [recipeId]),

    upsertRating: async (userId, recipeId, rating, review) =>
        run(`INSERT OR REPLACE INTO ratings (user_id, recipe_id, rating, review)
             VALUES (?, ?, ?, ?)`, [userId, recipeId, rating, review])
};

module.exports = RecipeModel;
