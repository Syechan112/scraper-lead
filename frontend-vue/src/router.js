// Import existing modules into Vue composables

import { ref, computed, onMounted, onUnmounted } from 'vue'
import PapaParse from 'papaparse'

/**
 * Migrate state management from state.js
 * Exporting reactive state and constants for use across components
 */
export const state = {
  leads: ref([]),
  headers: ref([]),
  template: ref(''),
  selectedPreset: ref('preset_1'),
  sentCount: ref(0),
  filterStatus: ref('all'),
  searchQuery: ref(''),
  exportStatus: ref(''),
  aiOffer: ref(''),
  aiTone: ref('santai_profesional'),
};

// Preset templates from original state.js
export const PRESETS = {
  preset_1: `Halo Kak, salam kenal!\n\nSaya nemu [Nama Bisnis] di Google Maps dan suka banget sama katalog produknya.\n\nPerkenalkan saya Syehan, web developer. Saya biasa bantu usaha retail bikin katalog produk digital yang rapi dan sistem pencatatan stok otomatis biar gak perlu rekap manual lagi.\n\nSaya ada ide simpel buat bantu calon pembeli dari Maps biar bisa langsung cek ketersediaan produk [Nama Bisnis] lebih cepat. Boleh saya kirim gambaran singkat atau contoh tampilannya di sini, Kak?`,
  
  preset_2: `Halo Kak, salam kenal!\n\nPas lagi browsing Google Maps, saya nemu [Nama Bisnis] dan tertarik banget sama konsep tempat dan menunya.\n\nSaya Syehan, web developer. Saat ini saya lagi bantu tempat makan dan kafe bikin sistem QR Menu dan POS kasir digital biar pemesanan pas jam ramai bisa jauh lebih cepat dan minim salah catat.\n\nSaya sempat liat profil [Nama Bisnis] dan kepikiran ide menarik yang cocok diterapkan di sana. Boleh saya bagikan gambaran atau demo singkatnya di sini, Kak?`,
  
  preset_3: `Halo Kak, salam kenal!\n\nSaya ketemu [Nama Bisnis] lewat Google Maps dan liat layanan yang ditawarkan bagus banget.\n\nPerkenalkan saya Syehan, web developer. Fokus saya membantu bisnis jasa punya landing page profesional yang lengkap sama daftar harga dan sistem booking otomatis, biar calon klien makin percaya.\n\nSaya punya saran singkat yang bisa bikin calon pelanggan dari Maps langsung paham layanan [Nama Bisnis] tanpa harus banyak tanya dulu. Boleh saya share idenya di sini, Kak?`,
  
  preset_4: `Halo Kak, salam kenal! Saya Syehan, web developer.\n\nSaya nemu [Nama Bisnis] di Google Maps. Saya biasa bantu pemilik usaha bikin website katalog dan sistem kasir digital biar operasional harian lebih praktis.\n\nSaya ada ide simpel yang relevan banget buat [Nama Bisnis]. Boleh saya izin bagikan gambaran singkatnya di sini?`,
  
  preset_5: `Halo Kak, salam kenal! Syehan di sini.\n\nSaya nemu [Nama Bisnis] via Google Maps. Sebagai web developer, saya suka memperhatikan potensi tampilan digital UMKM.\n\nSaya ada beberapa masukan kecil dan ide fitur seperti katalog digital atau sistem kasir yang bisa bantu operasional [Nama Bisnis].\n\nSaya sudah buatkan gambaran singkatnya. Kalau berkenan, boleh saya kirimkan ke sini Kak? Bebas kok, tidak ada kewajiban apa-apa.`,
};

export const PRESET_LABELS = {
  'preset_1': 'Pendekatan Penjualan & Alur Order (Contoh 1)',
  'preset_2': 'Pendekatan Branding B2B / Klien Premium (Contoh 2)',
  'preset_3': 'Direct Audit Singkat Gratis (Soft Selling)',
  'preset_custom': 'Template Kustom Sendiri',
};

// Sample CSV data from original state.js
export const SAMPLE_CSV_DATA = `Nama,Nama Bisnis,No WhatsApp,Instagram,Niche/Kategori,Kota
Budi Santoso,Aroma Kopi Nusantara,6281234567890,@aromakopi.id,F&B Kopi,Jakarta Selatan
Siti Rahma,Hijab Chic Gallery,6281987654321,@hijabchic_official,Fashion Muslim,Bandung
Rian Ardianto,GlowSkin Care Clinic,6285711223344,@glowskin.clinic,Kecantikan & Skincare,Surabaya
Dewi Lestari,Furnitur Kayu Jati Minimalis,6287812341234,@jati.minimalis,Interior & Furniture,Jepara
Eko Prasetyo,Solusi Digital Agency,6281399887766,@solusidigital.co,Jasa Marketing B2B,Medan`;

