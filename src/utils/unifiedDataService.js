/**
 * Unified Data Service
 * Only uses Google Sheets (for tasks, users, targets)
 * 
 * This service handles:
 * - Column name mapping between Google Sheets and view structure
 * - Header validation and filtering
 * - Google Sheets is the ONLY source for all data
 */

import { filterAndMapRow } from './columnMappings'
import { getAppsScriptUrl, getSheetConfig } from '../config/googleSheetsConfig'

const isDev = import.meta.env.MODE === 'development'

/**
 * Fetch data from Google Sheets via Google Apps Script
 * @param {string} action - Action name (e.g., 'getTasks', 'fetchUsers')
 * @param {string} tableName - Table name to determine which API to use
 * @returns {Promise<{data: Array, error: Error|null}>}
 */
async function fetchFromGoogleSheets(action, tableName = null, params = {}) {
  try {
    // Get the correct API URL based on table name
    const apiUrl = tableName ? getAppsScriptUrl(tableName) : getAppsScriptUrl('users') // Default to main API
    const queryParams = new URLSearchParams({ action, ...params })
    const fetchUrl = `${apiUrl}?${queryParams.toString()}`

    let response
    try {
      response = await fetch(fetchUrl, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Accept': 'application/json',
        }
      })
    } catch (fetchError) {
      clearTimeout(timeoutId)
      
      // Handle different types of fetch errors
      let errorMessage = 'Google Sheets fetch failed: '
      let errorDetails = {}
      
      if (fetchError.name === 'AbortError') {
        errorMessage += 'Request timeout (10s exceeded)'
        errorDetails = { type: 'timeout', timeout: 10000, action }
      } else if (fetchError.message === 'Failed to fetch') {
        errorMessage += 'Network error - Failed to fetch'
        errorDetails = { 
          type: 'network_error',
          action,
          possibleCauses: [
            'CORS policy blocking the request',
            'Server is down or unreachable',
            'Network connectivity issue',
            'DNS resolution failure',
            'Firewall or proxy blocking the request'
          ]
        }
      } else if (fetchError.message.includes('ERR_')) {
        errorMessage += `Network error: ${fetchError.message}`
        errorDetails = { type: 'network_error', code: fetchError.message, action }
      } else {
        errorMessage += fetchError.message || 'Unknown network error'
        errorDetails = { type: 'network_error', originalError: fetchError.message, action }
      }
      
      const enhancedError = new Error(errorMessage)
      enhancedError.details = errorDetails
      enhancedError.originalError = fetchError
      throw enhancedError
    }

    // Handle HTTP response errors
    if (!response.ok) {
      // Special handling for rate limiting (429)
      if (response.status === 429) {
        const rateLimitError = new Error('Rate limit exceeded - too many requests. Please wait before trying again.')
        rateLimitError.details = {
          type: 'rate_limit',
          status: 429,
          message: 'Google Apps Script API rate limit exceeded',
          retryAfter: response.headers.get('Retry-After') || 60,
          action
        }
        throw rateLimitError
      }
      
      let errorMessage = `Google Sheets fetch failed: HTTP ${response.status} ${response.statusText}`
      let errorDetails = {
        type: 'http_error',
        status: response.status,
        statusText: response.statusText,
        url: response.url,
        action
      }
      
      // Try to get error details from response body
      try {
        const errorData = await response.json().catch(() => null)
        if (errorData && errorData.message) {
          errorMessage += ` - ${errorData.message}`
          errorDetails.responseBody = errorData
        }
      } catch (parseError) {
        // If JSON parsing fails, try to get text
        try {
          const errorText = await response.text()
          if (errorText) {
            errorDetails.responseText = errorText.substring(0, 200) // Limit length
          }
        } catch (textError) {
          // Ignore text parsing errors
        }
      }
      
      const httpError = new Error(errorMessage)
      httpError.details = errorDetails
      throw httpError
    }

    // Parse response JSON
    let result
    try {
      result = await response.json()
    } catch (parseError) {
      throw new Error(`Google Sheets fetch failed: Invalid JSON response - ${parseError.message}`)
    }

    if (!result.success) {
      const errorMessage = result.message || 'Google Sheets fetch failed'
      const apiError = new Error(errorMessage)
      apiError.details = {
        type: 'api_error',
        response: result,
        action
      }
      throw apiError
    }

    // Extract data based on action
    let rawData = []
    if (action === 'getTasks') {
      rawData = result.tasks || []
    } else if (action === 'fetchUsers') {
      // Map username to email for users from GoogleAppsScript API
      const users = result.users || []
      rawData = users.map(user => ({
        ...user,
        email: user.username || user.email || '', // Map username to email
        username: user.username || user.email || ''
      }))
    } else if (action === 'searchAuditLogs') {
      rawData = result.results || result.data || []
    } else {
      rawData = result.data || result[action] || []
    }

    return { data: rawData, error: null }
  } catch (error) {
    if (isDev) {
      console.warn(`⚠️ Google Sheets fetch failed for ${action}:`, error.message)
      if (error.details) {
        console.warn('   Error details:', error.details)
      }
    }
    return { data: null, error }
  }
}

