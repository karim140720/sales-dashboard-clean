import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { COMPANY_LOCATION } from '../config/companyConfig';

// MiniRoutePopup: shows a small map with an OSRM route between provided points
// Props:
// - points: [{ lat, lng, name }] (lat/lng as numbers or numeric strings)
// - meta: { rep, day }
// - onClose: () => void

const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2000,
};

const panelStyle = {
  width: '90%',
  maxWidth: '900px',
  height: '80%',
  background: '#fff',
  borderRadius: '8px',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
};

const headerStyle = {
  padding: '10px 14px',
  borderBottom: '1px solid #eee',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const mapContainerStyle = {
  flex: 1,
};

function toNumber(v) {
  if (v == null) return null;
  const n = Number(String(v).trim());
  return Number.isFinite(n) ? n : null;
}

export default function MiniRoutePopup({ points = [], meta = {}, onClose }) {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // initialize map
    mapRef.current = L.map(containerRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([0, 0], 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapRef.current);

    return () => {
      try {
        mapRef.current.remove();
      } catch (err) {
        // ignore
      }
    };
  }, []);

  useEffect(() => {
    async function fetchRoute() {
      if (!mapRef.current) return;
      if (!points || points.length === 0) return;

      // Start from company location, then visit all customer points
      const allPoints = [COMPANY_LOCATION, ...points];

      // prepare coords string as lon,lat;lon,lat;...
      const coords = allPoints
        .map((p) => {
          const lat = toNumber(p.lat) || toNumber(p.Latitude) || null;
          const lng = toNumber(p.lng) || toNumber(p.Longitude) || toNumber(p.lon) || null;
          if (lat == null || lng == null) return null;
          return `${lng},${lat}`;
        })
        .filter((x) => x)
        .join(';');

      if (!coords) return;

      const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        if (!data || !data.routes || data.routes.length === 0) return;
        const route = data.routes[0];

        // remove previous layer
        if (layerRef.current) {
          layerRef.current.remove();
          layerRef.current = null;
        }

        layerRef.current = L.geoJSON(route.geometry, {
          style: { color: '#007bff', weight: 4, opacity: 0.85 },
        }).addTo(mapRef.current);

        // add markers
        const markerGroup = L.featureGroup();
        allPoints.forEach((p, i) => {
          const lat = toNumber(p.lat) || toNumber(p.Latitude);
          const lng = toNumber(p.lng) || toNumber(p.Longitude);
          if (lat == null || lng == null) return;
          // Company = green start, last customer = red end, others = gray
          const markerColor = i === 0 ? 'green' : i === allPoints.length - 1 ? 'red' : '#444';
          const m = L.circleMarker([lat, lng], { radius: 6, color: markerColor }).bindPopup(`${i === 0 ? '📍 Start' : `${i}.`} ${p.name || ''}`);
          markerGroup.addLayer(m);
        });
        markerGroup.addTo(mapRef.current);

        // fit bounds
        try {
          const bounds = layerRef.current.getBounds();
          if (bounds && bounds.isValid()) mapRef.current.fitBounds(bounds.pad(0.1));
        } catch (e) {
          // ignore
        }

        const distance = route.distance || 0; // meters
        const duration = route.duration || 0; // seconds
        const count = points.length + 1; // +1 for company HQ
        const avgDist = count > 1 ? distance / (count - 1) : distance;

        setRouteInfo({ distance, duration, count, avgDist });
      } catch (err) {
        console.error('Route fetch error', err);
      }
    }

    fetchRoute();
  }, [points]);

  function humanDistance(meters) {
    if (meters >= 1000) return (meters / 1000).toFixed(2) + ' km';
    return Math.round(meters) + ' m';
  }

  function humanDuration(sec) {
    if (sec >= 3600) return Math.round(sec / 3600) + ' h';
    if (sec >= 60) return Math.round(sec / 60) + ' min';
    return Math.round(sec) + ' s';
  }

  return (
    <div style={overlayStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>
          <div>
            <strong>{meta.rep || 'Route'}</strong> — {meta.day || ''} ({points.length} customer stops + 1 HQ)
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            {routeInfo && (
              <div style={{ fontSize: 13, color: '#333' }}>
                <div>Distance: <strong>{humanDistance(routeInfo.distance)}</strong></div>
                <div>Duration: <strong>{humanDuration(routeInfo.duration)}</strong></div>
                <div>Avg: <strong>{humanDistance(routeInfo.avgDist)}</strong></div>
              </div>
            )}
            <button onClick={onClose} className="btn btn-close">Close</button>
          </div>
        </div>
        <div style={mapContainerStyle} ref={containerRef} id="mini-route-map"></div>
      </div>
    </div>
  );
}
