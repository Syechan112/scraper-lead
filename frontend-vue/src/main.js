import { createApp } from "vue";
import App from "./App.vue";

// Import state and constants from the new state composable
export { state, PRESETS, PRESET_LABELS, SAMPLE_CSV_DATA } from "./composables/state.js";
// Import utility functions from utils composable
export { escapeHtml, escapeRegExp, copyToClipboard, showToast } from "./composables/utils.js";
// Import message generation and database API
export { generateMessage } from "./composables/template-engine.js";
export {
  handleFileUpload,
  loadSampleData,
  processParsedData,
  insertVariableToTemplate,
  generateAllMessages,
} from "./composables/csv-handler.js";
export {
  loadDatabaseTables,
  loadTableData,
  loadTableSchema,
  loadAllLeads,
  loadDatabaseLeadsWithTables,
  clearAllLeads,
  exportToSQLite,
} from "./composables/database.js";

// Import the custom styles
import "./styles/app.css";

const app = createApp(App);
app.mount("#app");
