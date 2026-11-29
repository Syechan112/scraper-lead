import { ref, computed } from 'vue'
import Papa from 'papaparse'
import { state, PRESETS, SAMPLE_CSV_DATA } from './state'
import { useTemplate } from './useTemplate'
import { showToast } from './utils'
import { generateMessage as createMessage } from './template-engine'
import { loadDatabaseLeadsWithTables } from './database'

export function useLeadsData() {
  const fileName = ref('')
  const isDragging = ref(false)
  const viewMode = ref('table')

  const leads = state.leads
  const headers = state.headers
  const filterStatus = state.filterStatus
  const searchQuery = state.searchQuery

  const filters = [
    { key: 'all', label: 'Semua' },
    { key: 'pending', label: 'Pending' },
    { key: 'sent', label: 'Terkirim' }
  ]

  const hasLeads = computed(() => leads.value.length > 0)

  const stats = computed(() => {
    const total = leads.value.length
    const generated = leads.value.filter(l => l.generatedMessage && l.generatedMessage.length > 0).length
    const sent = leads.value.filter(l => l.status === 'sent').length
    const progress = total > 0 ? Math.round((sent / total) * 100) : 0
    return { total, generated, sent, progress }
  })

  const findHeader = (regex) => headers.value.find(h => regex.test(h)) || ''

  const getLeadPhone = (lead) => {
    const phoneKey = findHeader(/phone whatsapp|phone wa|phone raw|no whatsapp|whatsapp|telepon|phone|hp|no/i)
    return phoneKey ? lead.data[phoneKey] : ''
  }

  const getLeadName = (lead) => {
    const nameKey = findHeader(/name|nama bisnis|nama|business|brand/i)
    return nameKey ? lead.data[nameKey] : 'Klien'
  }

  const formatPhone = (value) => String(value ?? '').replace(/\D/g, '').replace(/^0/, '62')

  const getWhatsAppUrl = (phone, message) => {
    if (!phone) return ''
    return `https://wa.me/${formatPhone(phone)}?text=${encodeURIComponent(message)}`
  }

  const filteredLeads = computed(() => leads.value.filter(lead => {
    if (filterStatus.value !== 'all' && lead.status !== filterStatus.value) return false
    if (searchQuery.value) {
      const rowValues = Object.values(lead.data).join(' ').toLowerCase()
      return rowValues.includes(searchQuery.value.toLowerCase().trim())
    }
    return true
  }))

  const markSent = (lead) => { lead.status = 'sent' }
  const toggleStatus = (lead) => { lead.status = lead.status === 'sent' ? 'pending' : 'sent' }

  const loadLeadsFromDatabase = async () => {
    try {
      showToast('Memuat data dari leads.db...', 'info')
      const loadedLeads = await loadDatabaseLeadsWithTables()
      if (loadedLeads && loadedLeads.length) {
        fileName.value = 'leads.db'
        useTemplate().generateAllMessages()
        showToast(`Berhasil memuat ${loadedLeads.length} leads dari SQLite!`, 'success')
      } else {
        showToast('Tidak ada data di tabel leads.', 'warning')
      }
    } catch (error) {
      showToast('Gagal terhubung ke database backend: ' + error.message, 'error')
    }
  }

  const mapRows = (rows, fields) => rows.map((data, idx) => ({
    id: idx + 1,
    data,
    generatedMessage: createMessage(data, state.template.value, fields),
    status: 'pending'
  }))

  const loadSampleData = () => {
    const result = Papa.parse(SAMPLE_CSV_DATA, { header: true, skipEmptyLines: true, dynamicTyping: true })
    headers.value = result.meta.fields
    leads.value = mapRows(result.data, result.meta.fields)
    fileName.value = 'sample.csv'
    showToast('Data sampel berhasil dimuat', 'success')
  }

  const triggerFileInput = () => document.getElementById('csv-file-input')?.click()

  const handleDrop = (event) => {
    isDragging.value = false
    handleFileUpload(event.dataTransfer.files?.[0])
  }

  const handleFileUpload = (file) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) { showToast('Mohon gunakan file berformat .csv', 'error'); return }
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const results = Papa.parse(e.target.result, { header: true, skipEmptyLines: true, encoding: 'UTF-8', dynamicTyping: true })
        if (!results.data?.length) { showToast('File CSV tidak memiliki data.', 'error'); return }
        headers.value = results.meta.fields
        leads.value = mapRows(results.data, results.meta.fields)
        fileName.value = file.name
        showToast('File berhasil diupload', 'success')
      } catch (error) { showToast('Gagal membaca file: ' + error.message, 'error') }
    }
    reader.readAsText(file)
  }

  const onFileChange = (event) => handleFileUpload(event.target.files?.[0])

  return {
    fileName, isDragging, viewMode, leads, headers, filters,
    hasLeads, stats, findHeader,
    getLeadPhone, getLeadName, getWhatsAppUrl, formatPhone,
    filteredLeads, markSent, toggleStatus,
    loadLeadsFromDatabase, loadSampleData,
    triggerFileInput, onFileChange, handleDrop, handleFileUpload
  }
}
