// Main Vue application entry point
// Migration from vanilla JS modules to Vue 3

import { createApp, ref, computed, onMounted } from "vue";
import App from "./App.vue";
import Papa from "papaparse";
import axios from "axios";

// ==================== STATE MODULE ====================
const state = {
  leads: ref([]),
  headers: ref([]),
  template: ref(""),
  selectedPreset: ref("preset_1"),
  sentCount: ref(0),
  filterStatus: ref("all"),
  searchQuery: ref(""),
  dbLoaded: ref(false),
  dbTables: ref([]),
  dbTableData: ref({}),
  dbSchemaInfo: ref({}),
};

// Preset templates (from original state.js)
const PRESETS = {
  // 1. Website Property (Agen Properti, Developer, Kost, Villa)
  preset_1: `Halo Kak, salam kenal!\n\nSaya Syehan, web developer. Tadi sempat lihat profil [Name] di Google Maps dan tertarik dengan listing propertinya.\n\nBiasanya di bisnis properti, admin cukup kewalahan balas chat berulang soal spesifikasi unit, foto detail, sampai simulasi KPR/cicilan sebelum calon pembeli benar-benar survei.\n\nSaya punya ide konsep website katalog properti dengan filter harga/lokasi dan tombol tanya unit langsung ke WhatsApp—jadi yang masuk chat sudah calon buyer yang serius. Boleh saya kirimkan contoh tampilannya di sini, Kak?`,

  // 2. Website Rental (Rental Mobil/Motor, Kamera, Alat Event, dll.)
  preset_2: `Halo Kak, salam kenal!\n\nSaya Syehan, web developer. Saya nemu [Name] di Google Maps dan lihat unit sewanya cukup lengkap.\n\nDi usaha rental, proses cek jadwal kosong, hitung tarif sewa per hari, dan rekap form penyewa lewat chat manual sering makan waktu dan rawan bentrok jadwal.\n\nSaya ada gambaran sistem website rental di mana pelanggan bisa langsung cek ketersediaan unit, hitung estimasi biaya sewa, dan kirim format booking rapi langsung ke WA admin. Boleh saya bagikan demo singkatnya di sini, Kak?`,

  // 3. Website Bisnis Jasa (Klinik, Salon, Bengkel, Konsultan, dll.)
  preset_3: `Halo Kak, salam kenal!\n\nSaya ketemu [Name] lewat Google Maps dan lihat ulasan layanannya bagus.\n\nPerkenalkan saya Syehan, web developer. Saya sering bantu bisnis jasa punya landing page profesional yang memuat daftar paket harga, portofolio/testimoni, dan form booking jadwal otomatis—biar calon klien dari Maps langsung yakin tanpa perlu tanya hal dasar berulang kali.\n\nSaya ada saran singkat yang pas buat tampilan digital [Name]. Boleh saya share gambarannya di sini, Kak?`,

  // 4. Website Retail, Kafe & F&B (Katalog Online / QR Menu & Kasir)
  preset_4: `Halo Kak, salam kenal! Saya Syehan, web developer.\n\nTadi sempat cek [Name] di Google Maps. Saya biasa bantu usaha retail dan F&B bikin katalog produk digital / QR Menu yang terhubung dengan pencatatan order dan stok otomatis, supaya operasional pas jam ramai lebih cepat dan minim salah rekap.\n\nSaya kepikiran satu fitur simpel yang relevan buat [Name Bisnis]. Boleh saya izin kirimkan gambaran singkatnya di sini?`,

  // 5. Soft Selling / Audit Singkat (General UMKM - Paling Santai)
  preset_5: `Halo Kak, salam kenal! Syehan di sini.\n\nSaya nemu [Name] waktu lagi riset bisnis lokal di Google Maps. Sebagai web developer, saya lihat potensi digital [Nama Bisnis] sebenarnya bisa dimaksimalkan lagi supaya makin mudah ditemukan calon pelanggan di Google.\n\nSaya sudah buatkan catatan kecil berisi 2–3 masukan tampilan dan contoh konsep websitenya. Kalau berkenan, boleh saya kirim ke sini Kak? Santai saja, murni buat referensi dan tanpa kewajiban apa-apa.`,
};

const PRESET_LABELS = {
  preset_1: "Website Property (Listing, Filter Unit & Simulasi KPR)",
  preset_2: "Website Rental (Cek Jadwal, Tarif & Booking Otomatis)",
  preset_3: "Website Bisnis Jasa (Daftar Layanan & Reservasi)",
  preset_4: "Website Retail & F&B (Katalog Digital / QR Menu & POS)",
  preset_5: "Soft Selling & Audit Singkat (General UMKM)",
  preset_custom: "Template Kustom Sendiri",
};

