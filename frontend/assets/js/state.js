// Application State Module
// Pure state management - no side effects, only exports

const state = {
  leads: [],
  headers: [],
  template: '',
  selectedPreset: 'preset_1',
  sentCount: 0,
};

// Preset templates
const PRESETS = {
  preset_1: `Halo Kak, salam kenal!

Saya nemu [Nama Bisnis] di Google Maps dan suka banget sama katalog produknya.

Perkenalkan saya Syehan, web developer. Saya biasa bantu usaha retail bikin katalog produk digital yang rapi dan sistem pencatatan stok otomatis biar gak perlu rekap manual lagi.

Saya ada ide simpel buat bantu calon pembeli dari Maps biar bisa langsung cek ketersediaan produk [Nama Bisnis] lebih cepat. Boleh saya kirim gambaran singkat atau contoh tampilannya di sini, Kak?`,

  preset_2: `Halo Kak, salam kenal!

Pas lagi browsing Google Maps, saya nemu [Nama Bisnis] dan tertarik banget sama konsep tempat dan menunya.

Saya Syehan, web developer. Saat ini saya lagi bantu tempat makan dan kafe bikin sistem QR Menu dan POS kasir digital biar pemesanan pas jam ramai bisa jauh lebih cepat dan minim salah catat.

Saya sempat liat profil [Nama Bisnis] dan kepikiran ide menarik yang cocok diterapkan di sana. Boleh saya bagikan gambaran atau demo singkatnya di sini, Kak?`,

  preset_3: `Halo Kak, salam kenal!

Saya ketemu [Nama Bisnis] lewat Google Maps dan liat layanan yang ditawarkan bagus banget.

Perkenalkan saya Syehan, web developer. Fokus saya membantu bisnis jasa punya landing page profesional yang lengkap sama daftar harga dan sistem booking otomatis, biar calon klien makin percaya.

Saya punya saran singkat yang bisa bikin calon pelanggan dari Maps langsung paham layanan [Nama Bisnis] tanpa harus banyak tanya dulu. Boleh saya share idenya di sini, Kak?`,

  preset_4: `Halo Kak, salam kenal! Saya Syehan, web developer.

Saya nemu [Nama Bisnis] di Google Maps. Saya biasa bantu pemilik usaha bikin website katalog dan sistem kasir digital biar operasional harian lebih praktis.

Saya ada ide simpel yang relevan banget buat [Nama Bisnis]. Boleh saya izin bagikan gambaran singkatnya di sini?`,

  preset_5: `Halo Kak, salam kenal! Syehan di sini.

Saya nemu [Nama Bisnis] via Google Maps. Sebagai web developer, saya suka memperhatikan potensi tampilan digital UMKM.

Saya ada beberapa masukan kecil dan ide fitur seperti katalog digital atau sistem kasir yang bisa bantu operasional [Nama Bisnis].

Saya sudah buatkan gambaran singkatnya. Kalau berkenan, boleh saya kirimkan ke sini Kak? Bebas kok, tidak ada kewajiban apa-apa.`,
};

// Preset label mapping
const PRESET_LABELS = {
  'preset_1': 'Pendekatan Penjualan & Alur Order (Contoh 1)',
  'preset_2': 'Pendekatan Branding B2B / Klien Premium (Contoh 2)',
  'preset_3': 'Direct Audit Singkat Gratis (Soft Selling)',
  'preset_custom': 'Template Kustom Sendiri',
};

// Sample CSV data
const SAMPLE_CSV_DATA = `Nama,Nama Bisnis,No WhatsApp,Instagram,Niche/Kategori,Kota
Budi Santoso,Aroma Kopi Nusantara,6281234567890,@aromakopi.id,F&B Kopi,Jakarta Selatan
Siti Rahma,Hijab Chic Gallery,6281987654321,@hijabchic_official,Fashion Muslim,Bandung
Rian Ardianto,GlowSkin Care Clinic,6285711223344,@glowskin.clinic,Kecantikan & Skincare,Surabaya
Dewi Lestari,Furnitur Kayu Jati Minimalis,6287812341234,@jati.minimalis,Interior & Furniture,Jepara
Eko Prasetyo,Solusi Digital Agency,6281399887766,@solusidigital.co,Jasa Marketing B2B,Medan`;

// Helper: reset state to initial clean state
function resetState() {
  state.leads = [];
  state.headers = [];
  state.template = PRESETS.preset_1;
  state.selectedPreset = 'preset_1';
  state.sentCount = 0;
}

export { state, PRESETS, PRESET_LABELS, SAMPLE_CSV_DATA, resetState };