// Outreach Studio Application
// Main coordinator module - imports all other modules

import { state, resetState, PRESETS, PRESET_LABELS, SAMPLE_CSV_DATA } from './state.js';
import { escapeHtml, copyToClipboard, showToast } from './utils.js';
import { generateMessage } from './template-engine.js';
import { handleFileUpload as csvHandleFileUpload, loadSampleData as csvLoadSampleData, processParsedData, generateAllMessages as csvGenerateAllMessages, renderLeads as csvRenderLeads, updateStats as csvUpdateStats } from './csv-handler.js';

// Make key functions available globally for index.html
window.copyToClipboard = copyToClipboard;
window.escapeHtml = escapeHtml;

function initApp() {
  // Initialize template before loading leads.
  state.template = PRESETS.preset_1;
  const templateTextarea = document.getElementById('template-text');
  if (templateTextarea) templateTextarea.value = state.template;

  // Setup core event handlers before initial render.
  setupEventHandlers();

  // Load sample data by default.
  csvLoadSampleData();
}

function setupEventHandlers() {
  // Template handling
  const templateTextarea = document.getElementById('template-text');
  const btnClearTemplate = document.getElementById('btn-clear-template');
  const btnGenerateAll = document.getElementById('btn-generate-all');
  const btnCopyAll = document.getElementById('btn-copy-all');
  const btnExportCSV = document.getElementById('btn-export-csv');
  const btnLoadSample = document.getElementById('btn-load-sample');
  
  // Template input
  if (templateTextarea) {
    templateTextarea.addEventListener('input', () => {
      state.template = templateTextarea.value;
      csvRenderLeads();
    });
  }

  // Clear template
  if (btnClearTemplate) {
    btnClearTemplate.addEventListener('click', () => {
      if (templateTextarea) {
        templateTextarea.value = '';
        state.template = '';
        csvRenderLeads();
      }
    });
  }

  // Generate all
  if (btnGenerateAll) {
    btnGenerateAll.addEventListener('click', () => {
      csvGenerateAllMessages();
    });
  }

  // Copy all
  if (btnCopyAll) {
    btnCopyAll.addEventListener('click', () => {
      copyAllMessages();
    });
  }

  // Export CSV
  if (btnExportCSV) {
    btnExportCSV.addEventListener('click', () => {
      exportToCSV();
    });
  }

  // Load sample
  if (btnLoadSample) {
    btnLoadSample.addEventListener('click', () => {
      csvLoadSampleData();
    });
  }

  // Preset dropdown (handled by template-engine)
  const presetSelect = document.getElementById('template-preset');
  if (presetSelect) {
    presetSelect.addEventListener('change', () => {
      const val = presetSelect.value;
      state.selectedPreset = val;
      const templateTextarea = document.getElementById('template-text');
      
      if (val !== 'preset_custom' && PRESETS[val]) {
        templateTextarea.value = PRESETS[val];
        state.template = PRESETS[val];
        csvRenderLeads();
      }
    });
  }

  // File upload
  setupFileUpload();

  // AI Modal
  setupAIModal();

  // Search and filter
  setupSearchFilter();
}

function setupFileUpload() {
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('csv-file-input');

  if (!dropZone || !fileInput) return;

  dropZone.addEventListener('click', () => fileInput.click());

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('border-zinc-400', 'bg-zinc-100');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('border-zinc-400', 'bg-zinc-100');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-zinc-400', 'bg-zinc-100');
    if (e.dataTransfer.files.length) {
      csvHandleFileUpload(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
      csvHandleFileUpload(e.target.files[0]);
    }
  });
}

function setupAIModal() {
  const btnAIEnhance = document.getElementById('btn-ai-enhance');
  const btnCloseModal = document.getElementById('btn-close-ai-modal');
  const btnCancelAI = document.getElementById('btn-cancel-ai');

  if (btnAIEnhance) {
    btnAIEnhance.addEventListener('click', () => {
      if (!state.leads.length) {
        showToast('Upload CSV or load sample data first', 'warning');
        return;
      }
      document.getElementById('ai-modal').classList.remove('hidden');
    });
  }

  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', () => {
      document.getElementById('ai-modal').classList.add('hidden');
    });
  }

  if (btnCancelAI) {
    btnCancelAI.addEventListener('click', () => {
      document.getElementById('ai-modal').classList.add('hidden');
    });
  }
}

function setupSearchFilter() {
  const searchInput = document.getElementById('search-input');
  const filterStatus = document.getElementById('filter-status');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      csvRenderLeads();
    });
  }

  if (filterStatus) {
    filterStatus.addEventListener('input', () => {
      csvRenderLeads();
    });

    const filterContainer = document.getElementById('filter-pill-container');
    const filterButtons = filterContainer.querySelectorAll('.filter-pill-btn');
    
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filterValue = btn.dataset.filter;
        filterStatus.value = filterValue;
        syncFilterButtons(filterValue);
        csvRenderLeads();
      });
    });
  }
}

function syncFilterButtons(value) {
  const filterButtons = document.querySelectorAll('.filter-pill-btn');
  filterButtons.forEach(btn => {
    const isActive = btn.dataset.filter === value;
    if (isActive) {
      btn.classList.remove('text-zinc-500', 'shadow-xs');
      btn.classList.add('bg-indigo-600', 'text-white', 'shadow-md');
    } else {
      btn.classList.remove('bg-indigo-600', 'text-white', 'shadow-md');
      btn.classList.add('text-zinc-500', 'shadow-xs');
    }
  });
}

function copyAllMessages() {
  if (!state.leads.length) {
    showToast('Belum ada pesan untuk disalin.', 'warning');
    return;
  }

  const allTexts = state.leads
    .map((lead, i) => `--- PESAN #${i + 1} (${lead.data.name || 'Usaha'}) ---\n${lead.generatedMessage}`)
    .join('\n\n===========================\n\n');

  copyToClipboard(allTexts);
  showToast('Semua pesan berhasil disalin ke clipboard', 'success');
}

function exportToCSV() {
  if (!state.leads.length) {
    showToast('Tidak ada data untuk diekspor.', 'warning');
    return;
  }

  const exportData = state.leads.map(lead => ({
    ...lead.data,
    'Pesan_Outreach_Generated': lead.generatedMessage,
    'Status_Kirim': lead.status === 'sent' ? 'Sudah Dikirim' : 'Belum Dikirim',
  }));

  const csv = PapaParse.unparse(exportData);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `outreach_results_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('File CSV berhasil didownload', 'success');
}

export { initApp };