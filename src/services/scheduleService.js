/**
 * Schedule Service
 * Handles all schedule-related API calls
 * Integrates with Google Apps Script backend
 */

import { getAppsScriptUrl } from '../config/googleSheetsConfig';

/**
 * Fetch schedules from Google Sheets
 * @param {Object} filters - Filter options (startDate, endDate, assignee)
 * @returns {Promise<Array>} Array of schedule objects
 */
export async function fetchSchedules(filters = {}) {
  try {
    const apiUrl = getAppsScriptUrl('schedules');
    const params = new URLSearchParams({
      action: 'getSchedules',
      ...(filters.startDate && { startDate: filters.startDate }),
      ...(filters.endDate && { endDate: filters.endDate }),
      ...(filters.assignee && { assignee: filters.assignee })
    });

    const response = await fetch(`${apiUrl}?${params.toString()}`, {
      method: 'GET',
      mode: 'cors'
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || 'Failed to fetch schedules');
    }

    return result.schedules || [];
  } catch (error) {
    console.error('Error fetching schedules:', error);
    throw error;
  }
}

/**
 * Save new schedules to Google Sheets
 * @param {Array} schedules - Array of schedule objects to save
 *   Each should have: scheduleDate, assignee, customerId, customerName, district, grade, visitOrder, latitude, longitude
 * @returns {Promise<Object>} Result with success status and count
 */
