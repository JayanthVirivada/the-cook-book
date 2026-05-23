// controllers/authController.js  –  Authentication Logic
const bcrypt    = require('bcryptjs');
const UserModel = require('../models/userModel');

const AuthController = {

    // GET /auth/login
    showLogin: (req, res) => {
        if (req.session.user) return res.redirect('/');
        res.render('login', { title: 'Login', activePage: 'login' });
    },

    // POST /auth/login
    login: async (req, res) => {
        const { email, password } = req.body;
        try {
            const user = await UserModel.findByEmail(email.trim().toLowerCase());
            if (!user) {
                req.flash('error', 'No account found with that email.');
                return res.redirect('/auth/login');
            }
            const match = await bcrypt.compare(password, user.password);
            if (!match) {
                req.flash('error', 'Incorrect password. Please try again.');
                return res.redirect('/auth/login');
            }
            // Store user session (never store password)
            req.session.user = {
                id:    user.id,
                name:  user.name,
                email: user.email,
                role:  user.role
            };
            req.flash('success', `Welcome back, ${user.name}!`);
            res.redirect('/');
        } catch (err) {
            console.error('Login error:', err);
            req.flash('error', 'Something went wrong. Please try again.');
            res.redirect('/auth/login');
        }
    },

    // GET /auth/register
    showRegister: (req, res) => {
        if (req.session.user) return res.redirect('/');
        res.render('register', { title: 'Create Account', activePage: 'register' });
    },

    // POST /auth/register
    register: async (req, res) => {
        const { name, email, password, confirmPassword } = req.body;

        // Server-side validation (belt-and-suspenders after client validation)
        if (!name || !email || !password) {
            req.flash('error', 'All fields are required.');
            return res.redirect('/auth/register');
        }
        if (password !== confirmPassword) {
            req.flash('error', 'Passwords do not match.');
            return res.redirect('/auth/register');
        }
        if (password.length < 6) {
            req.flash('error', 'Password must be at least 6 characters.');
            return res.redirect('/auth/register');
        }

        try {
            const existing = await UserModel.findByEmail(email.trim().toLowerCase());
            if (existing) {
                req.flash('error', 'An account with that email already exists.');
                return res.redirect('/auth/register');
            }
            const hashedPassword = await bcrypt.hash(password, 10);
            const userId = await UserModel.create({
                name:           name.trim(),
                email:          email.trim().toLowerCase(),
                hashedPassword
            });
            req.session.user = { id: userId, name: name.trim(), email, role: 'user' };
            req.flash('success', `Account created! Welcome, ${name}!`);
            res.redirect('/');
        } catch (err) {
            console.error('Register error:', err);
            req.flash('error', 'Registration failed. Please try again.');
            res.redirect('/auth/register');
        }
    },

    // GET /auth/logout
    logout: (req, res) => {
        req.session.destroy(() => res.redirect('/'));
    }
};

module.exports = AuthController;
