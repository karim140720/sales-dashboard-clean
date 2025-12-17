// Enhanced Map View with place labels and advanced tracking
import React, { useMemo, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import { createMapIcons, parseLatLng, getGoogleMapsUrl } from '../../utils/mapUtils';
import { parseTimestamp, formatDateForDisplay } from '../../utils/dateUtils';
// import { useLanguage } from '../../context/LanguageContext';
import HeatLayer from '../HeatLayer-new';
import './EnhancedMapView.css';



// Suspicious Behavior Configuration - More conservative settings
const SUSPICIOUS_CONFIG = {
  // Time-based criteria
  longWaitThreshold: 60, // minutes - time spent in one area without visit (increased from 30)
  excessiveWaitThreshold: 180, // minutes - very long wait time (increased from 120)
  shortVisitThreshold: 2, // minutes - suspiciously short visits (decreased from 5)
  
  // Distance-based criteria
  proximityThreshold: 0.5, // km - grouping distance (decreased from 1km to be more precise)
  maxDistanceFromRoute: 5.0, // km - maximum deviation from planned route (increased from 2.0)
  clusteringThreshold: 0.1, // km - suspicious clustering distance (decreased from 0.2)
  
  // Pattern-based criteria
  minPointsForSuspicion: 5, // minimum tracking points to consider (increased from 3)
  maxSpeedThreshold: 150, // km/h - unrealistic speed (increased from 120)
  minSpeedThreshold: 0.5, // km/h - too slow movement (decreased from 1)
  
  // Time-based patterns
  afterHoursThreshold: 22, // hours - after work hours (changed from 0 to 22)
  beforeHoursThreshold: 6, // hours - before work hours (changed from 0 to 6)
  weekendDays: [5, 6], // Sunday and Saturday
  
  // Debug settings
  debugMode: true, // Enable debug logging for development (set to true for verbose console output)
};

// Enhanced Suspicious Behavior Detection Component
const SuspiciousBehaviorDetector = ({ 
  trackingData, 
  visits, 
  selectedAssignee, 
  dateRange, // Add dateRange parameter for proper filtering
  config = SUSPICIOUS_CONFIG,
  onSuspiciousDetected,
  debugMode = true // Allow debug mode to be passed as prop
}) => {
  // const { t } = useLanguage();
  // Fallback: identity function for t
  const t = (en, ar) => en;
  // Merge debug mode with config - memoize to prevent infinite loops
  const finalConfig = useMemo(() => ({ 
    ...config, 
    debugMode: debugMode || config.debugMode 
  }), [config, debugMode]);
  
  // Ref to store the latest callback function
  const onSuspiciousDetectedRef = useRef(onSuspiciousDetected);
  
  // Update the ref when the function changes
  useEffect(() => {
    onSuspiciousDetectedRef.current = onSuspiciousDetected;
  }, [onSuspiciousDetected]);
  
  const suspiciousAreas = useMemo(() => {
    // Early return if no data available
    if (!trackingData?.length || !visits?.length) return [];
    
    const areas = [];
    
    // Filter tracking data by date range if provided
    const allTrackingData = dateRange 
      ? trackingData.filter(track => {
          const trackDate = new Date(track.timestamp);
          return trackDate >= new Date(dateRange[0]) && trackDate <= new Date(dateRange[1]);
        })
      : trackingData;
    
    // Filter visits by date range if provided
    const filteredVisits = dateRange
      ? visits.filter(visit => {
          const visitDate = new Date(visit._dt);
          return visitDate >= new Date(dateRange[0]) && visitDate <= new Date(dateRange[1]);
        })
      : visits;
    
    // Calculate relative thresholds based on date range
    const daysInRange = dateRange 
      ? Math.ceil((new Date(dateRange[1]) - new Date(dateRange[0])) / (1000 * 60 * 60 * 24))
      : 7; // Default to 7 days if no date range
    
    // Adjust thresholds based on date range
    const relativeConfig = {
      ...finalConfig,
      longWaitThreshold: Math.min(finalConfig.longWaitThreshold, daysInRange * 60), // Max 1 hour per day
      excessiveWaitThreshold: Math.min(finalConfig.excessiveWaitThreshold, daysInRange * 120), // Max 2 hours per day
      minPointsForSuspicion: Math.max(3, Math.floor(daysInRange * 0.5)) // More points needed for longer ranges
    };

    // Group tracking points by proximity and time
    const groupedPoints = [];
    allTrackingData.forEach((point, index) => {
      // Skip points without valid coordinates for grouping analysis
      if (!point.hasValidCoords || !point.hasValidTimestamp) {
        if (finalConfig.debugMode) {
            // warning preserved; debug logging removed
          }
        return;
      }
      
      const lat = point.lat;
      const lng = point.lng;
      const timestamp = point.timestamp;

      let addedToGroup = false;

      for (let group of groupedPoints) {
        const groupCenter = group.center;
        const distance = Math.sqrt(
          Math.pow(lat - groupCenter.lat, 2) + 
          Math.pow(lng - groupCenter.lng, 2)
        ) * 111; // Rough km conversion

        if (distance < finalConfig.proximityThreshold) {
          group.points.push({ ...point, lat, lng, index, timestamp });
          group.center = {
            lat: (group.center.lat * (group.points.length - 1) + lat) / group.points.length,
            lng: (group.center.lng * (group.points.length - 1) + lng) / group.points.length
          };
          addedToGroup = true;
          break;
        }
      }

      if (!addedToGroup) {
        groupedPoints.push({
          center: { lat, lng },
          points: [{ ...point, lat, lng, index, timestamp }]
        });
      }
    });
    
    // Analyze each group for suspicious behavior
    groupedPoints.forEach(group => {
      if (group.points.length <= finalConfig.minPointsForSuspicion) {
        // Skip groups with insufficient points for analysis (normal behavior)
        return;
      }

      const sortedPoints = group.points.sort((a, b) => a.timestamp - b.timestamp);
      const firstPoint = sortedPoints[0];
      const lastPoint = sortedPoints[sortedPoints.length - 1];
      const timeDiff = (lastPoint.timestamp - firstPoint.timestamp) / 60000; // minutes
      
      // Calculate movement patterns
      const totalDistance = calculateTotalDistance(sortedPoints);
      const avgSpeed = totalDistance / (timeDiff / 60); // km/h
      
      // Check for various suspicious patterns
      const suspiciousReasons = [];
      let riskLevel = 'low';
      
      // 1. Long wait time without visit
      const hasVisit = filteredVisits.some(visit => {
        const visitCoords = parseLatLng(visit._loc);
        if (!visitCoords) {
          if (finalConfig.debugMode) {
              // debug logging removed
            }
          return false;
        }
        
        const distance = Math.sqrt(
          Math.pow(visitCoords.lat - group.center.lat, 2) + 
          Math.pow(visitCoords.lng - group.center.lng, 2)
        ) * 111;
        
        return distance < relativeConfig.proximityThreshold;
      });
      
      // Only flag as suspicious if wait time is significant relative to the date range
      const maxReasonableWait = daysInRange * 60; // 1 hour per day in range
      if (timeDiff > relativeConfig.longWaitThreshold && !hasVisit && timeDiff > maxReasonableWait) {
        const hours = Math.floor(timeDiff / 60);
        const minutes = Math.round(timeDiff % 60);
        const timeStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
        suspiciousReasons.push(`Long wait time (${timeStr}) without visit`);
        riskLevel = timeDiff > relativeConfig.excessiveWaitThreshold ? 'high' : 'medium';
      }
      
      // 2. Unrealistic speed
      if (avgSpeed > relativeConfig.maxSpeedThreshold) {
        suspiciousReasons.push(`Unrealistic speed (${Math.round(avgSpeed)} km/h)`);
        riskLevel = 'high';
      }
      
      if (avgSpeed < relativeConfig.minSpeedThreshold && timeDiff > 10) {
        suspiciousReasons.push(`Suspiciously slow movement (${Math.round(avgSpeed)} km/h)`);
        riskLevel = 'medium';
      }
      
      // 3. After hours activity
      const hour = firstPoint.timestamp.getHours();
      const dayOfWeek = firstPoint.timestamp.getDay();
      
      if (hour >= finalConfig.afterHoursThreshold || hour <= finalConfig.beforeHoursThreshold) {
        suspiciousReasons.push(`After hours activity (${hour}:00)`);
        riskLevel = riskLevel === 'high' ? 'high' : 'medium';
      }
      
      if (finalConfig.weekendDays.includes(dayOfWeek)) {
        suspiciousReasons.push(`Weekend activity`);
        riskLevel = riskLevel === 'high' ? 'high' : 'medium';
      }
      
      // 4. Excessive clustering (relative to date range)
      const maxReasonablePoints = daysInRange * 10; // 10 points per day
      if (group.points.length > maxReasonablePoints && timeDiff > 60) {
        suspiciousReasons.push(`Excessive clustering (${group.points.length} points)`);
        riskLevel = 'medium';
      }
      
      // Only add if there are suspicious reasons
      if (suspiciousReasons.length > 0) {
        const suspiciousArea = {
          center: group.center,
          duration: timeDiff,
          points: group.points,
          reasons: suspiciousReasons,
          riskLevel,
          avgSpeed,
          totalDistance,
          timestamp: firstPoint.timestamp,
          rep: selectedAssignee
        };
        
        areas.push(suspiciousArea);
      }
    });
    
    return areas;
  }, [trackingData, visits, selectedAssignee, dateRange, finalConfig]);

  // Use useEffect to notify parent component when suspicious areas change
  useEffect(() => {
    if (onSuspiciousDetectedRef.current && suspiciousAreas.length >= 0) {
      onSuspiciousDetectedRef.current(suspiciousAreas);
    }
  }, [suspiciousAreas]);
  
  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return '#e74c3c'; // Bright Red
      case 'medium': return '#f39c12'; // Orange
      case 'low': return '#f1c40f'; // Yellow
      default: return '#95a5a6'; // Gray
    }
  };
  
  const getRiskIcon = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return '🚨';
      case 'medium': return '⚠️';
      case 'low': return '🔍';
      default: return '❓';
    }
  };

  const getRiskGradient = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return 'radial-gradient(circle, #e74c3c 0%, #c0392b 100%)';
      case 'medium': return 'radial-gradient(circle, #f39c12 0%, #e67e22 100%)';
      case 'low': return 'radial-gradient(circle, #f1c40f 0%, #f39c12 100%)';
      default: return 'radial-gradient(circle, #95a5a6 0%, #7f8c8d 100%)';
    }
  };
  
  return (
    <>
      {suspiciousAreas.map((area, index) => (
        <CircleMarker
          key={`suspicious-${index}`}
          center={[area.center.lat, area.center.lng]}
          radius={8 + (area.riskLevel === 'high' ? 3 : area.riskLevel === 'medium' ? 2 : 0)}
          pathOptions={{ 
            color: getRiskColor(area.riskLevel), 
            fillColor: getRiskColor(area.riskLevel), 
            fillOpacity: 0.7,
            weight: area.riskLevel === 'high' ? 3 : 2,
            dashArray: area.riskLevel === 'high' ? '3,3' : 'none',
            className: `suspicious-marker risk-${area.riskLevel}`
          }}
        >
          <Popup className="suspicious-popup" maxWidth={250}>
            <div className="suspicious-content">
              <div className="suspicious-header">
                <div className="suspicious-title">
                  {getRiskIcon(area.riskLevel)} {area.riskLevel.toUpperCase()} {t('suspicious.risk')}
                </div>
              </div>
              
              <div className="suspicious-main-info">
                <div className="main-stat">
                  <span className="main-label">{t('suspicious.duration')}</span>
                  <span className="main-value">{Math.round(area.duration)} {t('time.minutes')}</span>
                </div>
                <div className="main-stat">
                  <span className="main-label">{t('suspicious.rep')}</span>
                  <span className="main-value">{area.rep}</span>
                </div>
              </div>

              <div className="suspicious-reasons">
                <div className="reasons-title">{t('suspicious.alert')}</div>
                <div className="reasons-list">
                  {area.reasons.slice(0, 2).map((reason, idx) => (
                    <div key={idx} className="reason-item">
                      <span className="reason-text">{reason}</span>
                    </div>
                  ))}
                  {area.reasons.length > 2 && (
                    <div className="reason-item">
                      <span className="reason-text">+{area.reasons.length - 2} {t('suspicious.more')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
};

// Helper functions
const calculateTotalDistance = (points) => {
  let totalDistance = 0;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const distance = Math.sqrt(
      Math.pow(curr.lat - prev.lat, 2) + 
      Math.pow(curr.lng - prev.lng, 2)
    ) * 111; // Rough km conversion
    totalDistance += distance;
  }
  return totalDistance;
};

// Simplified Map Controls Component
const MapControls = ({ 
  onToggleHeatmap, 
  onToggleSuspicious, 
  onToggleTrackingPoints,
  onFilterSuspicious,
  showHeatmap, 
  showSuspicious,
  showTrackingPoints,
  suspiciousStats,
  onConfigureSuspicious,
  suspiciousFilter = 'all'
}) => {
  // const { t, language, toggleLanguage, isRTL } = useLanguage();
  // Fallback: identity function for t
  const t = (en, ar) => en;
  // Fallbacks for removed language context
  const language = 'en';
  const toggleLanguage = () => {};
  const isRTL = false;
  
  return (
    <div className="map-controls">
      <div className="control-group">
        <button
          className={`control-button ${showTrackingPoints ? 'active' : ''}`}
          onClick={onToggleTrackingPoints}
          title={t('controls.trackingPoints')}
        >
          📍
        </button>
        <button
          className={`control-button ${showHeatmap ? 'active' : ''}`}
          onClick={onToggleHeatmap}
          title={t('controls.heatMap')}
        >
          🔥
        </button>
        <button
          className={`control-button ${showSuspicious ? 'active' : ''}`}
          onClick={onToggleSuspicious}
          title={t('controls.suspicious')}
        >
          ⚠️
        </button>
        <button
          className="control-button language-toggle"
          onClick={toggleLanguage}
          title={language === 'en' ? 'العربية' : 'English'}
        >
          {language === 'en' ? 'ع' : 'E'}
        </button>
      </div>

      {showSuspicious && suspiciousStats && (
        <div className="suspicious-filters">
          <button
            className={`filter-button ${suspiciousFilter === 'all' ? 'active' : ''}`}
            onClick={() => onFilterSuspicious('all')}
          >
            {t('controls.all')}
          </button>
          <button
            className={`filter-button high-risk ${suspiciousFilter === 'high' ? 'active' : ''}`}
            onClick={() => onFilterSuspicious('high')}
          >
            🚨
          </button>
          <button
            className={`filter-button medium-risk ${suspiciousFilter === 'medium' ? 'active' : ''}`}
            onClick={() => onFilterSuspicious('medium')}
          >
            ⚠️
          </button>
          <button
            className={`filter-button low-risk ${suspiciousFilter === 'low' ? 'active' : ''}`}
            onClick={() => onFilterSuspicious('low')}
          >
            🔍
          </button>
        </div>
      )}
    </div>
  );
};

const ResizeFix = () => {
  const map = useMap();
  useEffect(() => {
    // a small delay helps if the container becomes visible via CSS/animation
    const id = setTimeout(() => {
      try { map.invalidateSize() } catch (err) {}
    }, 150);
    const onResize = () => { try { map.invalidateSize() } catch (err) {} };
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(id); window.removeEventListener('resize', onResize) };
  }, [map]);
  return null;
};

const EnhancedMapView = React.memo(({ 
  visits, 
  trackingData, 
  liveTrackingPoints = [], // Add live tracking points prop
  selectedAssignee, 
  selectedReps = [],
  dateRange, // Add dateRange parameter
  loading = false,
  debugMode = false, // Enable debug mode for development
  onAgentClick = null // Callback when agent marker is clicked
}) => {
  // const { t, isRTL } = useLanguage();
  // Fallback: identity function for t
  const t = (en, ar) => en;
  const isRTL = false;
  const [showHeatmap, setShowHeatmap] = React.useState(true);
  const [showSuspicious, setShowSuspicious] = React.useState(true);
  const [showTrackingPoints, setShowTrackingPoints] = React.useState(true); // New toggle for regular tracking points
  const [suspiciousFilter, setSuspiciousFilter] = React.useState('all'); // Filter for suspicious points
  const [zoomLevel, setZoomLevel] = React.useState(13); // zoomLevel is not used
  const [suspiciousConfig, setSuspiciousConfig] = React.useState(SUSPICIOUS_CONFIG);
  const [suspiciousStats, setSuspiciousStats] = React.useState(null);
  const mapRef = useRef(null);

  const mapIcons = useMemo(() => createMapIcons(), []);

  const mapVisits = selectedAssignee ? visits : visits;
  const mapRoutePoints = mapVisits.map(v => parseLatLng(v._loc)); // Removed Boolean filter

  // Debug-friendly rendering: compute which tracking points to render
  const debugModeUrl = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debugRepRoutes') === '1';
  const devMode = typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production';
  const filteredPoints = trackingData.filter(track => track.hasValidCoords && track.lat && track.lng);
  // Show all valid tracking points - remove artificial limit for complete tracking visualization
  const pointsToRender = filteredPoints;
  
  // debug logging removed

  const mapCenter = mapRoutePoints[0] 
    ? [mapRoutePoints[0].lat, mapRoutePoints[0].lng] 
    : [24.7, 46.7];


  const handleSuspiciousDetected = React.useCallback((areas) => {
    const highRisk = areas.filter(area => area.riskLevel === 'high').length;
    const mediumRisk = areas.filter(area => area.riskLevel === 'medium').length;
    const lowRisk = areas.filter(area => area.riskLevel === 'low').length;
    
    setSuspiciousStats({
      suspiciousAreas: areas.length,
      highRiskAreas: highRisk,
      mediumRiskAreas: mediumRisk,
      lowRiskAreas: lowRisk
    });
  }, []);

  if (loading) {
    return (
      <div className="enhanced-map-container loading">
        <div className="map-loading">
          <div className="loading-spinner" />
          <div className="loading-text">Loading enhanced map...</div>
        </div>
      </div>
    );
  }

  // Show empty state when no data is available
  if (!trackingData.length && !visits.length) {
    return (
      <div className="enhanced-map-container">
        <div className="map-header">
          <h2 className="map-title">{t('map.title')}</h2>
          <p className="map-subtitle">{t('map.subtitle')}</p>
        </div>
        <div className="map-empty-state">
          <div className="empty-state-icon">🗓️</div>
          <div className="empty-state-title">{t('map.noData')}</div>
          <div className="empty-state-message">
            {t('map.selectDateRange')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`enhanced-map-container ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="map-header">
        <h3 className="map-title">{t('map.title')}</h3>
        {suspiciousStats && (
          <div className="suspicious-summary">
            <span className="stat-item high-risk">{suspiciousStats.highRiskAreas}</span>
            <span className="stat-item medium-risk">{suspiciousStats.mediumRiskAreas}</span>
            <span className="stat-item low-risk">{suspiciousStats.lowRiskAreas}</span>
          </div>
        )}
      </div>
      
      <div className="map-wrapper">
        <MapContainer
          center={mapCenter}
          zoom={13}
          className="enhanced-leaflet-map"
          scrollWheelZoom={true}
          ref={mapRef}
          whenReady={() => {
            if (mapRef.current) {
              const map = mapRef.current;
              map.on('zoomend', () => {
                setZoomLevel(map.getZoom());
              });
            }
          }}
        >
          <TileLayer 
            url={`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          



          {/* Visit Markers - Optimized for performance */}
          {mapRoutePoints.slice(0, 50).map((point, idx) => {
            if (!point || isNaN(point.lat) || isNaN(point.lng)) return null;
            
            let icon = mapIcons.visit;
            if (idx === 0) icon = mapIcons.first;
            if (idx === mapRoutePoints.length - 1) icon = mapIcons.last;
            
            const visit = mapVisits[idx];
            
            return (
              <Marker key={`visit-${idx}`} position={[point.lat, point.lng]} icon={icon}>
                <Popup className="enhanced-popup">
                  <div className="popup-content">
                    <div className="popup-header">
                      <div className="popup-title">{visit?.Customer}</div>
                      <div className="popup-status">
                        {visit?.fraudReason ? (
                          <span className="fraud-badge">⚠️ {visit.fraudReason}</span>
                        ) : (
                          <span className="success-badge">✅ Verified</span>
                        )}
                      </div>
                    </div>
                    <div className="popup-details">
                      <div className="popup-time">
                        <strong>Time:</strong> {
                          (() => {
                            const d = parseTimestamp(visit?.timestamp);
                            return d && !isNaN(d) ? formatDateForDisplay(d) : 'Unknown';
                          })()
                        }
                      </div>
                      <div className="popup-notes">
                        <strong>Notes:</strong> {visit?.Notes || 'No notes available'}
                      </div>
                      {visit?.locationstamp && (
                        <div className="popup-location">
                          <a
                            href={getGoogleMapsUrl(point.lat, point.lng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="location-link"
                          >
                            📍 View on Google Maps
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Tracking Data */}
          {trackingData.length > 0 && (
            <>
              {/* Polyline removed - keeping only markers, heatmap, and suspicious points */}

              {/* Regular Tracking Points - Show all valid points */}
              {showTrackingPoints && pointsToRender.map((track, idx) => {
                // debug logging removed
                
                return (
                  <CircleMarker
                    key={`track-${idx}`}
                    center={[track.lat, track.lng]}
                    radius={3}
                    pathOptions={{ 
                      color: '#ffeb3b', 
                      fillColor: '#ffeb3b', 
                      fillOpacity: 0.6,
                      weight: 1
                    }}
                  >
                    <Popup className="enhanced-popup">
                      <div className="popup-content">
                        <div className="popup-title">Tracking Point</div>
                        <div className="popup-details">
                          <div><strong>Rep:</strong> {track.Rep || 'Unknown'}</div>
                          <div><strong>Time:</strong> {track.timestamp ? track.timestamp.toLocaleString() : 'Unknown'}</div>
                          <div><strong>Coordinates:</strong> {track.lat?.toFixed(6)}, {track.lng?.toFixed(6)}</div>
                          <div><strong>Index:</strong> {idx}</div>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}

              {/* Real-time Agent Markers - Show current location for selected agents */}
              {selectedReps.length > 0 && (() => {
                // Get latest tracking point for each selected rep
                const agentMarkers = selectedReps.map(rep => {
                  // First check live tracking points
                  const livePoint = liveTrackingPoints
                    .filter(t => {
                      const repName = t.Rep || '';
                      return repName.toLowerCase().includes(rep.toLowerCase()) || rep.toLowerCase().includes(repName.toLowerCase());
                    })
                    .sort((a, b) => {
                      const timeA = a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp);
                      const timeB = b.timestamp instanceof Date ? b.timestamp : new Date(b.timestamp);
                      return timeB - timeA;
                    })[0];

                  // If no live point, get latest from tracking data
                  if (!livePoint) {
                    const latestPoint = trackingData
                      .filter(t => {
                        const repName = t.Rep || t.rep_email || '';
                        return repName.toLowerCase().includes(rep.toLowerCase()) || rep.toLowerCase().includes(repName.toLowerCase());
                      })
                      .filter(t => t.hasValidCoords && t.lat && t.lng && t.timestamp)
                      .sort((a, b) => {
                        const timeA = a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp);
                        const timeB = b.timestamp instanceof Date ? b.timestamp : new Date(b.timestamp);
                        return timeB - timeA;
                      })[0];
                    
                    if (latestPoint) {
                      return { rep, point: latestPoint, isLive: false };
                    }
                  } else if (livePoint.hasValidCoords && livePoint.lat && livePoint.lng) {
                    return { rep, point: livePoint, isLive: true };
                  }
                  
                  return null;
                }).filter(Boolean);

                return agentMarkers.map(({ rep, point, isLive }) => {
                  // Create agent icon
                  let agentIcon = null;
                  if (typeof L !== 'undefined') {
                    agentIcon = new L.Icon({
                      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png',
                      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
                      iconSize: [30, 46],
                      iconAnchor: [15, 46],
                      popupAnchor: [1, -34],
                      shadowSize: [41, 41],
                    });
                  }
                  
                  return (
                  <Marker
                    key={`agent-${rep}`}
                    position={[point.lat, point.lng]}
                    icon={agentIcon}
                    eventHandlers={{
                      click: () => {
                        if (onAgentClick) {
                          onAgentClick(rep);
                        }
                      }
                    }}
                  >
                    <Popup className="enhanced-popup">
                      <div className="popup-content">
                        <div className="popup-title" style={{ cursor: 'pointer' }} onClick={() => onAgentClick && onAgentClick(rep)}>
                          {isLive ? '🟢' : '📍'} {rep}
                        </div>
                        <div className="popup-details">
                          <div><strong>Status:</strong> {isLive ? 'Live' : 'Last Known'}</div>
                          <div><strong>Time:</strong> {point.timestamp ? (point.timestamp instanceof Date ? point.timestamp.toLocaleString() : new Date(point.timestamp).toLocaleString()) : 'Unknown'}</div>
                          <div><strong>Coordinates:</strong> {point.lat?.toFixed(6)}, {point.lng?.toFixed(6)}</div>
                          <button
                            onClick={() => onAgentClick && onAgentClick(rep)}
                            style={{
                              marginTop: '0.5rem',
                              padding: '0.5rem 1rem',
                              borderRadius: '8px',
                              border: 'none',
                              background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                              color: 'white',
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: '0.875rem'
                            }}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                  );
                });
              })()}

              {/* Live Tracking Points - Real-time location data (fallback for non-selected agents) */}
              {showTrackingPoints && liveTrackingPoints
                .filter(track => {
                  // Only show if not already shown as agent marker
                  if (selectedReps.length === 0) return true;
                  const repName = track.Rep || '';
                  return !selectedReps.some(rep => 
                    repName.toLowerCase().includes(rep.toLowerCase()) || rep.toLowerCase().includes(repName.toLowerCase())
                  );
                })
                .map((track, idx) => {
                  if (!track.hasValidCoords || !track.lat || !track.lng) return null;
                  
                  return (
                    <CircleMarker
                      key={`live-track-${idx}`}
                      center={[track.lat, track.lng]}
                      radius={5}
                      pathOptions={{ 
                        color: '#00ff00', 
                        fillColor: '#00ff00', 
                        fillOpacity: 0.8,
                        weight: 2,
                        className: 'live-tracking-point'
                      }}
                    >
                      <Popup className="enhanced-popup">
                        <div className="popup-content">
                          <div className="popup-title">🔴 Live Tracking Point</div>
                          <div className="popup-details">
                            <div><strong>Rep:</strong> {track.Rep || 'Unknown'}</div>
                            <div><strong>Time:</strong> {track.timestamp ? track.timestamp.toLocaleString() : 'Unknown'}</div>
                            <div><strong>Coordinates:</strong> {track.lat?.toFixed(6)}, {track.lng?.toFixed(6)}</div>
                            <div><strong>Status:</strong> Live</div>
                          </div>
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}

              {/* Heat Layer - Use all valid tracking data */}
              {showHeatmap && (() => {
                const heatmapPoints = trackingData
                  .map(track => ({
                    lat: track.lat,
                    lng: track.lng,
                    intensity: track.intensity || 0.8,
                    Rep: track.Rep,
                    timestamp: track.timestamp,
                    hasValidCoords: track.hasValidCoords,
                    lat_lng: track.lat_lng // Include original lat_lng for fallback parsing
                  }))
                  .filter(track => track.hasValidCoords && track.lat && track.lng);
                
                // Always log heatmap data status
                console.log('[EnhancedMapView] 🔥 Heatmap status:', {
                  totalTrackingData: trackingData.length,
                  validPoints: heatmapPoints.length,
                  showHeatmap,
                  willRender: showHeatmap && heatmapPoints.length > 0
                });
                
                if (heatmapPoints.length === 0 && trackingData.length > 0) {
                  console.warn('[EnhancedMapView] ⚠️ No valid points for heatmap! Tracking data exists but no valid coordinates.');
                  console.log('[EnhancedMapView] Sample tracking data:', trackingData.slice(0, 2).map(t => ({
                    hasValidCoords: t.hasValidCoords,
                    lat: t.lat,
                    lng: t.lng,
                    Rep: t.Rep
                  })));
                }
                
                if (debugMode || typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debugHeatmap') === '1') {
                  console.log('[EnhancedMapView] Detailed heatmap data:', {
                    samplePoint: heatmapPoints[0] || null,
                    trackingDataSample: trackingData.slice(0, 2)
                  });
                }
                
                return (
                  <HeatLayer
                    points={heatmapPoints}
                    selectedReps={selectedReps}
                    selectedDate={dateRange ? dateRange : null}
                    showHeatMap={showHeatmap}
                  />
                );
              })()}

              {/* Enhanced Suspicious Behavior Detection */}
              {showSuspicious && (
                <SuspiciousBehaviorDetector
                  trackingData={trackingData}
                  visits={visits}
                  selectedAssignee={selectedAssignee}
                  dateRange={dateRange}
                  config={suspiciousConfig}
                  onSuspiciousDetected={handleSuspiciousDetected}
                  debugMode={debugMode}
                />
              )}
            </>
          )}
        </MapContainer>
        
        {/* Enhanced Map Controls */}
        <MapControls
          onToggleHeatmap={() => setShowHeatmap(!showHeatmap)}
          onToggleSuspicious={() => setShowSuspicious(!showSuspicious)}
          onToggleTrackingPoints={() => setShowTrackingPoints(!showTrackingPoints)}
          onFilterSuspicious={(filter) => setSuspiciousFilter(filter)}
          showHeatmap={showHeatmap}
          showSuspicious={showSuspicious}
          showTrackingPoints={showTrackingPoints}
          suspiciousStats={suspiciousStats}
          suspiciousFilter={suspiciousFilter}
        />
      </div>
    </div>
  );
});

export default EnhancedMapView;