// State Management Module
// Handles reactive application state and constants

import { ref } from 'vue';

const state = {
  leads: ref([]),
  headers: ref([]),
  template: ref(''),
  selectedPreset: ref('preset_1'),
  filterStatus: ref('all'),
  searchQuery: ref(''),
  dbTables: ref([]),
  dbTableData: ref({}),
  dbSchemaInfo: ref({}),
  dbLoaded: ref(false),
};

const PRESETS = {
  preset_1: `Halo [Nama Usaha]! 👋\n\nSaya lihat profil Anda di Google Maps. Bisnis Anda terlihat sangat menarik, tapi saya perhatikan Anda belum memiliki website profesional.\n\nKebetulan kami sedang ada promo pembuatan website khusus untuk [Kategori]. Apakah Anda ada waktu sebentar untuk diskusi?`,
  preset_2: `Permisi Kak [Nama Usaha],\n\nSaya [Nama Saya] dari [Nama Perusahaan]. Saya sedang riset bisnis di daerah [Alamat] dan menemukan profil Anda.\n\nKami membantu [Kategori] meningkatkan omzet lewat iklan digital. Jika tertarik, boleh saya kirimkan portofolio kami?\n\nTerima kasih!`,
  preset_3: `Halo kak, saya mau tanya-tanya tentang produk di [Nama Usaha].\n\nBtw, saya juga mau menawarkan jasa pengelolaan social media dan pembuatan konten untuk [Nama Usaha]. Barangkali kakak sedang butuh bantuan untuk branding.\n\nTerima kasih ya kak! 🙏`,
  preset_custom: '',
};

const PRESET_LABELS = {
  preset_1: 'Penawaran Website (Formal)',
  preset_2: 'Digital Marketing (Semi-Formal)',
  preset_3: 'Konten Kreator (Santai)',
  preset_custom: 'Custom (Tulis Sendiri)',
};

const SAMPLE_CSV_DATA = `Nama Usaha,Kategori,Alamat,No WhatsApp,Website
Kopi Kenangan,Cafe,Jl. Sudirman No. 1,6281234567890,https://kopikenangan.com
Bakmi GM,Restoran,Mal Grand Indonesia,0211234567,https://bakmigm.com
Barber Shop Jony,Barber,Kuningan City Lt 3,6287766554433,
Studio Foto Ceria,Fotografi,Gading Serpong,081299887766,https://ceria-studio.id`;

export { state, PRESETS, PRESET_LABELS, SAMPLE_CSV_DATA };
