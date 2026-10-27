const extractBusinessData = async (page) => {
  try {
    await page.waitForSelector('[data-item-id]', { timeout: 10000 });
    await sleep(1500);
    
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
    console.error('Extraction error:', error.message);
    return null;
  }
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  extractBusinessData
};
