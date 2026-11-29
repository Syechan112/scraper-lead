import axios from "axios";
import { state } from "./state.js";

const loadDatabaseTables = async () => {
  try {
    const response = await axios.get("http://localhost:3001/api/tables");
    if (response.data.success) {
      state.dbTables.value = response.data.tables;
      return response.data.tables;
    }
  } catch (error) {
    console.error("Failed to load database tables:", error);
    throw error;
  }
};

const loadTableData = async (tableName) => {
  try {
    const response = await axios.get(`http://localhost:3001/api/data/${tableName}`);
    if (response.data.success) {
      state.dbTableData.value[tableName] = response.data.data;
      return response.data.data;
    }
  } catch (error) {
    console.error(`Failed to load data from table ${tableName}:`, error);
    throw error;
  }
};

const loadTableSchema = async (tableName) => {
  try {
    const response = await axios.get(`http://localhost:3001/api/schema/${tableName}`);
    if (response.data.success) {
      state.dbSchemaInfo.value[tableName] = response.data.schema;
      return response.data.schema;
    }
  } catch (error) {
    console.error(`Failed to load schema for table ${tableName}:`, error);
    throw error;
  }
};

const loadAllLeads = async () => {
  try {
    const response = await axios.get("http://localhost:3001/api/all-leads");
    if (response.data.success) {
      state.leads.value = response.data.leads;
      state.dbLoaded.value = true;
      state.headers.value = Object.keys(response.data.leads[0]?.data || {});
      return response.data.leads;
    }
  } catch (error) {
    console.error("Failed to load all leads:", error);
    throw error;
  }
};

const loadDatabaseLeadsWithTables = async () => {
  try {
    const response = await axios.get("http://localhost:3001/api/tables");
    if (response.data.success) {
      state.dbTables.value = response.data.tables;
      if (response.data.tables.includes("leads")) {
        const leadsResponse = await axios.get("http://localhost:3001/api/leads");
        if (leadsResponse.data.success) {
          state.leads.value = leadsResponse.data.leads;
          state.dbLoaded.value = true;
          state.headers.value = Object.keys(leadsResponse.data.leads[0]?.data || {});
          return leadsResponse.data.leads;
        }
      }
    }
  } catch (error) {
    console.error("Failed to load database with tables:", error);
    throw error;
  }
};

const clearAllLeads = async () => {
  try {
    const response = await axios.post("http://localhost:3001/api/clear");
    if (response.data.success) {
      state.leads.value = [];
      state.dbLoaded.value = false;
      return response.data;
    }
  } catch (error) {
    console.error("Failed to clear database:", error);
    throw error;
  }
};

const exportToSQLite = async (data, filename) => {
  try {
    const response = await axios.post("http://localhost:3001/api/export", { data, filename });
    if (response.data.success) return response.data;
  } catch (error) {
    console.error("Failed to export to SQLite:", error);
    throw error;
  }
};

export {
  loadDatabaseTables,
  loadTableData,
  loadTableSchema,
  loadAllLeads,
  loadDatabaseLeadsWithTables,
  clearAllLeads,
  exportToSQLite,
};
