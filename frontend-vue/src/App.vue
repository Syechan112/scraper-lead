<template>
  <div class="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-zinc-100 font-sans">
    <!-- Toast Container -->
    <div id="toast-container" class="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

    <!-- Header -->
    <header class="sticky top-0 z-40 backdrop-blur-xl bg-zinc-950/80 border-b border-zinc-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-lime-400 to-emerald-600 text-white flex items-center justify-center text-sm font-bold shadow-lg"><i class="fa-solid fa-paper-plane text-xs"></i></div>
          <div><h1 class="font-semibold text-sm text-zinc-100 tracking-tight">Outreach Studio</h1><p class="text-[11px] text-zinc-400 mt-0.5">Generator Pesan Outreach & Personalization CSV</p></div>
        </div>
        <div class="flex items-center space-x-2">
          <button @click="loadLeadsFromDatabase" class="small-btn"><i class="fa-solid fa-database"></i> Muat dari Database</button>
          <button @click="loadSampleData" class="small-btn"><i class="fa-solid fa-vial"></i> Muat Data Sampel</button>
          <button :disabled="!hasLeads" @click="exportToCSV" class="primary-btn"><i class="fa-solid fa-download"></i> Ekspor CSV Hasil</button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <!-- Stats Dashboard -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="panel p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="caption">Total Prospek</p>
              <h3 class="text-xl font-bold mt-0.5 text-zinc-100">{{ stats.total }}</h3>
            </div>
            <div class="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-400 flex items-center justify-center text-xs">
              <i class="fa-solid fa-users"></i>
            </div>
          </div>
        </div>
        
        <div class="panel p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="caption">Pesan Dihasilkan</p>
              <h3 class="text-xl font-bold mt-0.5 text-zinc-100">{{ stats.generated }}</h3>
            </div>
            <div class="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-400 flex items-center justify-center text-xs">
              <i class="fa-regular fa-message"></i>
            </div>
          </div>
        </div>
        
        <div class="panel p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="caption">Sudah Dikirim (WA)</p>
              <h3 class="text-xl font-bold mt-0.5 text-emerald-500">{{ stats.sent }}</h3>
            </div>
            <div class="w-8 h-8 rounded-lg bg-emerald-900/30 text-emerald-400 flex items-center justify-center text-xs">
              <i class="fa-brands fa-whatsapp"></i>
            </div>
          </div>
        </div>
        
        <div class="panel p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="caption">Progres Terkirim</p>
              <h3 class="text-xl font-bold mt-0.5 text-zinc-100">{{ stats.progress }}%</h3>
            </div>
            <div class="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-400 flex items-center justify-center text-xs">
              <i class="fa-solid fa-chart-line"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Grid Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left Column -->
        <div class="lg:col-span-5 space-y-5">
          <!-- Upload Card -->
          <section class="panel p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="section-title"><span class="step">1</span>Upload File CSV Prospek</h2>
              <span v-if="fileName" class="text-[11px] font-medium text-emerald-500 truncate max-w-[140px]">{{ fileName }}</span>
            </div>
            <div 
              @click="triggerFileInput" 
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleDrop"
              :class="{ 'border-emerald-600 bg-emerald-900/10': isDragging }"
              class="border-2 border-dashed border-zinc-700 hover:border-emerald-600/50 rounded-lg p-5 text-center transition cursor-pointer"
            >
              <input ref="csvFileInput" type="file" accept=".csv" class="hidden" @change="onFileChange" />
              <div class="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 flex items-center justify-center mx-auto mb-2"><i class="fa-solid fa-upload text-xs"></i></div>
              <p class="text-xs font-medium text-zinc-300">Klik atau tarik file CSV ke sini</p>
              <p class="text-[11px] text-zinc-500 mt-0.5">Format: CSV (Header: Nama, Nama Bisnis, No WhatsApp, dll)</p>
            </div>
            <div>
              <p class="caption mb-1.5">Tag Variabel Terdeteksi:</p>
              <div class="flex flex-wrap gap-1.5 min-h-[34px] p-2 bg-zinc-950/50 rounded-lg border border-zinc-800">
                <button v-for="header in headers" :key="header" @click="insertVariable(header)" class="tag">+ [{{ header }}]</button>
                <span v-if="!headers.length" class="caption italic">Upload CSV untuk melihat variabel tag</span>
              </div>
            </div>
          </section>

          <!-- Template Card -->
          <section class="panel p-4 space-y-3.5">
            <div class="flex items-center justify-between">
              <h2 class="section-title"><span class="step">2</span>Atur Template Pesan</h2>
              <button @click="showAIModal = true" class="small-btn"><i class="fa-solid fa-sliders"></i> Gaya Pesan</button>
            </div>
            
            <!-- Custom Dropdown for Presets -->
            <div class="relative">
              <label class="caption block mb-1.5">Pilih Preset Pendekatan</label>
              <button @click="presetOpen = !presetOpen" class="custom-select">
                <span>{{ PRESET_LABELS[selectedPreset] || 'Pilih preset...' }}</span>
                <i :class="['fa-solid fa-chevron-down', { 'rotate-180': presetOpen }]" class="transition-transform duration-200"></i>
              </button>
              <div v-if="presetOpen" class="dropdown" @click.away="presetOpen = false">
                <button v-for="(label, key) in PRESET_LABELS" :key="key" @click="selectPreset(key)" class="dropdown-item">
                  {{ label }}
                  <i v-if="key === selectedPreset" class="fa-solid fa-check text-emerald-400"></i>
                </button>
              </div>
            </div>

            <div>
              <label class="caption block mb-1">Format Pesan Master:</label>
              <textarea 
                v-model="template" 
                @input="generateAllMessages"
                rows="11" 
                class="textarea"
                placeholder="Tuliskan format pesan outreach Anda di sini..."
              ></textarea>
              <p class="text-[10px] text-zinc-600 text-right mt-1">{{ template.length }} karakter</p>
            </div>

            <div class="flex items-center justify-between">
              <button @click="clearTemplate" class="text-xs text-zinc-500 hover:text-zinc-300">
                <i class="fa-regular fa-trash-can mr-1"></i>Kosongkan
              </button>
              <button @click="generateAllMessages" class="primary-btn">
                <i class="fa-solid fa-arrows-rotate"></i>Generate Semua Pesan
              </button>
            </div>
          </section>
        </div>

        <!-- Right Column -->
        <div class="lg:col-span-7 space-y-3.5">
          <!-- Table/Card Toggle & View Mode -->
          <div class="flex items-center justify-between panel p-2 px-3">
            <span class="text-xs font-semibold text-zinc-300">Tampilan Data Leads</span>
            <div class="flex items-center gap-1 bg-zinc-950/60 p-1 rounded-lg border border-zinc-800 text-xs">
              <button 
                @click="viewMode = 'table'" 
                :class="{ 'bg-emerald-600 text-white': viewMode === 'table', 'text-zinc-400': viewMode !== 'table' }"
                class="px-2.5 py-1 rounded transition"
              >
                <i class="fa-solid fa-table-list mr-1"></i>Tabel DB
              </button>
              <button 
                @click="viewMode = 'card'" 
                :class="{ 'bg-emerald-600 text-white': viewMode === 'card', 'text-zinc-400': viewMode !== 'card' }"
                class="px-2.5 py-1 rounded transition"
              >
                <i class="fa-solid fa-address-card mr-1"></i>Kartu Outreach
              </button>
            </div>
          </div>

          <!-- Toolbar -->
          <section class="panel p-3 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div class="relative w-full sm:w-60">
              <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-xs"></i>
              <input 
                v-model="searchQuery" 
                class="search-input" 
                placeholder="Cari nama, usaha, hp..." 
              />
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
              <div class="inline-flex bg-zinc-950/50 p-0.5 rounded-xl border border-zinc-700 text-xs">
                <button 
                  v-for="filter in filters" 
                  :key="filter.key" 
                  @click="filterStatus = filter.key"
                  :class="{ 'bg-emerald-600 text-white': filterStatus === filter.key, 'text-zinc-400': filterStatus !== filter.key }"
                  class="filter-btn"
                >
                  {{ filter.label }}
                </button>
              </div>
              <button @click="copyAllMessages" class="small-btn">
                <i class="fa-regular fa-copy"></i> Salin Semua
              </button>
            </div>
          </section>

          <!-- Table View -->
          <div v-if="viewMode === 'table'" class="panel overflow-hidden">
            <div class="overflow-x-auto max-h-[680px]">
              <table class="w-full text-left text-xs border-collapse">
                <thead class="sticky top-0 bg-zinc-900 border-b border-zinc-700 z-10 text-zinc-300">
                  <tr>
                    <th class="p-3 font-semibold">ID</th>
                    <th class="p-3 font-semibold">Nama Usaha</th>
                    <th class="p-3 font-semibold">Kategori</th>
                    <th class="p-3 font-semibold">No HP / WA</th>
                    <th class="p-3 font-semibold">Alamat</th>
                    <th class="p-3 font-semibold">Website</th>
                    <th class="p-3 font-semibold text-center">Status</th>
                    <th class="p-3 font-semibold text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-zinc-800/60">
                  <tr v-if="!filteredLeads.length">
                    <td colspan="8" class="p-8 text-center text-zinc-500">
                      Belum ada data leads. Klik <strong class="text-zinc-400">Muat dari Database</strong> atau upload file.
                    </td>
                  </tr>
                  <tr v-for="lead in filteredLeads" :key="lead.id" class="hover:bg-zinc-800/40 transition">
                    <td class="p-3 font-mono text-zinc-400">#{{ lead.id }}</td>
                    <td class="p-3 font-medium text-zinc-200">
                      <div>{{ getLeadName(lead) }}</div>
                      <a v-if="lead.data.mapsUrl" :href="lead.data.mapsUrl" target="_blank" class="text-[10px] text-emerald-500 hover:underline">
                        <i class="fa-solid fa-map-location-dot"></i> Buka Maps
                      </a>
                    </td>
                    <td class="p-3 text-zinc-400">{{ lead.data.category || '-' }}</td>
                    <td class="p-3 font-mono text-zinc-300">{{ getLeadPhone(lead) || '-' }}</td>
                    <td class="p-3 text-zinc-400 max-w-[180px] truncate" :title="lead.data.address">{{ lead.data.address || '-' }}</td>
                    <td class="p-3">
                      <a v-if="lead.data.website" :href="lead.data.website" target="_blank" class="text-emerald-400 hover:underline max-w-[120px] truncate block" :title="lead.data.website">
                        {{ lead.data.website }}
                      </a>
                      <span v-else class="text-zinc-600">-</span>
                    </td>
                    <td class="p-3 text-center">
                      <span class="px-2 py-0.5 text-[10px] rounded font-medium" :class="lead.status === 'sent' ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-800' : 'bg-zinc-800 text-zinc-400'">
                        {{ lead.status === 'sent' ? 'Terkirim' : 'Pending' }}
                      </span>
                    </td>
                    <td class="p-3 text-center whitespace-nowrap space-x-1">
                      <button @click="copyMessage(lead)" class="small-icon" title="Salin Pesan">
                        <i class="fa-regular fa-copy"></i>
                      </button>
                      <a v-if="getLeadPhone(lead)" :href="getWhatsAppUrl(getLeadPhone(lead), lead.generatedMessage)" target="_blank" @click="markSent(lead)" class="wa-btn text-[11px] py-1 px-2" title="Kirim WhatsApp">
                        <i class="fa-brands fa-whatsapp"></i>
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Leads List -->
          <div class="space-y-3 max-h-[720px] overflow-y-auto pr-1">
            <div v-if="!filteredLeads.length" class="panel p-10 text-center">
              <div class="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto text-zinc-500 text-lg">
                <i class="fa-regular fa-folder-open"></i>
              </div>
              <h3 class="text-xs font-semibold text-zinc-300 mt-3">Belum Ada Data Terload</h3>
              <p class="text-xs text-zinc-500 max-w-sm mx-auto mt-2">
                Upload file CSV atau klik <strong class="text-zinc-400">Muat Data Sampel</strong>.
              </p>
            </div>
            
            <!-- Simplified Lead Cards -->
            <div v-else class="space-y-3">
              <div v-for="lead in filteredLeads" :key="lead.id" class="panel p-4">
                <div class="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-zinc-800">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-6 rounded bg-zinc-800 text-zinc-400 font-bold text-[11px] flex items-center justify-center">#{{ lead.id }}</span>
                    <div>
                      <h4 class="text-xs font-semibold text-zinc-200">{{ getLeadName(lead) }}</h4>
                      <p class="text-[11px] text-zinc-500">{{ getLeadPhone(lead) || 'No WA kosong' }}</p>
                    </div>
                  </div>
                  <span class="px-2 py-0.5 text-[10px] rounded font-medium" :class="lead.status === 'sent' ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-800' : 'bg-zinc-800 text-zinc-400'">
                    {{ lead.status === 'sent' ? 'Selesai' : 'Pending' }}
                  </span>
                </div>
                <div class="message-box">{{ lead.generatedMessage }}</div>
                <div class="flex justify-end gap-2">
                  <button @click="copyMessage(lead)" class="small-btn">
                    <i class="fa-regular fa-copy"></i>Salin Teks
                  </button>
                  <a v-if="getLeadPhone(lead)" :href="getWhatsAppUrl(getLeadPhone(lead), lead.generatedMessage)" target="_blank" @click="markSent(lead)" class="wa-btn">
                    <i class="fa-brands fa-whatsapp"></i>Kirim WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- AI Modal -->
    <div v-if="showAIModal" class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" @click.self="showAIModal = false">
      <div class="bg-zinc-900 max-w-md w-full rounded-xl border border-zinc-700 shadow-2xl p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-zinc-800 pb-3">
          <h3 class="text-xs font-semibold">Penyesuaian Gaya Bahasa & Penawaran</h3>
          <button @click="showAIModal = false"><i class="fa-solid fa-xmark text-zinc-500"></i></button>
        </div>
        <p class="text-xs text-zinc-400 leading-relaxed">Sesuaikan penawaran atau tone bicara Anda. Sistem akan memperbarui template master.</p>
        <input v-model="aiOffer" class="textarea py-2" placeholder="Produk / layanan Anda" />
        <div class="relative">
          <button @click="toneOpen = !toneOpen" class="custom-select">
            <span>{{ tones[aiTone] }}</span>
            <i :class="['fa-solid fa-chevron-down', { 'rotate-180': toneOpen }]" class="transition-transform"></i>
          </button>
          <div v-if="toneOpen" class="dropdown" @click.away="toneOpen = false">
            <button 
              v-for="(label, key) in tones" 
              :key="key" 
              @click="aiTone = key; toneOpen = false"
              class="dropdown-item"
            >
              {{ label }}
              <i v-if="key === aiTone" class="fa-solid fa-check text-emerald-400"></i>
            </button>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="showAIModal = false" class="small-btn">Batal</button>
          <button @click="applyAI" class="primary-btn">Perbarui Template</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import Papa from 'papaparse'
