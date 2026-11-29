<template>
  <div class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" @click.self="$emit('close')">
    <div class="bg-zinc-900 max-w-md w-full rounded-xl border border-zinc-700 shadow-2xl p-5 space-y-4">
      <div class="flex items-center justify-between border-b border-zinc-800 pb-3">
        <h3 class="text-xs font-semibold">Penyesuaian Gaya Bahasa & Penawaran</h3>
        <button @click="$emit('close')"><i class="fa-solid fa-xmark text-zinc-500"></i></button>
      </div>
      <p class="text-xs text-zinc-400 leading-relaxed">Sesuaikan penawaran atau tone bicara Anda. Sistem akan memperbarui template master.</p>
      <input 
        :value="aiOffer" 
        @input="$emit('update:aiOffer', $event.target.value)"
        class="textarea py-2" 
        placeholder="Produk / layanan Anda" 
      />
      <div class="relative">
        <button @click="$emit('toggle-tone')" class="custom-select">
          <span>{{ tones[aiTone] }}</span>
          <i :class="['fa-solid fa-chevron-down', { 'rotate-180': toneOpen }]" class="transition-transform"></i>
        </button>
        <div v-if="toneOpen" class="dropdown" @click.away="$emit('toggle-tone')">
          <button v-for="(label, key) in tones" :key="key" @click="$emit('select-tone', key)" class="dropdown-item">
            {{ label }}
            <i v-if="key === aiTone" class="fa-solid fa-check text-emerald-400"></i>
          </button>
        </div>
      </div>
      <div class="flex justify-end gap-2">
        <button @click="$emit('close')" class="small-btn">Batal</button>
        <button @click="$emit('apply')" class="primary-btn">Perbarui Template</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps(['aiOffer', 'aiTone', 'toneOpen', 'tones'])
defineEmits(['update:aiOffer', 'toggle-tone', 'select-tone', 'close', 'apply'])
</script>
