<template>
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
</template>

<script setup>
defineProps(['stats'])
</script>
