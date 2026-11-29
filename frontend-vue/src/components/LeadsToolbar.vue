<template>
  <div>
    <!-- Table/Card Toggle & View Mode -->
    <div class="flex items-center justify-between panel p-2 px-3 mb-3">
      <span class="text-xs font-semibold text-zinc-300">Tampilan Data Leads</span>
      <div class="flex items-center gap-1 bg-zinc-950/60 p-1 rounded-lg border border-zinc-800 text-xs">
        <button 
          @click="$emit('update:viewMode', 'table')" 
          :class="{ 'bg-emerald-600 text-white': viewMode === 'table', 'text-zinc-400': viewMode !== 'table' }"
          class="px-2.5 py-1 rounded transition"
        >
          <i class="fa-solid fa-table-list mr-1"></i>Tabel DB
        </button>
        <button 
          @click="$emit('update:viewMode', 'card')" 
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
          :value="searchQuery" 
          @input="$emit('update:searchQuery', $event.target.value)"
          class="search-input" 
          placeholder="Cari nama, usaha, hp..." 
        />
      </div>
      <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
        <div class="inline-flex bg-zinc-950/50 p-0.5 rounded-xl border border-zinc-700 text-xs">
          <button 
            v-for="filter in filters" 
            :key="filter.key" 
            @click="$emit('update:filterStatus', filter.key)"
            :class="{ 'bg-emerald-600 text-white': filterStatus === filter.key, 'text-zinc-400': filterStatus !== filter.key }"
            class="filter-btn"
          >
            {{ filter.label }}
          </button>
        </div>
        <button @click="$emit('copy-all')" class="small-btn">
          <i class="fa-regular fa-copy"></i> Salin Semua
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
defineProps(['searchQuery', 'filterStatus', 'viewMode', 'filters'])
defineEmits(['update:searchQuery', 'update:filterStatus', 'update:viewMode', 'copy-all'])
</script>
