// ============================================================================
// ENHANCED AUDIT LOGGING SYSTEM
// ============================================================================
// Comprehensive audit logging with categorized actions and backend integration
// Maintains backward compatibility with existing localStorage system
// ============================================================================

import limitationController from '../services/limitationController';

const AUDIT_KEY = 'audit_log';
const ENHANCED_AUDIT_KEY = 'enhanced_audit_log';

// Audit categories
export const AUDIT_CATEGORIES = {
  VISITS: 'VISITS',
  CRM: 'CRM',
  DASHBOARD: 'DASHBOARD',
  ADMIN_ACTIONS: 'ADMIN_ACTIONS',
  KPI_COMPLIANCE: 'KPI_COMPLIANCE',
  SYSTEM: 'SYSTEM',
  ERROR: 'ERROR',
  AUTHENTICATION: 'AUTHENTICATION',
  NAVIGATION: 'NAVIGATION',
  DATA_EXPORT: 'DATA_EXPORT'
};

// Action types within categories
export const ACTION_TYPES = {
  // Visits
  VISIT_CREATED: 'VISIT_CREATED',
  VISIT_UPDATED: 'VISIT_UPDATED',
  VISIT_CANCELLED: 'VISIT_CANCELLED',
  VISIT_COMPLETED: 'VISIT_COMPLETED',
  LIMITATION_CHECK: 'LIMITATION_CHECK',
  LIMITATION_VIOLATION: 'LIMITATION_VIOLATION',

  // CRM
  CUSTOMER_CREATED: 'CUSTOMER_CREATED',
  CUSTOMER_UPDATED: 'CUSTOMER_UPDATED',
  CUSTOMER_DELETED: 'CUSTOMER_DELETED',
  CRM_ACTIVITY_ADDED: 'CRM_ACTIVITY_ADDED',
  CALLBACK_SCHEDULED: 'CALLBACK_SCHEDULED',

  // Dashboard
  DASHBOARD_VIEWED: 'DASHBOARD_VIEWED',
  DASHBOARD_FILTERED: 'DASHBOARD_FILTERED',
  REPORT_GENERATED: 'REPORT_GENERATED',
  DATA_EXPORTED: 'DATA_EXPORTED',

  // Admin Actions
  USER_CREATED: 'USER_CREATED',
  USER_UPDATED: 'USER_UPDATED',
  USER_DELETED: 'USER_DELETED',
  ROLE_CHANGED: 'ROLE_CHANGED',
  PERMISSION_MODIFIED: 'PERMISSION_MODIFIED',
  SYSTEM_CONFIG_UPDATED: 'SYSTEM_CONFIG_UPDATED',

  // KPI Compliance
  KPI_CHECKED: 'KPI_CHECKED',
  REASON_SUBMITTED: 'REASON_SUBMITTED',
  REASON_APPROVED: 'REASON_APPROVED',
  REASON_REJECTED: 'REASON_REJECTED',

  // System
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  SESSION_EXPIRED: 'SESSION_EXPIRED',
  API_CALL: 'API_CALL',

  // Errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  SYSTEM_ERROR: 'SYSTEM_ERROR',

  // Navigation
  PAGE_VIEW: 'PAGE_VIEW',
  TAB_SWITCH: 'TAB_SWITCH',
  MODAL_OPEN: 'MODAL_OPEN',
  MODAL_CLOSE: 'MODAL_CLOSE'
};

// ============================================================================
// ENHANCED AUDIT FUNCTIONS
// ============================================================================

/**
 * Log audit event with enhanced categorization and backend integration
 * @param {Object} eventData - Audit event data
 * @param {string} eventData.user_id - User ID performing the action
 * @param {string} eventData.category - Audit category
 * @param {string} eventData.action_type - Specific action type
 * @param {string} eventData.description - Human-readable description
 * @param {Object} eventData.parameters - Additional parameters
 * @param {Object} eventData.old_values - Previous values (for updates)
 * @param {Object} eventData.new_values - New values (for updates)
 * @param {string} eventData.page_name - Current page name
 * @param {string} eventData.function_name - Function name where event occurred
 * @param {string} eventData.error_message - Error message if applicable
 * @param {boolean} eventData.success - Whether action was successful
 * @param {number} eventData.execution_time - Execution time in milliseconds
 * @param {string} eventData.risk_level - Risk level (LOW, MEDIUM, HIGH, CRITICAL)
 * @param {Array} eventData.tags - Additional tags for categorization
 */
