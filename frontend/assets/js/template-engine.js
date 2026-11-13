// Template Engine Module
// Pure message generation logic - no DOM calls

import { escapeRegExp } from './utils.js';

/**
 * Replace [Tag] placeholders in template with lead data values.
 *
 * @param {Object} leadData   - Key/value row from the parsed CSV.
 * @param {string} template   - Template string with [Header] tags.
 * @param {string[]} headers  - Array of CSV header names.
 * @returns {string}          - Rendered message.
 */
function generateMessage(leadData, template, headers) {
  if (!template) return '';
  let msg = template;

  headers.forEach(header => {
    const regex = new RegExp(`\\[${escapeRegExp(header)}\\]`, 'gi');
    const val = leadData[header] != null ? String(leadData[header]).trim() : '';
    msg = msg.replace(regex, val);
  });

  // Remove unresolved tags or use fallback after "|"
  msg = msg.replace(/\[([^\]]+)\]/g, (_match, p1) => {
    if (p1.includes('|')) {
      return p1.split('|')[1] || '';
    }
    return '';
  });

  return msg.trim();
}

export { generateMessage };