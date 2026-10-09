const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { scrapeKeyword } = require('./maps');
const { filterLeads } = require('./filter');
const { exportToCSV, exportToExcel } = require('./exporter');

const run = async () => {
  const configPath = path.join(process.cwd(), 'config', 'keywords.json');
  
  if (!fs.existsSync(configPath)) {
    console.error('Config file not found: config/keywords.json');
    process.exit(1);
  }
  
  const keywords = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  
  console.log('='.repeat(60));
  console.log('Google Maps Lead Scraper');
  console.log('Target: Businesses without official website');
  console.log('='.repeat(60));
  console.log(`\nProcessing ${keywords.length} keyword(s)...\n`);
  
  const browser = await chromium.launch({
    headless: false,
    slowMo: 100
  });
  
  const allLeads = [];
  
  for (const item of keywords) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Keyword: ${item.keyword}`);
    console.log(`Location: ${item.location}`);
    console.log('='.repeat(60));
    
    const businesses = await scrapeKeyword(browser, item.keyword, item.location);
    
    console.log(`\nTotal businesses found: ${businesses.length}`);
    
    const leads = filterLeads(businesses);
    
    console.log(`Leads without official website: ${leads.length}`);
    
    if (leads.length > 0) {
      const exportKeyword = `${item.keyword}_${item.location}`;
      
      exportToCSV(leads, exportKeyword);
      exportToExcel(leads, exportKeyword);
      
      allLeads.push(...leads);
    }
  }
  
  await browser.close();
  
  console.log('\n' + '='.repeat(60));
  console.log('SCRAPING COMPLETE');
  console.log('='.repeat(60));
  console.log(`Total leads collected: ${allLeads.length}`);
  console.log(`Output directory: ${path.join(process.cwd(), 'output')}`);
  console.log('='.repeat(60));
};

run().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