export const ACTIONS = {
  RESET_STATE: 'resetState',
  SET_LEADS: 'setLeads',
  SET_HEADERS: 'setHeaders',
  SET_TEMPLATE: 'setTemplate',
  SET_SELECTED_PRESET: 'setSelectedPreset',
  SET_SENT_COUNT: 'setSentCount',
  SET_FILTER_STATUS: 'setFilterStatus',
  SET_SEARCH_QUERY: 'setSearchQuery',
  SET_EXPORT_STATUS: 'setExportStatus',
  SET_AI_OFFER: 'setAiOffer',
  SET_AI_TONE: 'setAiTone',
};

/**
 * Vue composables to replicate CSV handling functionality from csv-handler.js
 * Includes file upload, sample data loading, parsing and processing logic
 */
export const useCsvHandling = () => {
  const generateMessage = async (leadData, template, headers) => {
    if (!template) return ''
    let msg = template
    headers.forEach(header => {
      const regex = new RegExp(`\\[${header}\\]`, 'gi')
      const val = leadData[header] != null ? String(leadData[header]).trim() : ''
      msg = msg.replace(regex, val)
    }
    msg = msg.replace(/\\[[^\\]]+\\]/g, '')
    return msg.trim()
  }

  const handleFileUpload = (file) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      showToast('Mohon gunakan file berformat .csv', 'error')
      return false
    }

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const text = e.target.result
        const results = PapaParse.parse(text, {
          header: true,
          skipEmptyLines: true,
          encoding: 'UTF-8',
          dynamicTyping: true,
        })

        if (!results.data || !results.data.length) {
          showToast('File CSV tidak memiliki data.', 'error')
          return false
        }

        processParsedData(results.data, results.meta.fields, file.name)
      } catch (error) {
        showToast('Gagal membaca file CSV: ' + error.message, 'error')
        return false
      }
    }
    reader.onerror = () => {
      showToast('Gagal membaca file.', 'error')
    }
    reader.readAsText(file)
    return true
  }

  const loadSampleData = () => {
    const results = PapaParse.parse(SAMPLE_CSV_DATA, {
      header: true,
      skipEmptyLines: true,
      encoding: 'UTF-8',
      dynamicTyping: true,
    })
    processParsedData(results.data, results.meta.fields, 'sample.csv')
    showToast('Data sampel berhasil dimuat', 'success')
  }

  const processParsedData = (data, fields, fileName) => {
    state.headers.value = fields || Object.keys(data[0] || {})
    state.leads.value = data.map((row, idx) => ({
      id: idx + 1,
      data: row,
      generatedMessage: '',
      status: 'pending',
    }))
    document.getElementById('csv-filename').textContent = fileName
    document.getElementById('btn-export-csv').disabled = false
    renderVariableChips()
    generateAllMessages()
  }

  const renderVariableChips = () => {
    const container = document.getElementById('variable-chips')
    if (!container) return
    container.innerHTML = ''
    if (!state.headers.value.length) {
      container.innerHTML = '<span class="text-[11px] text-zinc-400 italic">Upload CSV untuk melihat variabel tag</span>'
      return
    }
    state.headers.value.forEach(header => {
      const btn = document.createElement('button')
      btn.className = 'px-2 py-0.5 text-[11px] bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200 rounded transition font-mono flex items-center gap-1 shadow-2xs'
      btn.innerHTML = `<span class="text-zinc-400 text-[10px]">+</span> [${header}]`
      btn.addEventListener('click', () => insertVariableToTemplate(header))
      container.appendChild(btn)
    })
  }

  const insertVariableToTemplate = (varName) => {
    const textarea = document.getElementById('template-text')
    if (!textarea) return
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const tag = `[${varName}]`
    textarea.value = textarea.value.substring(0, start) + tag + textarea.value.substring(end)
    state.template.value = textarea.value
    textarea.focus()
    textarea.selectionStart = textarea.selectionEnd = start + tag.length
    document.getElementById('template-preset').value = 'preset_custom'
    renderLeads()
  }

  const generateAllMessages = () => {
    if (!state.leads.value.length) return
    state.leads.value.forEach(lead => {
      lead.generatedMessage = generateMessage(lead.data, state.template.value, state.headers.value)
    })
    renderLeads()
    updateStats()
  }

  const renderLeads = () => {
    const container = document.getElementById('leads-list-container')
    const emptyState = document.getElementById('empty-state')
    const searchQuery = state.searchQuery.value.toLowerCase().trim()
    const filterStatus = state.filterStatus.value

    if (!state.leads.value.length) {
      if (container) container.innerHTML = ''
      if (emptyState && container) {
        container.appendChild(emptyState)
      }
      return
    }

    const filtered = state.leads.value.filter(lead => {
      if (filterStatus !== 'all' && lead.status !== filterStatus) return false
      if (searchQuery) {
        const rowValues = Object.values(lead.data).join(' ').toLowerCase()
        return rowValues.includes(searchQuery)
      }
      return true
    })

    if (!filtered.length) {
      container.innerHTML = `
        <div class="soft-card p-6 text-center rounded-xl text-zinc-500 text-xs">
          Tidak ada prospek yang cocok dengan pencarian atau filter status.
        </div>`
      return
    }

    container.innerHTML = ''
    filtered.forEach((lead) => {
      const messageText = generateMessage(lead.data, state.template.value, state.headers.value)
      lead.generatedMessage = messageText

      const phoneKey = findHeader(/phone|hp|whatsapp|wa|telepon|no/i)
      const nameKey = findHeader(/nama|owner|contact|person/i)
      const businessKey = findHeader(/bisnis|usaha|brand|perusahaan|instagram/i)

      const phoneVal = lead.data[phoneKey] ? String(lead.data[phoneKey]).replace(/[^0-9]/g, '') : ''
      const nameVal = lead.data[nameKey] || 'Klien'
      const businessVal = lead.data[businessKey] || 'Usaha'

      let formattedPhone = phoneVal
      if (formattedPhone.startsWith('0')) {
        formattedPhone = '62' + formattedPhone.slice(1)
      }
      const waUrl = formattedPhone
        ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(messageText)}`
        : '#'

      const card = document.createElement('div')
      card.className = `soft-card rounded-xl p-4 transition ${lead.status === 'sent' ? 'bg-zinc-50/70 border-zinc-200' : 'bg-white'}`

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
        </div>`

      card.querySelector('.btn-copy-lead').addEventListener('click', () => {
        copyToClipboard(messageText)
        showToast(`Pesan untuk ${nameVal} telah disalin`, 'success')
      })

      card.querySelector('.btn-toggle-status').addEventListener('click', () => {
        lead.status = lead.status === 'sent' ? 'pending' : 'sent'
        renderLeads()
        updateStats()
      })

      const waLink = card.querySelector('.btn-wa-direct')
      if (waLink) {
        waLink.addEventListener('click', () => {
          lead.status = 'sent'
          updateStats()
          setTimeout(renderLeads, 800)
        })
      }

      container.appendChild(card)
    })
  }

  const updateStats = () => {
    const total = state.leads.value.length
    const generated = state.leads.value.filter(l => l.generatedMessage && l.generatedMessage.length > 0).length
    const sent = state.leads.value.filter(l => l.status === 'sent').length
    const progress = total > 0 ? Math.round((sent / total) * 100) : 0

    const setEl = (id, value) => {
      const el = document.getElementById(id)
      if (el) el.textContent = value
    }

    setEl('stat-total', total)
    setEl('stat-generated', generated)
    setEl('stat-sent', sent)
    setEl('stat-progress', `${progress}%`)
  }

  const findHeader = (regex) => {
    return state.headers.value.find(h => regex.test(h)) || ''
  }

  return {
    handleFileUpload,
    loadSampleData,
    processParsedData,
    renderVariableChips,
    insertVariableToTemplate,
    generateAllMessages,
    renderLeads,
    updateStats,
    findHeader,
    generateMessage,
  }
}

