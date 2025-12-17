import { useState, useEffect } from 'react'

/**
 * Hook for displaying data cache status and last updated time
 * Shows users whether they're seeing fresh or cached data
 */
export function useDataStatus() {
  const [lastUpdated, setLastUpdated] = useState(null)
  const [isCached, setIsCached] = useState(false)

  const updateStatus = (cached = false) => {
    setLastUpdated(new Date())
    setIsCached(cached)
  }

  return { lastUpdated, isCached, updateStatus }
}

/**
 * Get human-readable time ago string
 */
export function getTimeAgo(date) {
  if (!date) return 'Never'
  
  const now = new Date()
  const seconds = Math.floor((now - date) / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  
  return date.toLocaleDateString()
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(date) {
  if (!date) return 'Unknown'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