import { state, PRESETS, PRESET_LABELS, SAMPLE_CSV_DATA, loadDatabaseLeadsWithTables } from './main'
import axios from 'axios'

// ========== STATE ==========
const leads = state.leads
const headers = state.headers
const template = state.template
const selectedPreset = state.selectedPreset
const sentCount = state.sentCount
const filterStatus = state.filterStatus
const searchQuery = state.searchQuery
const fileName = ref('')
const isDragging = ref(false)
const presetOpen = ref(false)
const toneOpen = ref(false)
const showAIModal = ref(false)
const csvFileInput = ref(null)
const viewMode = ref('table')
const dbModalOpen = ref(false)
const currentDBTable = ref('')
const dbTables = state.dbTables
const dbTableData = state.dbTableData
const dbSchemaInfo = state.dbSchemaInfo

// ========== DATA ==========
const filters = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Pending' },
  { key: 'sent', label: 'Terkirim' }
]

const tones = {
  santai_profesional: 'Santai tapi Profesional',
  sopan_b2b: 'Sopan & Formal',
  direct_to_point: 'Ringkas & To The point'
}

const loadDatabaseLeads = async () => {
  const success = await importLeadsFromDBToState()
  if (success) {
    fileName.value = 'leads.db'
  }
}

const loadLeadsFromDatabase = async () => {
  try {
    showToast('Memuat data dari leads.db...', 'info')
    const loadedLeads = await loadDatabaseLeadsWithTables()
    if (loadedLeads && loadedLeads.length) {
      fileName.value = 'leads.db'
      generateAllMessages()
      showToast(`Berhasil memuat ${loadedLeads.length} leads dari SQLite!`, 'success')
    } else {
      showToast('Tidak ada data di tabel leads.', 'warning')
    }
  } catch (error) {
    showToast('Gagal terhubung ke database backend: ' + error.message, 'error')
  }
}

