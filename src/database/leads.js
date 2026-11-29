const sqlite3 = require('sqlite3').verbose();
const { dbPath } = require('./schema');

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
            const leadId = this.lastID;
            if (lead.reviews && lead.reviews.length > 0) {
              insertReviews(db, leadId, lead.reviews).catch(() => {});
            }
          }
        });
    });

    if (inserted + duplicate + error === leads.length) {
      resolve({ inserted, duplicate, error });
    }
  });
};

const insertReviews = (db, leadId, reviews) => {
  return new Promise((resolve, reject) => {
    if (!reviews || reviews.length === 0) return resolve();
    const stmt = db.prepare('INSERT INTO reviews (lead_id, rating, text, author, date) VALUES (?, ?, ?, ?, ?)');
    reviews.forEach(review => {
      stmt.run(leadId, review.rating || null, review.text || '', review.author || '', review.date || '');
    });
    stmt.finalize(err => err ? reject(err) : resolve());
  });
};

module.exports = {
  leadExists,
  insertLeads,
  insertReviews,
  dbPath
};