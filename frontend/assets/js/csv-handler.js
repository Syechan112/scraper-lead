// CSV Handling Module
// Handles CSV parsing, data processing, lead rendering

import { state, SAMPLE_CSV_DATA } from './state.js';
import { showToast, copyToClipboard, escapeHtml } from './utils.js';
import { generateMessage } from './template-engine.js';

const PapaParse = window.Papa;

function handleFileUpload(file) {
  if (!file.name.toLowerCase().endsWith('.csv')) {
    showToast('Mohon gunakan file berformat .csv', 'error');
    return false;
  }

  const reader = new FileReader();
  
  reader.onload = function (e) {
    try {
      const text = e.target.result;
      const results = PapaParse.parse(text, {
        header: true,
        skipEmptyLines: true,
        encoding: 'UTF-8',
        dynamicTyping: true,
      });
      
      if (!results.data || !results.data.length) {
        showToast('File CSV tidak memiliki data.', 'error');
        return false;
      }
      
      processParsedData(results.data, results.meta.fields, file.name);
    } catch (error) {
      showToast('Gagal membaca file CSV: ' + error.message, 'error');
      return false;
    }
  };
  
  reader.onerror = function () {
    showToast('Gagal membaca file.', 'error');
  };
  
  reader.readAsText(file);
  return true;
}

function loadSampleData() {
  const results = PapaParse.parse(SAMPLE_CSV_DATA, {
    header: true,
    skipEmptyLines: true,
    encoding: 'UTF-8',
    dynamicTyping: true,
  });
  
  processParsedData(results.data, results.meta.fields, 'sample.csv');
  showToast('Data sampel berhasil dimuat', 'success');
}

function processParsedData(data, fields, fileName) {
  state.headers = fields || Object.keys(data[0] || {});
  state.leads = data.map((row, idx) => ({
    id: idx + 1,
    data: row,
    generatedMessage: '',
    status: 'pending',
  }));
  
  document.getElementById('csv-filename').textContent = fileName;
  document.getElementById('btn-export-csv').disabled = false;
  
  renderVariableChips();
  generateAllMessages();
}

function renderVariableChips() {
  const container = document.getElementById('variable-chips');
  if (!container) return;
  
  container.innerHTML = '';
  
  if (!state.headers.length) {
    container.innerHTML = '<span class="text-[11px] text-zinc-400 italic">Upload CSV untuk melihat variabel tag</span>';
    return;
  }
  
  state.headers.forEach(header => {
    const btn = document.createElement('button');
    btn.className = 'px-2 py-0.5 text-[11px] bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200 rounded transition font-mono flex items-center gap-1 shadow-2xs';
    btn.innerHTML = `<span class="text-zinc-400 text-[10px]">+</span> [${header}]`;
    btn.addEventListener('click', () => insertVariableToTemplate(header));
    container.appendChild(btn);
  });
}

function insertVariableToTemplate(varName) {
  const textarea = document.getElementById('template-text');
  if (!textarea) return;
  
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const tag = `[${varName}]`;
  
  textarea.value = textarea.value.substring(0, start) + tag + textarea.value.substring(end);
  state.template = textarea.value;
  textarea.focus();
  textarea.selectionStart = textarea.selectionEnd = start + tag.length;
  
  document.getElementById('template-preset').value = 'preset_custom';
  renderLeads();
}

function generateAllMessages() {
  if (!state.leads.length) return;
  
  state.leads.forEach(lead => {
    lead.generatedMessage = generateMessage(lead.data, state.template, state.headers);
  });
  
  renderLeads();
  updateStats();
}

