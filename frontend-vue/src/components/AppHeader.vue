<template>
  <header class="sticky top-0 z-40 backdrop-blur-xl bg-zinc-950/80 border-b border-zinc-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center space-x-3">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-lime-400 to-emerald-600 text-white flex items-center justify-center text-sm font-bold shadow-lg"><i class="fa-solid fa-paper-plane text-xs"></i></div>
        <div><h1 class="font-semibold text-sm text-zinc-100 tracking-tight">Outreach Studio</h1><p class="text-[11px] text-zinc-400 mt-0.5">Generator Pesan Outreach & Personalization CSV</p></div>
      </div>
      <div class="flex items-center space-x-2">
        <button @click="$emit('load-db')" class="small-btn"><i class="fa-solid fa-database"></i> Muat dari Database</button>
        <button @click="$emit('load-sample')" class="small-btn"><i class="fa-solid fa-vial"></i> Muat Data Sampel</button>
        <button :disabled="!hasLeads" @click="$emit('export-csv')" class="primary-btn"><i class="fa-solid fa-download"></i> Ekspor CSV Hasil</button>
      </div>
    </div>
  </header>
</template>

<script setup>
defineProps(['hasLeads'])
defineEmits(['load-db', 'load-sample', 'export-csv'])
</script>
