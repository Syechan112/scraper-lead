const { extractBusinessData } = require('./extractor');

const randomDelay = (min = 2000, max = 5000) => {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, delay));
};

const scrollToLoadAll = async (page) => {
  let previousCount = 0;
  let scrollAttempts = 0;
  const maxScrollAttempts = 50;
  
  while (scrollAttempts < maxScrollAttempts) {
    const currentCount = await page.evaluate(() => {
      const items = document.querySelectorAll('a[href*="/maps/place/"]');
      return items.length;
    });
    
    if (currentCount === previousCount && currentCount > 0) {
      console.log(`All items loaded (${currentCount} items)`);
      break;
    }
    
    previousCount = currentCount;
    
    await page.evaluate(() => {
      const scrollable = document.querySelector('div[role="feed"]') || document.querySelector('.m6QErb');
      if (scrollable) {
        scrollable.scrollTop = scrollable.scrollHeight;
      }
    });
    
    await randomDelay(800, 1500);
    scrollAttempts++;
    
    if (scrollAttempts % 10 === 0) {
      console.log(`Scrolled ${scrollAttempts} times, found ${currentCount} items...`);
    }
  }
  
  console.log(`Total items found: ${previousCount}`);
};

const scrapeKeyword = async (browser, keyword, location) => {
  const searchQuery = `${keyword} ${location}`;
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}`;
  
  console.log(`\nSearching: ${searchQuery}`);
  
  let context;
  let page;
  
  try {
    context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      viewport: { width: 1280, height: 800 }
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
    
    await scrollToLoadAll(page);
    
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
    
    console.log(`Found ${itemLinks.length} businesses to scrape`);
    
    const results = [];
    
    for (let i = 0; i < Math.min(itemLinks.length, 10); i++) {
      const link = itemLinks[i];
      
      try {
        console.log(`Processing ${i + 1}/${Math.min(itemLinks.length, 10)}`);
        
        if (page.isClosed()) {
          context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            viewport: { width: 1280, height: 800 }
          });
          page = await context.newPage();
        }
        
        await page.goto(link, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await randomDelay(1000, 2000);
        
        const data = await extractBusinessData(page);
        
        if (data && data.name) {
          results.push(data);
          console.log(`  ✓ ${data.name}`);
        }
        
        await randomDelay(2000, 3000);
        
      } catch (error) {
        console.error(`  ✗ Error processing item ${i + 1}: ${error.message}`);
        
        try {
          if (context) await context.close();
          context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            viewport: { width: 1280, height: 800 }
          });
          page = await context.newPage();
        } catch (e) {
          console.error('Failed to recreate context');
        }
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
