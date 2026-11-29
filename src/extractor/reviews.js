const { sleep } = require('./sleep');

const extractReviews = async (page, maxReviews = 5) => {
  try {
    // Check if review tab exists and click it to open reviews feed
    const reviewsTab = await page.$('button[role="tab"][aria-label*="Reviews"], button[role="tab"][aria-label*="Ulasan"], button[data-tab-index="1"]');
    if (reviewsTab) {
      await reviewsTab.click();
      await sleep(1500);
    }

    // Scroll review panel slightly to load dynamic cards
    await page.evaluate(() => {
      const scrollable = document.querySelector('div.m6QErb.DxyBCb.kA9KIf.dS8AEf') ||
                         document.querySelector('div[role="region"]') ||
                         document.querySelector('.m6QErb');
      if (scrollable) scrollable.scrollTop += 500;
    });
    await sleep(1000);

    // Extract individual review cards
    const reviews = await page.evaluate((limit) => {
      const cards = document.querySelectorAll('div.jftiEf, div[data-review-id]');
      const collected = [];

      for (const card of cards) {
        if (collected.length >= limit) break;

        // Author
        const authorEl = card.querySelector('.d4r55') || card.querySelector('button.WEBjve');
        const author = authorEl ? authorEl.textContent.trim() : 'Anonymous';

        // Star rating
        let starRating = null;
        const starEl = card.querySelector('span.kvMYJc') || card.querySelector('[aria-label*="stars"], [aria-label*="bintang"]');
        if (starEl) {
          const label = starEl.getAttribute('aria-label') || '';
          const match = label.match(/(\d+)/);
          if (match) starRating = parseInt(match[1]);
        }

        // Review text - click "More" button if truncated
        const moreBtn = card.querySelector('button.w8nwRe');
        if (moreBtn) moreBtn.click();

        const textEl = card.querySelector('.wiI7pd') || card.querySelector('.MyEned');
        const text = textEl ? textEl.textContent.trim() : '';

        // Date
        const dateEl = card.querySelector('.rsqaWe');
        const date = dateEl ? dateEl.textContent.trim() : '';

        collected.push({
          rating: starRating,
          author,
          text,
          date
        });
      }

      return collected;
    }, maxReviews);

    return reviews;
  } catch (err) {
    return [];
  }
};

module.exports = {
  extractReviews
};