export async function logAuditEvent(eventData) {
  const auditEvent = {
    timestamp: new Date().toISOString(),
    session_id: getSessionId(),
    page_name: window.location.pathname,
    user_agent: navigator.userAgent,
    ...eventData
  };

  try {
    // Try to log to backend first
    const result = await limitationController.logAuditEvent(auditEvent);

    if (result.success) {
      return result;
    }

    // Backend logging failed, fallback to localStorage
    throw new Error('Backend logging failed');

  } catch (error) {
    console.warn('Backend audit logging failed, using localStorage fallback:', error.message);

    // Fallback to localStorage
    logToLocalStorage(auditEvent);

    return {
      success: false,
      fallback: true,
      message: 'Logged to localStorage due to backend failure'
    };
  }
}

/**
 * Log admin actions with enhanced tracking
 * @param {string} adminUserId - Admin user ID
 * @param {Object} actionData - Admin action details
 */
export async function logAdminAction(adminUserId, actionData) {
  const adminEvent = {
    category: AUDIT_CATEGORIES.ADMIN_ACTIONS,
    risk_level: actionData.risk_level || 'MEDIUM',
    system_component: actionData.system_component,
    target_user: actionData.target_user,
    configuration_changes: actionData.configuration_changes,
    security_event: actionData.security_event,
    approval_required: actionData.approval_required,
    reason: actionData.reason,
    compliance_flags: actionData.compliance_flags,
    ...actionData
  };

  try {
    const result = await limitationController.logAdminAction(adminUserId, adminEvent);
    return result;
  } catch (error) {
    console.error('Admin action logging failed:', error);
    // Also log to localStorage as backup
    await logAuditEvent({
      user_id: adminUserId,
      ...adminEvent,
      fallback: true
    });
    return { success: false, message: 'Admin action logging failed' };
  }
}

// ============================================================================
// CATEGORY-SPECIFIC LOGGING FUNCTIONS
// ============================================================================

/**
 * Log visit-related actions
 */
export async function logVisitAction(userId, actionType, visitData) {
  return await logAuditEvent({
    user_id: userId,
    category: AUDIT_CATEGORIES.VISITS,
    action_type: actionType,
    description: `Visit ${actionType.toLowerCase().replace('_', ' ')}: ${visitData.customer_id}`,
    parameters: {
      customer_id: visitData.customer_id,
      visit_date: visitData.visit_date,
      visit_outcome: visitData.visit_outcome,
      order_gmv: visitData.order_gmv,
      location: visitData.location,
      ...visitData
    }
  });
}

/**
 * Log CRM-related actions
 */
export async function logCrmAction(userId, actionType, crmData) {
  return await logAuditEvent({
    user_id: userId,
    category: AUDIT_CATEGORIES.CRM,
    action_type: actionType,
    description: `CRM ${actionType.toLowerCase().replace('_', ' ')}: ${crmData.customer_id}`,
    parameters: {
      customer_id: crmData.customer_id,
      ticket_id: crmData.ticket_id,
      call_reason: crmData.call_reason,
      call_outcome: crmData.call_outcome,
      next_action: crmData.next_action,
      ...crmData
    }
  });
}

/**
 * Log dashboard interactions
 */
export async function logDashboardAction(userId, actionType, dashboardData) {
  return await logAuditEvent({
    user_id: userId,
    category: AUDIT_CATEGORIES.DASHBOARD,
    action_type: actionType,
    description: `Dashboard ${actionType.toLowerCase().replace('_', ' ')}`,
    parameters: {
      filters_applied: dashboardData.filters,
      date_range: dashboardData.date_range,
      selected_reps: dashboardData.selected_reps,
      export_format: dashboardData.export_format,
      ...dashboardData
    }
  });
}

/**
 * Log KPI compliance actions
 */
export async function logKpiAction(userId, actionType, kpiData) {
  return await logAuditEvent({
    user_id: userId,
    category: AUDIT_CATEGORIES.KPI_COMPLIANCE,
    action_type: actionType,
    description: `KPI ${actionType.toLowerCase().replace('_', ' ')}: ${kpiData.kpi_type}`,
    parameters: {
      kpi_type: kpiData.kpi_type,
      target_value: kpiData.target_value,
      actual_value: kpiData.actual_value,
      achievement_percentage: kpiData.achievement_percentage,
      reason_category: kpiData.reason_category,
      ...kpiData
    }
  });
}

