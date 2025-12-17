/**
 * Mobile Performance Optimization Utilities
 * Specifically designed for mid-spec and low-spec mobile devices
 * 
 * Optimizations:
 * - Virtual scrolling for large lists
 * - Image lazy loading
 * - Reduced animation complexity
 * - Batch rendering
 * - Memory efficient data structures
 */

/**
 * Detect if device is low-spec based on device capabilities
 */
export function isLowSpecDevice() {
  if (typeof navigator === 'undefined') return false;
  
  const deviceMemory = navigator.deviceMemory || 4; // Default to 4GB if not available
  const hardwareConcurrency = navigator.hardwareConcurrency || 2; // Default to 2 cores
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const effectiveType = connection?.effectiveType || '4g'; // Default to 4g
  
  // Low-spec criteria:
  // - Less than 4GB RAM
  // - Less than 4 CPU cores
  // - 3G or slower connection
  return deviceMemory < 4 || hardwareConcurrency < 4 || effectiveType === '3g' || effectiveType === '4g';
}

/**
 * Virtual scrolling optimization for large lists
 * Returns items visible in viewport + buffer
 */
export function getVisibleItems(
  allItems = [],
  scrollTop = 0,
  viewportHeight = 600,
  itemHeight = 60,
  bufferSize = 5
) {
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - bufferSize);
  const endIndex = Math.min(
    allItems.length,
    Math.ceil((scrollTop + viewportHeight) / itemHeight) + bufferSize
  );

  return {
    items: allItems.slice(startIndex, endIndex),
    startIndex,
    endIndex,
    offsetY: startIndex * itemHeight,
  };
}

/**
 * Debounced rendering for rapid updates
 * Prevents excessive re-renders during scroll/resize
 */
export function createRenderDebouncer(delay = 16) {
  let timeoutId = null;
  let isPending = false;

  return {
    schedule: (callback) => {
      if (timeoutId) clearTimeout(timeoutId);
      isPending = true;

      timeoutId = setTimeout(() => {
        callback();
        isPending = false;
      }, delay);
    },
    isPending: () => isPending,
    cancel: () => {
      if (timeoutId) clearTimeout(timeoutId);
      isPending = false;
    },
  };
}

/**
 * Memory-efficient data pagination
 * Loads data in chunks to avoid memory spikes
 */
export function createPaginatedDataIterator(
  data = [],
  pageSize = 50,
  onPageLoad = () => {}
) {
  let currentPage = 0;
  let isLoading = false;

  return {
    getPage: (pageIndex) => {
      const start = pageIndex * pageSize;
      const end = start + pageSize;
      return data.slice(start, end);
    },
    
    loadNextPage: async () => {
      if (isLoading || currentPage * pageSize >= data.length) return null;
      isLoading = true;
      try {
        const page = await new Promise((resolve) => {
          setTimeout(() => {
            const pageData = this.getPage(currentPage);
            currentPage++;
            resolve(pageData);
          }, 0);
        });
        onPageLoad(page);
        return page;
      } finally {
        isLoading = false;
      }
    },

    reset: () => {
      currentPage = 0;
      isLoading = false;
    },

    totalPages: () => Math.ceil(data.length / pageSize),
    currentPageIndex: () => currentPage,
  };
}

/**
 * Reduce animation complexity on low-spec devices
 */
export function getOptimalAnimationDuration(isLowSpec = false) {
  return isLowSpec ? 100 : 300; // Shorter animations for low-spec
}

/**
 * Lazy load images with blur-up effect
 */
export function createLazyImageLoader(imageUrl, options = {}) {
  const {
    width = 400,
    height = 300,
    quality = 70,
    format = 'webp',
  } = options;

  return {
    thumbUrl: `${imageUrl}?w=10&q=10&fm=webp`, // Tiny blurred thumb
    srcUrl: imageUrl,
    srcSetUrl: [
      `${imageUrl}?w=${width}&q=${quality}&fm=${format} ${width}w`,
      `${imageUrl}?w=${Math.floor(width * 0.5)}&q=${quality}&fm=${format} ${Math.floor(width * 0.5)}w`,
    ].join(', '),
  };
}

/**
 * Batch multiple DOM updates to prevent layout thrashing
 */
export function batchDOMUpdates(updates = []) {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      updates.forEach((update) => update());
      resolve();
    });
  });
}

/**
 * Monitor and report performance metrics on mobile
 */
export class MobilePerformanceMonitor {
  constructor() {
    this.metrics = {};
    this.thresholds = {
      renderTime: 16, // 60fps = 16ms per frame
      scriptTime: 50, // Max script execution
      memoryUsage: 100 * 1024 * 1024, // 100MB
    };
  }

