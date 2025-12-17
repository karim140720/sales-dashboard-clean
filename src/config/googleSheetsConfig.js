// ============================================================================
// CENTRALIZED GOOGLE SHEETS & APPS SCRIPT CONFIGURATION
// ============================================================================
// This file centralizes all Google Sheets and Apps Script URLs/IDs
// to prevent conflicts and ensure correct routing
// ============================================================================

/**
 * MAIN GOOGLE SHEET (Primary Data)
 * Contains: Customers, Visits, Tasks, Targets, Users, etc.
 */
export const MAIN_SHEET = {
  SPREADSHEET_ID: '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk',
  CSV_EXPORT_BASE_URL: 'https://docs.google.com/spreadsheets/d/1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk/export?format=csv',
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec',
  
  // Sheet GIDs for CSV export
  SHEET_GIDS: {
    'Current Active Customers': '0',
    'New Customers': '364360587',
    'Visits': '1760571620',
    'Customers': '1221838362',
    'Forms': '2058006518',
    'CRM': '364360587',
    'Activities': '364360587',
    'Daily Tasks': '1380337894',
    'List': '974428315',
    'QuotationsAudit': '689949105',
    'Targets': '1329843933',
    "Today's Target": '1009658752',
    'Todays Target': '1009658752', // Alternative name
    'Vendors': '245087315',
    'Orders Logs': '114880480',
    'Tasks': '1447051499',
    'Users': '373789451',
  }
};

/**
 * AUDIT/LIMITATION CONTROLLER SHEET (Audit & System Data)
 * Contains: Audit_Logs, Limitation_Rules, KPI_Targets, Admin_Actions, etc.
 * 
 * This uses a separate Google Apps Script deployment specifically for the limitation controller
 */
export const AUDIT_SHEET = {
  SPREADSHEET_ID: '1Xex5-s2wy8zjIeotjGMyafGjnmS89K7mrElQZhJZECw',
  CSV_EXPORT_BASE_URL: 'https://docs.google.com/spreadsheets/d/1Xex5-s2wy8zjIeotjGMyafGjnmS89K7mrElQZhJZECw/export?format=csv',
  // Separate deployment URL for limitation controller and audit system
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwGYE-wGLdBME9b0sVkOFQebzdyKNiBYZ74i1CufX4Ho0GVqxHUOqMtBIBeoNt9qhgm4A/exec',
  
  // Sheet GIDs for CSV export
  SHEET_GIDS: {
    'Limitation_Rules': '1100062517',
    'KPI_Targets': '2027189536',
    'Audit_Logs': '337802112',
    'Admin_Actions': '1120546464',
    'KPI_Reasons': '1781035947',
    'User_Sessions': '664760620',
    'Visit_Schemes': '675226970',
    'System_Config': '291446988',
    'Scheduler': '539230700',
  }
};

/**
 * Determine which sheet/API to use based on table name
 * @param {string} tableName - Table name
 * @returns {Object} Sheet configuration
 */
export function getSheetConfig(tableName) {
  // Audit-related tables use AUDIT_SHEET
  const auditTables = [
    'audit_logs',
    'admin_actions',
    'limitation_rules',
    'kpi_targets',
    'user_sessions',
    'visit_schemes',
    'system_config'
  ];
  
  if (auditTables.includes(tableName?.toLowerCase())) {
    return AUDIT_SHEET;
  }
  
  // All other tables (including 'schedules') use MAIN_SHEET
  return MAIN_SHEET;
}

/**
 * Get the correct Apps Script URL for a table
 * @param {string} tableName - Table name
 * @returns {string} Apps Script URL
 */
export function getAppsScriptUrl(tableName) {
  const config = getSheetConfig(tableName);
  return config.APPS_SCRIPT_URL;
}

/**
 * Get the correct CSV export URL for a sheet
 * @param {string} tableName - Table name
 * @param {string} sheetName - Sheet name (optional, will be derived from tableName if not provided)
 * @returns {string} CSV export URL
 */
export function getCsvExportUrl(tableName, sheetName = null) {
  const config = getSheetConfig(tableName);
  
  // Map table names to sheet names
  const sheetNameMap = {
    'audit_logs': 'Audit_Logs',
    'admin_actions': 'Admin_Actions',
    'limitation_rules': 'Limitation_Rules',
    'kpi_targets': 'KPI_Targets',
    'user_sessions': 'User_Sessions',
    'visit_schemes': 'Visit_Schemes',
    'system_config': 'System_Config',
    'customers': 'Current Active Customers',
    'visits': 'Visits',
    'tasks': 'Tasks',
    'targets': 'Targets',
    'users': 'Users',
    'crm_activities': 'CRM',
    'daily_tasks': 'Daily Tasks',
    'orders_logs': 'Orders Logs',
    'vendors': 'Vendors',
    'quotations_audit': 'QuotationsAudit',
    'todays_target': "Today's Target",
    'scheduler': 'Scheduler',
    'schedules': 'Schedules',
  };
  
  const finalSheetName = sheetName || sheetNameMap[tableName?.toLowerCase()] || tableName;
  const gid = config.SHEET_GIDS[finalSheetName] || '0';
  
  return `${config.CSV_EXPORT_BASE_URL}&gid=${gid}`;
}

// Export default for backward compatibility
export default {
  MAIN_SHEET,
  AUDIT_SHEET,
  getSheetConfig,
  getAppsScriptUrl,
  getCsvExportUrl,
};

