// db_init.js  –  Creates tables and seeds data on first run
const { exec, run, get, saveDB } = require('./models/db');
const bcrypt = require('bcryptjs');

function initializeDB() {
    console.log('🗄️  Setting up database tables...');

    exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'user',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            icon TEXT DEFAULT '🍽️'
        );
        CREATE TABLE IF NOT EXISTS recipes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            category_id INTEGER,
            prep_time INTEGER DEFAULT 0,
            cook_time INTEGER DEFAULT 0,
            servings INTEGER DEFAULT 2,
            difficulty TEXT DEFAULT 'Easy',
            image_url TEXT,
            instructions TEXT,
            created_by INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS ingredients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            recipe_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            quantity TEXT,
            unit TEXT
        );
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            recipe_id INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, recipe_id)
        );
        CREATE TABLE IF NOT EXISTS ratings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            recipe_id INTEGER NOT NULL,
            rating INTEGER,
            review TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, recipe_id)
        );
    `);

    // Skip seeding if already done
    const existing = get('SELECT COUNT(*) AS cnt FROM users');
    if (existing && existing.cnt > 0) {
        console.log('✅  Database already set up!');
        return;
    }

    console.log('🌱  Seeding sample data...');

    // Users
    const adminHash = bcrypt.hashSync('admin123', 10);
    const userHash  = bcrypt.hashSync('user123',  10);
    run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
        ['Admin Chef', 'admin@cookbook.com', adminHash]);
    run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'user')",
        ['Jane Cook', 'jane@example.com', userHash]);

    // Categories
    [['Breakfast','🍳'],['Lunch','🥗'],['Dinner','🍝'],['Desserts','🍰'],['Vegetarian','🥦'],['Snacks','🍿']]
        .forEach(([name, icon]) => run('INSERT INTO categories (name, icon) VALUES (?, ?)', [name, icon]));

    // Recipes
    const recipes = [
        ['Classic Pancakes','Fluffy golden pancakes perfect for a lazy weekend morning.',1,10,20,4,'Easy',
         'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80',
         '1. Mix flour, sugar, baking powder, and salt.\n2. Whisk egg, milk, and melted butter separately.\n3. Combine wet and dry ingredients.\n4. Cook on a greased pan until bubbles form, then flip.\n5. Serve with maple syrup and berries.'],
        ['Avocado Toast','Creamy avocado on crispy toast with a poached egg.',1,5,10,2,'Easy',
         'https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=600&q=80',
         '1. Toast bread until golden.\n2. Mash avocado with lemon juice, salt, and pepper.\n3. Spread on toast.\n4. Poach egg and place on top.\n5. Sprinkle chilli flakes and serve.'],
        ['Classic Caesar Salad','Crisp romaine with creamy caesar dressing and parmesan.',2,15,5,2,'Easy',
         'https://images.unsplash.com/photo-1512852939750-1305098529bf?w=600&q=80',
         '1. Wash and chop romaine.\n2. Whisk mayo, lemon, garlic, and parmesan for dressing.\n3. Toss lettuce with dressing.\n4. Top with croutons and shaved parmesan.'],
        ['Chicken Wrap','Grilled chicken wrap with fresh vegetables.',2,15,20,2,'Easy',
         'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&q=80',
         '1. Season and grill chicken breast 6-7 min per side.\n2. Slice into strips.\n3. Warm tortilla in a pan.\n4. Layer with lettuce, tomato, cucumber, and chicken.\n5. Roll and serve.'],
        ['Spaghetti Bolognese','Rich Italian meat sauce over spaghetti.',3,15,45,4,'Medium',
         'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&q=80',
         '1. Sauté onion, carrot, celery in olive oil.\n2. Add garlic then brown ground beef.\n3. Add tomato paste, crushed tomatoes, wine, and herbs.\n4. Simmer 30 minutes.\n5. Serve over cooked spaghetti with parmesan.'],
        ['Butter Chicken','Tender chicken in creamy tomato-butter sauce.',3,20,35,4,'Medium',
         'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80',
         '1. Marinate chicken in yogurt and spices 30 min.\n2. Cook until slightly charred.\n3. Sauté onions, add ginger-garlic paste and tomato purée.\n4. Stir in cream and butter, simmer 15 min.\n5. Add chicken, cook 10 more min. Serve with naan.'],
        ['Chocolate Lava Cake','Warm cake with a gooey molten chocolate center.',4,15,12,2,'Medium',
         'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&q=80',
         '1. Melt chocolate and butter together.\n2. Whisk in sugar, eggs until smooth.\n3. Fold in flour.\n4. Pour into greased ramekins.\n5. Bake 200°C for 12 minutes. Invert and serve immediately.'],
        ['Mango Cheesecake','No-bake creamy cheesecake with mango coulis.',4,30,0,8,'Medium',
         'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&q=80',
         '1. Mix crushed biscuits with butter, press into tin and chill.\n2. Beat cream cheese with sugar and vanilla.\n3. Fold in whipped cream, spread over base.\n4. Refrigerate 4 hours.\n5. Top with blended mango coulis before serving.'],
        ['Paneer Tikka','Grilled marinated cottage cheese with colourful peppers.',5,20,15,3,'Easy',
         'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&q=80',
         '1. Mix yogurt, spices, lemon juice for marinade.\n2. Cube paneer and peppers, coat in marinade 30 min.\n3. Skewer and grill or bake at 220°C for 15 min.\n4. Serve with mint chutney.'],
        ['Crispy Garlic Bread','Golden buttery garlic bread ready in minutes.',6,5,10,4,'Easy',
         'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=600&q=80',
         '1. Mix butter with garlic, parsley, and salt.\n2. Slice baguette without cutting through.\n3. Spread garlic butter between slices.\n4. Wrap in foil, bake 180°C 10 min.\n5. Open foil, bake 5 more min until golden.']
    ];
    recipes.forEach(r => run(
        'INSERT INTO recipes (title,description,category_id,prep_time,cook_time,servings,difficulty,image_url,instructions,created_by) VALUES (?,?,?,?,?,?,?,?,?,1)',
        r));

    // Ingredients
    [[1,'Flour','1.5','cups'],[1,'Sugar','2','tbsp'],[1,'Egg','1','large'],[1,'Milk','1.25','cups'],
     [2,'Sourdough bread','2','slices'],[2,'Avocado','1','whole'],[2,'Egg','1','large'],
     [3,'Romaine lettuce','1','head'],[3,'Parmesan','50','g'],[3,'Croutons','1','cup'],
     [5,'Spaghetti','400','g'],[5,'Ground beef','500','g'],[5,'Crushed tomatoes','400','g'],
     [6,'Chicken breast','600','g'],[6,'Heavy cream','150','ml'],[6,'Butter','3','tbsp'],
     [7,'Dark chocolate','100','g'],[7,'Butter','100','g'],[7,'Eggs','2','large'],
     [9,'Paneer','300','g'],[9,'Bell peppers','2','whole'],[9,'Yogurt','150','ml']]
        .forEach(([rid, name, qty, unit]) =>
            run('INSERT INTO ingredients (recipe_id,name,quantity,unit) VALUES (?,?,?,?)', [rid, name, qty, unit]));

    // Sample favorites and ratings
    [[2,1],[2,5],[2,7]].forEach(([uid,rid]) =>
        run('INSERT OR IGNORE INTO favorites (user_id, recipe_id) VALUES (?,?)', [uid, rid]));
    [[2,1,5,'Loved these pancakes!'],[2,5,4,'Great bolognese!'],[2,7,5,'Best dessert ever!']]
        .forEach(([uid,rid,rating,review]) =>
            run('INSERT OR IGNORE INTO ratings (user_id,recipe_id,rating,review) VALUES (?,?,?,?)', [uid,rid,rating,review]));

    saveDB();
    console.log('✅  Database seeded!');
    console.log('📧  Admin: admin@cookbook.com / admin123');
    console.log('📧  User:  jane@example.com  / user123');
}

module.exports = initializeDB;
