const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const { getTodayLocal } = require('./date-utils');

/**
 * Export to CSV with date-based folder structure
 * @param {Array} data - Lead objects
 * @param {string} keyword - Search keyword
 * @param {string} mode - 'ig_only' or 'all'
 */
const exportToCSV = (data, keyword, mode = 'ig_only') => {
  const today = getTodayLocal();
  const safeKeyword = keyword.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const outputDir = path.join(process.cwd(), 'output', today);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const filename = `leads_${safeKeyword}_${mode}_${today}.csv`;
  const filepath = path.join(outputDir, filename);

  if (data.length === 0) {
    console.log(`No data to export for: ${keyword}`);
    return null;
  }

  // Headers include Instagram column
  const headers = [
    'Name',
    'Category',
    'Address',
    'Phone Raw',
    'Phone WhatsApp',
    'Instagram',
    'Website',
    'Rating',
    'Review Count',
    'Reviews',
    'Google Maps URL',
    'Status',
  ];

  const csvRows = [headers.join(',')];

  data.forEach(item => {
    const row = [
      escapeCsv(item.name),
      escapeCsv(item.category || item.searchCategory || ''),
      escapeCsv(item.address),
      escapeCsv(item.phone),
      escapeCsv(item.phoneNormalized),
      escapeCsv(item.instagram || ''),
      escapeCsv(item.website || ''),
      item.rating || '',
      item.reviewCount || '',
      item.reviews ? JSON.stringify(item.reviews) : '',
      escapeCsv(item.mapsUrl),
      escapeCsv(item.status),
    ];
    csvRows.push(row.join(','));
  });

  fs.writeFileSync(filepath, '\uFEFF' + csvRows.join('\n'), 'utf-8');
  console.log(`✅ CSV exported: ${filepath}`);

  return filepath;
};

/**
 * Export to Excel with date-based folder structure
 * @param {Array} data - Lead objects
 * @param {string} keyword - Search keyword
 * @param {string} mode - 'ig_only' or 'all'
 */
const exportToExcel = (data, keyword, mode = 'ig_only') => {
  const today = getTodayLocal();
  const safeKeyword = keyword.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const outputDir = path.join(process.cwd(), 'output', today);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const filename = `leads_${safeKeyword}_${mode}_${today}.xlsx`;
  const filepath = path.join(outputDir, filename);

  if (data.length === 0) {
    console.log(`No data to export for: ${keyword}`);
    return null;
  }

  const worksheetData = data.map(item => ({
    'Name': item.name,
    'Category': item.category || item.searchCategory || '',
    'Address': item.address,
    'Phone Raw': item.phone,
    'Phone WhatsApp': item.phoneNormalized,
    'Instagram': item.instagram || '',
    'Website': item.website || '',
    'Rating': item.rating,
    'Review Count': item.reviewCount,
    'Reviews': item.reviews ? JSON.stringify(item.reviews) : '',
    'Google Maps URL': item.mapsUrl,
    'Status': item.status,
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(worksheetData);

  ws['!cols'] = [
    { wch: 30 },
    { wch: 20 },
    { wch: 40 },
    { wch: 20 },
    { wch: 18 },
    { wch: 25 },
    { wch: 35 },
    { wch: 8 },
    { wch: 12 },
    { wch: 80 },
    { wch: 50 },
    { wch: 20 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Leads');
  XLSX.writeFile(wb, filepath);

  console.log(`✅ Excel exported: ${filepath}`);

  return filepath;
};

function escapeCsv(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

module.exports = {
  exportToCSV,
  exportToExcel,
};