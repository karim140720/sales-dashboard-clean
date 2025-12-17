// Deprecated compatibility shim.
// Re-export canonical implementations from dateUtils so the entire project
// can import from a single source while keeping older import paths working.
export { parseTimestamp, formatDate, formatDateForDisplay } from './dateUtils';