const aiOffer = ref('Jasa Pembuatan Website Sales Funnel & Otomasi Order WhatsApp')
const aiTone = ref('santai_profesional')

// ========== UTILITIES ==========
const escapeHtml = (value) => {
  if (value === null || value === undefined) return ''
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const generateMessage = (leadData, tpl, hdrs) => {
  if (!tpl) return ''
  let msg = tpl
  hdrs.forEach(header => {
    const regex = new RegExp(`\\[${escapeRegExp(header)}\\]`, 'gi')
    const val = leadData[header] != null ? String(leadData[header]).trim() : ''
    msg = msg.replace(regex, val)
  })
  msg = msg.replace(/\\[[^\\]]+\\]/g, (_match, p1) => p1.includes('|') ? p1.split('|')[1] || '' : '')
  return msg.trim()
}

const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true }
  } catch (e) {}
  const textarea = document.createElement('textarea');
  textarea.value = text; textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed'; textarea.style.opacity = '0';
  document.body.appendChild(textarea); textarea.select();
  const copied = document.execCommand('copy'); textarea.remove();
  return copied;
}

const showToast = (message, type = 'info') => {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const colors = { success: 'bg-emerald-600 border-emerald-700 text-white', error: 'bg-red-600 border-red-700 text-white', warning: 'bg-amber-600 border-amber-700 text-white', info: 'bg-zinc-700 border-zinc-600 text-white' };
  const toast = document.createElement('div');
  toast.className = `${colors[type] || colors.info} border px-4 py-3 rounded-lg shadow-xl transform transition-all duration-300 translate-x-0 opacity-100 flex items-center gap-2`;
  toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : type === 'warning' ? 'fa-triangle-exclamation' : 'fa-info-circle'}"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('translate-x-full', 'opacity-0'));
  setTimeout(() => toast.remove(), 300);
}

