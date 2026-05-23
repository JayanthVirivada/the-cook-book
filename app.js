require('dotenv').config();

const express        = require('express');
const session        = require('express-session');
const flash          = require('connect-flash');
const methodOverride = require('method-override');
const path           = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(session({
    secret: process.env.SESSION_SECRET || 'cookbook_secret_2024',
    resave: false, saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));
app.use(flash());
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    res.locals.success_msg = req.flash('success');
    res.locals.error_msg   = req.flash('error');
    res.locals.activePage  = '';
    next();
});

app.use('/',      require('./routes/recipeRoutes'));
app.use('/auth',  require('./routes/authRoutes'));
app.use('/admin', require('./routes/adminRoutes'));

app.use((req, res) => res.status(404).render('404', { title: 'Page Not Found' }));
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { title: 'Error', message: err.message });
});

// ─── Start: init DB first, then listen ───────────────────────
const { initDB } = require('./models/db');
const initializeDB = require('./db_init');
const PORT = process.env.PORT || 3000;

initDB()
    .then(() => {
        initializeDB();
        app.listen(PORT, () =>
            console.log(`✅  The Cook Book is running at http://localhost:${PORT}`)
        );
    })
    .catch(err => {
        console.error('❌  Failed to start:', err);
        process.exit(1);
    });
