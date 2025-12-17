/**
 * Background Worker Utilities
 * Executes heavy operations in background without blocking UI
 */

/**
 * Execute function with timeout to break up long operations
 * Allows React to render between chunks
 */
export const executeWithYield = async (fn, chunkSize = 100) => {
  return new Promise((resolve, reject) => {
    try {
      let itemsProcessed = 0;
      
      const processChunk = () => {
        const startTime = performance.now();
        
        while (performance.now() - startTime < chunkSize) {
          const result = fn(itemsProcessed);
          if (result === null || result === undefined) {
            // All done
            resolve(result);
            return;
          }
          itemsProcessed++;
        }
        
        // Schedule next chunk
        requestIdleCallback?.(processChunk) || setTimeout(processChunk, 0);
      };
      
      requestIdleCallback?.(processChunk) || setTimeout(processChunk, 0);
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Execute async operations in parallel with concurrency limit
 */
export const executeWithConcurrencyLimit = async (tasks, limit = 3) => {
  const results = [];
  const executing = [];
  
  for (const [index, task] of tasks.entries()) {
    const promise = Promise.resolve().then(() => task()).then(
      result => {
        executing.splice(executing.indexOf(promise), 1);
        results[index] = { success: true, data: result };
        return results[index];
      },
      error => {
        executing.splice(executing.indexOf(promise), 1);
        results[index] = { success: false, error };
        return results[index];
      }
    );
    
    results[index] = promise;
    executing.push(promise);
    
    if (executing.length >= limit) {
      await Promise.race(executing);
    }
  }
  
  return Promise.all(results);
};

/**
 * Debounce function execution
 */
export const createDebouncedFunction = (fn, delay = 300) => {
  let timeoutId;
  
  return function debounced(...args) {
    clearTimeout(timeoutId);
    return new Promise((resolve) => {
      timeoutId = setTimeout(() => {
        resolve(fn(...args));
      }, delay);
    });
  };
};

/**
 * Create a cancellable async operation
 */
export const createCancellableTask = (asyncFn) => {
  let cancelled = false;
  
  const task = asyncFn(() => cancelled);
  
  return {
    promise: task,
    cancel: () => {
      cancelled = true;
    },
    isCancelled: () => cancelled
  };
};

/**
 * Batch multiple fetch requests with retry logic
 */
export const batchFetchWithRetry = async (urls, options = {}) => {
  const {
    batchSize = 3,
    maxRetries = 3,
    retryDelay = 1000,
    timeout = 30000
  } = options;
  
  const results = [];
  
  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    const batchPromises = batch.map(url => 
      fetchWithRetry(url, maxRetries, retryDelay, timeout)
    );
    
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);
  }
  
  return results;
};

/**
 * Single fetch with retry logic
 */
export const fetchWithRetry = async (
  url,
  maxRetries = 3,
  retryDelay = 1000,
  timeout = 30000
) => {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      const response = await fetch(url, {
        signal: controller.signal,
        mode: 'cors',
        headers: {
          'Accept': 'application/json',
        }
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data, status: response.status };
    } catch (error) {
      lastError = error;
      
      if (attempt < maxRetries) {
        const delay = retryDelay * Math.pow(2, attempt - 1); // exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  return { success: false, error: lastError };
};

/**
 * Safe state update that checks if component is mounted
 */
export const createSafeStateUpdater = (setterFn) => {
  let isMounted = true;
  
  return {
    update: (...args) => {
      if (isMounted) {
        setterFn(...args);
      }
    },
    cleanup: () => {
      isMounted = false;
    }
  };
};

/**
 * Chunk array into smaller arrays
 */
export const chunkArray = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * Debounce with immediate option (like lodash)
 */
export const debounce = (fn, wait, immediate = false) => {
  let timeout;
  
  return function executedFunction(...args) {
    const later = () => {
      timeout = null;
      if (!immediate) fn(...args);
    };
    
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    
    if (callNow) fn(...args);
  };
};