// ========== COMPUTED ==========
const hasLeads = computed(() => leads.value.length > 0);
const stats = computed(() => {
  const total = leads.value.length;
  const generated = leads.value.filter(l => l.generatedMessage && l.generatedMessage.length > 0).length;
  const sent = leads.value.filter(l => l.status === 'sent').length;
  const progress = total > 0 ? Math.round((sent / total) * 100) : 0;
  return { total, generated, sent, progress };
});


const findHeader = (regex) => {
  return headers.value.find(h => regex.test(h)) || '';
};

const getLeadPhone = (lead) => {
  const phoneKey = findHeader(/phone whatsapp|phone wa|phone raw|no whatsapp|whatsapp|telepon|phone|hp|no/i);
  return phoneKey ? lead.data[phoneKey] : '';
};

const getLeadName = (lead) => {
  const nameKey = findHeader(/name|nama bisnis|nama|business|brand/i);
  return nameKey ? lead.data[nameKey] : 'Klien';
};

const getWhatsAppUrl = (phone, message) => {
  if (!phone) return '';
  const formattedPhone = formatPhone(phone);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
};

const filteredLeads = computed(() => leads.value.filter(lead => {
  if (filterStatus.value !== 'all' && lead.status !== filterStatus.value) return false;
  if (searchQuery.value) {
    const rowValues = Object.values(lead.data).join(' ').toLowerCase();
    return rowValues.includes(searchQuery.value.toLowerCase().trim());
  }
  return true;
}));

