/**
 * Performance Optimization Utilities for Customers Page
 * Provides memoization and debouncing utilities
 */

/**
 * Debounce function - Delays execution of a function
 * @param {Function} func - Function to debounce
 * @param {Number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, delay = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, delay);
  };
};

/**
 * Throttle function - Limits execution frequency
 * @param {Function} func - Function to throttle
 * @param {Number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export const throttle = (func, limit = 300) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * Memoize expensive calculations
 * @param {Function} func - Function to memoize
 * @returns {Function} Memoized function
 */
export const memoize = (func) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = func(...args);
    cache.set(key, result);
    // Limit cache size
    if (cache.size > 100) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
    return result;
  };
};

/**
 * Batch updates to reduce re-renders
 * Collects state updates and applies them together
 */
export class BatchUpdater {
  constructor(callback, delay = 100) {
    this.callback = callback;
    this.delay = delay;
    this.queue = [];
    this.timeout = null;
  }

  add(update) {
    this.queue.push(update);
    this.schedule();
  }

  schedule() {
    if (this.timeout) return;
    this.timeout = setTimeout(() => {
      this.flush();
    }, this.delay);
  }

  flush() {
    if (this.queue.length === 0) {
      this.timeout = null;
      return;
    }
    // Merge updates
    const merged = this.queue.reduce((acc, update) => ({ ...acc, ...update }), {});
    this.callback(merged);
    this.queue = [];
    this.timeout = null;
  }
}

/**
 * Optimized filter function for large datasets
 * @param {Array} data - Data to filter
 * @param {Object} filters - Filter criteria
 * @returns {Array} Filtered data
 */
export const efficientFilter = (data, filters) => {
  if (!data || data.length === 0) return [];
  
  // Create filter function
  const shouldInclude = (item) => {
    return Object.entries(filters).every(([key, value]) => {
      if (!value) return true; // Skip empty filters
      
      const itemValue = item[key];
      if (Array.isArray(value)) {
        return value.includes(itemValue);
      }
      return itemValue === value || String(itemValue).includes(String(value));
    });
  };

  return data.filter(shouldInclude);
};

/**
 * Optimized sort function for large datasets
 * @param {Array} data - Data to sort
 * @param {String} key - Sort key
 * @param {String} direction - 'asc' or 'desc'
 * @returns {Array} Sorted data
 */
export const efficientSort = (data, key, direction = 'asc') => {
  if (!data || data.length === 0) return [];
  
  return [...data].sort((a, b) => {
    let aVal = a[key];
    let bVal = b[key];

    // Handle null/undefined
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return direction === 'asc' ? 1 : -1;
    if (bVal == null) return direction === 'asc' ? -1 : 1;

    // Compare
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
};

/**
 * Request Animation Frame throttle for smooth rendering
 * @param {Function} callback - Callback to execute
 * @returns {Function} RAF-throttled function
 */
export const rafThrottle = (callback) => {
  let rafId = null;
  return function executedFunction(...args) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
    rafId = requestAnimationFrame(() => {
      callback.apply(this, args);
      rafId = null;
    });
  };
};

/**
 * Create intersection observer for lazy loading
 * @param {Function} callback - Callback when element is visible
 * @param {Object} options - IntersectionObserver options
 * @returns {Object} Observer object with methods
 */
export const createLazyObserver = (callback, options = {}) => {
  const defaultOptions = {
    root: null,
    rootMargin: '50px',
    threshold: 0.1,
    ...options
  };

  const observer = new IntersectionObserver(callback, defaultOptions);

  return {
    observe: (element) => observer.observe(element),
    unobserve: (element) => observer.unobserve(element),
    disconnect: () => observer.disconnect()
  };
};

/**
 * Batch DOM operations for better performance
 * @param {Function} operation - DOM operation to perform
 * @returns {Function} Batched operation
 */
export const batchDOMUpdates = (operation) => {
  return () => {
    // Read DOM first
    const readPhase = () => {
      // Perform read operations
    };

    // Then write
    const writePhase = () => {
      operation();
    };

    // Use requestAnimationFrame for batching
    requestAnimationFrame(() => {
      readPhase();
      requestAnimationFrame(() => {
        writePhase();
      });
    });
  };
};

/**
 * Calculate visible range for virtualization
 * @param {Number} scrollTop - Current scroll position
 * @param {Number} containerHeight - Container height
 * @param {Number} itemHeight - Height of each item
 * @param {Number} totalItems - Total number of items
 * @returns {Object} Start and end indices
 */
export const calculateVisibleRange = (scrollTop, containerHeight, itemHeight, totalItems) => {
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - 5); // 5 item overscan
  const endIndex = Math.min(totalItems, Math.ceil((scrollTop + containerHeight) / itemHeight) + 5);
  
  return { startIndex, endIndex };
};

/**
 * Create a simple virtual scroll array
 * Returns only items that should be visible
 * @param {Array} data - Full data array
 * @param {Number} startIndex - Start index
 * @param {Number} endIndex - End index
 * @returns {Array} Visible items
 */
export const getVisibleItems = (data, startIndex, endIndex) => {
  if (!Array.isArray(data)) return [];
  return data.slice(startIndex, endIndex);
};

export default {
  debounce,
  throttle,
  memoize,
  BatchUpdater,
  efficientFilter,
  efficientSort,
  rafThrottle,
  createLazyObserver,
  batchDOMUpdates,
  calculateVisibleRange,
  getVisibleItems
};
