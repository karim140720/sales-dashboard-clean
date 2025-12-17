// Performance monitoring utility to help track and optimize app performance
export class PerformanceMonitor {
  static startTiming(label) {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(`${label}-start`);
    }
  }

  static endTiming(label) {
    if (typeof performance !== 'undefined' && performance.mark && performance.measure) {
      performance.mark(`${label}-end`);
      performance.measure(label, `${label}-start`, `${label}-end`);
      
      // Log timing in development
      if (process.env.NODE_ENV === 'development') {
        const measures = performance.getEntriesByName(label);
        if (measures.length > 0) {
          console.log(`⏱️ ${label}: ${measures[measures.length - 1].duration.toFixed(2)}ms`);
        }
      }
    }
  }

  static measureAsync(label, asyncFunction) {
    return async (...args) => {
      this.startTiming(label);
      try {
        const result = await asyncFunction(...args);
        return result;
      } finally {
        this.endTiming(label);
      }
    };
  }

  static measureSync(label, syncFunction) {
    return (...args) => {
      this.startTiming(label);
      try {
        const result = syncFunction(...args);
        return result;
      } finally {
        this.endTiming(label);
      }
    };
  }
}

export default PerformanceMonitor;
