import React, { useMemo } from 'react'

const getDistance = (lat1, lon1, lat2, lon2) => {
  function toRad(x) {
    return (x * Math.PI) / 180
  }
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

const RouteAnalytics = ({ route, customers, visits }) => {
  const analytics = useMemo(() => {
    if (route.length <= 1) return null
    
    const totalDistance = route.reduce((acc, stop, idx) => {
      if (idx === 0) return acc
      const prev = route[idx - 1]
      return acc + getDistance(prev.lat, prev.lng, stop.lat, stop.lng)
    }, 0)
    
    const estimatedTime = Math.round(totalDistance * 2) // 2 minutes per km
    const visitedCount = route.slice(1).filter(stop => 
      visits.some(v => v.Customer === stop.CustomerID)
    ).length
    
    return {
      totalDistance: Math.round(totalDistance * 10) / 10,
      estimatedTime,
      visitedCount,
      remainingCount: route.length - 1 - visitedCount,
      completionRate: Math.round((visitedCount / (route.length - 1)) * 100)
    }
  }, [route, visits])
  
  if (!analytics) return null
  
  return (
    <div className="route-analytics">
      <h6 className="analytics-title">
        <i className="bi bi-graph-up me-2"></i>
        Route Analytics
      </h6>
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="card-icon distance">
            <i className="bi bi-speedometer2"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{analytics.totalDistance} km</div>
            <div className="card-label">Total Distance</div>
          </div>
        </div>
        
        <div className="analytics-card">
          <div className="card-icon time">
            <i className="bi bi-clock"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{analytics.estimatedTime} min</div>
            <div className="card-label">Est. Time</div>
          </div>
        </div>
        
        <div className="analytics-card">
          <div className="card-icon completion">
            <i className="bi bi-check-circle"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{analytics.completionRate}%</div>
            <div className="card-label">Completed</div>
          </div>
        </div>
        
        <div className="analytics-card">
          <div className="card-icon remaining">
            <i className="bi bi-hourglass-split"></i>
          </div>
          <div className="card-content">
            <div className="card-value">{analytics.remainingCount}</div>
            <div className="card-label">Remaining</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RouteAnalytics