export async function saveSchedules(schedules) {
  try {
    if (!Array.isArray(schedules) || schedules.length === 0) {
      console.error('Invalid schedules array');
      throw new Error('Invalid schedules array');
    }

    console.log('=== SAVE SCHEDULES CLIENT START ===');
    console.log('Schedules to save:', schedules);

    const apiUrl = getAppsScriptUrl('schedules');
    console.log('API URL:', apiUrl);

    // Validate schedules
    const validSchedules = schedules.map(s => {
      // Validate date is not in past
      const scheduleDate = new Date(s.scheduleDate);
      const today = new Date();
      const scheduleDateOnly = new Date(
        scheduleDate.getFullYear(),
        scheduleDate.getMonth(),
        scheduleDate.getDate()
      );
      const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      if (scheduleDateOnly < todayOnly) {
        console.warn(`Skipping past date: ${s.scheduleDate}`);
        return null;
      }

      const validSchedule = {
        scheduleDate: s.scheduleDate, // yyyy-MM-dd format
        assignee: s.assignee || s.Assignee || '',
        customerId: s.customerId || s.CustomerID || s.id || '',
        customerName: s.customerName || s.CustomerName || s.name || '',
        district: s.district || s.District || '',
        grade: s.grade || s.Grade || '',
        visitOrder: s.visitOrder || '',
        latitude: s.latitude || s.Latitude || s.lat || '',
        longitude: s.longitude || s.Longitude || s.lng || ''
      };
      
      console.log('Valid schedule prepared:', validSchedule);
      return validSchedule;
    }).filter(s => s !== null);

    if (validSchedules.length === 0) {
      throw new Error('No valid schedules to save (all dates are in past)');
    }

    console.log('Valid schedules count:', validSchedules.length);
    
    // Use form-encoded POST to avoid CORS preflight issues
    // Google Apps Script doesn't handle CORS preflight for JSON POST requests
    // Form-encoded data doesn't trigger preflight, so it works with Google Apps Script
    const formData = new URLSearchParams();
    formData.append('action', 'saveSchedules');
    formData.append('schedulesData', JSON.stringify(validSchedules));
    
    const dataSize = formData.toString().length;
    console.log('Request data size:', dataSize, 'characters');
    console.log('Sending POST request with', validSchedules.length, 'schedules');
    
    // Use POST with form-encoded data to avoid URL length limits
    // Content-Type will be set automatically by URLSearchParams, avoiding CORS preflight
    const response = await fetch(`${apiUrl}?action=saveSchedules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formData.toString(),
        mode: 'cors'
    });


    console.log('Response status:', response.status);
    console.log('Response ok:', response.ok);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('Response result:', result);

    if (!result.success) {
      console.error('Request not successful:', result.message);
      throw new Error(result.message || 'Failed to save schedules');
    }

    console.log('=== SAVE SCHEDULES CLIENT SUCCESS ===');
    return {
      success: true,
      addedCount: result.addedCount || validSchedules.length,
      message: result.message
    };
  } catch (error) {
    console.error('=== ERROR in saveSchedules ===');
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    throw error;
  }
}

/**
 * Update an existing schedule
 * @param {string} scheduleId - Schedule ID to update
 * @param {Object} updates - Fields to update (newDate, newAssignee, newCustomerId, newCustomerName)
 * @returns {Promise<Object>} Result with success status
 */
export async function updateSchedule(scheduleId, updates) {
  try {
    if (!scheduleId) {
      throw new Error('Schedule ID is required');
    }

    // Validate date if provided
    if (updates.newDate) {
      const updateDate = new Date(updates.newDate);
      const today = new Date();
      const updateDateOnly = new Date(
        updateDate.getFullYear(),
        updateDate.getMonth(),
        updateDate.getDate()
      );
      const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      if (updateDateOnly < todayOnly) {
        throw new Error('Cannot update to a past date. Must be today or later.');
      }
    }

    const apiUrl = getAppsScriptUrl('schedules');
    const params = new URLSearchParams({
      action: 'updateSchedule',
      scheduleId,
      ...(updates.newDate && { newDate: updates.newDate }),
      ...(updates.newAssignee && { newAssignee: updates.newAssignee }),
      ...(updates.newCustomerId && { newCustomerId: updates.newCustomerId }),
      ...(updates.newCustomerName && { newCustomerName: updates.newCustomerName })
    });

    const response = await fetch(`${apiUrl}?${params.toString()}`, {
      method: 'GET',
      mode: 'cors'
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || 'Failed to update schedule');
    }

    return result;
  } catch (error) {
    console.error('Error updating schedule:', error);
    throw error;
  }
}

/**
 * Delete a schedule
 * @param {string} scheduleId - Schedule ID to delete
 * @returns {Promise<Object>} Result with success status
 */
export async function deleteSchedule(scheduleId) {
  try {
    if (!scheduleId) {
      throw new Error('Schedule ID is required');
    }

    const apiUrl = getAppsScriptUrl('schedules');
    const params = new URLSearchParams({
      action: 'deleteSchedule',
      scheduleId
    });

    const response = await fetch(`${apiUrl}?${params.toString()}`, {
      method: 'GET',
      mode: 'cors'
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || 'Failed to delete schedule');
    }

    return result;
  } catch (error) {
    console.error('Error deleting schedule:', error);
    throw error;
  }
}

/**
 * Export schedules to CSV format
 * @param {Array} schedules - Schedule array to export
 * @param {string} filename - Output filename
 */
export function exportSchedulesToCSV(schedules, filename = 'schedules.csv') {
  try {
    if (!Array.isArray(schedules) || schedules.length === 0) {
      throw new Error('No schedules to export');
    }

    const headers = [
      'Schedule Date',
      'Assignee',
      'Customer ID',
      'Customer Name',
      'District',
      'Grade',
      'Visit Order',
      'Latitude',
      'Longitude'
    ];

    const rows = schedules.map(s => [
      s.scheduleDate || '',
      s.assignee || '',
      s.customerId || '',
      s.customerName || '',
      s.district || '',
      s.grade || '',
      s.visitOrder || '',
      s.latitude || '',
      s.longitude || ''
    ]);

    // Create CSV content
    const csvContent = [
      headers.map(h => `"${h}"`).join(','),
      ...rows.map(r => r.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();

    return true;
  } catch (error) {
    console.error('Error exporting schedules:', error);
    throw error;
  }
}

/**
 * Validate schedule data before saving
 * @param {Object} schedule - Schedule object to validate
 * @returns {Object} Validation result with valid boolean and errors array
 */
export function validateSchedule(schedule) {
  const errors = [];

  if (!schedule.scheduleDate) {
    errors.push('Schedule date is required');
  } else {
    const date = new Date(schedule.scheduleDate);
    const today = new Date();
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    if (dateOnly < todayOnly) {
      errors.push('Schedule date cannot be in the past');
    }
  }

  if (!schedule.assignee) {
    errors.push('Assignee is required');
  }

  if (!schedule.customerId) {
    errors.push('Customer ID is required');
  }

  if (!schedule.customerName) {
    errors.push('Customer Name is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export default {
  fetchSchedules,
  saveSchedules,
  updateSchedule,
  deleteSchedule,
  exportSchedulesToCSV,
  validateSchedule
};
