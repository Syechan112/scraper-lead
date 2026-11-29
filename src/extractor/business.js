const { sleep } = require('./sleep');
const { extractReviews } = require('./reviews');

const extractBusinessData = async (page) => {
  try {
    await page.waitForSelector('[data-item-id]', { timeout: 10000 });
    await sleep(1500);
    
    const data = await page.evaluate(() => {
      const getText = (selector) => {
        const el = document.querySelector(selector);
        return el ? el.textContent.trim() : null;
      };
      
      const name = getText('h1.DUwDvf') || getText('h1[class*="fontHeadline"]');
      
      const categoryEl = document.querySelector('button[jsaction="pane.rating.category"]') ||
                         document.querySelector('[data-item-id*="category"]') ||
                         document.querySelector('button[aria-label*="Category"], button[aria-label*="Kategori"]');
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
                       document.querySelector('span[aria-label*="stars"]') ||
                       document.querySelector('[data-rating]');

      if (ratingEl) {
        const ariaLabel = ratingEl.getAttribute('aria-label') || '';
        const dataRating = ratingEl.getAttribute('data-rating');
        const textContent = ratingEl.textContent.trim();

        if (dataRating) {
          rating = parseFloat(dataRating);
        } else if (ariaLabel) {
          const ratingMatch = ariaLabel.match(/(\d+\.?\d*)\s*stars?/i);
          const reviewMatch = ariaLabel.match(/(\d+,?\d*)\s*reviews?/i);
          if (ratingMatch) rating = parseFloat(ratingMatch[1]);
          if (reviewMatch) reviewCount = parseInt(reviewMatch[1].replace(',', ''));
        } else if (textContent) {
          const m = textContent.match(/^(\d+\.?\d*)\s*(?:stars?\s*\(([\d,]+)\s*reviews?\))?$/i);
          if (m) {
            rating = parseFloat(m[1]);
            if (m[2]) reviewCount = parseInt(m[2].replace(',', ''));
          }
        }
      }

      if (!rating) {
        const ratingTextEls = document.querySelectorAll('.XREkVe span, .qBF1Md, [class*="rating"]');
        for (const el of ratingTextEls) {
          const text = el.textContent.trim();
          const m = text.match(/^(\d+\.?\d*)\s*\((\d+,?\d*)\s*reviews?\)$/i);
          if (m) {
            rating = parseFloat(m[1]);
            reviewCount = parseInt(m[2].replace(',', ''));
            break;
          }
        }
      }

      if (!rating) {
        const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
        for (const script of jsonLdScripts) {
          try {
            const obj = JSON.parse(script.textContent);
            if (obj.aggregateRating) {
              rating = parseFloat(obj.aggregateRating.ratingValue);
              reviewCount = parseInt(obj.aggregateRating.reviewCount);
              break;
            }
            if (obj['@graph']) {
              for (const item of obj['@graph']) {
                if (item.aggregateRating) {
                  rating = parseFloat(item.aggregateRating.ratingValue);
                  reviewCount = parseInt(item.aggregateRating.reviewCount);
                  break;
                }
              }
              if (rating) break;
            }
          } catch (e) {}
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
    
    // Extract sample reviews if review tab/button is present
    if (data && data.reviewCount > 0) {
      data.reviews = await extractReviews(page);
    } else if (data) {
      data.reviews = [];
    }

    return data;
  } catch (error) {
    console.error('Extraction error:', error.message);
    return null;
  }
};

module.exports = {
  extractBusinessData
};
