import React, { useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet'
import L from 'leaflet'
import { useGlobalLocation } from '../../context/GlobalLocationContext'
import './LiveAgentLocationMap.css'

/**
 * LiveAgentLocationMap
 * Shows current position of each agent with "last seen X minutes ago" indicator
 * Real-time updates from GlobalLocationContext
 */
export function LiveAgentLocationMap({ selectedReps = [], dateRange = {} }) {
  const { liveTrackingPoints, currentUser } = useGlobalLocation()

  // Get latest point per agent
  const agentCurrentLocations = useMemo(() => {
    if (!liveTrackingPoints || liveTrackingPoints.length === 0) {
      return []
    }

    const locationMap = {}

    // Group by agent and get latest point
    liveTrackingPoints.forEach(point => {
      const agent = point.Rep || 'Unknown'
      if (!locationMap[agent] || new Date(point.timestamp) > new Date(locationMap[agent].timestamp)) {
        locationMap[agent] = point
      }
    })

    // Filter by selected reps if any
    if (selectedReps.length > 0) {
      return Object.values(locationMap).filter(loc =>
        selectedReps.some(rep => (loc.Rep || '').toLowerCase().includes(rep.toLowerCase()))
      )
    }

    return Object.values(locationMap)
  }, [liveTrackingPoints, selectedReps])

  // Calculate time since last update
  const getTimeSinceUpdate = (timestamp) => {
    const now = new Date()
    const lastUpdate = new Date(timestamp)
    const diffMs = now - lastUpdate
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    return `${diffHours}h ${diffMins % 60}m ago`
  }

  // Calculate map center (average of all locations)
  const mapCenter = useMemo(() => {
    if (agentCurrentLocations.length === 0) {
      return [30.0444, 31.2357] // Cairo default
    }

    const avgLat = agentCurrentLocations.reduce((sum, loc) => sum + loc.lat, 0) / agentCurrentLocations.length
    const avgLng = agentCurrentLocations.reduce((sum, loc) => sum + loc.lng, 0) / agentCurrentLocations.length

    return [avgLat, avgLng]
  }, [agentCurrentLocations])

  // Custom marker icon for agents
  const agentIcon = new L.Icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNCIgZmlsbD0iIzAwNzJmZiIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNMTYgOGM0LjQxIDAgOCAzLjU4IDggOHMtNyAxNi03IDE2LTctNy43LTctMTZjMC00LjQyIDMuNTgtOCA4LTgiIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzAwNzJmZiIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9zdmc+',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  })

  // Custom marker for current user
  const currentUserIcon = new L.Icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNCIgZmlsbD0iIzAwYzg0YiIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNMTYgOGM0LjQxIDAgOCAzLjU4IDggOHMtNyAxNi03IDE2LTctNy43LTctMTZjMC00LjQyIDMuNTgtOCA4LTgiIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzAwYzg0YiIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9zdmc+',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  })

  if (agentCurrentLocations.length === 0) {
    return (
      <div className="live-agent-map-container">
        <div className="map-empty-state">
          <div className="empty-icon">📍</div>
          <h3>No Location Data Available</h3>
          <p>Enable location tracking to see agent positions in real-time</p>
        </div>
      </div>
    )
  }

  return (
    <div className="live-agent-map-container">
      <div className="map-header">
        <h3>Live Agent Locations</h3>
        <p className="map-subtitle">Real-time tracking of agent positions</p>
      </div>

      <MapContainer
        center={mapCenter}
        zoom={12}
        style={{ width: '100%', height: '400px', borderRadius: '8px', overflow: 'hidden' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* Agent location markers */}
        {agentCurrentLocations.map((location, idx) => (
          <Marker
            key={idx}
            position={[location.lat, location.lng]}
            icon={currentUser && location.Rep === currentUser ? currentUserIcon : agentIcon}
          >
            <Popup>
              <div className="agent-popup">
                <h4>{location.Rep || 'Unknown Agent'}</h4>
                <div className="popup-content">
                  <p>
                    <strong>Last Seen:</strong> {getTimeSinceUpdate(location.timestamp)}
                  </p>
                  <p>
                    <strong>Timestamp:</strong> {new Date(location.timestamp).toLocaleString()}
                  </p>
                  <p>
                    <strong>Coordinates:</strong> {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                  </p>
                  <p>
                    <strong>Status:</strong>
                    <span className={`status-badge ${getTimeSinceUpdate(location.timestamp).includes('Just') ? 'active' : 'idle'}`}>
                      {getTimeSinceUpdate(location.timestamp).includes('Just') ? '🟢 Active' : '🟡 Idle'}
                    </span>
                  </p>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Agent list sidebar */}
      <div className="agents-list">
        <div className="agents-header">
          <strong>Active Agents ({agentCurrentLocations.length})</strong>
        </div>
        <div className="agents-scroll">
          {agentCurrentLocations.map((location, idx) => (
            <div key={idx} className="agent-item">
              <div className="agent-indicator">
                <div className={`dot ${getTimeSinceUpdate(location.timestamp).includes('Just') ? 'active' : 'idle'}`} />
                <span className="agent-name">{location.Rep || 'Unknown'}</span>
              </div>
              <div className="agent-meta">
                <span className="time-badge">{getTimeSinceUpdate(location.timestamp)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LiveAgentLocationMap
