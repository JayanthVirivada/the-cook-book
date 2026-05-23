// routes/recipeRoutes.js
const express          = require('express');
const router           = express.Router();
const RecipeController = require('../controllers/recipeController');

// Home
router.get('/',                          RecipeController.home);

// All recipes + search/filter
router.get('/recipes',                   RecipeController.allRecipes);

// Recipe detail
router.get('/recipes/:id',               RecipeController.recipeDetail);

// Toggle favorite
router.post('/recipes/:id/favorite',     RecipeController.toggleFavorite);

// Submit review
router.post('/recipes/:id/review',       RecipeController.submitReview);

// User dashboard
router.get('/dashboard',                 RecipeController.dashboard);

module.exports = router;
