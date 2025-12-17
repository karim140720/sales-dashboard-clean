import React from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// points: [{lat, lng, label}]
const VisitMap = ({ points, onClose }) => {
  if (!points || points.length === 0) return null;
  const center = points[0];
  return (
    <div style={{ position: 'relative', width: '100%', height: '400px', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.12)' }}>
      <MapContainer center={[center.lat, center.lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline positions={points.map(p => [p.lat, p.lng])} color="#007bff" weight={5} />
        {points.map((p, i) => (
          <Marker key={i} position={[p.lat, p.lng]}>
            <Popup>
              {p.label || `Stop ${i+1}`}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <button onClick={onClose} style={{position:'absolute',top:12,right:12,background:'#fff',border:'none',borderRadius:8,padding:'6px 12px',boxShadow:'0 2px 8px rgba(0,0,0,0.08)',cursor:'pointer'}}>إغلاق</button>
    </div>
  );
};

export default VisitMap;