/**
 * Map Google Sheets data to the unified format
 * @param {string} tableName - Table name
 * @param {Array} googleSheetsData - Data from Google Sheets
 * @returns {Array} Mapped data
 */
function mapGoogleSheetsData(tableName, googleSheetsData) {
  if (!Array.isArray(googleSheetsData)) {
    return []
  }

  return googleSheetsData
    .filter(row => row && typeof row === 'object')
    .map((row) => {
      // For users table, preserve email from raw data if mapping loses it
      if (tableName === 'users') {
        const mapped = filterAndMapRow(tableName, row)
        // If email is missing after mapping, try to get it from raw row
        if (!mapped.email && !mapped.username) {
          mapped.email = row.email || row.Email || row.EMAIL || 
                        row.username || row.Username || row.USERNAME ||
                        row[0] || // First column value
                        ''
          mapped.username = mapped.email
        }
        return mapped
      }
      return filterAndMapRow(tableName, row)
    })
    .filter(row => Object.keys(row).length > 0) // Remove empty rows
}

/**
 * Unified fetch function - Google Sheets is the ONLY source
 * @param {string} tableName - Table name
 * @param {Object} options - Query options (not used for Google Sheets)
 * @param {string} googleSheetsAction - Google Sheets action name
 * @returns {Promise<Array>} Array of data objects
 */
