// Hook for optimized table rendering
import { useState, useEffect, useRef, useCallback } from 'react';
import { TableRenderingOptimizer, DeferredRenderer, BatchProcessor } from '../utils/tableRenderOptimizer';

/**
 * Hook for non-blocking table rendering
 * Prevents UI freeze by deferring row rendering
 */
export function useOptimizedTableRender(rows, renderRowFunction, options = {}) {
  const [visibleRows, setVisibleRows] = useState([]);
  const [isRendering, setIsRendering] = useState(false);
  const optimizerRef = useRef(null);
  const renderedCountRef = useRef(0);

  // Initialize optimizer
  useEffect(() => {
    if (!optimizerRef.current) {
      optimizerRef.current = new TableRenderingOptimizer({
        batchSize: options.batchSize || 15,
        delayMs: options.delayMs || 16,
        cacheSize: options.cacheSize || 500
      });
    }

    return () => {
      if (optimizerRef.current) {
        optimizerRef.current.clear();
      }
    };
  }, [options.batchSize, options.delayMs, options.cacheSize]);

  // Render rows in batches
  useEffect(() => {
    if (!rows || rows.length === 0) {
      setVisibleRows([]);
      setIsRendering(false);
      return;
    }

    setIsRendering(true);
    renderedCountRef.current = 0;

    const renderBatch = async () => {
      try {
        // Render first batch immediately
        const immediateCount = Math.min(10, rows.length);
        const immediateRows = rows.slice(0, immediateCount);
        const renderedImmediate = immediateRows.map((row, idx) => 
          renderRowFunction(row, idx)
        );

        setVisibleRows(renderedImmediate);
        renderedCountRef.current = immediateCount;

        // Render remaining rows in batches
        if (rows.length > immediateCount) {
          const remainingRows = rows.slice(immediateCount);
          
          for (let i = 0; i < remainingRows.length; i += 15) {
            // Defer batch rendering
            await new Promise(resolve => {
              requestAnimationFrame(() => {
                const batchEnd = Math.min(i + 15, remainingRows.length);
                const batch = remainingRows.slice(i, batchEnd);
                
                setVisibleRows(prev => {
                  const newRows = [...prev];
                  batch.forEach((row, idx) => {
                    const rendered = renderRowFunction(row, immediateCount + i + idx);
                    newRows.push(rendered);
                  });
                  return newRows;
                });

                renderedCountRef.current += batch.length;
                resolve();
              });
            });
          }
        }

        setIsRendering(false);
      } catch (error) {
        console.error('Error rendering table rows:', error);
        setIsRendering(false);
      }
    };

    renderBatch();
  }, [rows, renderRowFunction]);

  return {
    visibleRows,
    isRendering,
    renderedCount: renderedCountRef.current,
    totalCount: rows.length,
    progress: rows.length > 0 ? ((renderedCountRef.current / rows.length) * 100).toFixed(0) : 0
  };
}

/**
 * Hook for deferred badge rendering
 * Renders badges after main content is visible
 */
export function useDeferredBadges(items, badgeCalculator, options = {}) {
  const [badges, setBadges] = useState(new Map());
  const [isProcessing, setIsProcessing] = useState(false);
  const processorRef = useRef(new DeferredRenderer(options.batchSize || 20, options.delayMs || 16));

  useEffect(() => {
    if (!items || items.length === 0) {
      setBadges(new Map());
      return;
    }

    setIsProcessing(true);
    const newBadges = new Map();

    // Process badges in batches
    const processBadgeBatch = async () => {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const key = item.CustomerID || item.id || i;

        // Defer calculation
        processorRef.current.queueRender(() => {
          const badgeData = badgeCalculator(item, i);
          newBadges.set(key, badgeData);
          
          // Update state in batches
          if (i % 20 === 0 || i === items.length - 1) {
            setBadges(new Map(newBadges));
          }
        });
      }

      setIsProcessing(false);
    };

    processBadgeBatch();

    return () => {
      processorRef.current.clear();
    };
  }, [items, badgeCalculator]);

  return {
    badges,
    isProcessing,
    getBadge: (key) => badges.get(key)
  };
}

/**
 * Hook for deferred calculations
 * Spreads heavy calculations across frames
 */
export function useDeferredCalculations(data, calculator, dependencies = []) {
  const [calculatedData, setCalculatedData] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!data) {
      setCalculatedData(null);
      return;
    }

    setIsCalculating(true);
    abortRef.current = { cancelled: false };
    const abort = abortRef.current;

    const performCalculation = async () => {
      try {
        // Break calculation into chunks
        const chunks = Array.isArray(data) ? data : [data];
        const results = [];

        for (let i = 0; i < chunks.length; i++) {
          if (abort.cancelled) return;

          // Defer to next frame
          await new Promise(resolve => {
            requestAnimationFrame(() => {
              const result = calculator(chunks[i], i);
              results.push(result);
              
              // Update state progressively
              if (i % 10 === 0 || i === chunks.length - 1) {
                setCalculatedData(Array.isArray(data) ? results : results[0]);
              }

              resolve();
            });
          });
        }

        if (!abort.cancelled) {
          setCalculatedData(Array.isArray(data) ? results : results[0]);
          setIsCalculating(false);
        }
      } catch (error) {
        if (!abort.cancelled) {
          console.error('Error in deferred calculation:', error);
          setIsCalculating(false);
        }
      }
    };

    performCalculation();

    return () => {
      abort.cancelled = true;
    };
  }, dependencies);

  return {
    calculatedData,
    isCalculating
  };
}

/**
 * Hook for progressive loading
 * Shows skeleton loaders while data is being prepared
 */
export function useProgressiveLoad(dataSource, loadFunction, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    setProgress(0);
    setError(null);
    abortRef.current = { cancelled: false };
    const abort = abortRef.current;

    const load = async () => {
      try {
        // Initial quick load (20% progress)
        setProgress(20);

        const result = await loadFunction(dataSource);

        if (abort.cancelled) return;

        // Simulate processing (40% progress)
        setProgress(40);

        // Process results in batches
        if (Array.isArray(result)) {
          const batchSize = options.batchSize || 50;
          const batches = [];

          for (let i = 0; i < result.length; i += batchSize) {
            batches.push(result.slice(i, i + batchSize));
          }

          let processedCount = 0;
          for (const batch of batches) {
            if (abort.cancelled) return;

            await new Promise(resolve => {
              setTimeout(() => {
                processedCount += batch.length;
                setProgress(40 + ((processedCount / result.length) * 50));
                resolve();
              }, 16);
            });
          }
        }

        setProgress(90);
        
        if (!abort.cancelled) {
          setData(result);
          setProgress(100);
          setLoading(false);
        }
      } catch (err) {
        if (!abort.cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      abort.cancelled = true;
    };
  }, [dataSource]);

  return {
    data,
    loading,
    progress,
    error
  };
}

export default {
  useOptimizedTableRender,
  useDeferredBadges,
  useDeferredCalculations,
  useProgressiveLoad
};