/**
 * Utility functions from utils.js, imported as global helpers
 */
export const escapeHtml = (value) => {
  if (value === null || value === undefined) return ''
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export const escapeRegExp = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (error) {}

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  return copied
}

export const showToast = (message, type = 'info') => {
  const container = document.getElementById('toast-container')
  if (!container) return

  const colors = {
    success: 'toast-success',
    error: 'toast-error',
    warning: 'toast-warning',
    info: 'toast-info',
  }

  const toast = document.createElement('div')
  toast.className = `toast ${colors[type] || colors.info}`
  toast.setAttribute('role', 'status')
  toast.innerHTML = `<span>${escapeHtml(message)}</span>`
  container.appendChild(toast)

  requestAnimationFrame(() => toast.classList.add('toast-visible'))
  setTimeout(() => {
    toast.classList.remove('toast-visible')
    setTimeout(() => toast.remove(), 220)
  }, 3000)
}

/**
 * Export all exports used by original frontend modules
 */
export {
  generateMessage,
  handleFileUpload,
  loadSampleData,
  processParsedData,
  renderVariableChips,
  insertVariableToTemplate,
  generateAllMessages,
  renderLeads,
  updateStats,
  escapeHtml,
  escapeRegExp,
  copyToClipboard,
  showToast,
}