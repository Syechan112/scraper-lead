const { hasOfficialWebsite, normalizePhone } = require('./normalizer');

const filterLeads = async (businesses, db = null) => {
  const filtered = [];
  
  for (const b of businesses) {
    if (!b || !b.phone) continue;
    
    const normalized = normalizePhone(b.phone);
    if (!normalized) continue;
    
    if (hasOfficialWebsite(b.website)) {
      continue;
    }
    
    if (db) {
      const exists = await checkLeadExists(db, normalized);
      if (exists) {
        console.log(`  ⚠ Duplicate skipped: ${b.name}`);
        continue;
      }
    }
    
    filtered.push({
      ...b,
      phoneNormalized: normalized,
      hasSocialMedia: b.website ? true : false,
      status: 'No Official Website'
    });
  }
  
  return filtered;
};

const checkLeadExists = (db, phoneNormalized) => {
  return new Promise((resolve) => {
    db.get(
      'SELECT id FROM leads WHERE phoneNormalized = ?',
      [phoneNormalized],
      (err, row) => {
        resolve(!err && row !== undefined);
      }
    );
  });
};

module.exports = {
  filterLeads
};
