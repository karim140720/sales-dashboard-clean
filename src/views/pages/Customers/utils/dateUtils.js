/**
 * Date Parsing and Formatting Utilities
 * Handles multiple date formats and customer interaction timestamps
 */

import { parseTimestamp } from '../../../../utils/parseTimestamp.js';

/**
 * Try parsing date in both MM/DD and DD/MM formats
 * Returns the valid one, prioritizing MM/DD format
 * @param {string} p1 - First numeric part
 * @param {string} p2 - Second numeric part
 * @param {string} year - Year
 * @param {number} hour - Hour (default 0)
 * @param {number} minute - Minute (default 0)
 * @param {number} second - Second (default 0)
 * @returns {Date|null} Parsed date or null
 */
export function tryBothDateFormats(p1, p2, year, hour = 0, minute = 0, second = 0) {
  const num1 = parseInt(p1, 10);
  const num2 = parseInt(p2, 10);
  const yearNum = parseInt(year, 10);
  
  // Validate year is reasonable (2024-2030)
  if (yearNum < 2024 || yearNum > 2030) return null;
  
  const minDate = new Date(2024, 0, 1);
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + 1);
  
  // If first number > 12, it must be DD/MM
  if (num1 > 12) {
    const date = new Date(yearNum, num2 - 1, num1, hour, minute, second);
    if (!isNaN(date.getTime()) && date >= minDate && date <= maxDate) {
      return date;
    }
    return null;
  }
  
  // If second number > 12, it must be MM/DD
  if (num2 > 12) {
    const date = new Date(yearNum, num1 - 1, num2, hour, minute, second);
    if (!isNaN(date.getTime()) && date >= minDate && date <= maxDate) {
      return date;
    }
    return null;
  }
  
  // Ambiguous case: try MM/DD first (primary format)
  const tryMMDD = new Date(yearNum, num1 - 1, num2, hour, minute, second);
  if (!isNaN(tryMMDD.getTime()) && tryMMDD >= minDate && tryMMDD <= maxDate) {
    return tryMMDD;
  }
  
  // If MM/DD gives invalid date, try DD/MM
  const tryDDMM = new Date(yearNum, num2 - 1, num1, hour, minute, second);
  if (!isNaN(tryDDMM.getTime()) && tryDDMM >= minDate && tryDDMM <= maxDate) {
    return tryDDMM;
  }
  
  // If both are invalid, return null
  return null;
}

/**
 * Parse date string in multiple formats
 * Primary format: MM/DD/YYYY HH:mm:ss
 * Uses project start date as validation reference
 * @param {string|Date} dateStr - Date string to parse
 * @returns {Date|null} Parsed date or null
 */
export function parseDateString(dateStr) {
  if (!dateStr) return null;
  
  if (dateStr instanceof Date) {
    return isNaN(dateStr.getTime()) ? null : dateStr;
  }
  
  const str = String(dateStr).trim();
  
  // Primary format: MM/DD/YYYY HH:mm:ss (e.g., "10/7/2025 08:41:30")
  const withSecondsMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})$/);
  if (withSecondsMatch) {
    const [, m, d, y, h, min, s] = withSecondsMatch;
    return tryBothDateFormats(m, d, y, parseInt(h), parseInt(min), parseInt(s));
  }
  
  // Format: MM/DD/YYYY HH:mm (e.g., "10/7/2025 08:41")
  const withTimeMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/);
  if (withTimeMatch) {
    const [, m, d, y, h, min] = withTimeMatch;
    return tryBothDateFormats(m, d, y, parseInt(h), parseInt(min), 0);
  }
  
  // Format: MM/DD/YYYY HH:mm AM/PM (e.g., "10/7/2025 08:41 PM")
  const withAMPMMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (withAMPMMatch) {
    let [, m, d, y, h, min, ampm] = withAMPMMatch;
    let hour = parseInt(h);
    if (ampm.toUpperCase() === 'PM' && hour !== 12) hour += 12;
    if (ampm.toUpperCase() === 'AM' && hour === 12) hour = 0;
    return tryBothDateFormats(m, d, y, hour, parseInt(min), 0);
  }
  
  // Format: MM/DD/YYYY (date only, e.g., "10/7/2025")
  const dateOnlyMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dateOnlyMatch) {
    const [, m, d, y] = dateOnlyMatch;
    return tryBothDateFormats(m, d, y, 0, 0, 0);
  }
  
  // For other formats, try parseTimestamp utility but validate against 2024+
  const parsed = parseTimestamp(str);
  if (parsed) {
    const minDate = new Date(2024, 0, 1);
    if (parsed >= minDate) {
      return parsed;
    }
  }
  
  return null;
}

/**
 * Format date for display with relative time (e.g., "2 days ago")
 * @param {Date} date - Date to format
 * @returns {string} Formatted date string
 */
export function formatDateForDisplay(date) {
  if (!date) return 'N/A';
  
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}