/**
 * Log navigation actions
 */
export async function logNavigationAction(userId, pageName, actionType = 'PAGE_VIEW') {
  return await logAuditEvent({
    user_id: userId,
    category: AUDIT_CATEGORIES.NAVIGATION,
    action_type: actionType,
    page_name: pageName,
    description: `Navigation: ${actionType.toLowerCase().replace('_', ' ')} ${pageName}`,
    parameters: {
      referrer: document.referrer,
      timestamp: Date.now()
    }
  });
}

/**
 * Log error events
 */
export async function logError(userId, errorData) {
  return await logAuditEvent({
    user_id: userId,
    category: AUDIT_CATEGORIES.ERROR,
    action_type: errorData.error_type || 'SYSTEM_ERROR',
    description: `Error: ${errorData.error_message}`,
    error_message: errorData.error_message,
    success: false,
    parameters: {
      error_stack: errorData.error_stack,
      error_code: errorData.error_code,
      component: errorData.component,
      user_action: errorData.user_action,
      ...errorData.context
    }
  });
}

// ============================================================================
// SEARCH AND RETRIEVAL FUNCTIONS
// ============================================================================

/**
 * Search audit logs with advanced filtering
 * @param {Object} searchParams - Search parameters
 * @returns {Promise<Object>} Search results
 */
export async function searchAuditLogs(searchParams) {
  try {
    const result = await limitationController.searchAuditLogs(searchParams);
    return result;
  } catch (error) {
    console.error('Audit log search failed:', error);
    // Fallback to localStorage search
    return searchLocalAuditLogs(searchParams);
  }
}

/**
 * Get audit logs for a specific user
 * @param {string} userId - User ID
 * @param {Object} filters - Additional filters
 * @returns {Promise<Array>} User audit logs
 */
export async function getUserAuditLogs(userId, filters = {}) {
  return await searchAuditLogs({
    user_id: userId,
    ...filters
  });
}

/**
 * Get audit logs for a specific category
 * @param {string} category - Audit category
 * @param {Object} filters - Additional filters
 * @returns {Promise<Array>} Category audit logs
 */
export async function getCategoryAuditLogs(category, filters = {}) {
  return await searchAuditLogs({
    category: category,
    ...filters
  });
}

/**
 * Get admin action logs
 * @param {Object} filters - Filters for admin logs
 * @returns {Promise<Array>} Admin action logs
 */
export async function getAdminActionLogs(filters = {}) {
  return await searchAuditLogs({
    category: AUDIT_CATEGORIES.ADMIN_ACTIONS,
    ...filters
  });
}

// ============================================================================
// BACKWARD COMPATIBILITY FUNCTIONS
// ============================================================================

/**
 * Legacy audit logging function (maintains compatibility)
 * @param {Object} params - Legacy parameters
 */
export function logAudit({ username, action, details }) {
  // Convert legacy format to enhanced format
  logAuditEvent({
    user_id: username,
    category: getCategoryFromAction(action),
    action_type: action,
    description: details || action,
    parameters: { legacy: true, original_details: details }
  });
}

/**
 * Get audit logs (legacy compatibility)
 * @returns {Array} Audit logs from localStorage
 */
export function getAuditLogs() {
  return JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
}

/**
 * Clear audit logs (legacy compatibility)
 */
export function clearAuditLogs() {
  localStorage.removeItem(AUDIT_KEY);
  localStorage.removeItem(ENHANCED_AUDIT_KEY);
}

/**
 * Export audit logs (legacy compatibility)
 * @param {Array} logs - Logs to export
 */