export async function fetchData(tableName, options = {}, googleSheetsAction = null) {
  if (isDev) {
    console.log(`📥 Fetching ${tableName} from Google Sheets...`)
  }

  // Auto-generate action name from table name if not provided
  if (!googleSheetsAction) {
    googleSheetsAction = tableName === 'users' ? 'fetchUsers' : 
                        tableName === 'tasks' ? 'getTasks' :
                        tableName === 'visits' ? 'getVisits' :
                        tableName === 'targets' ? 'fetchTargets' :
                        tableName === 'customers' ? 'getCustomers' :
                        tableName === 'crm_activities' ? 'getCRMActivities' :
                        tableName === 'audit_logs' ? 'searchAuditLogs' :
                        tableName === 'user_performance_summary' ? 'getUserPerformanceSummary' :
                        tableName === 'user_activity_log' ? 'getUserActivityLog' :
                        tableName === 'user_notes' ? 'getUserNotes' :
                        tableName === 'location_tracking' ? 'getLocationTracking' :
                        tableName === 'notifications' ? 'getNotifications' :
                        tableName === 'modal_fields' ? 'getModalFields' :
                        tableName === 'vendors' ? 'getVendors' :
                        tableName === 'orders' ? 'getOrders' :
                        tableName === 'kpi_reasons' ? 'getKPIReason' :
                        tableName === 'quotations_audit' ? 'getQuotationsAudit' :
                        tableName === 'user_performance_summary' ? 'getUserPerformanceSummary' :
                        tableName === 'user_activity_log' ? 'getUserActivityLog' :
                        tableName === 'user_notes' ? 'getUserNotes' :
                        tableName === 'location_tracking' ? 'getLocationTracking' :
                        tableName === 'notifications' ? 'getNotifications' :
                        tableName === 'modal_fields' ? 'getModalFields' :
                        tableName === 'vendors' ? 'getVendors' :
                        tableName === 'orders' ? 'getOrders' :
                        tableName === 'kpi_reasons' ? 'submitKPIReason' :
                        tableName === 'quotations_audit' ? 'getQuotationsAudit' :
                        tableName === 'user_performance_summary' ? 'getUserPerformanceSummary' :
                        tableName === 'user_activity_log' ? 'getUserActivityLog' :
                        null
  }

  if (!googleSheetsAction) {
    if (isDev) {
      console.error(`❌ No Google Sheets action specified for ${tableName}`)
    }
    return []
  }

  // Try Google Sheets CSV fetch first (fastest method)
  // Tables that can be fetched via CSV export
  const directCsvTables = ['visits', 'customers', 'crm_activities', 'tasks', 'targets', 'quotations_audit']
  // Tables that MUST use API (not available via CSV or need special handling)
  const useApiForTables = ['users', 'audit_logs', 'user_performance_summary', 'user_activity_log', 'user_notes', 'location_tracking', 'notifications', 'modal_fields', 'vendors', 'orders', 'kpi_reasons']
  
  // Use CSV export for tables that support it and don't require API
  if (directCsvTables.includes(tableName) && !useApiForTables.includes(tableName)) {
    try {
      // Try dynamic import, but handle gracefully if it fails
      let googleSheets  
      try {
        const module = await import('../views/dashboard/googleSheets')
        googleSheets = module.default || module
      } catch (importError) {
        if (isDev) {
          console.warn(`⚠️ Could not import googleSheets module:`, importError.message)
        }
        // Continue to API fallback
        googleSheets = null
      }
      
      if (googleSheets && typeof googleSheets.getSheetData === 'function') {
        let sheetName = tableName
        if (tableName === 'crm_activities') sheetName = 'CRM'
        else if (tableName === 'customers') sheetName = 'Current Active Customers'
        else if (tableName === 'tasks') sheetName = 'Tasks'
        else if (tableName === 'targets') sheetName = 'Targets'
        
        const sheetData = await googleSheets.getSheetData(null, sheetName)
        if (sheetData && Array.isArray(sheetData) && sheetData.length > 0) {
          const mappedData = mapGoogleSheetsData(tableName, sheetData)
          if (isDev) {
            console.log(`✅ Successfully fetched ${mappedData.length} ${tableName} from Google Sheets`)
          }
          return mappedData
        }
      }
    } catch (error) {
      if (isDev) {
        console.warn(`⚠️ Error fetching ${tableName} from Google Sheets CSV:`, error.message)
      }
      // Continue to API method
    }
  }

  // Try Google Sheets API method
  try {
    const googleSheetsResult = await fetchFromGoogleSheets(googleSheetsAction, tableName)

    if (googleSheetsResult && googleSheetsResult.data !== null && !googleSheetsResult.error) {
      const mappedData = mapGoogleSheetsData(tableName, googleSheetsResult.data)
      if (isDev) {
        console.log(`✅ Successfully fetched ${mappedData.length} ${tableName} from Google Sheets API`)
      }
      return mappedData || []
    }
  } catch (error) {
    if (isDev) {
      console.warn(`⚠️ Google Sheets API failed for ${tableName}:`, error.message)
    }
  }

  if (isDev) {
    console.warn(`⚠️ Google Sheets failed for ${tableName}, returning empty array`)
  }

  // Always return an array to prevent crashes
  return []
}

/**
 * Save data to Google Sheets (ONLY)
 * @param {string} tableName - Table name
 * @param {Object} data - Data to save (snake_case)
 * @param {string} googleSheetsAction - Google Sheets action name
 * @param {Object} googleSheetsData - Optional: Data formatted for Google Sheets (camelCase)
 * @returns {Promise<Object>} Result object
 */
