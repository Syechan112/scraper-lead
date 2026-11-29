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
  getAllLeads,
  getLeadsByKeyword,
  clearDatabase,
  closeDatabase
};
