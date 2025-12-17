// ============================================================================
// LIMITATION CONTROLLER SERVICE
// ============================================================================
// Frontend service for managing visit limitations and KPI compliance
// Integrates with Google Sheets for limitation rules
// ============================================================================

import { AUDIT_SHEET } from '../config/googleSheetsConfig';

// Use centralized configuration
const LIMITATION_SHEET_ID = AUDIT_SHEET.SPREADSHEET_ID;
const LIMITATION_SHEET_BASE_URL = AUDIT_SHEET.CSV_EXPORT_BASE_URL;
const LIMITATION_SHEET_GIDS = AUDIT_SHEET.SHEET_GIDS;

// Import googleSheets dynamically
let googleSheetsPromise = null;

function getGoogleSheets() {
  if (!googleSheetsPromise) {
    googleSheetsPromise = import('../views/dashboard/googleSheets').then(m => m.default);
  }
  return googleSheetsPromise;
}

/**
 * Format date to YYYY-MM-DD string
 * @param {Date|string} dateInput - Date to format
 * @returns {string} Formatted date string
 */
function formatDateString(dateInput) {
  if (!dateInput) return '';
  
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(date.getTime())) return '';
  
  return date.toISOString().split('T')[0];
}

/**
 * Parse date string to Date object, handling multiple formats
 * @param {string|Date} dateInput - Date string or Date object
 * @returns {Date|null} Parsed date or null if invalid
 */
function parseDate(dateInput) {
  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime()) ? null : dateInput;
  }

  if (!dateInput) return null;

  // Try ISO format first
  let date = new Date(dateInput);
  if (!isNaN(date.getTime())) {
    return date;
  }

  // Try DD/MM/YYYY format
  const parts = dateInput.split(' ');
  if (parts[0] && parts[0].includes('/')) {
    const [d, m, y] = parts[0].split('/').map(Number);
    date = new Date(y, m - 1, d);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  return null;
}

