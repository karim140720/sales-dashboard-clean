import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

const OpenStreetMapView = ({ forms = [], route = [], userLocation = null }) => {
  // If forms are provided, use them. Otherwise, you could fetch visits as fallback (optional).
  const [data, setData] = useState(forms)

  useEffect(() => {
    setData(forms)
  }, [forms])

  // Helper: find the first field in a row that looks like a lat,lng string, or use Latitude/Longitude fields
  function findLatLng(row) {
    if (row.lat && row.lng) {
      return `${row.lat},${row.lng}`
    }
    if (row['Customer Location'] && typeof row['Customer Location'] === 'string') {
      const parsed = parseLatLng(row['Customer Location'])
      if (parsed) {
        return `${parsed.lat},${parsed.lng}`
      }
    }
    console.warn('No valid lat/lng found for row:', row)
    return null
  }

  const itemsWithCoords = data
    .map((row) => ({ ...row, _latlng: findLatLng(row) }))
    .filter((row) => row._latlng)

  // Custom marker icon
  const markerIcon = new L.Icon({
    iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.7.1/dist/images/marker-icon.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.7.1/dist/images/marker-shadow.png',
    shadowSize: [41, 41],
  })

  return (
    <div style={{ height: '70vh', width: '100%' }}>
      <MapContainer center={[23, 44]} zoom={6} style={{ height: '100%', width: '100%' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {itemsWithCoords.map((row, idx) => {
          const [lat, lng] = row._latlng.split(',').map(Number)
          return (
            <Marker key={idx} position={[lat, lng]} icon={markerIcon}>
              <Popup>
                <div>
                  <div style={{ fontWeight: 600 }}>{row.name || row['Customer Name'] || row.id}</div>
                  <div>Assignee: {row.assignedTo || row['Assignee']}</div>
                  <div>Phone: {row.phone || row['Phone Number']}</div>
                  <div>City: {row.city || row['City']}</div>
                  <div>
                    {row.visited === 'Yes' ? (
                      <span style={{ color: 'green' }}>Visited</span>
                    ) : (
                      <span style={{ color: 'red' }}>Not Visited</span>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
        {/* Optionally, show user location and route */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]}>
            <Popup>Your Location</Popup>
          </Marker>
        )}
        {/* You can add Polyline for route if needed */}
      </MapContainer>
    </div>
  )
}

export default OpenStreetMapView
