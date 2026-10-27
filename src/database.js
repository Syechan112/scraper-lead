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
        else resolve(db);
      });
    });
  });
};

const leadExists = (db, phoneNormalized) => {
  return new Promise((resolve) => {
    db.get(
      'SELECT id FROM leads WHERE phoneNormalized = ?',
      [phoneNormalized],
      (err, row) => {
        resolve(!err && row !== undefined);
      }
    );
  });
};

const insertLeads = (db, leads) => {
  return new Promise((resolve, reject) => {
    let inserted = 0;
    let duplicate = 0;
    let error = 0;

    if (leads.length === 0) {
      resolve({ inserted: 0, duplicate: 0, error: 0 });
      return;
    }

      leads.forEach((lead) => {
      db.run(
        `INSERT OR IGNORE INTO leads 
         (name, category, address, phone, phoneNormalized, website, rating, reviewCount, mapsUrl, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          lead.name,
          lead.searchCategory || lead.category,
          lead.address,
          lead.phone,
          lead.phoneNormalized,
          lead.website || null,
          lead.rating || null,
          lead.reviewCount || null,
          lead.mapsUrl,
          lead.status
        ],
        function(err) {
          if (err) {
            error++;
          } else if (this.changes === 0) {
            duplicate++;
          } else {
            inserted++;
          }

          if (inserted + duplicate + error === leads.length) {
            resolve({ inserted, duplicate, error });
          }
        }
      );
    });
  });
};

const getAllLeads = (db) => {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM leads ORDER BY createdAt DESC', (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

const getLeadsByKeyword = (db, keyword) => {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM leads WHERE category LIKE ? OR address LIKE ? ORDER BY createdAt DESC',
      [`%${keyword}%`, `%${keyword}%`],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
};

const clearDatabase = (db) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('DELETE FROM leads', (err) => {
        if (err) return reject(err);
      });
      db.run("DELETE FROM sqlite_sequence WHERE name = 'leads'", (err) => {
        if (err) return reject(err);
      });
      db.run('VACUUM', (err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  });
};

const closeDatabase = (db) => {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

module.exports = {
  initDatabase,
  leadExists,
  insertLeads,
  getAllLeads,
  getLeadsByKeyword,
  clearDatabase,
  closeDatabase,
  dbPath
};

if (require.main === module) {
  (async () => {
    try {
      const db = await initDatabase();
      console.log('Menghubungkan ke database...');
      await clearDatabase(db);
      console.log('Semua data di leads.db berhasil dikosongkan!');
      await closeDatabase(db);
    } catch (err) {
      console.error('Gagal mengosongkan database:', err);
      process.exit(1);
    }
  })();
}
