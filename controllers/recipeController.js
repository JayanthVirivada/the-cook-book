// controllers/recipeController.js  –  Recipe Browse/View Logic
const RecipeModel   = require('../models/recipeModel');
const FavoriteModel = require('../models/favoriteModel');

const RecipeController = {

    // GET /  –  Home page
    home: async (req, res) => {
        try {
            const [featured, categories] = await Promise.all([
                RecipeModel.getFeatured(6),
                RecipeModel.getCategoryCounts()
            ]);
            res.render('index', {
                title:      'The Cook Book – Home',
                activePage: 'home',
                featured,
                categories
            });
        } catch (err) {
            console.error(err);
            res.render('index', { title: 'The Cook Book', activePage: 'home', featured: [], categories: [] });
        }
    },

    // GET /recipes  –  All recipes with optional search/filter
    allRecipes: async (req, res) => {
        const { search, category } = req.query;
        try {
            let recipes, activeCategory = null;
            if (search) {
                recipes = await RecipeModel.search(search);
            } else if (category) {
                recipes = await RecipeModel.getByCategory(category);
                activeCategory = parseInt(category);
            } else {
                recipes = await RecipeModel.getAll();
            }
            const categories = await RecipeModel.getCategories();
            res.render('recipes', {
                title:      'Browse Recipes',
                activePage: 'recipes',
                recipes,
                categories,
                search:         search || '',
                activeCategory
            });
        } catch (err) {
            console.error(err);
            res.render('recipes', {
                title: 'Browse Recipes', activePage: 'recipes',
                recipes: [], categories: [], search: '', activeCategory: null
            });
        }
    },

    // GET /recipes/:id  –  Recipe detail
    recipeDetail: async (req, res) => {
        try {
            const recipe      = await RecipeModel.getById(req.params.id);
            if (!recipe) return res.status(404).render('404', { title: 'Recipe Not Found' });

            const ingredients = await RecipeModel.getIngredients(recipe.id);
            const reviews     = await RecipeModel.getReviews(recipe.id);

            let isFavorited = false;
            if (req.session.user) {
                isFavorited = await FavoriteModel.isFavorited(req.session.user.id, recipe.id);
            }

            const favoriteCount = await FavoriteModel.countForRecipe(recipe.id);

            res.render('recipe-detail', {
                title:       recipe.title,
                activePage:  'recipes',
                recipe,
                ingredients,
                reviews,
                isFavorited,
                favoriteCount
            });
        } catch (err) {
            console.error(err);
            res.status(500).render('error', { title: 'Error', message: err.message });
        }
    },

    // POST /recipes/:id/favorite  –  Toggle favorite
    toggleFavorite: async (req, res) => {
        if (!req.session.user) {
            req.flash('error', 'Please log in to save recipes.');
            return res.redirect(`/recipes/${req.params.id}`);
        }
        try {
            const userId   = req.session.user.id;
            const recipeId = req.params.id;
            const already  = await FavoriteModel.isFavorited(userId, recipeId);
            if (already) {
                await FavoriteModel.remove(userId, recipeId);
                req.flash('success', 'Recipe removed from your favourites.');
            } else {
                await FavoriteModel.add(userId, recipeId);
                req.flash('success', 'Recipe saved to your favourites! ❤️');
            }
            res.redirect(`/recipes/${recipeId}`);
        } catch (err) {
            console.error(err);
            res.redirect(`/recipes/${req.params.id}`);
        }
    },

    // POST /recipes/:id/review  –  Submit a rating/review
    submitReview: async (req, res) => {
        if (!req.session.user) {
            req.flash('error', 'Please log in to leave a review.');
            return res.redirect(`/recipes/${req.params.id}`);
        }
        const { rating, review } = req.body;
        try {
            await RecipeModel.upsertRating(req.session.user.id, req.params.id, rating, review);
            req.flash('success', 'Thank you for your review!');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Could not save review.');
        }
        res.redirect(`/recipes/${req.params.id}`);
    },

    // GET /dashboard  –  User favourites & profile
    dashboard: async (req, res) => {
        if (!req.session.user) {
            req.flash('error', 'Please log in to view your dashboard.');
            return res.redirect('/auth/login');
        }
        try {
            const favorites = await FavoriteModel.getByUser(req.session.user.id);
            res.render('dashboard', {
                title:      'My Dashboard',
                activePage: 'dashboard',
                favorites
            });
        } catch (err) {
            console.error(err);
            res.render('dashboard', { title: 'My Dashboard', activePage: 'dashboard', favorites: [] });
        }
    }
};

module.exports = RecipeController;
