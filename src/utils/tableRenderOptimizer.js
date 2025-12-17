// Performance optimization for large table rendering
// Prevents UI freezing by deferring expensive operations

import React from 'react';

/**
 * Defers rendering of DOM elements to prevent UI blocking
 * Uses requestIdleCallback or requestAnimationFrame for smooth rendering
 */
export class DeferredRenderer {
  constructor(chunkSize = 10, delayMs = 16) {
    this.chunkSize = chunkSize;
    this.delayMs = delayMs;
    this.tasks = [];
    this.isProcessing = false;
  }

  /**
   * Queue a render task to be deferred
   */
  queueRender(task) {
    this.tasks.push(task);
    if (!this.isProcessing) {
      this.processTasks();
    }
  }

  /**
   * Process queued tasks in chunks to prevent blocking
   */
  async processTasks() {
    if (this.isProcessing || this.tasks.length === 0) return;
    
    this.isProcessing = true;

    while (this.tasks.length > 0) {
      const chunk = this.tasks.splice(0, this.chunkSize);
      
      // Use requestIdleCallback if available, otherwise use requestAnimationFrame
      await new Promise(resolve => {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(() => {
            chunk.forEach(task => task());
            resolve();
          });
        } else {
          setTimeout(() => {
            chunk.forEach(task => task());
            resolve();
          }, this.delayMs);
        }
      });
    }

    this.isProcessing = false;
  }

  /**
   * Clear pending tasks
   */
  clear() {
    this.tasks = [];
    this.isProcessing = false;
  }
}

/**
 * Virtual scrolling helper for large lists
 * Only renders visible rows in the viewport
 */
export class VirtualScrollingHelper {
  constructor(containerSelector, rowHeight = 60, bufferSize = 5) {
    this.container = document.querySelector(containerSelector);
    this.rowHeight = rowHeight;
    this.bufferSize = bufferSize;
    this.visibleRange = { start: 0, end: 0 };
    this.setupScrollListener();
  }

  /**
   * Setup scroll event listener
   */
  setupScrollListener() {
    if (!this.container) return;

    this.container.addEventListener('scroll', () => this.updateVisibleRange(), { passive: true });
  }

  /**
   * Calculate which rows are visible
   */
  updateVisibleRange() {
    if (!this.container) return;

    const containerHeight = this.container.clientHeight;
    const scrollTop = this.container.scrollTop;
    
    const startIndex = Math.max(0, Math.floor(scrollTop / this.rowHeight) - this.bufferSize);
    const endIndex = Math.ceil((scrollTop + containerHeight) / this.rowHeight) + this.bufferSize;

    this.visibleRange = { start: startIndex, end: endIndex };
  }

  /**
   * Get visible range
   */
  getVisibleRange() {
    return this.visibleRange;
  }

  /**
   * Check if row is visible
   */
  isRowVisible(index) {
    return index >= this.visibleRange.start && index <= this.visibleRange.end;
  }
}

/**
 * Batches array operations to prevent blocking
 */
export class BatchProcessor {
  static async processBatch(items, processor, batchSize = 50, delayMs = 16) {
    const results = [];

    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      
      // Process batch
      batch.forEach(item => {
        results.push(processor(item));
      });

      // Defer next batch
      if (i + batchSize < items.length) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return results;
  }

  /**
   * Process items and update state in batches
   */
  static async batchUpdateState(items, processor, setState, batchSize = 50) {
    const batches = [];

    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }

    // Process first batch immediately
    if (batches.length > 0) {
      const firstBatch = batches[0].map(processor);
      setState(firstBatch);

      // Process remaining batches asynchronously
      for (let i = 1; i < batches.length; i++) {
        await new Promise(resolve => {
          setTimeout(() => {
            const batch = batches[i].map(processor);
            setState(prev => [...prev, ...batch]);
            resolve();
          }, 16);
        });
      }
    }
  }
}

/**
 * Skeleton loader component factory
 */
export function createSkeletonRow(columns = 5) {
  return (
    <tr style={{ height: '60px', background: '#f5f5f5', animation: 'pulse 1.5s ease-in-out infinite' }}>
      {Array(columns).fill(null).map((_, i) => (
        <td key={i} style={{
          padding: '12px',
          background: '#e0e0e0',
          borderRadius: '4px',
          height: '20px',
          marginBottom: '8px'
        }} />
      ))}
    </tr>
  );
}

