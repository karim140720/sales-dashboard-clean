import React from 'react'
import { getTimeAgo } from '../hooks/useDataStatus'
import '../styles/data-status-badge.css'

/**
 * DataStatusBadge Component
 * Displays data freshness status and last update time
 * Shows users whether they're seeing real-time or cached data
 */
export function DataStatusBadge({ 
  lastUpdated, 
  isCached = false,
  onRefresh = null,
  showRefreshButton = true 
}) {
  const timeAgo = getTimeAgo(lastUpdated)

  return (
    <div className="data-status-badge">
      <div className="status-content">
        <span className={`status-indicator ${isCached ? 'cached' : 'fresh'}`}>
          {isCached ? (
            <>
              <span className="status-icon">📦</span>
              <span className="status-text">Cached Data</span>
            </>
          ) : (
            <>
              <span className="status-icon">✅</span>
              <span className="status-text">Real-time Data</span>
            </>
          )}
        </span>

        <span className="last-updated">
          Last updated: {timeAgo}
        </span>

        {isCached && (
          <span className="cache-notice" title="This is older data. Click refresh to fetch new data.">
            ℹ️ Using cached data
          </span>
        )}
      </div>

      {showRefreshButton && onRefresh && (
        <button
          className="refresh-button"
          onClick={onRefresh}
          title="Refresh data now"
          aria-label="Refresh data"
        >
          🔄
        </button>
      )}
    </div>
  )
}

export default DataStatusBadge
