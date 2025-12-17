/**
 * MOBILE PERFORMANCE OPTIMIZATION STRATEGIES
 * 
 * This file contains utilities to handle mobile performance issues on the Customers page.
 * Key techniques:
 * 1. Virtual scrolling for large tables
 * 2. Debounced search/filter
 * 3. Image lazy loading
 * 4. Memoization of expensive calculations
 * 5. Request batching and debouncing
 */

import React, { useMemo, useCallback } from 'react'

/**
 * Virtual List Item Renderer
 * Renders only visible items in a large list
 */
export const VirtualListContainer = ({
  items = [],
  itemHeight = 60,
  containerHeight = 400,
  renderItem = (item, index) => null,
  keyExtractor = (item, index) => index,
}) => {
  const [scrollTop, setScrollTop] = React.useState(0)

  const visibleRange = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight)
    const endIndex = Math.ceil((scrollTop + containerHeight) / itemHeight)
    return {
      startIndex: Math.max(0, startIndex - 1), // Buffer one item
      endIndex: Math.min(items.length, endIndex + 1),
    }
  }, [scrollTop, itemHeight, containerHeight, items.length])

  const visibleItems = useMemo(() => {
    return items.slice(visibleRange.startIndex, visibleRange.endIndex)
  }, [items, visibleRange])

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop)
  }, [])

  return (
    <div
      style={{
        height: containerHeight,
        overflowY: 'auto',
        position: 'relative',
      }}
      onScroll={handleScroll}
    >
      <div style={{ height: visibleRange.startIndex * itemHeight }} />
      {visibleItems.map((item, index) =>
        renderItem(item, visibleRange.startIndex + index, keyExtractor(item, visibleRange.startIndex + index))
      )}
      <div style={{ height: (items.length - visibleRange.endIndex) * itemHeight }} />
    </div>
  )
}

/**
 * Image with lazy loading
 */
export const LazyImage = ({ src, alt, width, height, className, style, onLoad, onError }) => {
  const [imageSrc, setImageSrc] = React.useState(null)
  const [isLoaded, setIsLoaded] = React.useState(false)

  React.useEffect(() => {
    const img = new Image()
    img.onload = () => {
      setImageSrc(src)
      setIsLoaded(true)
      onLoad?.()
    }
    img.onerror = () => {
      onError?.()
    }
    img.src = src
  }, [src, onLoad, onError])

  return (
    <img
      src={imageSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      style={{
        ...style,
        opacity: isLoaded ? 1 : 0.5,
        transition: 'opacity 0.3s ease',
      }}
    />
  )
}

/**
 * Debounced search function
 * Reduces API calls while user is typing
 */
export const createDebouncedSearch = (callback, delay = 300) => {
  let timeoutId
  return (value) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      callback(value)
    }, delay)
  }
}

/**
 * Batch API requests to avoid overwhelming server
 */
export class RequestBatcher {
  constructor(batchSize = 10, delayMs = 100) {
    this.batchSize = batchSize
    this.delayMs = delayMs
    this.queue = []
    this.processing = false
  }

  add(request) {
    return new Promise((resolve, reject) => {
      this.queue.push({ request, resolve, reject })
      if (this.queue.length >= this.batchSize) {
        this.process()
      } else if (!this.processing) {
        setTimeout(() => this.process(), this.delayMs)
      }
    })
  }

  async process() {
    if (this.processing || this.queue.length === 0) return

    this.processing = true
    const batch = this.queue.splice(0, this.batchSize)

    try {
      await Promise.all(
        batch.map(({ request, resolve, reject }) =>
          request()
            .then(resolve)
            .catch(reject)
        )
      )
    } finally {
      this.processing = false
      if (this.queue.length > 0) {
        setTimeout(() => this.process(), this.delayMs)
      }
    }
  }
}

/**
 * Optimize heavy computations with memoization
 */
export const useMemoizedCallback = (callback, deps) => {
  return React.useCallback(callback, deps)
}

/**
 * Mobile-optimized table row component
 * Reduces unnecessary renders
 */
export const OptimizedTableRow = React.memo(({ 
  customer, 
  onCheckIn, 
  onEdit, 
  status,
  isMobile = false,
  lang = 'ar',
}) => {
  if (isMobile) {
    // Mobile card layout
    return (
      <div
        style={{
          padding: '12px',
          marginBottom: '8px',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          background: '#ffffff',
          cursor: 'pointer',
        }}
        onClick={() => onCheckIn?.(customer)}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: '14px' }}>{customer.CustomerName}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{customer.Mobile}</div>
          </div>
          <span
            style={{
              background: status?.bgColor || '#e0e0e0',
              color: '#ffffff',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '11px',
            }}
          >
            {status?.icon} {status?.label}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#999' }}>
          <div>{customer.District}</div>
          <div>{customer.Class}</div>
        </div>
      </div>
    )
  }

  // Desktop table row
  return null
})

/**
 * Reduce re-renders by using a custom hook for filter state
 */
export const useOptimizedFilter = (initialFilters = {}) => {
  const [filters, setFilters] = React.useState(initialFilters)

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [initialFilters])

  return { filters, updateFilter, resetFilters }
}

/**
 * Pre-calculate visible items to reduce jank during scroll
 */
export const useVisibleItems = (items, pageSize = 20, currentPage = 1) => {
  return useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    return items.slice(startIndex, endIndex)
  }, [items, pageSize, currentPage])
}

/**
 * Throttle function to limit execution frequency
 */
export const throttle = (callback, limit = 100) => {
  let inThrottle
  return (...args) => {
    if (!inThrottle) {
      callback(...args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, limit)
    }
  }
}

/**
 * Optimize scroll performance
 */
export const useOptimizedScroll = (callback, throttleMs = 100) => {
  const throttledCallback = React.useRef(throttle(callback, throttleMs))

  React.useEffect(() => {
    const handleScroll = () => {
      throttledCallback.current()
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
}

/**
 * Intersection Observer for lazy loading
 */
export const useIntersectionObserver = (ref, options = {}) => {
  const [isVisible, setIsVisible] = React.useState(false)

  React.useEffect(() => {
    if (!ref.current) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true)
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.1, ...options })

    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, options])

  return isVisible
}

/**
 * Memoized selector function
 */
export const createSelector = (selector) => {
  return React.useMemo(() => selector, [selector])
}

export default {
  VirtualListContainer,
  LazyImage,
  createDebouncedSearch,
  RequestBatcher,
  useMemoizedCallback,
  OptimizedTableRow,
  useOptimizedFilter,
  useVisibleItems,
  throttle,
  useOptimizedScroll,
  useIntersectionObserver,
  createSelector,
}
