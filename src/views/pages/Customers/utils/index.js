// Re-export all utilities from their respective modules

// Geographic utilities
export { 
  getBrowserLocationString,
  getDistanceMeters,
  getDistanceMetersFast,
  areCoordinatesSimilar,
  extractTrackingCoords,
  setModalScrollLock
} from './geo';

// Date utilities
export {
  tryBothDateFormats,
  parseDateString,
  formatDateForDisplay
} from './date';

// Customer analysis utilities
export {
  isCustomerVisited,
  getCustomerVisitStats,
  getCustomerStatus
} from './customer';