export async function saveData(tableName, data, googleSheetsAction = null, googleSheetsData = null) {
  if (isDev) {
    console.log(`💾 Saving to ${tableName} via Google Sheets...`)
  }

  // Auto-determine Google Sheets action if not provided
  if (!googleSheetsAction) {
    googleSheetsAction = tableName === 'tasks' ? 'saveTask' : 
                        tableName === 'users' ? 'saveUser' :
                        tableName === 'audit_logs' ? 'logAuditEvent' :
                        tableName === 'user_performance_summary' ? 'saveUserPerformanceSummary' :
                        tableName === 'user_activity_log' ? 'saveUserActivityLog' :
                        tableName === 'user_notes' ? 'saveUserNotes' :
                        tableName === 'location_tracking' ? 'saveLocationTracking' :
                        tableName === 'notifications' ? 'saveNotification' :
                        tableName === 'modal_fields' ? 'saveModalField' :
                        tableName === 'vendors' ? 'saveVendor' :
                        tableName === 'orders' ? 'saveOrder' :
                        tableName === 'kpi_reasons' ? 'submitKPIReason' :
                        tableName === 'quotations_audit' ? 'saveQuotationAudit' :
                        tableName === 'user_performance_summary' ? 'saveUserPerformanceSummary' :
                        tableName === 'user_activity_log' ? 'saveUserActivityLog' :
                        tableName === 'user_notes' ? 'saveUserNotes' :
                        null
  }

  let googleSheetsResult = null
  let googleSheetsError = null

  // Save to Google Sheets
  if (googleSheetsAction) {
    try {
      // Get the correct API URL based on table name
      const apiUrl = getAppsScriptUrl(tableName)
      
      // Use provided Google Sheets data format, or convert snake_case to camelCase
      const dataToSend = googleSheetsData || convertSnakeToCamel(data)
      
      // Check if data is too large for GET request (URL length limit ~2000 chars)
      const dataString = JSON.stringify(dataToSend)
      const paramName = googleSheetsAction === 'logAuditEvent' ? 'auditLogData' : 
                       googleSheetsAction === 'saveTask' ? 'taskData' :
                       googleSheetsAction === 'saveUser' ? 'userData' :
                       'data'
      const getUrl = `${apiUrl}?action=${googleSheetsAction}&${paramName}=${encodeURIComponent(dataString)}`
      
      // Use POST for large payloads (URL > 1500 chars) to avoid URL length limits
      const usePost = getUrl.length > 1500 || dataString.length > 1000
      
      let response
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // Increased timeout to 30s
      
      try {
        if (usePost) {
          // POST request for large payloads
          response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: googleSheetsAction,
              data: dataToSend
            }),
            signal: controller.signal,
          })
        } else {
          // GET request for small payloads (better CORS compatibility)
          response = await fetch(getUrl, {
            method: 'GET',
            mode: 'cors',
            headers: {
              'Accept': 'application/json',
            }
          })
        }
      } catch (fetchError) {
        clearTimeout(timeoutId)
        
        // Handle different types of fetch errors
        let errorMessage = 'Google Sheets save failed: '
        let errorDetails = {}
        
        if (fetchError.name === 'AbortError') {
          errorMessage += 'Request timeout (20s exceeded)'
          errorDetails = { type: 'timeout', timeout: 20000 }
        } else if (fetchError.message === 'Failed to fetch') {
          // Network error - could be CORS, connection refused, DNS failure, etc.
          errorMessage += 'Network error - Failed to fetch'
          errorDetails = { 
            type: 'network_error',
            possibleCauses: [
              'CORS policy blocking the request',
              'Server is down or unreachable',
              'Network connectivity issue',
              'DNS resolution failure',
              'Firewall or proxy blocking the request'
            ]
          }
        } else if (fetchError.message.includes('ERR_')) {
          errorMessage += `Network error: ${fetchError.message}`
          errorDetails = { type: 'network_error', code: fetchError.message }
        } else {
          errorMessage += fetchError.message || 'Unknown network error'
          errorDetails = { type: 'network_error', originalError: fetchError.message }
        }
        
        const enhancedError = new Error(errorMessage)
        enhancedError.details = errorDetails
        enhancedError.originalError = fetchError
        throw enhancedError
      }

      // Handle HTTP response errors
      if (!response.ok) {
        // Special handling for rate limiting (429)
        if (response.status === 429) {
          const rateLimitError = new Error('Rate limit exceeded - too many requests. Please wait before trying again.')
          rateLimitError.details = {
            type: 'rate_limit',
            status: 429,
            message: 'Google Apps Script API rate limit exceeded',
            retryAfter: response.headers.get('Retry-After') || 60
          }
          throw rateLimitError
        }
        
        let errorMessage = `Google Sheets save failed: HTTP ${response.status} ${response.statusText}`
        let errorDetails = {
          type: 'http_error',
          status: response.status,
          statusText: response.statusText,
          url: response.url
        }
        
        // Try to get error details from response body
        try {
          const errorData = await response.json().catch(() => null)
          if (errorData && errorData.message) {
            errorMessage += ` - ${errorData.message}`
            errorDetails.responseBody = errorData
          }
        } catch (parseError) {
          // If JSON parsing fails, try to get text
          try {
            const errorText = await response.text()
            if (errorText) {
              errorDetails.responseText = errorText.substring(0, 200) // Limit length
            }
          } catch (textError) {
            // Ignore text parsing errors
          }
        }
        
        const httpError = new Error(errorMessage)
        httpError.details = errorDetails
        throw httpError
      }

      // Parse response JSON
      let result
      try {
        result = await response.json()
      } catch (parseError) {
        throw new Error(`Google Sheets save failed: Invalid JSON response - ${parseError.message}`)
      }

      // Check if the operation was successful
      if (result.success) {
        googleSheetsResult = result
        if (isDev) {
          console.log(`✅ Successfully saved to Google Sheets`)
        }
      } else {
        const errorMessage = result.message || 'Google Sheets save failed'
        const apiError = new Error(errorMessage)
        apiError.details = {
          type: 'api_error',
          response: result,
          action: googleSheetsAction
        }
        throw apiError
      }
    } catch (error) {
      googleSheetsError = error
      // Don't log errors here - let the caller handle it to avoid infinite loops
    }
  }

  if (googleSheetsResult) {
    return { 
      success: true, 
      data: googleSheetsResult, 
      source: 'googleSheets'
    }
  } else {
    // Google Sheets failed
    return { 
      success: false, 
      error: googleSheetsError?.message || 'Save failed', 
      source: 'none',
      primaryError: googleSheetsError?.message || null
    }
  }
}

