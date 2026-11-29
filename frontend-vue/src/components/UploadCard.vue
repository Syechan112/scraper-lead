<template>
  <section class="panel p-4 space-y-3">
    <div class="flex items-center justify-between">
      <h2 class="section-title"><span class="step">1</span>Upload File CSV Prospek</h2>
      <span v-if="fileName" class="text-[11px] font-medium text-emerald-500 truncate max-w-[140px]">{{ fileName }}</span>
    </div>
    <div 
      @click="$emit('trigger-file')" 
      @dragover.prevent="$emit('dragover')"
      @dragleave.prevent="$emit('dragleave')"
      @drop.prevent="$emit('drop', $event)"
      :class="{ 'border-emerald-600 bg-emerald-900/10': isDragging }"
      class="border-2 border-dashed border-zinc-700 hover:border-emerald-600/50 rounded-lg p-5 text-center transition cursor-pointer"
    >
      <input id="csv-file-input" type="file" accept=".csv" class="hidden" @change="$emit('file-change', $event)" />
      <div class="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 flex items-center justify-center mx-auto mb-2"><i class="fa-solid fa-upload text-xs"></i></div>
      <p class="text-xs font-medium text-zinc-300">Klik atau tarik file CSV ke sini</p>
      <p class="text-[11px] text-zinc-500 mt-0.5">Format: CSV (Header: Nama, Nama Bisnis, No WhatsApp, dll)</p>
    </div>
    <div>
      <p class="caption mb-1.5">Tag Variabel Terdeteksi:</p>
      <div class="flex flex-wrap gap-1.5 min-h-[34px] p-2 bg-zinc-950/50 rounded-lg border border-zinc-800">
        <button v-for="header in headers" :key="header" @click="$emit('insert-var', header)" class="tag">+ [{{ header }}]</button>
        <span v-if="!headers.length" class="caption italic">Upload CSV untuk melihat variabel tag</span>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps(['fileName', 'isDragging', 'headers'])
defineEmits(['trigger-file', 'drop', 'dragover', 'dragleave', 'file-change', 'insert-var'])
</script>
