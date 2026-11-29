const { chromium } = require('playwright');
const { initDatabase, closeDatabase } = require('./database');
const { askQuestion, showStats, rl } = require('./scraper/ui');
const { runScrapePipeline } = require('./scraper/runner');

const collectInputs = async () => {
  const keyword = await askQuestion('Kategori/Bisnis (contoh: Coffee Shop, Klinik Gigi, Restoran): ');
  if (!keyword.trim()) throw new Error('Kategori wajib diisi');

  const location = await askQuestion('Lokasi (contoh: Jakarta Selatan, Bandung, Surabaya): ');
  if (!location.trim()) throw new Error('Lokasi wajib diisi');

  let limit = 20;
  const limitInput = await askQuestion('Jumlah data maksimal (5-50, default: 20): ');
  if (limitInput.trim()) {
    const num = parseInt(limitInput);
    if (num >= 5 && num <= 50) {
      limit = num;
    } else {
      console.log('Input invalid. Menggunakan default: 20');
    }
  }

  const modeInput = await askQuestion('Mode filtering (1: IG + tanpa website [default], 2: semua lead): ');
  const mode = modeInput.trim() === '2' ? 'all' : 'ig_only';

  const exportCsvInput = await askQuestion('Export ke CSV? (y/n, default: y): ');
  const exportCsv = exportCsvInput.toLowerCase() !== 'n';

  const exportXlsxInput = await askQuestion('Export ke Excel (.xlsx)? (y/n, default: y): ');
  const exportXlsx = exportXlsxInput.toLowerCase() !== 'n';

  return { keyword, location, limit, mode, exportCsv, exportXlsx };
};

const printConfiguration = ({ keyword, location, limit, mode, exportCsv, exportXlsx }) => {
  console.log('\n' + '-'.repeat(60));
  console.log(`Keyword: ${keyword}`);
  console.log(`Location: ${location}`);
  console.log(`Limit: ${limit} businesses`);
  console.log(`Filtering mode: ${mode === 'ig_only' ? 'IG + tanpa website' : 'Semua lead'}`);
  console.log(`Export CSV: ${exportCsv ? 'Ya' : 'Tidak'}`);
  console.log(`Export Excel: ${exportXlsx ? 'Ya' : 'Tidak'}`);
  console.log('-'.repeat(60) + '\n');
};

const printCompletion = () => {
  console.log('\nDone! Results saved to:');
  console.log('- Database: leads.db');
  console.log('- Excel/CSV: output/ folder');
  console.log('\n');
};

const run = async () => {
  const today = new Date().toISOString().split('T')[0];
  console.log('\n' + '='.repeat(60));
  console.log('GOOGLE MAPS LEAD SCRAPER');
  console.log('='.repeat(60) + '\n');

  try {
    const inputs = await collectInputs();
    printConfiguration(inputs);

    const browser = await chromium.launch({
      headless: false,
      slowMo: 50
    });

    const db = await initDatabase();
    console.log('Database initialized: leads.db');

    await showStats(db);

    try {
      await runScrapePipeline({ ...inputs, browser, db });
      await showStats(db);
    } catch (error) {
      console.error('Error:', error.message);
    } finally {
      await browser.close();
      console.log('\nBrowser closed.');
      await closeDatabase(db);
      console.log('Database closed.');
      printCompletion();
      rl.close();
    }
  } catch (error) {
    console.error('Error:', error.message);
    rl.close();
    process.exit(1);
  }
};

run();