// Sample CSV data (from original state.js)
const SAMPLE_CSV_DATA = `Nama,Nama Bisnis,No WhatsApp,Instagram,Niche/Kategori,Kota
Budi Santoso,Aroma Kopi Nusantara,6281234567890,@aromakopi.id,F&B Kopi,Jakarta Selatan
Siti Rahma,Hijab Chic Gallery,6281987654321,@hijabchic_official,Fashion Muslim,Bandung
Rian Ardianto,GlowSkin Care Clinic,6285711223344,@glowskin.clinic,Kecantikan & Skincare,Surabaya
Dewi Lestari,Furnitur Kayu Jati Minimalis,6287812341234,@jati.minimalis,Interior & Furniture,Jepara
Eko Prasetyo,Solusi Digital Agency,6281399887766,@solusidigital.co,Jasa Marketing B2B,Medan`;

// ==================== DATABASE FUNCTIONS ====================
const loadDatabaseTables = async () => {
  try {
    const response = await axios.get('http://localhost:3001/api/tables');
    if (response.data.success) {
      state.dbTables.value = response.data.tables;
      return response.data.tables;
    }
  } catch (error) {
    console.error('Failed to load database tables:', error);
    throw error;
  }
};

const loadTableData = async (tableName) => {
  try {
    const response = await axios.get(`http://localhost:3001/api/data/${tableName}`);
    if (response.data.success) {
      state.dbTableData.value[tableName] = response.data.data;
      return response.data.data;
    }
  } catch (error) {
    console.error(`Failed to load data from table ${tableName}:`, error);
    throw error;
  }
};

const loadTableSchema = async (tableName) => {
  try {
    const response = await axios.get(`http://localhost:3001/api/schema/${tableName}`);
    if (response.data.success) {
      state.dbSchemaInfo.value[tableName] = response.data.schema;
      return response.data.schema;
    }
  } catch (error) {
    console.error(`Failed to load schema for table ${tableName}:`, error);
    throw error;
  }
};

const loadAllLeads = async () => {
  try {
    const response = await axios.get('http://localhost:3001/api/all-leads');
    if (response.data.success) {
      state.leads.value = response.data.leads;
      state.dbLoaded.value = true;
      state.headers.value = Object.keys(response.data.leads[0]?.data || {});
      return response.data.leads;
    }
  } catch (error) {
    console.error('Failed to load all leads:', error);
    throw error;
  }
};

const loadDatabaseLeads = async () => {
  try {
    const response = await axios.get('http://localhost:3001/api/all-leads');
    if (response.data.success) {
      state.leads.value = response.data.leads;
      state.dbLoaded.value = true;
      state.headers.value = Object.keys(response.data.leads[0]?.data || {});
      return response.data.leads;
    }
  } catch (error) {
    console.error('Failed to load database leads:', error);
    throw error;
  }
};

const loadDatabaseLeadsWithTables = async () => {
  try {
    const response = await axios.get('http://localhost:3001/api/tables');
    if (response.data.success) {
      state.dbTables.value = response.data.tables;
      
      if (response.data.tables.includes('leads')) {
        const leadsResponse = await axios.get('http://localhost:3001/api/leads');
        if (leadsResponse.data.success) {
          state.leads.value = leadsResponse.data.leads;
          state.dbLoaded.value = true;
          state.headers.value = Object.keys(leadsResponse.data.leads[0]?.data || {});
          return leadsResponse.data.leads;
        }
      }
    }
  } catch (error) {
    console.error('Failed to load database with tables:', error);
    throw error;
  }
};

const clearAllLeads = async () => {
  try {
    const response = await axios.post('http://localhost:3001/api/clear');
    if (response.data.success) {
      state.leads.value = [];
      state.dbLoaded.value = false;
      return response.data;
    }
  } catch (error) {
    console.error('Failed to clear database:', error);
    throw error;
  }
};

const exportToSQLite = async (data, filename) => {
  try {
    const response = await axios.post('http://localhost:3001/api/export', {
      data: data,
      filename: filename
    });
    if (response.data.success) {
      return response.data;
    }
  } catch (error) {
    console.error('Failed to export to SQLite:', error);
    throw error;
  }
};

// ==================== UTILITY FUNCTIONS ====================
const escapeHtml = (value) => {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const escapeRegExp = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {}

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  return copied;
};

