const normalizePhone = (rawPhone) => {
  if (!rawPhone) return null;
  
  let cleaned = rawPhone.replace(/[\s\-\(\)\.]/g, '');
  
  if (cleaned.startsWith('+62')) {
    cleaned = '62' + cleaned.substring(3);
  } else if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  } else if (cleaned.startsWith('62')) {
    // already correct format
  } else {
    cleaned = '62' + cleaned;
  }
  
  const phoneRegex = /^62\d{9,13}$/;
  if (!phoneRegex.test(cleaned)) {
    return null;
  }
  
  return cleaned;
};

const isSocialMediaUrl = (url) => {
  if (!url) return false;
  
  const socialPatterns = [
    'instagram.com',
    'facebook.com',
    'fb.com',
    'tiktok.com',
    'twitter.com',
    'x.com',
    'linkedin.com',
    'youtube.com',
    'wa.me',
    'whatsapp.com',
    'linktr.ee',
    'gofood.link',
    'grab.onelink.me',
    'tokopedia.com',
    'shopee.co.id',
    'gojek.com',
    'grability.com'
  ];
  
  const urlLower = url.toLowerCase();
  return socialPatterns.some(pattern => urlLower.includes(pattern));
};

const hasOfficialWebsite = (url) => {
  if (!url) return false;
  return !isSocialMediaUrl(url);
};

module.exports = {
  normalizePhone,
  isSocialMediaUrl,
  hasOfficialWebsite
};