// ========== METHODS ==========
const loadSampleData = () => {
  const result = Papa.parse(SAMPLE_CSV_DATA, { header: true, skipEmptyLines: true, dynamicTyping: true });
  headers.value = result.meta.fields;
  leads.value = result.data.map((data, idx) => ({
    id: idx + 1, data,
    generatedMessage: generateMessage(data, template.value, result.meta.fields),
    status: 'pending'
  }));
  fileName.value = 'sample.csv';
  showToast('Data sampel berhasil dimuat', 'success');
};

const triggerFileInput = () => csvFileInput.value?.click()
const onFileChange = (event) => handleFileUpload(event.target.files?.[0])
const handleDrop = (event) => {
  isDragging.value = false
  handleFileUpload(event.dataTransfer.files?.[0])
}
const formatPhone = (value) => String(value ?? '').replace(/\D/g, '').replace(/^0/, '62')

const handleFileUpload = (file) => {
  if (!file) return
  if (!file.name.toLowerCase().endsWith('.csv')) { showToast('Mohon gunakan file berformat .csv', 'error'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const results = Papa.parse(e.target.result, { header: true, skipEmptyLines: true, encoding: 'UTF-8', dynamicTyping: true });
      if (!results.data?.length) { showToast('File CSV tidak memiliki data.', 'error'); return; }
      headers.value = results.meta.fields;
      leads.value = results.data.map((data, idx) => ({
        id: idx + 1, data,
        generatedMessage: generateMessage(data, template.value, results.meta.fields),
        status: 'pending'
      }));
      fileName.value = file.name;
      showToast('File berhasil diupload', 'success');
    } catch (error) { showToast('Gagal membaca file: ' + error.message, 'error'); }
  };
  reader.readAsText(file);
};

