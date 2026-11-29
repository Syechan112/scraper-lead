// Backend database API for Vue.js frontend
const express = require('express');
const sqlite3 = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());

// Path to the leads database in the parent directory
const dbPath = path.join(__dirname, '..', 'leads.db');

console.log('Database path:', dbPath);
console.log('Database exists:', fs.existsSync(dbPath));

// Initialize database connection with better-sqlite3
let db;
try {
  db = sqlite3(dbPath, {
    verbose: console.log,
    // Use Wal mode for better concurrency
    prepareAll: true
  });
  console.log('Database connected successfully');
} catch (error) {
  console.error('Failed to connect to database:', error.message);
  process.exit(1);
}

// API endpoint to get all tables
app.get('/api/tables', (req, res) => {
  try {
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    ).all();
    
    const tableNames = tables.map(t => t.name);
    res.json({ success: true, tables: tableNames });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// API endpoint to get table schema
app.get('/api/schema/:tableName', (req, res) => {
  try {
    const tableName = req.params.tableName;
    const schema = db.prepare(`PRAGMA table_info('${tableName}')`).all();
    res.json({ success: true, schema: schema });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// API endpoint to get table data
app.get('/api/data/:tableName', (req, res) => {
  try {
    const tableName = req.params.tableName;
    const limit = req.query.limit ? parseInt(req.query.limit) : 100;
    
    // Safely escape table name to prevent SQL injection
    const safeTableName = tableName.replace(/'/g, "''");
    
    const data = db.prepare(
      `SELECT * FROM '${safeTableName}' ORDER BY id DESC LIMIT ${limit}`
    ).all();
    
    res.json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// API endpoint to get leads specifically
app.get('/api/leads', (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 1000;
    const data = db.prepare(
      `SELECT * FROM leads ORDER BY createdAt DESC LIMIT ${limit}`
    ).all();
    
    // Transform to match frontend expectations
    const leads = data.map(row => ({
      id: row.id,
      data: {
        name: row.name,
        category: row.category,
        address: row.address,
        phone: row.phone,
        phoneNormalized: row.phoneNormalized,
        website: row.website,
        rating: row.rating,
        reviewCount: row.reviewCount,
        mapsUrl: row.mapsUrl,
        status: row.status,
        createdAt: row.createdAt
      },
      generatedMessage: "",
      status: row.status
    }));
    
    res.json({ success: true, leads: leads });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// API endpoint to clear database
app.post('/api/clear', (req, res) => {
  try {
    db.prepare('DELETE FROM leads').run();
    db.prepare("DELETE FROM sqlite_sequence WHERE name = 'leads'").run();
    db.prepare('VACUUM').run();
    
    res.json({ success: true, message: 'Database cleared successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// API endpoint to get all leads
app.get('/api/all-leads', (req, res) => {
  try {
    const data = db.prepare('SELECT * FROM leads ORDER BY createdAt DESC').all();
    
    // Transform to match frontend expectations
    const leads = data.map(row => ({
      id: row.id,
      data: {
        name: row.name,
        category: row.category,
        address: row.address,
        phone: row.phone,
        phoneNormalized: row.phoneNormalized,
        website: row.website,
        rating: row.rating,
        reviewCount: row.reviewCount,
        mapsUrl: row.mapsUrl,
        status: row.status,
        createdAt: row.createdAt
      },
      generatedMessage: "",
      status: row.status
    }));
    
    res.json({ success: true, leads: leads });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

module.exports = app;