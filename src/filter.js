const { hasOfficialWebsite, normalizePhone } = require('./normalizer');

const filterLeads = (businesses) => {
  return businesses
    .filter(b => {
      if (!b || !b.phone) return false;
      
      const normalized = normalizePhone(b.phone);
      if (!normalized) return false;
      
      if (hasOfficialWebsite(b.website)) {
        return false;
      }
      
      return true;
    })
    .map(b => ({
      ...b,
      phoneNormalized: normalizePhone(b.phone),
      hasSocialMedia: b.website ? true : false,
      status: 'No Official Website'
    }));
};

module.exports = {
  filterLeads
};