const showToast = (message, type = "info") => {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const colors = {
    success: "bg-emerald-600 border-emerald-700 text-white",
    error: "bg-red-600 border-red-700 text-white",
    warning: "bg-amber-600 border-amber-700 text-white",
    info: "bg-zinc-700 border-zinc-600 text-white",
  };

  const toast = document.createElement("div");
  toast.className = `${colors[type] || colors.info} border px-4 py-3 rounded-lg shadow-xl transform transition-all duration-300 translate-x-0 opacity-100 flex items-center gap-2`;
  toast.innerHTML = `<i class="fa-solid ${
    type === "success" ? "fa-check-circle"
    : type === "error" ? "fa-exclamation-circle"
    : type === "warning" ? "fa-triangle-exclamation"
    : "fa-info-circle"
  }"></i><span>${escapeHtml(message)}</span>`;

  container.appendChild(toast);

  requestAnimationFrame(() =>
    toast.classList.add("translate-x-full", "opacity-0"),
  );
  setTimeout(() => toast.remove(), 300);
};

export { escapeHtml, escapeRegExp, copyToClipboard, showToast };

// ==================== TEMPLATE ENGINE ====================
const generateMessage = (leadData, template, headers) => {
  if (!template) return "";
  let msg = template;

  headers.forEach((header) => {
    const regex = new RegExp(`\\[${escapeRegExp(header)}\\]`, "gi");
    const val = leadData[header] != null ? String(leadData[header]).trim() : "";
    msg = msg.replace(regex, val);
  });

  // Remove unresolved tags
  msg = msg.replace(/\[([^\]]+)\]/g, (_match, p1) => {
    if (p1.includes("|")) {
      return p1.split("|")[1] || "";
    }
    return "";
  });

  return msg.trim();
};

export { generateMessage };

// ==================== CSV HANDLER ====================
const handleFileUpload = (file, onUpdate) => {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    showToast("Mohon gunakan file berformat .csv", "error");
    return false;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const text = e.target.result;
      const results = Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        encoding: "UTF-8",
        dynamicTyping: true,
      });

      if (!results.data || !results.data.length) {
        showToast("File CSV tidak memiliki data.", "error");
        return false;
      }

      processParsedData(results.data, results.meta.fields, file.name, onUpdate);
    } catch (error) {
      showToast("Gagal membaca file CSV: " + error.message, "error");
      return false;
    }
  };

  reader.onerror = function () {
    showToast("Gagal membaca file.", "error");
  };

  reader.readAsText(file);
  return true;
};

const loadSampleData = (onUpdate) => {
  const results = Papa.parse(SAMPLE_CSV_DATA, {
    header: true,
    skipEmptyLines: true,
    encoding: "UTF-8",
    dynamicTyping: true,
  });

  processParsedData(results.data, results.meta.fields, "sample.csv", onUpdate);
  showToast("Data sampel berhasil dimuat", "success");
};

const processParsedData = (data, fields, fileName, onUpdate) => {
  state.headers.value = fields || Object.keys(data[0] || {});
  state.leads.value = data.map((row, idx) => ({
    id: idx + 1,
    data: row,
    generatedMessage: "",
    status: "pending",
  }));

  onUpdate(fileName);
};

const findHeader = (regex) => {
  return state.headers.value.find((h) => regex.test(h)) || "";
};

const insertVariableToTemplate = (varName, onUpdate) => {
  const textarea = document.getElementById("template-text");
  if (!textarea) return;

  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const tag = `[${varName}]`;

  textarea.value =
    textarea.value.substring(0, start) + tag + textarea.value.substring(end);
  state.template.value = textarea.value;
  textarea.focus();
  textarea.selectionStart = textarea.selectionEnd = start + tag.length;

  state.selectedPreset.value = "preset_custom";
  onUpdate();
};

const generateAllMessages = (onUpdate) => {
  if (!state.leads.value.length) return;

  state.leads.value.forEach((lead) => {
    lead.generatedMessage = generateMessage(
      lead.data,
      state.template.value,
      state.headers.value,
    );
  });

  onUpdate();
};

export {
  state,
  PRESETS,
  PRESET_LABELS,
  SAMPLE_CSV_DATA,
  handleFileUpload,
  loadSampleData,
  processParsedData,
  findHeader,
  insertVariableToTemplate,
  generateAllMessages,
  loadDatabaseTables,
  loadTableData,
  loadTableSchema,
  loadAllLeads,
  clearAllLeads,
  exportToSQLite,
  loadDatabaseLeads,
  loadDatabaseLeadsWithTables,
};

// ==================== APP INITIALIZATION ====================
const app = createApp(App);
app.mount("#app");