  startMeasure(label) {
    this.metrics[label] = {
      startTime: performance.now(),
      startMemory: performance.memory?.usedJSHeapSize || 0,
    };
  }

  endMeasure(label, callback = () => {}) {
    if (!this.metrics[label]) return null;

    const metric = this.metrics[label];
    const duration = performance.now() - metric.startTime;
    const memoryDelta =
      (performance.memory?.usedJSHeapSize || 0) - metric.startMemory;

    const result = {
      label,
      duration,
      memoryDelta,
      isSlow: duration > this.thresholds.renderTime,
      isMemoryHeavy: memoryDelta > 10 * 1024 * 1024, // 10MB delta
    };

    if (result.isSlow || result.isMemoryHeavy) {
      console.warn('Performance issue detected:', result);
      callback(result);
    }

    return result;
  }

  getReport() {
    return {
      isLowSpec: isLowSpecDevice(),
      metrics: this.metrics,
      recommendations: this.getRecommendations(),
    };
  }

  getRecommendations() {
    const recommendations = [];

    // Check for slow renders
    const slowMetrics = Object.entries(this.metrics)
      .filter(([, metric]) => metric.duration > this.thresholds.renderTime)
      .map(([label]) => label);

    if (slowMetrics.length > 0) {
      recommendations.push(
        `Consider virtualizing lists: ${slowMetrics.join(', ')}`
      );
    }

    // Check for memory issues
    if (performance.memory?.usedJSHeapSize > this.thresholds.memoryUsage) {
      recommendations.push('Memory usage high - consider pagination or cleanup');
    }

    return recommendations;
  }
}

/**
 * Smart filtering without creating new arrays (more efficient)
 */
export function createSmartFilter(data = [], predicate) {
  return {
    items: () => data.filter(predicate),
    count: () => data.reduce((sum) => sum + (predicate() ? 1 : 0), 0),
    first: () => data.find(predicate),
  };
}

/**
 * Efficient table virtualization for customer list
 */
export class VirtualTableRenderer {
  constructor(containerHeight = 600, rowHeight = 60) {
    this.containerHeight = containerHeight;
    this.rowHeight = rowHeight;
    this.scrollTop = 0;
    this.cachedItems = [];
  }

  setScroll(scrollTop) {
    this.scrollTop = Math.max(0, scrollTop);
  }

  getVisibleRange() {
    const visibleRows = Math.ceil(this.containerHeight / this.rowHeight);
    const startRow = Math.floor(this.scrollTop / this.rowHeight);
    const endRow = startRow + visibleRows;

    return { startRow, endRow, visibleRows };
  }

  renderRows(allRows) {
    const { startRow, endRow } = this.getVisibleRange();
    const bufferRows = Math.ceil(this.containerHeight / this.rowHeight / 2);

    this.cachedItems = allRows.slice(
      Math.max(0, startRow - bufferRows),
      Math.min(allRows.length, endRow + bufferRows)
    );

    return {
      rows: this.cachedItems,
      offsetY: Math.max(0, startRow - bufferRows) * this.rowHeight,
    };
  }

  estimateHeight(itemCount) {
    return itemCount * this.rowHeight;
  }
}

/**
 * Progressive enhancement strategy
 * Load essential features first, non-essential later
 */
export function createProgressiveLoadStrategy() {
  const priorities = {
    critical: [], // Must load
    high: [], // Load soon
    medium: [], // Load when ready
    low: [], // Load when idle
  };

  return {
    addTask: (task, priority = 'high') => {
      if (priorities[priority]) {
        priorities[priority].push(task);
      }
    },

    executeByPriority: async () => {
      const executeLevel = async (level) => {
        for (const task of priorities[level]) {
          try {
            await task();
          } catch (e) {
            console.error(`Task failed at ${level} priority:`, e);
          }
        }
      };

      await executeLevel('critical');
      if (document.readyState === 'complete') {
        await executeLevel('high');
        // Use requestIdleCallback for low priority
        if ('requestIdleCallback' in window) {
          requestIdleCallback(() => executeLevel('medium'));
          requestIdleCallback(() => executeLevel('low'), { timeout: 2000 });
        } else {
          setTimeout(() => executeLevel('medium'), 1000);
          setTimeout(() => executeLevel('low'), 2000);
        }
      }
    },
  };
}

export default {
  isLowSpecDevice,
  getVisibleItems,
  createRenderDebouncer,
  createPaginatedDataIterator,
  getOptimalAnimationDuration,
  createLazyImageLoader,
  batchDOMUpdates,
  MobilePerformanceMonitor,
  createSmartFilter,
  VirtualTableRenderer,
  createProgressiveLoadStrategy,
};
