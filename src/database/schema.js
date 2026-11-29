const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(process.cwd(), 'leads.db');

const initDatabase = () => {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        reject(err);
        return;
      }

      db.run(`
        CREATE TABLE IF NOT EXISTS leads (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL UNIQUE,
          category TEXT,
          address TEXT,
          phone TEXT,
          phoneNormalized TEXT UNIQUE,
          website TEXT,
          rating REAL,
          reviewCount INTEGER,
          mapsUrl TEXT,
          status TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) reject(err);
        else {
          db.run(`
            CREATE TABLE IF NOT EXISTS reviews (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              lead_id INTEGER NOT NULL,
              rating INTEGER,
              text TEXT,
              author TEXT,
              date TEXT,
              FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
            )
          `, (reviewErr) => {
            if (reviewErr) reject(reviewErr);
            else resolve(db);
          });
        }
      });
    });
  });
};

module.exports = {
  initDatabase,
  dbPath
};