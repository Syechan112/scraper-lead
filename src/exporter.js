const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const exportToCSV = (data, keyword) => {
  const outputDir = path.join(process.cwd(), 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const timestamp = new Date().toISOString().split('T')[0];
  const safeKeyword = keyword.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const filename = `leads_${safeKeyword}_${timestamp}.csv`;
  const filepath = path.join(outputDir, filename);
  
  if (data.length === 0) {
    console.log(`No data to export for: ${keyword}`);
    return null;
  }
  
  const headers = [
    'Name',
    'Category',
    'Address',
    'Phone Raw',
    'Phone WhatsApp',
    'Website',
    'Rating',
    'Review Count',
    'Google Maps URL',
    'Status'
  ];
  
  const csvRows = [headers.join(',')];
  
  data.forEach(item => {
    const row = [
      escapeCsv(item.name),
      escapeCsv(item.category),
      escapeCsv(item.address),
      escapeCsv(item.phone),
      escapeCsv(item.phoneNormalized),
      escapeCsv(item.website || ''),
      item.rating || '',
      item.reviewCount || '',
      escapeCsv(item.mapsUrl),
      escapeCsv(item.status)
    ];
    csvRows.push(row.join(','));
  });
  
  fs.writeFileSync(filepath, '\uFEFF' + csvRows.join('\n'), 'utf-8');
  console.log(`CSV exported: ${filepath}`);
  
  return filepath;
};

const exportToExcel = (data, keyword) => {
  const outputDir = path.join(process.cwd(), 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const timestamp = new Date().toISOString().split('T')[0];
  const safeKeyword = keyword.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const filename = `leads_${safeKeyword}_${timestamp}.xlsx`;
  const filepath = path.join(outputDir, filename);
  
  if (data.length === 0) {
    console.log(`No data to export for: ${keyword}`);
    return null;
  }
  
  const worksheetData = data.map(item => ({
    'Name': item.name,
    'Category': item.category,
    'Address': item.address,
    'Phone Raw': item.phone,
    'Phone WhatsApp': item.phoneNormalized,
    'Website': item.website || '',
    'Rating': item.rating,
    'Review Count': item.reviewCount,
    'Google Maps URL': item.mapsUrl,
    'Status': item.status
  }));
  
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(worksheetData);
  
  ws['!cols'] = [
    { wch: 30 },
    { wch: 20 },
    { wch: 40 },
    { wch: 20 },
    { wch: 18 },
    { wch: 35 },
    { wch: 8 },
    { wch: 12 },
    { wch: 50 },
    { wch: 20 }
  ];
  
  XLSX.utils.book_append_sheet(wb, ws, 'Leads');
  XLSX.writeFile(wb, filepath);
  
  console.log(`Excel exported: ${filepath}`);
  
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
  exportToExcel
};
