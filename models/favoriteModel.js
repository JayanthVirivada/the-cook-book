// models/favoriteModel.js
const { all, get, run } = require('./db');

const FavoriteModel = {
    getByUser: async (userId) => all(`
        SELECT r.*, c.name AS category_name, c.icon AS category_icon,
               f.created_at AS saved_at,
               COALESCE(AVG(rt.rating), 0) AS avg_rating
        FROM favorites f
        JOIN recipes r         ON r.id = f.recipe_id
        LEFT JOIN categories c ON c.id = r.category_id
        LEFT JOIN ratings rt   ON rt.recipe_id = r.id
        WHERE f.user_id = ?
        GROUP BY r.id, f.created_at ORDER BY f.created_at DESC`, [userId]),

    isFavorited: async (userId, recipeId) =>
        !!get('SELECT id FROM favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]),

    add: async (userId, recipeId) =>
        run('INSERT OR IGNORE INTO favorites (user_id, recipe_id) VALUES (?, ?)', [userId, recipeId]),

    remove: async (userId, recipeId) =>
        run('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]),

    countForRecipe: async (recipeId) => {
        const row = get('SELECT COUNT(*) AS cnt FROM favorites WHERE recipe_id = ?', [recipeId]);
        return row ? row.cnt : 0;
    }
};

module.exports = FavoriteModel;
