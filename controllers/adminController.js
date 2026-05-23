// controllers/adminController.js  –  Admin CRUD Logic
const RecipeModel = require('../models/recipeModel');

// Middleware: ensure user is admin
const requireAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        req.flash('error', 'Access denied. Admins only.');
        return res.redirect('/auth/login');
    }
    next();
};

const AdminController = {

    requireAdmin,

    // GET /admin  –  Admin dashboard
    index: async (req, res) => {
        try {
            const [recipes, categories] = await Promise.all([
                RecipeModel.getAll(),
                RecipeModel.getCategoryCounts()
            ]);
            res.render('admin/index', {
                title:      'Admin Dashboard',
                activePage: 'admin',
                recipes,
                categories
            });
        } catch (err) {
            console.error(err);
            res.render('admin/index', { title: 'Admin', activePage: 'admin', recipes: [], categories: [] });
        }
    },

    // GET /admin/recipes/new  –  Add recipe form
    newRecipeForm: async (req, res) => {
        const categories = await RecipeModel.getCategories();
        res.render('admin/add-recipe', {
            title:      'Add New Recipe',
            activePage: 'admin',
            categories
        });
    },

    // POST /admin/recipes  –  Create recipe
    createRecipe: async (req, res) => {
        const {
            title, description, category_id, prep_time,
            cook_time, servings, difficulty, image_url, instructions,
            ingredient_name, ingredient_quantity, ingredient_unit
        } = req.body;

        try {
            const recipeId = await RecipeModel.create({
                title, description,
                categoryId:   category_id,
                prepTime:     prep_time   || 0,
                cookTime:     cook_time   || 0,
                servings:     servings    || 2,
                difficulty:   difficulty  || 'Easy',
                imageUrl:     image_url   || '',
                instructions,
                createdBy:    req.session.user.id
            });

            // Save ingredients (arrays from form)
            if (ingredient_name) {
                const names      = Array.isArray(ingredient_name)      ? ingredient_name      : [ingredient_name];
                const quantities = Array.isArray(ingredient_quantity)  ? ingredient_quantity  : [ingredient_quantity];
                const units      = Array.isArray(ingredient_unit)      ? ingredient_unit      : [ingredient_unit];

                for (let i = 0; i < names.length; i++) {
                    if (names[i].trim()) {
                        await RecipeModel.addIngredient(recipeId, {
                            name:     names[i].trim(),
                            quantity: quantities[i] || '',
                            unit:     units[i]      || ''
                        });
                    }
                }
            }

            req.flash('success', `Recipe "${title}" created successfully!`);
            res.redirect('/admin');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Failed to create recipe.');
            res.redirect('/admin/recipes/new');
        }
    },

    // GET /admin/recipes/:id/edit  –  Edit recipe form
    editRecipeForm: async (req, res) => {
        try {
            const [recipe, ingredients, categories] = await Promise.all([
                RecipeModel.getById(req.params.id),
                RecipeModel.getIngredients(req.params.id),
                RecipeModel.getCategories()
            ]);
            if (!recipe) {
                req.flash('error', 'Recipe not found.');
                return res.redirect('/admin');
            }
            res.render('admin/edit-recipe', {
                title:      `Edit: ${recipe.title}`,
                activePage: 'admin',
                recipe,
                ingredients,
                categories
            });
        } catch (err) {
            console.error(err);
            req.flash('error', 'Could not load recipe.');
            res.redirect('/admin');
        }
    },

    // PUT /admin/recipes/:id  –  Update recipe
    updateRecipe: async (req, res) => {
        const {
            title, description, category_id, prep_time,
            cook_time, servings, difficulty, image_url, instructions,
            ingredient_name, ingredient_quantity, ingredient_unit
        } = req.body;

        try {
            await RecipeModel.update(req.params.id, {
                title, description,
                categoryId:  category_id,
                prepTime:    prep_time  || 0,
                cookTime:    cook_time  || 0,
                servings:    servings   || 2,
                difficulty:  difficulty || 'Easy',
                imageUrl:    image_url  || '',
                instructions
            });

            // Re-insert ingredients
            await RecipeModel.deleteIngredients(req.params.id);
            if (ingredient_name) {
                const names      = Array.isArray(ingredient_name)     ? ingredient_name     : [ingredient_name];
                const quantities = Array.isArray(ingredient_quantity) ? ingredient_quantity : [ingredient_quantity];
                const units      = Array.isArray(ingredient_unit)     ? ingredient_unit     : [ingredient_unit];
                for (let i = 0; i < names.length; i++) {
                    if (names[i].trim()) {
                        await RecipeModel.addIngredient(req.params.id, {
                            name:     names[i].trim(),
                            quantity: quantities[i] || '',
                            unit:     units[i]      || ''
                        });
                    }
                }
            }

            req.flash('success', `Recipe "${title}" updated successfully!`);
            res.redirect('/admin');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Failed to update recipe.');
            res.redirect(`/admin/recipes/${req.params.id}/edit`);
        }
    },

    // DELETE /admin/recipes/:id  –  Delete recipe
    deleteRecipe: async (req, res) => {
        try {
            await RecipeModel.delete(req.params.id);
            req.flash('success', 'Recipe deleted successfully.');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Failed to delete recipe.');
        }
        res.redirect('/admin');
    }
};

module.exports = AdminController;