const selectPreset = (key) => {
  selectedPreset.value = key;
  presetOpen.value = false;
  if (key !== 'preset_custom') template.value = PRESETS[key];
  generateAllMessages();
};

const generateAllMessages = () => {
  leads.value.forEach(lead => {
    lead.generatedMessage = generateMessage(lead.data, template.value, headers.value);
  });
};

const clearTemplate = () => {
  template.value = '';
  selectedPreset.value = 'preset_custom';
  generateAllMessages();
};

const insertVariable = (header) => {
  const textarea = document.querySelector('textarea[placeholder="Tuliskan format pesan outreach Anda di sini..."]');
  if (textarea) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const tag = `[${header}]`;
    template.value = template.value.substring(0, start) + tag + template.value.substring(end);
    selectedPreset.value = 'preset_custom';
    generateAllMessages();
  }
};

const toggleStatus = (lead) => { lead.status = lead.status === 'sent' ? 'pending' : 'sent' };
const markSent = (lead) => { lead.status = 'sent' };

const copyMessage = (lead) => {
  const name = getLeadName(lead);
  copyToClipboard(lead.generatedMessage);
  showToast(`Pesan untuk ${name} disalin`, 'success');
};

const copyAllMessages = () => {
  const all = leads.value.map((l, i) => `--- PESAN #${i + 1} ---\n${l.generatedMessage}`).join('\n\n');
  copyToClipboard(all);
  showToast('Semua pesan disalin', 'success');
};

