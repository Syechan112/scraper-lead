const fs = require('fs');
const path = require('path');
const { scrapeKeyword } = require('../maps');
const { filterLeads } = require('../filter');
const { exportToCSV, exportToExcel } = require('../exporter');
const { insertLeads } = require('../database');

const ensureOutputDir = () => {
  const outputDir = path.join(process.cwd(), 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  return outputDir;
};

const exportResults = (leads, keyword, location, mode, exportCsv, exportXlsx) => {
  const exportKeyword = `${keyword}_${location}`;
  const outputDir = ensureOutputDir();

  if (exportCsv || exportXlsx) {
    console.log('\n' + '='.repeat(60));
    console.log('EXPORTING DATA');
    console.log('='.repeat(60));
  }

  if (exportCsv) {
    const csvPath = exportToCSV(leads, exportKeyword, mode);
    console.log(`CSV exported: ${csvPath}`);
  }

  if (exportXlsx) {
    const excelPath = exportToExcel(leads, exportKeyword, mode);
    console.log(`Excel exported: ${excelPath}`);
  }

  if (exportCsv || exportXlsx) {
    console.log('='.repeat(60));
    console.log(`Total leads exported: ${leads.length}`);
    console.log(`Output directory: ${outputDir}`);
    console.log('='.repeat(60));
  }
};

const runScrapePipeline = async ({ keyword, location, limit, mode, exportCsv, exportXlsx, browser, db }) => {
  const businesses = await scrapeKeyword(browser, keyword, location, limit);
  console.log(`\nTotal businesses scraped: ${businesses.length}`);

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

    exportResults(leads, keyword, location, mode, exportCsv, exportXlsx);

    if (result.inserted > 0) {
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

  return leads;
};

module.exports = {
  runScrapePipeline,
  exportResults,
  ensureOutputDir
};
