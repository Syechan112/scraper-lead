<template>
  <div class="panel overflow-hidden">
    <div class="overflow-x-auto max-h-[680px]">
      <table class="w-full text-left text-xs border-collapse">
        <thead class="sticky top-0 bg-zinc-900 border-b border-zinc-700 z-10 text-zinc-300">
          <tr>
            <th class="p-3 font-semibold">ID</th>
            <th class="p-3 font-semibold">Nama Usaha</th>
            <th class="p-3 font-semibold">Kategori</th>
            <th class="p-3 font-semibold">No HP / WA</th>
            <th class="p-3 font-semibold">Alamat</th>
            <th class="p-3 font-semibold">Website</th>
            <th class="p-3 font-semibold text-center">Status</th>
            <th class="p-3 font-semibold text-center">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-zinc-800/60">
          <tr v-if="!leads.length">
            <td colspan="8" class="p-8 text-center text-zinc-500">
              Belum ada data leads. Klik <strong class="text-zinc-400">Muat dari Database</strong> atau upload file.
            </td>
          </tr>
          <tr v-for="lead in leads" :key="lead.id" class="hover:bg-zinc-800/40 transition">
            <td class="p-3 font-mono text-zinc-400">#{{ lead.id }}</td>
            <td class="p-3 font-medium text-zinc-200">
              <div>{{ getLeadName(lead) }}</div>
              <a v-if="lead.data.mapsUrl" :href="lead.data.mapsUrl" target="_blank" class="text-[10px] text-emerald-500 hover:underline">
                <i class="fa-solid fa-map-location-dot"></i> Buka Maps
              </a>
            </td>
            <td class="p-3 text-zinc-400">{{ lead.data.category || '-' }}</td>
            <td class="p-3 font-mono text-zinc-300">{{ getLeadPhone(lead) || '-' }}</td>
            <td class="p-3 text-zinc-400 max-w-[180px] truncate" :title="lead.data.address">{{ lead.data.address || '-' }}</td>
            <td class="p-3">
              <a v-if="lead.data.website" :href="lead.data.website" target="_blank" class="text-emerald-400 hover:underline max-w-[120px] truncate block" :title="lead.data.website">
                {{ lead.data.website }}
              </a>
              <span v-else class="text-zinc-600">-</span>
            </td>
            <td class="p-3 text-center">
              <span class="px-2 py-0.5 text-[10px] rounded font-medium" :class="lead.status === 'sent' ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-800' : 'bg-zinc-800 text-zinc-400'">
                {{ lead.status === 'sent' ? 'Terkirim' : 'Pending' }}
              </span>
            </td>
            <td class="p-3 text-center whitespace-nowrap space-x-1">
              <button @click="$emit('copy-msg', lead)" class="small-icon" title="Salin Pesan">
                <i class="fa-regular fa-copy"></i>
              </button>
              <a v-if="getLeadPhone(lead)" :href="getWhatsAppUrl(getLeadPhone(lead), lead.generatedMessage)" target="_blank" @click="$emit('mark-sent', lead)" class="wa-btn text-[11px] py-1 px-2" title="Kirim WhatsApp">
                <i class="fa-brands fa-whatsapp"></i>
              </a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
defineProps(['leads', 'getLeadName', 'getLeadPhone', 'getWhatsAppUrl'])
defineEmits(['copy-msg', 'mark-sent'])
</script>
