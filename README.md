# 👨‍🍳 The Cook Book – A Smart Online Recipe and Cooking Guide Platform

**INFO 6135 – Web Technologies | Final Project**
**Northeastern University, Toronto | 2024**

---

## 👥 Team Members
- Jayanth V
- [Teammate Name]

---

## 📋 Project Overview

The Cook Book is a full-stack web application that allows users to browse, search, and save recipes. Admins can manage the entire recipe database through a secure admin panel. The platform is built using the **MVC architecture** with Node.js, Express, EJS, and MySQL.

---

## 🗂️ Project Structure

```
the-cook-book/
├── app.js                      # Entry point – Express app setup
├── package.json
├── .env.example                # Environment variable template
├── db_schema.sql               # MySQL schema + seed data
├── README.md
│
├── controllers/                ← MVC: Controllers
│   ├── authController.js       # Login / Register / Logout
│   ├── recipeController.js     # Browse / Search / Favourites
│   └── adminController.js      # Admin CRUD operations
│
├── models/                     ← MVC: Models (DB queries)
│   ├── db.js                   # MySQL connection pool
│   ├── userModel.js
│   ├── recipeModel.js
│   └── favoriteModel.js
│
├── routes/                     ← Express Route definitions
│   ├── authRoutes.js
│   ├── recipeRoutes.js
│   └── adminRoutes.js
│
├── views/                      ← MVC: Views (EJS templates)
│   ├── partials/
│   │   ├── header.ejs          # Reusable header (Nav + flash)
│   │   └── footer.ejs          # Reusable footer
│   ├── index.ejs               # Home page
│   ├── recipes.ejs             # Browse all recipes
│   ├── recipe-detail.ejs       # Single recipe view
│   ├── login.ejs               # Login form
│   ├── register.ejs            # Registration form
│   ├── dashboard.ejs           # User favourites
│   ├── 404.ejs
│   ├── error.ejs
│   └── admin/
│       ├── index.ejs           # Admin dashboard (recipe table)
│       ├── add-recipe.ejs      # Add recipe form
│       └── edit-recipe.ejs     # Edit recipe form
│
└── public/                     ← Static assets
    ├── css/
    │   └── style.css           # External CSS stylesheet
    └── js/
        └── main.js             # Client-side JavaScript
```

---

## ✅ Rubric Coverage

| Criterion | Implementation |
|-----------|---------------|
| HTML Layout | Semantic HTML5 tags (`<nav>`, `<main>`, `<article>`, `<aside>`, `<section>`, `<footer>`) throughout all EJS views |
| Navigation | Sticky navbar with active link highlighting, mobile hamburger, breadcrumbs on detail page |
| Graphics | High-quality Unsplash recipe images, food emoji floating hero, category icons, card thumbnails |
| Theme Consistency | CSS custom properties (variables) ensure consistent orange/cream palette, Playfair + Inter fonts across all pages |
| CSS External Stylesheets | `public/css/style.css` – linked in every page via header partial |
| Internal Stylesheets | `<style>` blocks in: `header.ejs`, `recipes.ejs`, `recipe-detail.ejs`, `login.ejs`, `register.ejs`, `dashboard.ejs`, all admin views |
| Inline Stylesheets | `style=""` attributes used for: navbar user greeting, hero food floats, footer copyright, category card icon sizing, dashboard avatar |
| JS Validating Forms | Login, Register, Add Recipe, Edit Recipe, Review all validated with field-level error messages |
| Alert / Prompt / Confirm | `alert()` on form errors; `prompt()` on empty hero search; `confirm()` on delete, save recipe, register, remove favourite |
| Database MySQL | Full schema: `users`, `categories`, `recipes`, `ingredients`, `favorites`, `ratings` — with CRUD operations |
| MVC Architecture | Models (DB queries) → Controllers (business logic) → Routes → Views (EJS) |
| Reusability | `header.ejs` + `footer.ejs` partials; `RecipeModel`/`FavoriteModel` shared across controllers; `validateForm()` helpers |
| Responsiveness | Mobile-first CSS, 3 breakpoints (mobile ≤640px, tablet ≤900px, desktop), hamburger menu |
| Documentation | This README |
| Submission Organization | Files organised into separate folders; correct relative linking via Express static middleware |

---

## 🛠️ Setup Instructions

### 1. Prerequisites
- Node.js v18+ ([nodejs.org](https://nodejs.org))
- MySQL 8.0+
- npm

### 2. Install Dependencies
```bash
cd the-cook-book
npm install
```

### 3. Create the Database
```bash
mysql -u root -p < db_schema.sql
```
Or open `db_schema.sql` in **MySQL Workbench** and run it.

### 4. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` with your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=cookbook_db
SESSION_SECRET=some_random_string
PORT=3000
```

### 5. Run the App
```bash
npm start
```
Visit → **http://localhost:3000**

---

## 🔑 Demo Credentials

| Role  | Email                  | Password |
|-------|------------------------|----------|
| Admin | admin@cookbook.com     | admin123 |
| User  | jane@example.com       | user123  |

---

## 📄 Key Pages

| URL | Description |
|-----|-------------|
| `/` | Home – hero, categories, featured recipes |
| `/recipes` | Browse all recipes with search + filter |
| `/recipes/:id` | Full recipe detail with ingredients, instructions, reviews |
| `/auth/login` | Login form |
| `/auth/register` | Registration form |
| `/dashboard` | Logged-in user's saved favourites |
| `/admin` | Admin dashboard – manage all recipes |
| `/admin/recipes/new` | Add a new recipe |
| `/admin/recipes/:id/edit` | Edit an existing recipe |

---

## 🛢️ Database Tables

- **users** – id, name, email, password (hashed), role
- **categories** – id, name, icon
- **recipes** – id, title, description, category_id, prep/cook time, servings, difficulty, image_url, instructions, created_by
- **ingredients** – id, recipe_id, name, quantity, unit
- **favorites** – id, user_id, recipe_id (many-to-many)
- **ratings** – id, user_id, recipe_id, rating (1-5), review

---

## 🔒 Security Features

- Passwords hashed with **bcryptjs** (salt rounds: 10)
- Sessions stored server-side with **express-session**
- Server-side validation on all POST routes
- Admin routes protected by role middleware
- SQL injection prevention via **parameterised queries** (mysql2)

---

## 🧑‍💻 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Templating | EJS |
| Database | MySQL 8 + mysql2 |
| Auth | express-session + bcryptjs |
| Styling | Custom CSS (no frameworks) |
| Fonts | Google Fonts – Playfair Display + Inter |
| Images | Unsplash (CDN URLs) |

---

*Built for INFO 6135 – Web Technologies, Northeastern University Toronto, 2024.*