// Fetch data from limitation controller sheet using CSV export (same pattern as googleSheets.js)
async function fetchLimitationSheet(sheetName) {
  try {
    const Papa = await import('papaparse');
    const gid = LIMITATION_SHEET_GIDS[sheetName] || '0';
    const url = `${LIMITATION_SHEET_BASE_URL}&gid=${gid}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'text/csv',
        'Cache-Control': 'no-cache'
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 400 || response.status === 403) {
        return [];
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const csv = await response.text();

    if (!csv || csv.trim().length === 0) {
      return [];
    }

    return new Promise((resolve) => {
      Papa.default.parse(csv, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          resolve(results.data || []);
        },
        error: (error) => {
          resolve([]);
        }
      });
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      return [];
    }
    return [];
  }
}

class LimitationController {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes cache
    this.isLoggingAudit = false; // Guard flag to prevent infinite loops
  }

  // ============================================================================
  // CACHE MANAGEMENT
  // ============================================================================

  /**
   * Get cached data if still valid
   * @param {string} key - Cache key
   * @returns {any|null} Cached data or null if expired/not found
   */
  getCachedData(key) {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > this.cacheTimeout) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  /**
   * Set cached data with timestamp
   * @param {string} key - Cache key
   * @param {any} data - Data to cache
   */
  setCachedData(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Clear expired cache entries
   */
  clearExpiredCache() {
    const now = Date.now();
    const keysToDelete = [];

    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.cacheTimeout) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key));
  }

  // ============================================================================
  // VISIT LIMITATION FUNCTIONS
  // ============================================================================

  /**
   * Check if a visit is allowed based on limitation rules
   * @param {string} userId - User ID making the visit
   * @param {string} customerId - Customer ID being visited
   * @param {Date|string} visitDate - Date of the proposed visit
   * @returns {Promise<Object>} Result with allowed status and any violations
   */
  async checkVisitLimitations(userId, customerId, visitDate) {
    try {
      // Convert date to ISO string if Date object
      const dateStr = visitDate instanceof Date ? visitDate.toISOString() : visitDate;

      // Fetch limitation rules from limitation sheet
      const rules = await fetchLimitationSheet('Limitation_Rules');
      const activeRules = rules.filter(rule => {
        const isActive = rule.is_active === 'TRUE' || rule.is_active === true || rule.is_active === '1' || rule.active === 'TRUE' || rule.active === true;
        return isActive;
      });

      // Check violations
      const violations = [];
      const visitDateObj = new Date(dateStr);
      
      for (const rule of activeRules) {
        // Implement rule checking logic here
        // This is a simplified version - you may need to adjust based on your rule structure
        if (rule.user_id && rule.user_id.toLowerCase() !== userId.toLowerCase()) {
          continue;
        }
        
        // Add your specific rule validation logic here
        // For now, return allowed if no specific violations found
      }

      const result = {
        allowed: violations.length === 0,
        violations: violations,
        timestamp: new Date()
      };

      // Log the limitation check (non-blocking)
      this.logAuditEvent({
        action_type: 'LIMITATION_CHECK_FRONTEND',
        category: 'VISITS',
        description: `Frontend visit limitation check for customer ${customerId}`,
        parameters: {
          user_id: userId,
          customer_id: customerId,
          visit_date: dateStr,
          allowed: result.allowed,
          violations_count: violations.length
        }
      }).catch(() => {}); // Ignore audit logging errors

      return result;

    } catch (error) {
      // Don't log errors to avoid infinite loops
      // Return safe default - allow visit
      return {
        allowed: true,
        reason: 'Limitation check failed - allowing access',
        timestamp: new Date()
      };
    }
  }

  /**
   * Get active limitation rules for the system
   * @returns {Promise<Array>} Array of active limitation rules
   */
  async getActiveLimitationRules() {
    const cacheKey = 'active_limitation_rules';

    // Check cache first
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      // Fetch from limitation sheet using CSV export (same pattern as rest of project)
      const rules = await fetchLimitationSheet('Limitation_Rules');

      // Filter for active rules
      const activeRules = rules.filter(rule => {
        const isActive = rule.is_active === 'TRUE' || rule.is_active === true || rule.is_active === '1' || rule.active === 'TRUE' || rule.active === true;
        return isActive;
      });

      this.setCachedData(cacheKey, activeRules);
      return activeRules;

    } catch (error) {
      // Don't log errors to avoid infinite loops
      return [];
    }
  }

  // ============================================================================
  // KPI COMPLIANCE FUNCTIONS
  // ============================================================================

  /**
   * Get KPI targets for a user role
   * @param {string} userRole - User role
   * @returns {Promise<Array>} Array of KPI targets
   */
  async getKpiTargets(userRole) {
    const cacheKey = `kpi_targets_${userRole}`;

    // Check cache first
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const { fetchGAS } = await import('../utils/unifiedDataService');
      const result = await fetchGAS({
        action: 'getKpiTargets',
        user_role: userRole
      });

      const targets = result.data?.targets || result.targets || [];
      this.setCachedData(cacheKey, targets);
      return targets;

    } catch (error) {
      console.error('Failed to fetch KPI targets:', error);
      return [];
    }
  }

  /**
   * Check KPI compliance for a user
   * @param {string} userId - User ID to check
   * @param {string} kpiType - Type of KPI (VISITS, CALLS, ORDERS, GMV)
   * @param {Date|string} targetDate - Date to check compliance for
   * @returns {Promise<Object>} Compliance result
   */
  async checkKpiCompliance(userId, kpiType, targetDate) {
    try {
      const dateStr = formatDateString(targetDate);
      if (!dateStr) {
        return {
          compliant: true,
          reason: 'Invalid date - allowing access',
          targetValue: 0,
          actualValue: 0,
          achievementPercentage: 0,
          reasonRequired: false,
          reasonSubmitted: false,
          canAccessDashboard: true,
          kpiType: kpiType,
          timestamp: new Date()
        };
      }

      console.log('🔍 [checkKpiCompliance] Checking', kpiType, 'for', userId, 'on', dateStr);

      // Use Google Sheets only
      let userTarget = null;
      let actualValue = 0;
      let reasonSubmitted = false;

      // Fetch target from Google Sheets
        const googleSheets = await getGoogleSheets();
        const targetsData = await googleSheets.getSheetData(null, 'Targets');
        
        userTarget = targetsData.find(t => {
          const email = (t.email || t.Email || '').toString().toLowerCase();
          return email === userId.toLowerCase();
        });
      
      if (!userTarget) {
        console.log('⚠️ [checkKpiCompliance] No target row found for user:', userId);
        return {
          compliant: true,
          reason: 'No target configured for this user',
          targetValue: 0,
          actualValue: 0,
          achievementPercentage: 0,
          reasonRequired: false,
          reasonSubmitted: false,
          canAccessDashboard: true,
          kpiType: kpiType,
          timestamp: new Date()
        };
      }
      
      // Get working days and calculate daily target
      const workingDays = parseInt(userTarget.working_days || userTarget.workingDays || 22);
      
      // Get monthly target based on KPI type
      let monthlyTarget = 0;
      if (kpiType === 'VISITS') {
        monthlyTarget = parseFloat(userTarget.target_visits || userTarget.targetVisits || 0);
      } else if (kpiType === 'CALLS') {
        monthlyTarget = parseFloat(userTarget.target_calls || userTarget.targetCalls || 0);
      } else if (kpiType === 'QUOTATIONS') {
        monthlyTarget = parseFloat(userTarget.target_quotations || userTarget.targetQuotations || 0);
      }
      
      const targetValue = workingDays > 0 ? (monthlyTarget / workingDays) : 0;
      
      console.log('📊 [checkKpiCompliance] Target for', kpiType, ':', targetValue);

      // Use Google Sheets for actual data
      {
        const googleSheets = await getGoogleSheets();
        
        if (kpiType === 'VISITS' || kpiType === 'QUOTATIONS') {
          const visitsData = await googleSheets.getSheetData(null, 'Visits');
          
          actualValue = visitsData.filter(row => {
            const assignee = row['Assignee'] || row['assignee'] || '';
            const visitDate = row['timestamp'] || row['Timestamp'] || row['Date'] || '';
            
            if (!visitDate) return false;
            
            const rowDate = parseDate(visitDate);
            if (!rowDate) return false;
            
            const rowDateStr = formatDateString(rowDate);
            return assignee === userId && rowDateStr === dateStr;
          }).length;
        } else if (kpiType === 'CALLS') {
          const crmData = await googleSheets.getSheetData(null, 'CRM');
          
          actualValue = crmData.filter(row => {
            const admin = row['Admin User'] || row['admin_user'] || '';
            const callDate = row['timestamp'] || row['Timestamp'] || row['Date'] || '';
            
            if (!callDate) return false;
            
            const rowDate = parseDate(callDate);
            if (!rowDate) return false;
            
            const rowDateStr = formatDateString(rowDate);
            return admin === userId && rowDateStr === dateStr;
          }).length;
        }

        // Check reasons in Google Sheets via CSV export
        if (!reasonSubmitted) {
          try {
            const kpiReasons = await fetchLimitationSheet('KPI_Reasons');
            const reasonFound = kpiReasons.some(reason => {
              const reasonUserId = (reason.user_id || reason.userId || '').toString().toLowerCase();
              const reasonKpiType = (reason.kpi_type || reason.kpiType || '').toString();
              const reasonDate = (reason.target_date || reason.targetDate || '').toString();
              return reasonUserId === userId.toLowerCase() && 
                     reasonKpiType === kpiType && 
                     reasonDate === dateStr;
            });
            reasonSubmitted = reasonFound;
          } catch (error) {
            // Don't log errors to avoid infinite loops
          }
        }
      }

      // Calculate achievement percentage
      const achievementPercentage = targetValue > 0 ? (actualValue / targetValue) * 100 : 0;
      const compliant = achievementPercentage >= 100 || reasonSubmitted;

      console.log('📊 [checkKpiCompliance] Result:', {
        kpiType,
        targetValue,
        actualValue,
        achievementPercentage,
        compliant,
        reasonSubmitted,
          source: 'Google Sheets'
      });

      return {
        compliant,
        targetValue,
        actualValue,
        achievementPercentage,
        reasonRequired: achievementPercentage < 100 && !reasonSubmitted,
        reasonSubmitted,
        canAccessDashboard: compliant,
        kpiType: kpiType,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('KPI compliance check failed:', error);
      return {
        compliant: true,
        reason: 'KPI check failed - allowing access',
        targetValue: 0,
        actualValue: 0,
        achievementPercentage: 0,
        reasonRequired: false,
        reasonSubmitted: false,
        canAccessDashboard: true,
        timestamp: new Date()
      };
    }
  }

  /**
   * Submit a reason for not meeting KPI targets
   * @param {string} userId - User ID submitting the reason
   * @param {string} kpiType - Type of KPI
   * @param {Date|string} targetDate - Date the KPI was not met
   * @param {Object} reasonData - Reason details
   * @returns {Promise<Object>} Submission result
   */
  async submitKPIReason(reasonData) {
    try {
      const { saveData } = await import('../utils/unifiedDataService');
      const saveResult = await saveData('kpi_reasons', reasonData, 'submitKPIReason', reasonData || null  );
      return { success: saveResult.success, message: saveResult.message, reason_id: saveResult.data?.reason_id };
    } catch (error) {
      console.error('KPI reason submission failed:', error);
      return { success: false, message: 'KPI reason submission failed', reason_id: null };
    }
  }

  async logVisit(visitData) {
    try {
      const { fetchGAS, logAuditEvent } = await import('../utils/unifiedDataService');
      const params = {
        action: 'logVisit',
        ...visitData
      };
      const result = await fetchGAS(params);

      // Log the visit logging action
      await logAuditEvent({
        action_type: 'VISIT_LOGGED_FRONTEND',
        category: 'VISITS',
        description: `Visit logged: ${visitData.customer_id}`,
        parameters: {
          user_id: visitData.user_id,
          customer_id: visitData.customer_id,
          visit_date: visitData.visit_date,
          visit_outcome: visitData.visit_outcome
        }
      });

      return result;

    } catch (error) {
      console.error('Visit logging failed:', error);
      return {
        success: false,
        message: 'Failed to log visit: ' + error.message,
        timestamp: new Date()
      };
    }
  }

  /**
   * Get visit history for a user and customer
   * @param {string} userId - User ID
   * @param {string} customerId - Customer ID
   * @returns {Promise<Array>} Visit history
   */
  async getUserVisitHistory(userId, customerId) {
    const cacheKey = `visit_history_${userId}_${customerId}`;

    // Check cache first
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const { fetchGAS } = await import('../utils/unifiedDataService');
      const result = await fetchGAS({
        action: 'getUserVisitHistory',
        user_id: userId,
        customer_id: customerId,
      });
      return result.data;
    } catch (error) {
      console.error('Failed to fetch visit history:', error);
      return { success: false, data: [], message: 'Failed to fetch visit history' };
    }
  }
  async logAuditEvent(eventData) {
    try {
      const { saveData, logAuditEvent } = await import('../utils/unifiedDataService');
      const logId = `LOG_${Date.now().toString().padStart(8, '0')}_${Math.random().toString(36).substr(2, 9)}`
      const auditRecord = {
        success: eventData.success !== false,
        execution_time: eventData.execution_time || 0,
        affected_records: eventData.affected_records || 0,
        description: eventData.description || '',
        tags: eventData.tags || '',
        risk_level: eventData.risk_level || 'LOW',
      }

      // Save to Google Sheets (PRIMARY) - pass full audit record
      const result = await saveData('audit_logs', auditRecord, 'logAuditEvent', auditRecord)

      if (result.success) {
        this.isLoggingAudit = false;
        return { success: true, log_id: logId, source: result.source }
      }

      // Fallback to localStorage if Google Sheets fails
      this.logToLocalStorage(eventData)
      this.isLoggingAudit = false;
      return { success: true, message: 'Logged to localStorage (all backends failed)', fallback: true }

    } catch (error) {
      // Fallback to localStorage for critical events
      this.logToLocalStorage(eventData)
      this.isLoggingAudit = false;
      return { success: true, message: 'Logged to localStorage (API failed)', fallback: true }
    } finally {
      this.isLoggingAudit = false;
    }
  }

  /**
   * Log admin actions
   * @param {string} adminUserId - Admin user ID
   * @param {Object} actionData - Action details
   * @returns {Promise<Object>} Logging result
   */
  async logAdminAction(adminUserId, actionData) {
    try {
      // Use Google Sheets only via unifiedDataService
      const { saveData } = await import('../utils/unifiedDataService')
      
      // Prepare admin action record
      const adminLogId = `ADMIN_${Date.now().toString().padStart(6, '0')}_${Math.random().toString(36).substr(2, 9)}`
      const adminRecord = {
        admin_log_id: adminLogId,
        admin_user_id: adminUserId,
        admin_role: actionData.admin_role || '',
        action_type: actionData.action_type || '',
        target_user: actionData.target_user || '',
        system_component: actionData.system_component || '',
        configuration_changes: actionData.configuration_changes || {},
        security_event: actionData.security_event || false,
        ip_address: actionData.ip_address || '',    
        risk_level: actionData.risk_level || 'MEDIUM',
        approval_required: actionData.approval_required || false,
        approved_by: actionData.approved_by || '',
        reason: actionData.reason || '',
        compliance_flags: actionData.compliance_flags || '',
        audit_trail: actionData.audit_trail || '',
      }

      // Save to Google Sheets
      const result = await saveData('admin_actions', adminRecord, 'logAdminAction', adminRecord);
      return { success: result.success, message: result.message, admin_log_id: result.data?.admin_log_id };
    } catch (error) {
      console.error('Admin action logging failed:', error);
      return { success: false, message: 'Admin action logging failed: ' + error.message, admin_log_id: null  };
    }
  }

  /**
   * Search audit logs
   * @param {Object} searchParams - Search parameters
   * @returns {Promise<Object>} Search results
   */
  async searchAuditLogs(searchParams) {
    try {
      const { fetchGAS } = await import('../utils/unifiedDataService'); 
      const result = await fetchGAS({
        action: 'searchAuditLogs',
        ...searchParams
      });
      
      // Apply filters
      let filteredLogs = result.data;
      
      if (searchParams.user_id) {
        filteredLogs = filteredLogs.filter(log => {
          const userId = (log.user_id || log.userId || '').toString().toLowerCase()
          return userId.includes(searchParams.user_id.toLowerCase())
        })
      }
      
      if (searchParams.category) {
        filteredLogs = filteredLogs.filter(log => {
          const category = (log.category || '').toString()
          return category === searchParams.category
        })
      }
      
      if (searchParams.action_type) {
        filteredLogs = filteredLogs.filter(log => {
          const actionType = (log.action_type || log.actionType || '').toString().toLowerCase()
          return actionType.includes(searchParams.action_type.toLowerCase())
        })
      }
      
      if (searchParams.success !== undefined && searchParams.success !== '') {
        const successValue = searchParams.success === 'true' || searchParams.success === true
        filteredLogs = filteredLogs.filter(log => {
          const logSuccess = log.success === 'TRUE' || log.success === true || log.success === '1'
          return logSuccess === successValue
        })
      }
      
      if (searchParams.severity) {
        filteredLogs = filteredLogs.filter(log => {
          const riskLevel = (log.risk_level || log.riskLevel || log.severity || '').toString()
          return riskLevel === searchParams.severity
        })
      }
      
      // Date range filters - use parseTimestamp utility for better date parsing
      const { parseTimestamp } = await import('../utils/dateUtils').catch(() => ({ parseTimestamp: (ts) => {
        if (!ts) return null;
        const date = new Date(ts);
        return isNaN(date.getTime()) ? null : date;
      }}));
      
      if (searchParams.date_from) {
        const fromDate = new Date(searchParams.date_from)
        filteredLogs = filteredLogs.filter(log => {
          const timestamp = log.timestamp || log.Timestamp || log['timestamp'] || log['Timestamp'] || log.date || log.Date;
          const logDate = parseTimestamp(timestamp);
          if (!logDate) return false;
          return logDate >= fromDate
        })
      }
      
      if (searchParams.date_to) {
        const toDate = new Date(searchParams.date_to)
        filteredLogs = filteredLogs.filter(log => {
          const timestamp = log.timestamp || log.Timestamp || log['timestamp'] || log['Timestamp'] || log.date || log.Date;
          const logDate = parseTimestamp(timestamp);
          if (!logDate) return false;
          return logDate <= toDate
        })
      }
      
      // Sort by timestamp descending - use parseTimestamp for better parsing
      filteredLogs.sort((a, b) => {
        const timestampA = a.timestamp || a.Timestamp || a['timestamp'] || a['Timestamp'] || a.date || a.Date;
        const timestampB = b.timestamp || b.Timestamp || b['timestamp'] || b['Timestamp'] || b.date || b.Date;
        const dateA = parseTimestamp(timestampA) || new Date(0);
        const dateB = parseTimestamp(timestampB) || new Date(0);
        return dateB.getTime() - dateA.getTime();
      })

      // Apply pagination
      const page = searchParams.page || 1
      const limit = searchParams.limit || 50
      const startIndex = (page - 1) * limit
      const endIndex = startIndex + limit

      return {
        success: true,
        results: filteredLogs.slice(startIndex, endIndex),
        total_count: filteredLogs.length,
        page: page,
        limit: limit,
        total_pages: Math.ceil(filteredLogs.length / limit),
      }

    } catch (error) {
      // Don't log errors to avoid infinite loops
      // Return mock data as fallback
      return { success: false, results: [], total_count: 0, page: 1, limit: 50, total_pages: 0, message: 'Failed to search audit logs: ' + error.message };
    }
  }

  

  // ============================================================================
  // SYSTEM CONFIGURATION FUNCTIONS
  // ============================================================================

  /**
   * Get system configuration
   * @returns {Promise<Object>} System configuration
   */
  async getSystemConfig() { 
    try {
      // Fetch from limitation sheet using CSV export
      const { fetchGAS } = await import('../utils/unifiedDataService');
      const result = await fetchGAS({
        action: 'getSystemConfig',
      });
      return { success: result.success, data: result.data, message: result.message };

    } catch (error) {
      // Don't log errors to avoid infinite loops
      return { success: false, data: {}, message: 'Failed to get system config: ' + error.message };
    }
  }

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  /**
   * Generate or get session ID
   * @returns {string} Session ID
   */
  getSessionId() {
    return Math.random().toString(36).substr(2, 9);
  } 

  async logToLocalStorage(eventData) {
    try {
      const { saveData } = await import('../utils/unifiedDataService');
      const result = await saveData('audit_logs_fallback', eventData, 'logToLocalStorage', eventData);
      return result;
    } catch (error) {
      console.error('Failed to log to localStorage:', error);
      return { success: false, message: 'Failed to log to localStorage: ' + error.message };
    }
  }

  /**
   * Check if dashboard access is allowed for current user
   * @param {string} userId - User ID
   * @param {string} userRole - User role
   * @returns {Promise<Object>} Access decision
   */
  async checkDashboardAccess(userId, userRole, targetDate = null) {
    const date = targetDate || new Date().toISOString().split('T')[0];

    try {
      const { fetchGAS } = await import('../utils/unifiedDataService');
      const result = await fetchGAS({
        action: 'checkDashboardAccess',
        user_id: userId,
        user_role: userRole,
        target_date: date
      });

      return { success: result.success, data: result.data, message: result.message };

    } catch (error) {
      return { success: false, data: null, message: 'Dashboard access check failed: ' + error.message, timestamp: new Date() };
    }
  }

  /**
   * Get compliance summary for a user
   * @param {string} userId - User ID
   * @param {string} userRole - User role
   * @param {Date} targetDate - Date to check (optional, defaults to today)
   * @returns {Promise<Object>} Compliance summary with kpi_compliance array
   */
  async getComplianceSummary(userId, userRole, targetDate = null) {
    const date = targetDate ? formatDateString(targetDate) : formatDateString(new Date());
    if (!date) {
      return {
        success: false,
        kpi_compliance: [],
        message: 'Invalid date',
        timestamp: new Date()
      };
    }

    const cacheKey = `compliance_summary_${userId}_${date}`;

    // Check cache first
    const cached = this.getCachedData(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // Check compliance for all KPI types
      const kpiTypes = ['VISITS', 'CALLS', 'QUOTATIONS'];
      const complianceChecks = await Promise.all(
        kpiTypes.map(kpiType => this.checkKpiCompliance(userId, kpiType, date))
      );

      const result = {
        success: true,
        kpi_compliance: complianceChecks.map((check, index) => ({
          kpi_type: kpiTypes[index],
          compliant: check.compliant,
          target_value: check.targetValue,
          actual_value: check.actualValue,
          achievement_percentage: check.achievementPercentage,
          reason_required: check.reasonRequired,
          reason_submitted: check.reasonSubmitted,
          can_access_dashboard: check.canAccessDashboard
        })),
        timestamp: new Date()
      };

      // Cache the result
      this.setCachedData(cacheKey, result);

      return result;

    } catch (error) {
      console.error('Compliance summary failed:', error);
      return {
        success: false,
        kpi_compliance: [],
        message: 'Failed to get compliance summary: ' + error.message,
        timestamp: new Date()
      };
    }
  }

  async getDateRange(period) {
    try {
      const { fetchGAS } = await import('../utils/unifiedDataService');
      const result = await fetchGAS({
        action: 'getDateRange',
        period: period
      });
      return { success: result.success, data: result.data, message: result.message };

    } catch (error) {
      return { success: false, data: null, message: 'Failed to get date range: ' + error.message, timestamp: new Date() };
    }
  }

/**
 * Calculate percentage
 * @param {number} value - Actual value
 * @param {number} target - Target value
 * @returns {number} Percentage (0-100)
 */
    async calculatePercentage(value, target) {
    try {
      const { fetchGAS } = await import('../utils/unifiedDataService');
      const result = await fetchGAS({
        action: 'calculatePercentage',
        value: value,
        target: target
      });
      return { success: result.success, data: result.data, message: result.message };
    } catch (error) {
      return { success: false, data: null, message: 'Failed to calculate percentage: ' + error.message, timestamp: new Date() };
    }
  }
}
// ============================================================================
// EXPORT
// ============================================================================

export default new LimitationController();

// =======================================  =====================================
// LOCAL HELPERS (direct Apps Script GET)
// ============================================================================

/**
 * Build GAS URL with query params
 */
async function buildGASUrl(baseUrl, params) {
  try {
    const { fetchGAS } = await import('../utils/unifiedDataService');
    const result = await fetchGAS({
      action: 'buildGASUrl',
      baseUrl: baseUrl,
      params: params
    });
    return { success: result.success, data: result.data, message: result.message };
  } catch (error) {
    return { success: false, data: null, message: 'Failed to build GAS URL: ' + error.message, timestamp: new Date() };
  }
}



// Standardized fetchGAS method using unified pattern
async function fetchGAS(params) {
  try {
    const { fetchGAS } = await import('../utils/unifiedDataService');
    const result = await fetchGAS({
      action: 'fetchGAS',
      params: params
    });
    return { success: result.success, data: result.data, message: result.message };
  } catch (error) {
    return { success: false, data: null, message: 'Failed to fetch GAS: ' + error.message, timestamp: new Date() };
  }
}

export { fetchGAS, buildGASUrl };
