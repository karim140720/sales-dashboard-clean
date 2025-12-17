// Enhanced Map View Component
import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from 'react-leaflet';
import { CCard, CCardBody } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilLocationPin } from '@coreui/icons';
import HeatLayer from '../HeatLayer-new';
import { createMapIcons, parseLatLng, getGoogleMapsUrl } from '../../utils/mapUtils';
import { CONFIG } from '../../config/constants';
import { formatDateForDisplay } from '../../utils/dateUtils';
import './MapView.css';
import '../../styles/modern-page.css'; // Modern styling

const MapView = ({ 
  visits, 
  trackingData, 
  selectedAssignee, 
  customerLocations,
  loading = false 
}) => {
  const mapIcons = useMemo(() => createMapIcons(), []);
  
  const mapVisits = selectedAssignee ? visits : visits;
  const mapRoutePoints = mapVisits.map(v => parseLatLng(v._loc)).filter(Boolean);
  
  const mapCenter = mapRoutePoints[0] 
    ? [mapRoutePoints[0].lat, mapRoutePoints[0].lng] 
    : CONFIG.MAP_CONFIG.DEFAULT_CENTER;

  if (loading) {
    return (
      <CCard className="mb-4 map-card loading">
        <CCardBody className="p-0">
          <div className="map-loading">
            <div className="loading-spinner" />
            <div className="loading-text">Loading map...</div>
          </div>
        </CCardBody>
      </CCard>
    );
  }

  return (
    <CCard className="mb-4 map-card">
      <CCardBody className="p-0">
        <div className="map-container">
          <MapContainer
            center={mapCenter}
            zoom={CONFIG.MAP_CONFIG.DEFAULT_ZOOM}
            className="leaflet-map"
            scrollWheelZoom={true}
          >
            <TileLayer 
              url={`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png?apikey=${CONFIG.API_KEYS.OSM}`} 
            />

            {/* Visit Markers */}
            {mapRoutePoints.map((point, idx) => {
              if (!point || isNaN(point.lat) || isNaN(point.lng)) return null;
              
              let icon = mapIcons.visit;
              if (idx === 0) icon = mapIcons.first;
              if (idx === mapRoutePoints.length - 1) icon = mapIcons.last;
              
              const visit = mapVisits[idx];
              
              return (
                <Marker key={`visit-${idx}`} position={[point.lat, point.lng]} icon={icon}>
                  <Popup className="custom-popup">
                    <div className="popup-content">
                      <div className="popup-title">{visit?.Customer}</div>
                      <div className="popup-time">
                        {formatDateForDisplay(visit?.timestamp)}
                      </div>
                      <div className="popup-notes">
                        {visit?.Notes || 'No notes available'}
                      </div>
                      {visit?.locationstamp && (
                        <div className="popup-location">
                          <a
                            href={getGoogleMapsUrl(point.lat, point.lng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="location-link"
                          >
                            <CIcon icon={cilLocationPin} />
                            View on Google Maps
                          </a>
                        </div>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* Tracking Data */}
            {trackingData.length > 0 && (
              <>
                {/* Polyline removed - keeping only markers, heatmap, and suspicious points */}

                {/* Tracking Points */}
                {trackingData.map((track, idx) => {
                  const coords = (track.lat_lng || '').split(',').map(n => parseFloat(n.trim()));
                  if (coords.length !== 2 || isNaN(coords[0]) || isNaN(coords[1])) return null;
                  
                  return (
                    <CircleMarker
                      key={`track-${idx}`}
                      center={[coords[0], coords[1]]}
                      radius={4}
                      pathOptions={{ 
                        color: '#ffeb3b', 
                        fillColor: '#ffeb3b', 
                        fillOpacity: 0.8 
                      }}
                    >
                      <Popup className="custom-popup">
                        <div className="popup-content">
                          <div className="popup-title">Tracking Point</div>
                          <div className="popup-details">
                            <div>Rep: {track.Rep}</div>
                            <div>Time: {track['MIN of Timestamp']}</div>
                          </div>
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}

                {/* Heat Layer */}
                <HeatLayer
                  points={trackingData
                    .map(track => {
                      const coords = (track.lat_lng || '').split(',').map(n => parseFloat(n.trim()));
                      if (coords.length !== 2 || isNaN(coords[0]) || isNaN(coords[1])) return null;
                      
                      return {
                        lat: coords[0],
                        lng: coords[1],
                        intensity: track.intensity || 0.8,
                        Rep: track.Rep,
                        timestamp: track['MIN of Timestamp']
                      };
                    })
                    .filter(Boolean)}
                  selectedRep={selectedAssignee}
                  selectedDate={null}
                  customerLocations={customerLocations}
                />
              </>
            )}
          </MapContainer>
        </div>
      </CCardBody>
    </CCard>
  );
};

export default MapView;