/**
 * Convert snake_case object keys to camelCase
 * @param {Object} obj - Object with snake_case keys
 * @returns {Object} Object with camelCase keys
 */
function convertSnakeToCamel(obj) {
  const converted = {}
  for (const [key, value] of Object.entries(obj)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    converted[camelKey] = value
  }
  return converted
}

/**
 * Delete data from Google Sheets (ONLY)
 * @param {string} tableName - Table name
 * @param {string} id - Record ID to delete
 * @param {string} googleSheetsAction - Google Sheets action name
 * @returns {Promise<Object>} Result object
 */
export async function deleteData(tableName, id, googleSheetsAction = null) {
  if (isDev) {
    console.log(`🗑️ Deleting from ${tableName} via Google Sheets...`)
  }

  // Auto-determine Google Sheets action if not provided
  if (!googleSheetsAction) {
    googleSheetsAction = tableName === 'tasks' ? 'deleteTask' :
                        tableName === 'audit_logs' ? 'deleteAuditLog' :
                        tableName === 'user_performance_summary' ? 'deleteUserPerformanceSummary' :
                        tableName === 'user_activity_log' ? 'deleteUserActivityLog' :
                        tableName === 'user_notes' ? 'deleteUserNotes' :
                        tableName === 'location_tracking' ? 'deleteLocationTracking' :
                        tableName === 'notifications' ? 'deleteNotification' :
                        tableName === 'modal_fields' ? 'deleteModalField' :
                        tableName === 'vendors' ? 'deleteVendor' :
                        tableName === 'orders' ? 'deleteOrder' :
                        tableName === 'quotations_audit' ? 'deleteQuotationAudit' :
                        tableName === 'user_performance_summary' ? 'deleteUserPerformanceSummary' :
                        tableName === 'user_activity_log' ? 'deleteUserActivityLog' :
                        tableName === 'user_notes' ? 'deleteUserNotes' :
                        null
  }
  
  let googleSheetsSuccess = false
  let googleSheetsError = null

  if (googleSheetsAction) {
    try {
      // Get the correct API URL based on table name
      const apiUrl = getAppsScriptUrl(tableName)
      const url = `${apiUrl}?action=${googleSheetsAction}&${googleSheetsAction === 'deleteTask' ? 'taskId=' : googleSheetsAction === 'deleteAuditLog' ? 'auditLogId=' : googleSheetsAction === 'deleteSessionEvent' ? 'sessionEventId=' : googleSheetsAction === 'deleteUserPerformanceSummary' ? 'userPerformanceSummaryId=' : googleSheetsAction === 'deleteUserActivityLog' ? 'userActivityLogId=' : googleSheetsAction === 'deleteUserNotes' ? 'userNotesId=' : googleSheetsAction === 'deleteLocationTracking' ? 'locationTrackingId=' : googleSheetsAction === 'deleteNotification' ? 'notificationId=' : googleSheetsAction === 'deleteModalField' ? 'modalFieldId=' : googleSheetsAction === 'deleteVendor' ? 'vendorId=' : googleSheetsAction === 'deleteOrder' ? 'orderId=' : googleSheetsAction === 'submitKPIReason' ? 'kpiReasonId=' : googleSheetsAction === 'deleteQuotationAudit' ? 'quotationAuditId=' : ''} ${encodeURIComponent(id)}`
      
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 20000)
      
      let response
      try {
        response = await fetch(url, { 
          method: 'GET',
          signal: controller.signal
        })
        clearTimeout(timeoutId)
      } catch (fetchError) {
        clearTimeout(timeoutId)
        
        // Handle different types of fetch errors
        let errorMessage = 'Google Sheets delete failed: '
        let errorDetails = {}
        
        if (fetchError.name === 'AbortError') {
          errorMessage += 'Request timeout (20s exceeded)'
          errorDetails = { type: 'timeout', timeout: 20000, action: googleSheetsAction }
        } else if (fetchError.message === 'Failed to fetch') {
          errorMessage += 'Network error - Failed to fetch'
          errorDetails = { 
            type: 'network_error',
            action: googleSheetsAction,
            possibleCauses: [
              'CORS policy blocking the request',
              'Server is down or unreachable',
              'Network connectivity issue',
              'DNS resolution failure',
              'Firewall or proxy blocking the request'
            ]
          }
        } else if (fetchError.message.includes('ERR_')) {
          errorMessage += `Network error: ${fetchError.message}`
          errorDetails = { type: 'network_error', code: fetchError.message, action: googleSheetsAction }
        } else {
          errorMessage += fetchError.message || 'Unknown network error'
          errorDetails = { type: 'network_error', originalError: fetchError.message, action: googleSheetsAction }
        }
        
        const enhancedError = new Error(errorMessage)
        enhancedError.details = errorDetails
        enhancedError.originalError = fetchError
        throw enhancedError
      }

      // Handle HTTP response errors
      if (!response.ok) {
        let errorMessage = `Google Sheets delete failed: HTTP ${response.status} ${response.statusText}`
        let errorDetails = {
          type: 'http_error',
          status: response.status,
          statusText: response.statusText,
          url: response.url,
          action: googleSheetsAction
        }
        
        // Try to get error details from response body
        try {
          const errorData = await response.json().catch(() => null)
          if (errorData && errorData.message) {
            errorMessage += ` - ${errorData.message}`
            errorDetails.responseBody = errorData
          }
        } catch (parseError) {
          // If JSON parsing fails, try to get text
          try {
            const errorText = await response.text()
            if (errorText) {
              errorDetails.responseText = errorText.substring(0, 200) // Limit length
            }
          } catch (textError) {
            // Ignore text parsing errors
          }
        }
        
        const httpError = new Error(errorMessage)
        httpError.details = errorDetails
        throw httpError
      }

      // Parse response JSON
      let result
      try {
        result = await response.json()
      } catch (parseError) {
        throw new Error(`Google Sheets delete failed: Invalid JSON response - ${parseError.message}`)
      }

      if (result.success) {
        googleSheetsSuccess = true
        if (isDev) {
          console.log(`✅ Successfully deleted from Google Sheets`)
        }
      } else {
        const errorMessage = result.message || 'Google Sheets delete failed'
        const apiError = new Error(errorMessage)
        apiError.details = {
          type: 'api_error',
          response: result,
          action: googleSheetsAction
        }
        throw apiError
      }
    } catch (error) {
      googleSheetsError = error
      if (isDev) {
        console.error(`❌ Google Sheets delete failed:`, error.message)
        if (error.details) {
          console.error('   Error details:', error.details)
        }
        if (error.originalError) {
          console.error('   Original error:', error.originalError)
        }
      }
    }
  }

  if (googleSheetsSuccess) {
    return { 
      success: true, 
      source: 'googleSheets'
    }
  } else {
    // Google Sheets failed
    return { 
      success: false, 
      error: googleSheetsError?.message || 'Delete failed', 
      source: 'none',
      primaryError: googleSheetsError?.message || null
    }
  }
}

export default {
  fetchData,
  saveData,
  deleteData,
}
