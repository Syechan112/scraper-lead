import { ref } from 'vue'
import Papa from 'papaparse'
import { state, PRESETS } from './state'
import { copyToClipboard, showToast } from './utils'
import { generateMessage as createMessage } from './template-engine'

export function useTemplate() {
  const template = state.template
  const selectedPreset = state.selectedPreset

  const presetOpen = ref(false)
  const toneOpen = ref(false)
  const showAIModal = ref(false)
  const aiOffer = ref('Jasa Pembuatan Website Sales Funnel & Otomasi Order WhatsApp')
  const aiTone = ref('santai_profesional')

  const tones = {
    santai_profesional: 'Santai tapi Profesional',
    sopan_b2b: 'Sopan & Formal',
    direct_to_point: 'Ringkas & To The point'
  }

  const selectPreset = (key) => {
    selectedPreset.value = key
    presetOpen.value = false
    if (key !== 'preset_custom') template.value = PRESETS[key]
    generateAllMessages()
  }

  const generateAllMessages = () => {
    state.leads.value.forEach(lead => {
      lead.generatedMessage = createMessage(lead.data, template.value, state.headers.value)
    })
  }

  const clearTemplate = () => {
    template.value = ''
    selectedPreset.value = 'preset_custom'
    generateAllMessages()
  }

  const insertVariable = (header) => {
    const textarea = document.querySelector('textarea[placeholder="Tuliskan format pesan outreach Anda di sini..."]')
    if (textarea) {
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const tag = `[${header}]`
      template.value = template.value.substring(0, start) + tag + template.value.substring(end)
      selectedPreset.value = 'preset_custom'
      generateAllMessages()
    }
  }

  const copyMessage = (lead) => {
    const name = lead?.data?.name || lead?.data?.['Nama Bisnis'] || 'prospek'
    copyToClipboard(lead.generatedMessage)
    showToast(`Pesan untuk ${name} disalin`, 'success')
  }

  const copyAllMessages = () => {
    const all = state.leads.value.map((l, i) => `--- PESAN #${i + 1} ---\n${l.generatedMessage}`).join('\n\n')
    copyToClipboard(all)
    showToast('Semua pesan disalin', 'success')
  }

  const exportToCSV = () => {
    if (!state.leads.value.length) { showToast('Tidak ada data untuk diekspor.', 'warning'); return }
    const csv = Papa.unparse(state.leads.value.map(l => ({ ...l.data, Pesan_Outreach_Generated: l.generatedMessage, Status_Kirim: l.status === 'sent' ? 'Sudah Dikirim' : 'Belum Dikirim' })))
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `outreach_results_${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    showToast('File CSV berhasil didownload', 'success')
  }

  const applyAI = () => {
    template.value = template.value + `\n\n[Penawaran: ${aiOffer.value}]`
    generateAllMessages()
    showAIModal.value = false
    showToast('Template diperbarui', 'success')
  }

  return {
    template, selectedPreset, presetOpen, toneOpen, showAIModal,
    aiOffer, aiTone, tones,
    selectPreset, generateAllMessages, clearTemplate, insertVariable,
    copyMessage, copyAllMessages, exportToCSV, applyAI
  }
}
