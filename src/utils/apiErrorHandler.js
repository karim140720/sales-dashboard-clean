// src/utils/apiErrorHandler.js
// Global API error handler with notification support

import { notifyError, notifyApiError } from './notificationHelpers'

/**
 * Handle API errors and show notifications
 * @param {Error} error - Error object
 * @param {string} operation - Operation that failed
 * @param {Object} options - Additional options
 */
export async function handleApiError(error, operation = 'Operation', options = {}) {
  const {
    showNotification = true,
    logError = true,
    customMessage = null
  } = options

  if (logError) {
    console.error(`❌ ${operation} failed:`, error)
  }

  if (showNotification) {
    const errorMessage = customMessage || error.message || 'An unexpected error occurred'
    await notifyApiError(new Error(errorMessage), operation)
  }

  return {
    success: false,
    error: error.message || 'Unknown error',
    operation
  }
}

/**
 * Wrap an async function with error handling
 * @param {Function} fn - Async function to wrap
 * @param {string} operationName - Name of the operation
 * @param {Object} options - Error handling options
 */
export function withErrorHandling(fn, operationName, options = {}) {
  return async (...args) => {
    try {
      return await fn(...args)
    } catch (error) {
      return await handleApiError(error, operationName, options)
    }
  }
}

/**
 * Create a fetch wrapper with error handling and notifications
 * @param {string} url - URL to fetch
 * @param {Object} options - Fetch options
 * @param {string} operationName - Name of the operation
 */
export async function fetchWithErrorHandling(url, options = {}, operationName = 'API Request') {
  try {
    const response = await fetch(url, options)
    
    if (!response.ok) {
      const errorText = await response.text()
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`
      
      try {
        const errorJson = JSON.parse(errorText)
        errorMessage = errorJson.message || errorJson.error || errorMessage
      } catch {
        errorMessage = errorText || errorMessage
      }
      
      const error = new Error(errorMessage)
      error.status = response.status
      error.statusText = response.statusText
      
      await handleApiError(error, operationName)
      throw error
    }
    
    return response
  } catch (error) {
    if (error.status) {
      // Already handled
      throw error
    }
    
    // Network or other errors
    await handleApiError(error, operationName)
    throw error
  }
}

export default {
  handleApiError,
  withErrorHandling,
  fetchWithErrorHandling
}

