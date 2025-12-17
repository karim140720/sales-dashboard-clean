import { useEffect, useState, useCallback } from 'react'

/**
 * Hook for caching data with localStorage/sessionStorage
 * Provides automatic background refresh and TTL management
 * 
 * Features:
 * - Instant load from cache
 * - Background refresh without blocking UI
 * - Configurable TTL per cache key
 * - Automatic fallback to stale cache on network errors
 * - Cache invalidation and clearing
 */
export function useDataCache(key, fetchFn, options = {}) {
  const {
    ttl = 5 * 60 * 1000, // 5 minutes default
    enableBackground = true,
    onCacheHit = null,
    onFreshData = null,
    onError = null,
  } = options

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [isCached, setIsCached] = useState(false)

  // Get cache item with type checking
  const getCacheItem = useCallback(() => {
    try {
      const item = localStorage.getItem(key)
      const timeItem = localStorage.getItem(`${key}__time`)
      
      if (!item || !timeItem) return null
      
      try {
        return {
          data: JSON.parse(item),
          timestamp: parseInt(timeItem),
        }
      } catch (parseErr) {
        console.warn(`[Cache] Failed to parse ${key}:`, parseErr)
        return null
      }
    } catch (err) {
      console.warn(`[Cache] Failed to read ${key}:`, err)
      return null
    }
  }, [key])

  // Check if cache is still valid
  const isCacheValid = useCallback((timestamp) => {
    if (!timestamp) return false
    const age = Date.now() - timestamp
    return age < ttl
  }, [ttl])

  // Set cache item
  const setCacheItem = useCallback((data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data))
      localStorage.setItem(`${key}__time`, Date.now().toString())
    } catch (err) {
      if (err.name === 'QuotaExceededError') {
        console.warn('[Cache] Storage quota exceeded, clearing old data...')
        clearOldCache()
        try {
          localStorage.setItem(key, JSON.stringify(data))
          localStorage.setItem(`${key}__time`, Date.now().toString())
        } catch (retryErr) {
          console.error('[Cache] Still cannot save after cleanup:', retryErr)
        }
      } else {
        console.warn(`[Cache] Failed to write ${key}:`, err)
      }
    }
  }, [key])

  // Load data with cache logic
  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // Check cache first
      const cached = getCacheItem()
      
      if (cached && isCacheValid(cached.timestamp)) {
        // Cache hit - use immediately
        setData(cached.data)
        setLastUpdated(new Date(cached.timestamp))
        setIsCached(true)
        setLoading(false)
        onCacheHit?.(cached.data)

        // Refresh in background if enabled
        if (enableBackground) {
          refreshInBackground()
        }
        return
      }

      // Cache miss or expired - fetch fresh
      setIsCached(false)
      const freshData = await fetchFn()
      
      setData(freshData)
      setLastUpdated(new Date())
      setIsCached(false)
      setCacheItem(freshData)
      onFreshData?.(freshData)
      
    } catch (err) {
      // Fetch failed - try to use stale cache
      const cached = getCacheItem()
      if (cached) {
        setData(cached.data)
        setLastUpdated(new Date(cached.timestamp))
        setIsCached(true)
        setError({
          message: 'Using cached data (network error)',
          level: 'warning',
          original: err,
        })
        onError?.(err, true) // true = using fallback
      } else {
        // No cache available - this is a real error
        setError({
          message: err.message || 'Failed to load data',
          level: 'error',
          original: err,
        })
        onError?.(err, false) // false = no fallback
      }
      console.warn(`[Cache] Error loading ${key}:`, err)
    } finally {
      setLoading(false)
    }
  }, [key, fetchFn, getCacheItem, isCacheValid, setCacheItem, onCacheHit, onFreshData, onError, enableBackground])

  // Refresh data in background
  const refreshInBackground = useCallback(async () => {
    try {
      const freshData = await fetchFn()
      setData(freshData)
      setLastUpdated(new Date())
      setCacheItem(freshData)
      // Don't change loading or error state - background refresh
    } catch (err) {
      // Silently fail - already showing cached data
      console.debug('[Cache] Background refresh failed:', err)
    }
  }, [fetchFn, setCacheItem])

  // Manual refresh
  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const freshData = await fetchFn()
      setData(freshData)
      setLastUpdated(new Date())
      setIsCached(false)
      setError(null)
      setCacheItem(freshData)
      return freshData
    } catch (err) {
      setError({
        message: err.message || 'Failed to refresh data',
        level: 'error',
        original: err,
      })
      throw err
    } finally {
      setLoading(false)
    }
  }, [fetchFn, setCacheItem])

  // Clear cache
  const clearCache = useCallback(() => {
    try {
      localStorage.removeItem(key)
      localStorage.removeItem(`${key}__time`)
      setData(null)
      setLastUpdated(null)
      setIsCached(false)
      setError(null)
    } catch (err) {
      console.warn('[Cache] Failed to clear cache:', err)
    }
  }, [key])

  // Load data on mount and key change
  useEffect(() => {
    loadData()
  }, [key, loadData])

  return {
    data,
    loading,
    error,
    lastUpdated,
    isCached,
    refresh,
    clearCache,
  }
}

// Helper function to clear old cache entries
function clearOldCache() {
  try {
    const keys = Object.keys(localStorage)
    const now = Date.now()
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000
    
    keys.forEach(key => {
      if (key.endsWith('__time')) {
        const timestamp = parseInt(localStorage.getItem(key))
        if (timestamp < thirtyDaysAgo) {
          const baseKey = key.replace('__time', '')
          localStorage.removeItem(baseKey)
          localStorage.removeItem(key)
        }
      }
    })
  } catch (err) {
    console.warn('[Cache] Failed to cleanup:', err)
  }
}

export default useDataCache
