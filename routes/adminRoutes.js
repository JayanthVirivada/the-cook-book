// routes/adminRoutes.js
const express           = require('express');
const router            = express.Router();
const AdminController   = require('../controllers/adminController');

// Protect all admin routes
router.use(AdminController.requireAdmin);

router.get('/',                        AdminController.index);
router.get('/recipes/new',             AdminController.newRecipeForm);
router.post('/recipes',                AdminController.createRecipe);
router.get('/recipes/:id/edit',        AdminController.editRecipeForm);
router.put('/recipes/:id',             AdminController.updateRecipe);
router.delete('/recipes/:id',          AdminController.deleteRecipe);

module.exports = router;
