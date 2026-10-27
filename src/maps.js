const { extractBusinessData } = require('./extractor');

const randomDelay = (min = 2000, max = 5000) => {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, delay));
};

const scrollToLoadAll = async (page, targetCount) => {
  let previousCount = 0;
  let scrollAttempts = 0;
  const maxScrollAttempts = 100;
  
  while (scrollAttempts < maxScrollAttempts) {
    let currentCount = 0;
    
    try {
      currentCount = await page.evaluate(() => {
        try {
          const items = document.querySelectorAll('a[href*="/maps/place/"]');
          return items.length;
        } catch (e) {
          return 0;
        }
      });
    } catch (error) {
      console.log(`Evaluation error, retrying...`);
      currentCount = previousCount;
    }
    
    if (currentCount >= targetCount) {
      console.log(`Target reached: ${currentCount} items loaded`);
      break;
    }
    
    if (currentCount === previousCount && currentCount > 0) {
      if (currentCount >= 20) {
        console.log(`Google Maps limiting results to ${currentCount} items`);
        break;
      }
      
      if (scrollAttempts > 10) {
        console.log(`No more items available (${currentCount} items)`);
        break;
      }
    }
    
    previousCount = currentCount;
    
    try {
      await page.evaluate(() => {
        try {
          const scrollable = document.querySelector('div[role="feed"]') || 
                             document.querySelector('.m6QErb') ||
                             document.querySelector('.scrollable-show');
          if (scrollable) {
            scrollable.scrollTop = scrollable.scrollHeight;
          } else {
            const items = document.querySelectorAll('a[href*="/maps/place/"]');
            if (items.length > 0) {
              items[items.length - 1].scrollIntoView({ behavior: 'smooth', block: 'end' });
            }
          }
        } catch (e) {
          window.scrollBy(0, window.innerHeight);
        }
      });
    } catch (error) {
      console.log(`Scroll error, continuing...`);
    }
    
    await randomDelay(1200, 2000);
    scrollAttempts++;
    
    if (scrollAttempts % 3 === 0) {
      console.log(`Scrolling... found ${currentCount}/${targetCount} items`);
    }
    
    if (scrollAttempts > 30 && currentCount < 5) {
      console.log(`Stuck at ${currentCount} items after 30 attempts. Stopping.`);
      break;
    }
  }
  
  console.log(`Total items found: ${previousCount}`);
  return previousCount;
};

const extractFromDetail = async (page) => {
  try {
    await page.waitForSelector('[data-item-id]', { timeout: 8000 });
    await randomDelay(1000, 1500);
    
    const data = await page.evaluate(() => {
      const getText = (selector) => {
        const el = document.querySelector(selector);
        return el ? el.textContent.trim() : null;
      };
      
      const getAttr = (selector, attr) => {
        const el = document.querySelector(selector);
        return el ? el.getAttribute(attr) : null;
      };
      
      const name = getText('h1.DUwDvf') || getText('h1[class*="fontHeadline"]');
      
      const categoryEl = document.querySelector('button[jsaction="pane.rating.category"]');
      const category = categoryEl ? categoryEl.textContent.trim() : null;
      
      const addressEl = document.querySelector('[data-item-id*="address"]');
      const address = addressEl ? addressEl.textContent.trim() : null;
      
      let phone = null;
      const phoneButton = document.querySelector('button[data-item-id*="phone:tel"]');
      if (phoneButton) {
        const phoneAttr = phoneButton.getAttribute('data-item-id');
        if (phoneAttr && phoneAttr.includes('phone:tel:')) {
          phone = phoneAttr.replace('phone:tel:', '');
        }
        if (!phone) {
          phone = phoneButton.textContent.trim();
        }
      }
      
      let website = null;
      const websiteButton = document.querySelector('a[data-item-id*="authority"]') || 
                           document.querySelector('a[aria-label*="Website"]') ||
                           document.querySelector('a[href^="http"][target="_blank"]');
      if (websiteButton) {
        website = websiteButton.getAttribute('href');
      }
      
      let rating = null;
      let reviewCount = null;

      // Try multiple selectors for rating
      const ratingEl = document.querySelector('div[role="img"][aria-label*="stars"]') ||
                       document.querySelector('[aria-label*="stars"]') ||
                       document.querySelector('span[aria-label*="stars"]');

      if (ratingEl) {
        const ariaLabel = ratingEl.getAttribute('aria-label') || '';
        const ratingMatch = ariaLabel.match(/(\d+\.?\d*)\s*stars?/i);
        const reviewMatch = ariaLabel.match(/(\d+,?\d*)\s*reviews?/i);
        if (ratingMatch) rating = parseFloat(ratingMatch[1]);
        if (reviewMatch) reviewCount = parseInt(reviewMatch[1].replace(',', ''));
      }

      // Fallback: try to find rating from text content
      if (!rating) {
        const allSpans = document.querySelectorAll('span');
        for (const span of allSpans) {
          const text = span.textContent || '';
          const m = text.match(/^(\d+\.?\d*)\s*\((\d+,?\d*)\s*reviews?\)$/i);
          if (m) {
            rating = parseFloat(m[1]);
            reviewCount = parseInt(m[2].replace(',', ''));
            break;
          }
        }
      }
      
      const mapsUrl = window.location.href;
      
      return {
        name,
        category,
        address,
        phone,
        website,
        rating,
        reviewCount,
        mapsUrl
      };
    });
    
    return data;
  } catch (error) {
    console.log(`Extraction error: ${error.message}`);
    return null;
  }
};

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
          results.push(data);
          console.log(`  ✓ ${data.name}`);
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
