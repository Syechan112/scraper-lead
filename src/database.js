const { initDatabase, dbPath } = require('./database/schema');
const { leadExists, insertLeads, insertReviews } = require('./database/leads');
const {
  getAllLeads,
  getLeadsByKeyword,
  clearDatabase,
  closeDatabase
} = require('./database/queries');

module.exports = {
  initDatabase,
  leadExists,
  insertLeads,
  insertReviews,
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
