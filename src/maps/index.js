const { extractReviews } = require('../extractor');
const { randomDelay, scrollToLoadAll } = require('./scroller');
const { extractFromDetail } = require('./extractor');

const scrapeKeyword = async (browser, keyword, location, maxResults = 20) => {
  const searchQuery = `${keyword} ${location}`;
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}`;
  
  console.log(`\nSearching: ${searchQuery}`);
  
  let context;
  let page;
  
  try {
    context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      viewport: { width: 1280, height: 900 }
    });
    page = await context.newPage();
    
    await page.goto(mapsUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await randomDelay(3000, 5000);
    
    try {
      await page.waitForSelector('div[role="feed"], .Nv2PK', { timeout: 10000 });
    } catch (e) {
      console.log('No results found or page not loaded as expected');
      await context.close();
      return [];
    }
    
    console.log(`Target: ${maxResults} businesses\n`);
    const itemCount = await scrollToLoadAll(page, maxResults);
    
    const itemLinks = await page.evaluate(() => {
      const links = document.querySelectorAll('a[href*="/maps/place/"]');
      const urls = new Set();
      links.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.includes('/maps/place/')) {
          urls.add(href);
        }
      });
      return Array.from(urls);
    });
    
    console.log(`Found ${itemLinks.length} businesses to scrape\n`);
    
    const results = [];
    
    for (let i = 0; i < Math.min(itemLinks.length, maxResults); i++) {
      const link = itemLinks[i];
      
      try {
        console.log(`[${i + 1}/${Math.min(itemLinks.length, maxResults)}]`);
        
        await page.goto(link, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await randomDelay(1000, 1500);
        
        const data = await extractFromDetail(page);
        
        if (data && data.name) {
          if (data.reviewCount > 0) {
            data.reviews = await extractReviews(page, 5);
          }
          results.push(data);
          console.log(`  ✓ ${data.name} (${data.reviews?.length || 0} reviews)`);
        } else {
          console.log(`  ⚠ No data extracted`);
        }
        
        await randomDelay(1500, 2500);
        
      } catch (error) {
        console.error(`  ✗ Error: ${error.message}`);
      }
    }
    
    await context.close();
    
    return results;
    
  } catch (error) {
    console.error(`Error scraping ${searchQuery}: ${error.message}`);
    if (context) await context.close();
    return [];
  }
};

module.exports = {
  scrapeKeyword
};
