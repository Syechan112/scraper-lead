const { hasOfficialWebsite, normalizePhone } = require('./normalizer');

/**
 * Filter leads with two modes:
 * - 'ig_only' (default): Only leads with Instagram AND no official website
 * - 'all': All leads that have WhatsApp (regardless of Instagram or website)
 */
const filterLeads = async (businesses, db = null, mode = 'ig_only') => {
  const filtered = [];

  for (const b of businesses) {
    if (!b) {
      console.log('  ⚠ Lead skipped: empty business data');
      continue;
    }
    if (!b.phone) {
      console.log(`  ⚠ Lead skipped: no phone - ${b.name || 'unknown'}`);
      continue;
    }

    const normalized = normalizePhone(b.phone);
    if (!normalized) {
      console.log(`  ⚠ Lead skipped: invalid phone - ${b.name || 'unknown'} (${b.phone})`);
      continue;
    }

    // Mode 'ig_only': Instagram exists AND no official website
    if (mode === 'ig_only') {
      if (hasOfficialWebsite(b.website)) continue;
      if (!b.instagram) continue;
    }
    // Mode 'all': Include all leads with WhatsApp
    // (no additional filtering)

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
      hasSocialMedia: b.instagram ? true : false,
      status: mode === 'ig_only' ? 'No Official Website' : 'All Leads',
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