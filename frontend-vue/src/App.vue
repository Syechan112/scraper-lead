<template>
  <div class="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-zinc-100 font-sans">
    <div id="toast-container" class="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

    <AppHeader 
      :hasLeads="hasLeads" 
      @load-db="loadLeadsFromDatabase" 
      @load-sample="loadSampleData" 
      @export-csv="exportToCSV" 
    />

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <StatsPanel :stats="stats" />

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-5 space-y-5">
          <UploadCard 
            :fileName="fileName" 
            :isDragging="isDragging" 
            :headers="headers" 
            @trigger-file="triggerFileInput" 
            @drop="handleDrop" 
            @dragover="isDragging = true" 
            @dragleave="isDragging = false" 
            @file-change="onFileChange" 
            @insert-var="insertVariable" 
          />

          <TemplateCard 
            :template="template" 
            :selectedPreset="selectedPreset" 
            :presetOpen="presetOpen" 
            :presetLabels="PRESET_LABELS" 
            @update:template="onTemplateInput" 
            @toggle-preset="presetOpen = !presetOpen" 
            @select-preset="selectPreset" 
            @clear-template="clearTemplate" 
            @generate-all="generateAllMessages" 
            @open-ai="showAIModal = true" 
          />
        </div>

        <div class="lg:col-span-7 space-y-3.5">
          <LeadsToolbar 
            :searchQuery="searchQuery" 
            :filterStatus="filterStatus" 
            :viewMode="viewMode" 
            :filters="filters" 
            @update:searchQuery="searchQuery = $event" 
            @update:filterStatus="filterStatus = $event" 
            @update:viewMode="viewMode = $event" 
            @copy-all="copyAllMessages" 
          />

          <LeadsTable 
            v-if="viewMode === 'table'" 
            :leads="filteredLeads" 
            :getLeadName="getLeadName" 
            :getLeadPhone="getLeadPhone" 
            :getWhatsAppUrl="getWhatsAppUrl" 
            @copy-msg="copyMessage" 
            @mark-sent="markSent" 
          />

          <LeadCards 
            v-else 
            :leads="filteredLeads" 
            :getLeadName="getLeadName" 
            :getLeadPhone="getLeadPhone" 
            :getWhatsAppUrl="getWhatsAppUrl" 
            @copy-msg="copyMessage" 
            @mark-sent="markSent" 
          />
        </div>
      </div>
    </main>

    <AIModal 
      v-if="showAIModal" 
      :aiOffer="aiOffer" 
      :aiTone="aiTone" 
      :toneOpen="toneOpen" 
      :tones="tones" 
      @update:aiOffer="aiOffer = $event" 
      @toggle-tone="toneOpen = !toneOpen" 
      @select-tone="(key) => { aiTone = key; toneOpen = false }" 
      @close="showAIModal = false" 
      @apply="applyAI" 
    />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { PRESETS, PRESET_LABELS } from './composables/state'
import { useOutreach } from './composables/useOutreach'

import AppHeader from './components/AppHeader.vue'
import StatsPanel from './components/StatsPanel.vue'
import UploadCard from './components/UploadCard.vue'
import TemplateCard from './components/TemplateCard.vue'
import LeadsToolbar from './components/LeadsToolbar.vue'
import LeadsTable from './components/LeadsTable.vue'
import LeadCards from './components/LeadCards.vue'
import AIModal from './components/AIModal.vue'

const {
  fileName, isDragging, presetOpen, toneOpen, showAIModal, viewMode,
  aiOffer, aiTone, filters, tones,
  headers, template, selectedPreset, filterStatus, searchQuery,
  hasLeads, stats, filteredLeads,
  getLeadPhone, getLeadName, getWhatsAppUrl,
  loadLeadsFromDatabase, loadSampleData,
  triggerFileInput, onFileChange, handleDrop,
  selectPreset, generateAllMessages, clearTemplate, insertVariable,
  markSent, copyMessage, copyAllMessages,
  exportToCSV, applyAI
} = useOutreach()

const onTemplateInput = (value) => {
  template.value = value
  generateAllMessages()
}

onMounted(() => {
  template.value = PRESETS.preset_1
  loadSampleData()
})
</script>