const exportToCSV = () => {
  if (!leads.value.length) { showToast('Tidak ada data untuk diekspor.', 'warning'); return; }
  const csv = Papa.unparse(leads.value.map(l => ({ ...l.data, Pesan_Outreach_Generated: l.generatedMessage, Status_Kirim: l.status === 'sent' ? 'Sudah Dikirim' : 'Belum Dikirim' })));
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url;
  link.download = `outreach_results_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click(); URL.revokeObjectURL(url);
  showToast('File CSV berhasil didownload', 'success');
};

const applyAI = () => {
  template.value = template.value + `\n\n[Penawaran: ${aiOffer.value}]`;
  generateAllMessages();
  showAIModal.value = false;
  showToast('Template diperbarui', 'success');
};

// ========== INIT ==========
onMounted(() => {
  template.value = PRESETS.preset_1;
  loadSampleData();
});
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
* { box-sizing: border-box; }
body { margin: 0; font-family: Inter, sans-serif; }

/* Panels with glass effect */
.panel {
  background: rgba(24, 24, 27, 0.62);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 1rem;
  transition: transform 0.25s cubic-bezier(.16,1,.3,1), border-color 0.25s;
}
.panel:hover {
  transform: translateY(-2px);
  border-color: rgba(52, 211, 153, 0.35);
}

/* Section titles */
.section-title {
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.75rem; font-weight: 600; color: #e4e4e7;
  text-transform: uppercase; letter-spacing: 0.08em;
}
.step {
  display: flex; align-items: center; justify-content: center;
  width: 1.25rem; height: 1.25rem; border-radius: 0.375rem;
  background: #27272a; color: #a1a1aa; font-size: 0.6875rem;
}
.caption { color: #71717a; font-size: 0.6875rem; font-weight: 500; }

/* Tags */
.tag {
  padding: 0.125rem 0.5rem; border: 1px solid #3f3f46; border-radius: 0.375rem;
  color: #a1a1aa; font: 0.6875rem ui-monospace, monospace;
  transition: background 0.2s, color 0.2s;
}
.tag:hover { background: #064e3b; color: #a7f3d0; }

/* Select / Input styles */
.custom-select, .search-input, .textarea {
  width: 100%; border: 1px solid #3f3f46; border-radius: 0.5rem;
  background: rgba(24, 24, 27, 0.7); color: #e4e4e7; font-size: 0.75rem;
  outline: none; transition: border-color 0.2s, box-shadow 0.2s;
}
.custom-select { display: flex; justify-content: space-between; align-items: center; padding: 0.625rem 0.75rem; text-align: left; }
.search-input { padding: 0.375rem 0.75rem 0.375rem 2rem; }
.textarea { padding: 0.75rem; font: 0.75rem ui-monospace, monospace; line-height: 1.6; resize: vertical; }
.custom-select:focus, .search-input:focus, .textarea:focus {
  border-color: #059669; box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
}

/* Dropdown */
.dropdown {
  position: absolute; z-index: 20; top: calc(100% + 0.375rem); left: 0; right: 0;
  padding: 0.375rem; border: 1px solid #3f3f46; border-radius: 0.75rem;
  background: rgba(24, 24, 27, 0.96); backdrop-filter: blur(16px);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
}
.dropdown-item {
  display: flex; justify-content: space-between; width: 100%;
  padding: 0.625rem 0.75rem; border-radius: 0.5rem;
  color: #a1a1aa; font-size: 0.75rem; text-align: left;
}
.dropdown-item:hover { background: #27272a; color: #f4f4f5; }

/* Buttons */
.primary-btn, .wa-btn {
  display: inline-flex; align-items: center; gap: 0.375rem;
  padding: 0.375rem 0.875rem; border-radius: 0.5rem;
  color: white; background: #059669; font-size: 0.75rem;
  font-weight: 500; box-shadow: 0 8px 20px rgba(5, 150, 105, 0.18);
  transition: transform 0.2s, background 0.2s;
}
.primary-btn:hover, .wa-btn:hover { background: #10b981; transform: translateY(-1px); }

.small-btn, .small-icon, .filter-btn {
  display: inline-flex; align-items: center; gap: 0.375rem;
  padding: 0.375rem 0.625rem; border: 1px solid #3f3f46; border-radius: 0.5rem;
  background: rgba(24, 24, 27, 0.5); color: #a1a1aa; font-size: 0.75rem;
  transition: background 0.2s, color 0.2s;
}
.small-btn:hover, .small-icon:hover { background: #27272a; color: #f4f4f5; }
.small-icon { padding: 0.375rem 0.5rem; }
.filter-btn { border: 0; border-radius: 0.5rem; padding: 0.375rem 0.75rem; }

/* Message box */
.message-box {
  max-height: 11rem; overflow-y: auto; white-space: pre-wrap;
  margin-bottom: 0.75rem; padding: 0.75rem; border: 1px solid #27272a;
  border-radius: 0.5rem; background: rgba(9, 9, 11, 0.45);
  color: #a1a1aa; font: 0.75rem ui-monospace, monospace; line-height: 1.6;
}

/* Scrollbar */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 3px; }
</style>