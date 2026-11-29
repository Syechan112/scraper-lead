<template>
  <div class="space-y-3 max-h-[720px] overflow-y-auto pr-1">
    <div v-if="!leads.length" class="panel p-10 text-center">
      <div class="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto text-zinc-500 text-lg">
        <i class="fa-regular fa-folder-open"></i>
      </div>
      <h3 class="text-xs font-semibold text-zinc-300 mt-3">Belum Ada Data Terload</h3>
      <p class="text-xs text-zinc-500 max-w-sm mx-auto mt-2">Upload file CSV atau klik <strong class="text-zinc-400">Muat Data Sampel</strong>.</p>
    </div>
    <div v-else class="space-y-3">
      <div v-for="lead in leads" :key="lead.id" class="panel p-4">
        <div class="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-zinc-800">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded bg-zinc-800 text-zinc-400 font-bold text-[11px] flex items-center justify-center">#{{ lead.id }}</span>
            <div>
              <h4 class="text-xs font-semibold text-zinc-200">{{ getLeadName(lead) }}</h4>
              <p class="text-[11px] text-zinc-500">{{ getLeadPhone(lead) || 'No WA kosong' }}</p>
            </div>
          </div>
          <span class="px-2 py-0.5 text-[10px] rounded font-medium" :class="lead.status === 'sent' ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-800' : 'bg-zinc-800 text-zinc-400'">
            {{ lead.status === 'sent' ? 'Selesai' : 'Pending' }}
          </span>
        </div>
        <div class="message-box">{{ lead.generatedMessage }}</div>
        <div class="flex justify-end gap-2">
          <button @click="$emit('copy-msg', lead)" class="small-btn"><i class="fa-regular fa-copy"></i>Salin Teks</button>
          <a v-if="getLeadPhone(lead)" :href="getWhatsAppUrl(getLeadPhone(lead), lead.generatedMessage)" target="_blank" @click="$emit('mark-sent', lead)" class="wa-btn">
            <i class="fa-brands fa-whatsapp"></i>Kirim WhatsApp
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps(['leads', 'getLeadName', 'getLeadPhone', 'getWhatsAppUrl'])
defineEmits(['copy-msg', 'mark-sent'])
</script>
