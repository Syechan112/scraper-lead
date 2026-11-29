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

module.exports = {
  randomDelay,
  scrollToLoadAll
};