function renderLeads() {
  const container = document.getElementById('leads-list-container');
  const emptyState = document.getElementById('empty-state');
  const searchQuery = document.getElementById('search-input') ? document.getElementById('search-input').value.toLowerCase().trim() : '';
  const filterStatus = document.getElementById('filter-status') ? document.getElementById('filter-status').value : 'all';
  
  if (!state.leads.length) {
    if (container) container.innerHTML = '';
    if (emptyState && container) {
      container.appendChild(emptyState);
    }
    return;
  }
  
  const filtered = state.leads.filter(lead => {
    if (filterStatus !== 'all' && lead.status !== filterStatus) return false;
    if (searchQuery) {
      const rowValues = Object.values(lead.data).join(' ').toLowerCase();
      return rowValues.includes(searchQuery);
    }
    return true;
  });
  
  if (!filtered.length) {
    container.innerHTML = `
      <div class="soft-card p-6 text-center rounded-xl text-zinc-500 text-xs">
        Tidak ada prospek yang cocok dengan pencarian atau filter status.
      </div>`;
    return;
  }
  
  container.innerHTML = '';
  
  filtered.forEach((lead) => {
    const messageText = generateMessage(lead.data, state.template, state.headers);
    lead.generatedMessage = messageText;
    
    const phoneKey = findHeader(/phone|hp|whatsapp|wa|telepon|no/i);
    const nameKey = findHeader(/nama|owner|contact|person/i);
    const businessKey = findHeader(/bisnis|usaha|brand|perusahaan|instagram/i);
    
    const phoneVal = lead.data[phoneKey] ? String(lead.data[phoneKey]).replace(/[^0-9]/g, '') : '';
    const nameVal = lead.data[nameKey] || 'Klien';
    const businessVal = lead.data[businessKey] || 'Usaha';
    
    let formattedPhone = phoneVal;
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '62' + formattedPhone.slice(1);
    }
    const waUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(messageText)}`
      : '#';
    
    const card = document.createElement('div');
    card.className = `soft-card rounded-xl p-4 transition ${lead.status === 'sent' ? 'bg-zinc-50/70 border-zinc-200' : 'bg-white'}`;
    
    card.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2 border-b border-zinc-100">
        <div class="flex items-center space-x-2">
          <span class="w-6 h-6 rounded bg-zinc-100 text-zinc-600 font-bold text-[11px] flex items-center justify-center border border-zinc-200">#${lead.id}</span>
          <div>
            <h4 class="text-xs font-semibold text-zinc-900">${escapeHtml(nameVal)} <span class="font-normal text-zinc-500">(${escapeHtml(businessVal)})</span></h4>
            <p class="text-[11px] text-zinc-400">${phoneVal ? 'WA: ' + phoneVal : 'No HP tidak ditemukan'}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <span class="px-2 py-0.5 text-[10px] rounded font-medium ${lead.status === 'sent' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-zinc-100 text-zinc-600'}">
            ${lead.status === 'sent' ? 'Selesai' : 'Pending'}
          </span>
          <button class="btn-toggle-status text-xs px-2 py-1 bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-600 rounded transition" title="Ubah status">
            <i class="fa-solid ${lead.status === 'sent' ? 'fa-rotate-left' : 'fa-check'} text-[10px]"></i>
          </button>
        </div>
      </div>
      <div class="bg-zinc-50 rounded-lg p-3 text-xs text-zinc-700 font-mono leading-relaxed whitespace-pre-wrap border border-zinc-200/80 max-h-44 overflow-y-auto mb-3 select-all">
        ${escapeHtml(messageText)}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="text-[11px] text-zinc-400 flex items-center gap-1">
          <span>${lead.data['Niche/Kategori'] || lead.data['Kota'] || 'Data Lead'}</span>
        </div>
        <div class="flex items-center space-x-2">
          <button class="btn-copy-lead text-xs px-2.5 py-1.5 bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-300 rounded-lg transition flex items-center gap-1.5 shadow-2xs">
            <i class="fa-regular fa-copy text-zinc-500 text-[11px]"></i>
            <span>Salin Teks</span>
          </button>
          ${formattedPhone
            ? `<a href="${waUrl}" target="_blank" class="btn-wa-direct text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition flex items-center gap-1.5 shadow-2xs">
                <i class="fa-brands fa-whatsapp text-xs"></i>
                <span>Kirim WhatsApp</span>
              </a>`
            : `<button disabled class="text-xs px-2.5 py-1.5 bg-zinc-100 text-zinc-400 rounded-lg cursor-not-allowed">No WA Kosong</button>`
          }
        </div>
      </div>`;
    
    card.querySelector('.btn-copy-lead').addEventListener('click', () => {
      copyToClipboard(messageText);
      showToast(`Pesan untuk ${nameVal} telah disalin`, 'success');
    });
    
    card.querySelector('.btn-toggle-status').addEventListener('click', () => {
      lead.status = lead.status === 'sent' ? 'pending' : 'sent';
      renderLeads();
      updateStats();
    });
    
    const waLink = card.querySelector('.btn-wa-direct');
    if (waLink) {
      waLink.addEventListener('click', () => {
        lead.status = 'sent';
        updateStats();
        setTimeout(renderLeads, 800);
      });
    }
    
    container.appendChild(card);
  });
}

function updateStats() {
  const total = state.leads.length;
  const generated = state.leads.filter(l => l.generatedMessage && l.generatedMessage.length > 0).length;
  const sent = state.leads.filter(l => l.status === 'sent').length;
  const progress = total > 0 ? Math.round((sent / total) * 100) : 0;
  
  const setEl = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  
  setEl('stat-total', total);
  setEl('stat-generated', generated);
  setEl('stat-sent', sent);
  setEl('stat-progress', `${progress}%`);
}

function findHeader(regex) {
  return state.headers.find(h => regex.test(h)) || '';
}

export {
  handleFileUpload,
  loadSampleData,
  processParsedData,
  renderLeads,
  updateStats,
  renderVariableChips,
  insertVariableToTemplate,
  generateAllMessages,
};