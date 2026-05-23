// models/db.js  –  sql.js SQLite (pure JavaScript, no compilation needed)
const initSqlJs = require('sql.js');
const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../cookbook.db');
let db = null;

// ─── Initialize DB (called once at startup) ───────────────────
async function initDB() {
    const SQL = await initSqlJs();
    if (fs.existsSync(DB_PATH)) {
        const fileBuffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(fileBuffer);
    } else {
        db = new SQL.Database();
    }
    console.log('✅  SQLite database ready');
}

// ─── Save DB to disk ──────────────────────────────────────────
function saveDB() {
    if (!db) return;
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// ─── Query helpers ────────────────────────────────────────────

// Return all rows as array of objects
function all(sql, params = []) {
    const stmt = db.prepare(sql);
    if (params.length) stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
}

// Return first row or null
function get(sql, params = []) {
    return all(sql, params)[0] || null;
}

// Run INSERT / UPDATE / DELETE – saves to disk automatically
function run(sql, params = []) {
    db.run(sql, params);
    const row = get('SELECT last_insert_rowid() AS id');
    saveDB();
    return { lastInsertRowid: row ? row.id : null };
}

// Run DDL (CREATE TABLE etc.) – no disk save needed here
function exec(sql) {
    db.exec(sql);
}

module.exports = { initDB, saveDB, all, get, run, exec };