/**
 * Memoized badge component for efficient rendering
 */
export const OptimizedBadge = React.memo(({ 
  label,
  bgColor,
  textColor = '#ffffff',
  icon,
  title
}) => {
  return (
    <span
      style={{
        background: bgColor,
        color: textColor,
        padding: '6px 12px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        whiteSpace: 'nowrap',
        maxWidth: '200px',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      }}
      title={title}
    >
      {icon && <span>{icon}</span>}
      <span>{label}</span>
    </span>
  );
});

OptimizedBadge.displayName = 'OptimizedBadge';

/**
 * Memoized row component to prevent unnecessary re-renders
 */
export const OptimizedTableRow = React.memo(({ 
  item, 
  index,
  renderContent,
  isVisible = true
}) => {
  // Don't render if not visible (for virtual scrolling)
  if (!isVisible) {
    return <tr style={{ height: '60px' }} />;
  }

  return (
    <tr key={item.CustomerID || index}>
      {renderContent(item, index)}
    </tr>
  );
}, (prevProps, nextProps) => {
  // Custom comparison for optimal memoization
  return (
    prevProps.item === nextProps.item &&
    prevProps.isVisible === nextProps.isVisible
  );
});

OptimizedTableRow.displayName = 'OptimizedTableRow';

/**
 * Efficient data calculation memoization
 */
export class DataCalculationCache {
  constructor(maxSize = 1000) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.hitCount = 0;
    this.missCount = 0;
  }

  /**
   * Get or calculate value
   */
  getOrCalculate(key, calculator) {
    if (this.cache.has(key)) {
      this.hitCount++;
      return this.cache.get(key);
    }

    this.missCount++;
    const value = calculator();

    // Prevent cache from growing too large
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, value);
    return value;
  }

  /**
   * Clear cache
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Get cache stats
   */
  getStats() {
    const total = this.hitCount + this.missCount;
    return {
      size: this.cache.size,
      hits: this.hitCount,
      misses: this.missCount,
      hitRate: total > 0 ? ((this.hitCount / total) * 100).toFixed(2) + '%' : '0%'
    };
  }
}

/**
 * Main rendering optimizer for table data
 */
export class TableRenderingOptimizer {
  constructor(options = {}) {
    this.batchSize = options.batchSize || 20;
    this.delayMs = options.delayMs || 16;
    this.virtualScrolling = options.virtualScrolling || false;
    this.deferredRenderer = new DeferredRenderer(this.batchSize, this.delayMs);
    this.dataCache = new DataCalculationCache(options.cacheSize || 500);
    this.renderStats = {
      totalRows: 0,
      renderedRows: 0,
      deferredRows: 0,
      startTime: 0,
      endTime: 0
    };
  }

  /**
   * Optimize table rendering by breaking into batches
   */
  optimizeRowRendering(rows, renderFunction) {
    this.renderStats.startTime = performance.now();
    this.renderStats.totalRows = rows.length;
    this.renderStats.renderedRows = 0;
    this.renderStats.deferredRows = 0;

    const results = [];
    const immediateCount = Math.min(10, Math.ceil(rows.length / 10));

    // Render first batch immediately
    for (let i = 0; i < immediateCount && i < rows.length; i++) {
      results.push(renderFunction(rows[i], i, true));
      this.renderStats.renderedRows++;
    }

    // Defer remaining rows
    for (let i = immediateCount; i < rows.length; i++) {
      this.deferredRenderer.queueRender(() => {
        results[i] = renderFunction(rows[i], i, false);
        this.renderStats.deferredRows++;
      });
    }

    this.renderStats.endTime = performance.now();
    return results;
  }

  /**
   * Get rendering statistics
   */
  getStats() {
    return {
      ...this.renderStats,
      duration: (this.renderStats.endTime - this.renderStats.startTime).toFixed(2) + 'ms',
      cacheStats: this.dataCache.getStats()
    };
  }

  /**
   * Clear optimizer state
   */
  clear() {
    this.deferredRenderer.clear();
    this.dataCache.clear();
    this.renderStats = {
      totalRows: 0,
      renderedRows: 0,
      deferredRows: 0,
      startTime: 0,
      endTime: 0
    };
  }
}

export default {
  DeferredRenderer,
  VirtualScrollingHelper,
  BatchProcessor,
  DataCalculationCache,
  TableRenderingOptimizer,
  OptimizedBadge,
  OptimizedTableRow,
  createSkeletonRow
};
