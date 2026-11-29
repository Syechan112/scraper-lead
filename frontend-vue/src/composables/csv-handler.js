import { state, SAMPLE_CSV_DATA } from './state.js';
import { showToast, copyToClipboard, escapeHtml } from './utils.js';
import { generateMessage } from './template-engine.js';

const PapaParse = window.Papa;

const handleFileUpload = (file) => {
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
};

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
  state.headers.value = fields || Object.keys(data[0] || {});
  state.leads.value = data.map((row, idx) => ({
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

  if (!state.headers.value.length) {
    container.innerHTML = '<span class="text-[11px] text-zinc-400 italic">Upload CSV untuk melihat variabel tag</span>';
    return;
  }

  state.headers.value.forEach(header => {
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
  state.template.value = textarea.value;
  textarea.focus();
  textarea.selectionStart = textarea.selectionEnd = start + tag.length;

  document.getElementById('template-preset').value = 'preset_custom';
  renderLeads();
}

function generateAllMessages() {
  if (!state.leads.value.length) return;

  state.leads.value.forEach(lead => {
    lead.generatedMessage = generateMessage(lead.data, state.template.value, state.headers.value);
  });

  renderLeads();
  updateStats();
}

function renderLeads() {
  return state.leads.value;
}

function findHeader(regex) {
  return state.headers.value.find(h => regex.test(h)) || '';
}

function updateStats() {
  const total = state.leads.value.length;
  const generated = state.leads.value.filter(l => l.generatedMessage && l.generatedMessage.length > 0).length;
  const sent = state.leads.value.filter(l => l.status === 'sent').length;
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

export {
  handleFileUpload,
  loadSampleData,
  processParsedData,
  renderLeads,
  updateStats,
  renderVariableChips,
  insertVariableToTemplate,
  generateAllMessages,
  findHeader,
  generateMessage,
};