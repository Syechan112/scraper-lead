const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query) => {
  return new Promise((resolve) => rl.question(query, resolve));
};

const showStats = (db) => {
  return new Promise((resolve) => {
    db.get('SELECT COUNT(*) as total FROM leads', (err, row) => {
      if (!err && row) {
        console.log(`Total leads in database: ${row.total}`);
      }
      resolve();
    });
  });
};

module.exports = {
  askQuestion,
  showStats,
  rl
};
