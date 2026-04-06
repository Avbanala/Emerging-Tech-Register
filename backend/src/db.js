const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '../../data/etr.sqlite');

let db;

async function getDb() {
  if (!db) {
    await initDb();
  }
  return db;
}

async function initDb() {
  const SQL = await initSqlJs();

  // Load existing database or create new
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Run migration
  const migrationPath = path.join(__dirname, '../migrations/001_initial.sql');
  if (fs.existsSync(migrationPath)) {
    const migration = fs.readFileSync(migrationPath, 'utf-8');
    db.run(migration);
    saveDb();
    console.log('Database initialized successfully.');
  } else {
    console.warn('No migration file found.');
  }

  return db;
}

function saveDb() {
  if (db) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

// Helper: run a query and return all rows as objects
function queryAll(sql, params = {}) {
  const stmt = db.prepare(sql);
  if (Object.keys(params).length > 0) {
    stmt.bind(convertParams(params));
  }
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

// Helper: run a query and return first row as object
function queryOne(sql, params = {}) {
  const stmt = db.prepare(sql);
  if (Object.keys(params).length > 0) {
    stmt.bind(convertParams(params));
  }
  let result = null;
  if (stmt.step()) {
    result = stmt.getAsObject();
  }
  stmt.free();
  return result;
}

// Helper: run an insert/update/delete
function execute(sql, params = {}) {
  db.run(sql, convertParams(params));
  saveDb();
}

// Convert named params (@name) to positional ($name) for sql.js
function convertParams(params) {
  const converted = {};
  for (const [key, value] of Object.entries(params)) {
    // sql.js uses $key, :key, or @key — we'll use $key
    const cleanKey = key.startsWith('@') || key.startsWith('$') || key.startsWith(':')
      ? key : `$${key}`;
    converted[cleanKey] = value;
  }
  return converted;
}

module.exports = { getDb, initDb, saveDb, queryAll, queryOne, execute };
