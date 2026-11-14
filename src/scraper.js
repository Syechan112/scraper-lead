const readline = require('readline');
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { scrapeKeyword } = require('./maps');
const { filterLeads } = require('./filter');
const { exportToCSV, exportToExcel } = require('./exporter');
const { initDatabase, insertLeads, getAllLeads, closeDatabase } = require('./database');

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

const run = async () => {
  console.log('\n' + '='.repeat(60));
  console.log('GOOGLE MAPS LEAD SCRAPER');
  console.log('='.repeat(60) + '\n');

  try {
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

    console.log('\n' + '-'.repeat(60));
    console.log(`Keyword: ${keyword}`);
    console.log(`Location: ${location}`);
    console.log(`Limit: ${limit} businesses`);
    console.log(`Filtering mode: ${mode === 'ig_only' ? 'IG + tanpa website' : 'Semua lead'}`);
    console.log(`Export CSV: ${exportCsv ? 'Ya' : 'Tidak'}`);
    console.log(`Export Excel: ${exportXlsx ? 'Ya' : 'Tidak'}`);
    console.log('-'.repeat(60) + '\n');

    const browser = await chromium.launch({
      headless: false,
      slowMo: 50
    });

    const db = await initDatabase();
    console.log('Database initialized: leads.db');

    await showStats(db);

    try {
      const businesses = await scrapeKeyword(browser, keyword, location, limit);
      
      console.log(`\nTotal businesses scraped: ${businesses.length}`);
      
      // Tambahkan keyword pencarian sebagai kategori utama
      const businessesWithCategory = businesses.map(b => ({
        ...b,
        searchCategory: keyword
      }));
      
      const leads = await filterLeads(businessesWithCategory, db, mode);
      
      console.log(`Leads filtered (${mode === 'ig_only' ? 'IG + tanpa website' : 'Semua lead'}): ${leads.length}`);
      
      if (leads.length > 0) {
        const result = await insertLeads(db, leads);
        
        console.log('\n' + '='.repeat(60));
        console.log('DATABASE INSERT RESULT');
        console.log('='.repeat(60));
        console.log(`New leads inserted: ${result.inserted}`);
        console.log(`Duplicate leads skipped: ${result.duplicate}`);
        console.log(`Errors: ${result.error}`);
        console.log('='.repeat(60));
        
        if (result.inserted > 0) {
          const exportKeyword = `${keyword}_${location}`;
          const outputDir = path.join(process.cwd(), 'output');
          
          if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
          }
          
          if (exportCsv || exportXlsx) {
            console.log('\n' + '='.repeat(60));
            console.log('EXPORTING DATA');
            console.log('='.repeat(60));
          }
          
          if (exportCsv) {
            exportToCSV(leads, exportKeyword, mode);
          }
          
          if (exportXlsx) {
            exportToExcel(leads, exportKeyword, mode);
          }
          
          if (exportCsv || exportXlsx) {
            console.log('='.repeat(60));
            console.log(`Total leads exported: ${leads.length}`);
            console.log(`Output directory: ${outputDir}\n${today}\n${mode}`);
            console.log('='.repeat(60));
          }
          
          console.log('\nNEW LEADS FOUND:');
          leads.forEach((lead, i) => {
            console.log(`${i + 1}. ${lead.name}`);
            console.log(`   📞: ${lead.phoneNormalized}`);
            console.log(`   🏠: ${lead.address}`);
            console.log('');
          });
        }
      } else {
        console.log('\nNo new leads found.');
      }
      
      await showStats(db);
      
    } catch (error) {
      console.error('Error:', error.message);
    } finally {
      await browser.close();
      console.log('\nBrowser closed.');
      await closeDatabase(db);
      console.log('Database closed.');
      
      console.log('\nDone! Results saved to:');
      console.log('- Database: leads.db');
      console.log('- Excel/CSV: output/ folder');
      console.log('\n');
      rl.close();
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    rl.close();
    process.exit(1);
  }
};

run();