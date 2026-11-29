<template>
  <section class="panel p-4 space-y-3.5">
    <div class="flex items-center justify-between">
      <h2 class="section-title"><span class="step">2</span>Atur Template Pesan</h2>
      <button @click="$emit('open-ai')" class="small-btn"><i class="fa-solid fa-sliders"></i> Gaya Pesan</button>
    </div>

    <!-- Custom Dropdown for Presets -->
    <div class="relative">
      <label class="caption block mb-1.5">Pilih Preset Pendekatan</label>
      <button @click="!presetOpen && $emit('toggle-preset')" class="custom-select">
        <span>{{ presetLabels[selectedPreset] || 'Pilih preset...' }}</span>
        <i :class="['fa-solid fa-chevron-down', { 'rotate-180': presetOpen }]" class="transition-transform duration-200"></i>
      </button>
      <div v-if="presetOpen" class="dropdown" @click.away="!presetOpen && $emit('toggle-preset')">
        <button v-for="(label, key) in presetLabels" :key="key" @click="$emit('select-preset', key)" class="dropdown-item">
          {{ label }}
          <i v-if="key === selectedPreset" class="fa-solid fa-check text-emerald-400"></i>
        </button>
      </div>
    </div>

    <div>
      <label class="caption block mb-1">Format Pesan Master:</label>
      <textarea 
        :value="template" 
        @input="$emit('update:template', $event.target.value)"
        rows="11" 
        class="textarea"
        placeholder="Tuliskan format pesan outreach Anda di sini..."
      ></textarea>
      <p class="text-[10px] text-zinc-600 text-right mt-1">{{ template.length }} karakter</p>
    </div>

    <div class="flex items-center justify-between">
      <button @click="$emit('clear-template')" class="text-xs text-zinc-500 hover:text-zinc-300">
        <i class="fa-regular fa-trash-can mr-1"></i>Kosongkan
      </button>
      <button @click="$emit('generate-all')" class="primary-btn">
        <i class="fa-solid fa-arrows-rotate"></i>Generate Semua Pesan
      </button>
    </div>
  </section>
</template>

<script setup>
defineProps(['template', 'selectedPreset', 'presetOpen', 'presetLabels'])
defineEmits(['update:template', 'toggle-preset', 'select-preset', 'clear-template', 'generate-all', 'open-ai'])
</script>