export function exportAuditLogs(logs) {
  if (!logs || !logs.length) return;

  const csvRows = [
    ['Date', 'User', 'Action', 'Details'],
    ...logs.map((log) =>
      [
        `"${log.timestamp}"`,
        `"${log.username || log.user_id}"`,
        `"${log.action || log.action_type}"`,
        `"${(log.details || log.description || '').replace(/"/g, '""')}"`,
      ].join(','),
    ),
  ];
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'audit-log.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get category from legacy action string
 * @param {string} action - Legacy action string
 * @returns {string} Audit category
 */
function getCategoryFromAction(action) {
  const actionLower = action.toLowerCase();

  if (actionLower.includes('visit') || actionLower.includes('customer')) {
    return AUDIT_CATEGORIES.VISITS;
  } else if (actionLower.includes('admin') || actionLower.includes('user')) {
    return AUDIT_CATEGORIES.ADMIN_ACTIONS;
  } else if (actionLower.includes('dashboard') || actionLower.includes('report')) {
    return AUDIT_CATEGORIES.DASHBOARD;
  } else if (actionLower.includes('login') || actionLower.includes('auth')) {
    return AUDIT_CATEGORIES.AUTHENTICATION;
  } else {
    return AUDIT_CATEGORIES.SYSTEM;
  }
}

/**
 * Get session ID
 * @returns {string} Session ID
 */
function getSessionId() {
  let sessionId = sessionStorage.getItem('session_id');
  if (!sessionId) {
    sessionId = 'SESS_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem('session_id', sessionId);
  }
  return sessionId;
}

/**
 * Fallback localStorage logging
 * @param {Object} eventData - Audit event data
 */
function logToLocalStorage(eventData) {
  try {
    const logs = JSON.parse(localStorage.getItem(ENHANCED_AUDIT_KEY) || '[]');
    logs.unshift({
      ...eventData,
      local_fallback: true
    });

    // Keep only last 1000 entries
    if (logs.length > 1000) {
      logs.splice(1000);
    }

    localStorage.setItem(ENHANCED_AUDIT_KEY, JSON.stringify(logs));
  } catch (error) {
    console.error('Local audit logging failed:', error);
  }
}

/**
 * Search local audit logs (fallback)
 * @param {Object} searchParams - Search parameters
 * @returns {Object} Search results
 */
function searchLocalAuditLogs(searchParams) {
  try {
    const logs = JSON.parse(localStorage.getItem(ENHANCED_AUDIT_KEY) || '[]');
    let filteredLogs = logs;

    // Apply filters
    if (searchParams.user_id) {
      filteredLogs = filteredLogs.filter(log =>
        log.user_id && log.user_id.toLowerCase().includes(searchParams.user_id.toLowerCase())
      );
    }

    if (searchParams.category) {
      filteredLogs = filteredLogs.filter(log =>
        log.category === searchParams.category
      );
    }

    if (searchParams.action_type) {
      filteredLogs = filteredLogs.filter(log =>
        log.action_type && log.action_type.toLowerCase().includes(searchParams.action_type.toLowerCase())
      );
    }

    if (searchParams.date_from) {
      const fromDate = new Date(searchParams.date_from);
      filteredLogs = filteredLogs.filter(log =>
        new Date(log.timestamp) >= fromDate
      );
    }

    if (searchParams.date_to) {
      const toDate = new Date(searchParams.date_to);
      filteredLogs = filteredLogs.filter(log =>
        new Date(log.timestamp) <= toDate
      );
    }

    // Sort by timestamp (newest first)
    filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Apply pagination
    const page = searchParams.page || 1;
    const limit = searchParams.limit || 100;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return {
      results: filteredLogs.slice(startIndex, endIndex),
      total_count: filteredLogs.length,
      page: page,
      limit: limit,
      total_pages: Math.ceil(filteredLogs.length / limit),
      local_fallback: true
    };

  } catch (error) {
    console.error('Local audit search failed:', error);
    return {
      results: [],
      total_count: 0,
      page: 1,
      limit: 100,
      total_pages: 0,
      local_fallback: true
    };
  }
}

// ============================================================================
// REACT HOOKS FOR EASY INTEGRATION
// ============================================================================

/**
 * Custom hook for audit logging
 * @returns {Object} Audit logging functions
 */
export function useAuditLogger() {
  const logEvent = async (eventData) => {
    return await logAuditEvent({
      user_id: eventData.user_id,
      ...eventData
    });
  };

  const logVisitAction = async (userId, actionType, visitData) => {
    return await logVisitAction(userId, actionType, visitData);
  };

  const logCrmAction = async (userId, actionType, crmData) => {
    return await logCrmAction(userId, actionType, crmData);
  };

  const logDashboardAction = async (userId, actionType, dashboardData) => {
    return await logDashboardAction(userId, actionType, dashboardData);
  };

  const logError = async (userId, errorData) => {
    return await logError(userId, errorData);
  };

  const searchLogs = async (searchParams) => {
    return await searchAuditLogs(searchParams);
  };

  return {
    logEvent,
    logVisitAction,
    logCrmAction,
    logDashboardAction,
    logError,
    searchLogs,
    categories: AUDIT_CATEGORIES,
    actionTypes: ACTION_TYPES
  };
}
