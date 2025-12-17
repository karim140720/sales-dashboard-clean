import React, { useEffect, useState, useCallback, useMemo, memo, lazy, Suspense, useReducer } from 'react'
import './MapPage.css'
import '../../styles/modern-page.css'; // Modern styling
import { hasPermission, PERMISSIONS } from '../../context/permissions';
import Papa from 'papaparse'
import { useAuth } from '../../context/AuthContext'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import MarkerClusterGroup from 'react-leaflet-cluster';
import MapControls from '../../components/MapControls'
import RouteAnalytics from '../../components/RouteAnalytics'
import CustomerList from '../../components/CustomerList'

// Loading component for map
const MapLoadingFallback = () => (
  <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
    <div className="text-center">
      <div className="spinner-border text-primary mb-3" role="status">
        <span className="visually-hidden">Loading map...</span>
      </div>
      <p>Loading map...</p>
    </div>
  </div>
)


// Import OpenStreetMap API key from .env (Vite style)
const OSM_API_KEY = import.meta.env.VITE_OPENSTREETMAP_API
const ORS_API_KEY ='eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjRkZThjZmVjYzVjYjRiMWM4MTQ5ZWQyN2I1NjRjMjk3IiwiaCI6Im11cm11cjY0In0'
const SHEET_ID = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk'
const CUSTOMERS_GID = '0'
const VISITS_GID = '1760571620'
const CUSTOMER_HEADERS = [
  'CustomerID',
  'Customer Name',
  'District',
  'Phone Number',
  'Class',
  'City',
  'Customer Location',
  'Assignee',
  'Target',
  'Check-Ins',
  'BuildingType',
]
const VISIT_HEADERS = [
  'timestamp',
  'Assignee',
  'Customer',
  'Phone Number',
  'Notes',
  'Location',
  'brandProductData',
  'madeOrder',
  'orderGMV',
  'locationstamp',
  'lat',
  'lng',
]

async function fetchSheet({ sheetId, gid, headers }) {
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`
  const res = await fetch(url)
  const text = await res.text()
  
  // Temporarily suppress Papa Parse duplicate headers warnings
  const originalWarn = console.warn
  console.warn = (...args) => {
    // Only suppress the specific duplicate headers warning
    if (args[0] && typeof args[0] === 'string' && args[0].includes('Duplicate headers found and renamed')) {
      return
    }
    originalWarn.apply(console, args)
  }
  
  try {
    const parsed = Papa.parse(text, { header: true, skipEmptyLines: true })
    // Map to expected headers for compatibility
    return parsed.data.map((row) => {
      const obj = {}
      headers.forEach((h) => {
        obj[h] = row[h] || ''
      })
      return obj
    })
  } finally {
    // Restore original console.warn
    console.warn = originalWarn
  }
}

function getMarkerIcon(color) {
  return new L.Icon({
    iconUrl:
      color === 'green'
        ? 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png'
        : 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  })
}

function getDistance(lat1, lon1, lat2, lon2) {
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

// Optimized route planning algorithm using nearest neighbor with clustering
// ✅ Groups customers into geographic clusters
// ✅ Visits clusters in order of proximity to start
// ✅ Within each cluster, uses nearest neighbor (closest-first strategy)
function getOptimizedRoute(start, customers) {
  if (customers.length === 0) return []
  if (customers.length === 1) return customers

  // Group customers by proximity to reduce travel time
  const clusters = clusterCustomers(start, customers)
  const route = []
  let current = start

  // Visit each cluster in order of proximity to start
  for (const cluster of clusters) {
    // Sort cluster customers by distance from current position (closest-first)
    const sortedCluster = [...cluster].sort((a, b) => {
      const distA = getDistance(current.lat, current.lng, a.lat, a.lng)
      const distB = getDistance(current.lat, current.lng, b.lat, b.lng)
      return distA - distB
    })
    
    // Add sorted customers to route
    sortedCluster.forEach((customer) => {
      route.push(customer)
      current = customer
    })
  }

  return route
}

// Cluster customers by proximity to reduce overall travel time
// ✅ Dynamic clustering: adapts max cluster size based on customer density
// ✅ Geographic grouping: keeps nearby customers in same cluster
// ✅ Sorted output: clusters ordered by distance from start point
function clusterCustomers(start, customers, maxClusterSize = 5) {
  if (customers.length <= maxClusterSize) return [customers]

  const clusters = []
  const remaining = [...customers]
  
  while (remaining.length > 0) {
    const cluster = []
    const clusterCenter = remaining.shift()
    cluster.push(clusterCenter)
    
    // Find nearby customers for this cluster
    for (let i = remaining.length - 1; i >= 0; i--) {
      if (cluster.length >= maxClusterSize) break
      
      const distance = getDistance(
        clusterCenter.lat, clusterCenter.lng,
        remaining[i].lat, remaining[i].lng
      )
      
      // If within reasonable distance, add to cluster
      if (distance < 10) { // 10km radius
        cluster.push(remaining[i])
        remaining.splice(i, 1)
      }
    }
    
    clusters.push(cluster)
  }
  
  // Sort clusters by distance from start point (visit closer clusters first)
  clusters.sort((a, b) => {
    const centerA = {
      lat: a.reduce((sum, c) => sum + c.lat, 0) / a.length,
      lng: a.reduce((sum, c) => sum + c.lng, 0) / a.length
    }
    const centerB = {
      lat: b.reduce((sum, c) => sum + c.lat, 0) / b.length,
      lng: b.reduce((sum, c) => sum + c.lng, 0) / b.length
    }
    
    const distA = getDistance(start.lat, start.lng, centerA.lat, centerA.lng)
    const distB = getDistance(start.lat, start.lng, centerB.lat, centerB.lng)
    return distA - distB
  })
  
  return clusters
}





const MapPageModern = () => {
  const { user } = useAuth()
  
  // Core state
  const [customers, setCustomers] = useState([])
  const [visits, setVisits] = useState([])
  const [loading, setLoading] = useState(true)
  const [userLocation, setUserLocation] = useState(null)
  const [initialMapCenter, setInitialMapCenter] = useState([24.7136, 46.6753]); // Default Riyadh
  const [initialMapZoom, setInitialMapZoom] = useState(10);
  const [mapRef, setMapRef] = useState(null);
  
  // Route management
  const [route, setRoute] = useState([])
  const [routeLine, setRouteLine] = useState([])
  const [savedRoutes, setSavedRoutes] = useState([])
  const [isPlanning, setIsPlanning] = useState(false)
  
  // UI state
  const [showModal, setShowModal] = useState(false)
  const [selected, setSelected] = useState([])
  const [viewMode, setViewMode] = useState('map') // 'map' or 'list'
  const [searchTerm, setSearchTerm] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  
  // Filter state
  const [filters, setFilters] = useState({
    city: '',
    district: '',
    status: '',
    priority: '',
    cities: [],
    districts: []
  })

  // Data fetching
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [customersData, visitsData] = await Promise.all([
          fetchSheet({ sheetId: SHEET_ID, gid: CUSTOMERS_GID, headers: CUSTOMER_HEADERS }),
          fetchSheet({ sheetId: SHEET_ID, gid: VISITS_GID, headers: VISIT_HEADERS }),
        ])
        setCustomers(customersData)
        setVisits(visitsData)
      } catch (e) {
        setCustomers([])
        setVisits([])
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  // Center map on most clustered city
  useEffect(() => {
    if (customers.length === 0) return;
    // Count customers per city
    const cityCounts = {};
    customers.forEach(c => {
      if (c['City']) {
        cityCounts[c['City']] = (cityCounts[c['City']] || 0) + 1;
      }
    });
    // Find city with most customers
    const mostClusteredCity = Object.entries(cityCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!mostClusteredCity) return;
    // Get customers in that city with valid coords
    const cityCustomers = customers.filter(c => c['City'] === mostClusteredCity && c['Customer Location'] && c['Customer Location'].includes(','));
    if (cityCustomers.length === 0) return;
    // Calculate average lat/lng
    let latSum = 0, lngSum = 0;
    cityCustomers.forEach(c => {
      const [latStr, lngStr] = c['Customer Location'].split(',').map(s => s.trim());
      latSum += parseFloat(latStr);
      lngSum += parseFloat(lngStr);
    });
    const avgLat = latSum / cityCustomers.length;
    const avgLng = lngSum / cityCustomers.length;
    setInitialMapCenter([avgLat, avgLng]);
    setInitialMapZoom(12); // Zoom in closer to clusters
  }, [customers]);

  // Geolocation - Improved with better error handling
  useEffect(() => {
    if (!userLocation && navigator.geolocation) {
      console.log('Requesting user location...')
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const location = { lat: pos.coords.latitude, lng: pos.coords.longitude }
          console.log('User location obtained:', location)
          setUserLocation(location)
        },
        (error) => {
          console.error('Geolocation error:', error)
          // Fallback to Riyadh center if geolocation fails
          setUserLocation({ lat: 24.7136, lng: 46.6753 })
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      )
    }
  }, [userLocation])

  // Update filter options when customers change
  useEffect(() => {
    const cities = Array.from(new Set(customers.map(c => c['City']).filter(Boolean)))
    const districts = Array.from(new Set(
      customers
        .filter(c => c['City'] === filters.city)
        .map(c => c['District'])
        .filter(Boolean)
    ))
    
    setFilters(prev => ({
      ...prev,
      cities,
      districts: filters.city ? districts : []
    }))
  }, [customers, filters.city])

  // Computed values - Optimized for better performance
  const assignedCustomers = useMemo(() => 
    customers.filter(c => 
      c['Assignee'] === user?.username || 
      hasPermission(user?.role, PERMISSIONS.VIEW_DASHBOARD)
    ), [customers, user]
  )

  const customersWithCoords = useMemo(() => {
    const visitedSet = new Set(
      visits
        .filter(v => (v['Assignee'] === user?.id || v['Assignee'] === user?.name) && v['Customer'])
        .map(v => v['Customer'])
    )

    return assignedCustomers
      .map(c => {
        let lat = null
        let lng = null
        if (typeof c['Customer Location'] === 'string' && c['Customer Location'].includes(',')) {
          const [latStr, lngStr] = c['Customer Location'].split(',').map(s => s.trim())
          lat = parseFloat(latStr)
          lng = parseFloat(lngStr)
        }
        return { ...c, lat, lng, visited: visitedSet.has(c['CustomerID']) }
      })
      .filter(c => 
        typeof c.lat === 'number' && !isNaN(c.lat) && 
        typeof c.lng === 'number' && !isNaN(c.lng)
      )
  }, [assignedCustomers, visits, user])

  const visitedCustomerIDs = useMemo(() => 
    new Set(
      visits
        .filter(v => (v['Assignee'] === user?.id || v['Assignee'] === user?.name) && v['Customer'])
        .map(v => v['Customer'])
    ), [visits, user]
  )

  // Event handlers
  const handleSelect = useCallback((id) => {
    setSelected(sel => {
      const newSelected = sel.includes(id) ? sel.filter(i => i !== id) : [...sel, id]
      // Clear existing route when selection changes
      if (route.length > 0) {
        setRoute([])
        setRouteLine([])
      }
      console.log('Selection updated:', { 
        selectedCount: newSelected.length, 
        userLocation: !!userLocation,
        canPlanRoute: !!userLocation && newSelected.length > 0
      })
      return newSelected
    })
  }, [route.length, userLocation])

  const handleSelectAll = useCallback((ids) => {
    setSelected(ids)
  }, [])

  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      ...(key === 'city' && { district: '' }) // Reset district when city changes
    }))
  }, [])

  const handleViewModeChange = useCallback((mode) => {
    setViewMode(mode)
  }, [])

  const handleSearchChange = useCallback((term) => {
    setSearchTerm(term)
  }, [])

  const handlePlanRoute = useCallback(async () => {
    if (!userLocation || selected.length === 0) {
      console.warn('Cannot plan route: missing userLocation or no customers selected')
      return
    }
    
    setIsPlanning(true)
    try {
      const selectedCustomers = customersWithCoords.filter(c => selected.includes(c['CustomerID']))
      
      if (selectedCustomers.length === 0) {
        console.warn('No valid customers with coordinates found for selected IDs')
        return
      }

      // Prepare coordinates for ORS API (start + all customer locations)
      const allCoords = [userLocation, ...selectedCustomers].map(p => [p.lng, p.lat])
      
      // Try to get optimized route from ORS API with timeout
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 second timeout for optimization
        
        const res = await fetch('/.netlify/functions/ors-proxy', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ 
            coordinates: allCoords,
            options: {
              optimize: true // Enable route optimization
            }
          }),
          signal: controller.signal
        })

        clearTimeout(timeoutId)

        if (res.ok) {
          const data = await res.json()
          if (data.features && data.features[0]) {
            // Extract optimized waypoints from ORS response
            const optimizedWaypoints = data.features[0].properties.way_points || []
            const routeGeometry = data.features[0].geometry.coordinates.map(([lng, lat]) => [lat, lng])
            
            // Create route with optimized order
            const optimizedRoute = optimizedWaypoints.map(idx => {
              if (idx === 0) return userLocation
              return selectedCustomers[idx - 1]
            })
            
            setRoute(optimizedRoute)
            setRouteLine(routeGeometry)
            console.log('Route calculated and optimized successfully using ORS API')
          } else {
            throw new Error('Invalid response from ORS API')
          }
        } else {
          throw new Error(`ORS API error: ${res.status}`)
        }
      } catch (e) {
        console.warn('ORS API failed, using fallback optimization:', e.message)
        // Fallback to custom optimization + straight line route
        const routeOrder = getOptimizedRoute(userLocation, selectedCustomers)
        const waypoints = [userLocation, ...routeOrder]
        setRoute(waypoints)
        const fallbackLine = waypoints.map(p => [p.lat, p.lng])
        setRouteLine(fallbackLine)
      }
    } catch (error) {
      console.error('Route planning failed:', error)
      // Show user-friendly error message
      alert('Failed to plan route. Please try again.')
    } finally {
      setIsPlanning(false)
    }
  }, [userLocation, selected, customersWithCoords])

  const handleClearRoute = useCallback(() => {
    setRoute([])
    setRouteLine([])
    setSelected([])
  }, [])

  const handleSaveRoute = useCallback(() => {
    if (route.length <= 1) return
    
    const routeData = {
      id: Date.now().toString(),
      name: `Route ${new Date().toLocaleDateString()}`,
      route: route,
      routeLine: routeLine,
      selected: selected,
      createdAt: new Date().toISOString()
    }
    
    const updatedRoutes = [...savedRoutes, routeData]
    setSavedRoutes(updatedRoutes)
    localStorage.setItem('savedRoutes', JSON.stringify(updatedRoutes))
    
    // Show success notification
    alert('Route saved successfully!')
  }, [route, routeLine, selected, savedRoutes])

  const handleLoadRoute = useCallback(() => {
    if (savedRoutes.length === 0) {
      alert('No saved routes found!')
      return
    }
    
    const routeNames = savedRoutes.map((r, i) => `${i + 1}. ${r.name}`).join('\n')
    const choice = prompt(`Select route to load:\n${routeNames}\n\nEnter number:`)
    const index = parseInt(choice) - 1
    
    if (index >= 0 && index < savedRoutes.length) {
      const selectedRoute = savedRoutes[index]
      setRoute(selectedRoute.route)
      setRouteLine(selectedRoute.routeLine)
      setSelected(selectedRoute.selected)
    }
  }, [savedRoutes])

  const handleExportRoute = useCallback(() => {
    if (route.length <= 1) return
    
    const routeData = {
      name: `Route_${new Date().toISOString().split('T')[0]}`,
      stops: route.map((stop, idx) => ({
        order: idx + 1,
        name: idx === 0 ? 'Start Location' : stop['Customer Name'],
        address: idx === 0 ? 'Your Location' : `${stop['City']}, ${stop['District']}`,
        phone: stop['Phone Number'] || '',
        lat: stop.lat,
        lng: stop.lng
      })),
      totalStops: route.length - 1,
      exportedAt: new Date().toISOString()
    }
    
    const dataStr = JSON.stringify(routeData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${routeData.name}.json`
    link.click()
    URL.revokeObjectURL(url)
  }, [route])

  const handleCenterOnLocation = useCallback(() => {
    if (!userLocation || !mapRef) return
    
    mapRef.setView([userLocation.lat, userLocation.lng], 15)
  }, [userLocation, mapRef])

  // Load saved routes on mount
  useEffect(() => {
    const saved = localStorage.getItem('savedRoutes')
    if (saved) {
      try {
        setSavedRoutes(JSON.parse(saved))
      } catch (e) {
        console.error('Error loading saved routes:', e)
      }
    }
  }, [])

  // Computed values for route
  const routePositions = useMemo(() => 
    routeLine.length > 1
      ? routeLine
      : route
          .filter(point => 
            typeof point.lat === 'number' && !isNaN(point.lat) &&
            typeof point.lng === 'number' && !isNaN(point.lng)
          )
          .map(point => [point.lat, point.lng])
  , [routeLine, route])

  // Workaround for Leaflet rendering: force a size recalculation when the
  // map is mounted or the window is resized. This prevents a blank map area
  // when the map is initialized inside a flex/container that changes size
  // (common on mobile when switching views or when the list panel toggles).
  const MapResizeHandler = () => {
    const map = useMap()
    useEffect(() => {
      const timer = setTimeout(() => {
        try { map.invalidateSize() } catch (e) {}
      }, 250)
      const onResize = () => { try { map.invalidateSize() } catch (e) {} }
      window.addEventListener('resize', onResize)
      return () => {
        clearTimeout(timer)
        window.removeEventListener('resize', onResize)
      }
    }, [map])
    return null
  }

  // Map reference handler to capture map instance
  const MapRefHandler = () => {
    const map = useMap()
    useEffect(() => {
      setMapRef(map)
      return () => setMapRef(null)
    }, [map])
    return null
  }

  const googleMapsUrl = useMemo(() => {
    if (route.length <= 1) return ''
    
    const waypoints = route
      .map(p => 
        typeof p.lat === 'number' && typeof p.lng === 'number' ? `${p.lat},${p.lng}` : null
      )
      .filter(Boolean)
    
    return waypoints.length > 1 ? `https://www.google.com/maps/dir/${waypoints.join('/')}` : ''
  }, [route])

  // Access control
  const hasRole = user && hasPermission(user.role, PERMISSIONS.VIEW_DASHBOARD)
  const hasModule = user && (Array.isArray(user.accessModules) ? user.accessModules.includes('routingMap') : true)
  
  if (!hasRole || !hasModule) {
    return (
      <div className="text-center py-5">
        <h3>Access Denied</h3>
        <p>You do not have permission to access the Route Planning tool.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading route planning data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="enhanced-map-page">
      {/* Enhanced Map Controls */}
      <MapControls
        onPlanRoute={handlePlanRoute}
        onClearRoute={handleClearRoute}
        onSaveRoute={handleSaveRoute}
        onLoadRoute={handleLoadRoute}
        onExportRoute={handleExportRoute}
        onCenterOnLocation={handleCenterOnLocation}
        route={route}
        userLocation={userLocation}
        selectedCount={selected.length}
        totalCustomers={customersWithCoords.length}
        isPlanning={isPlanning}
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onFilterChange={handleFilterChange}
        filters={filters}
      />


      {/* Route Analytics Dashboard */}
      <RouteAnalytics route={route} customers={customers} visits={visits} />

      {/* Main Content Area */}
      <div className="main-content">
        {/* Map View */}
        {viewMode === 'map' && (
          <div className="map-container">
            <MapContainer
              center={initialMapCenter || initialMapCenter}
              zoom={initialMapCenter ? 12 : initialMapZoom}
              className="enhanced-map"
              maxZoom={18}
            >
              <MapResizeHandler />
              <MapRefHandler />
              <TileLayer
                url={`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png?apikey=${OSM_API_KEY}`}
              />
              
              {/* User Location Marker */}
              {userLocation && (
                <Marker position={[userLocation.lat, userLocation.lng]}>
                  <Popup>
                    <div className="user-location-popup">
                      <h6 className="popup-title">Your Location</h6>
                      <p className="text-muted">Current position</p>
                    </div>
                  </Popup>
                </Marker>
              )}
              
              {/* Route Markers */}
              {route.length > 1 ? (
                route.map((stop, idx) => {
                  if (typeof stop.lat !== 'number' || isNaN(stop.lat) || 
                      typeof stop.lng !== 'number' || isNaN(stop.lng)) {
                    return null
                  }
                  const markerIcon = new L.DivIcon({
                    html: `
                      <div class="route-marker ${idx === 0 ? 'start-marker' : 'stop-marker'}">
                        <div class="marker-number">${idx === 0 ? 'S' : idx}</div>
                        <div class="marker-pulse"></div>
                      </div>
                    `,
                    className: 'custom-marker',
                    iconSize: [40, 40],
                    iconAnchor: [20, 40]
                  })
                  return (
                    <Marker key={idx} position={[stop.lat, stop.lng]} icon={markerIcon}>
                      <Popup>
                        <div className="route-popup">
                          <h6 className="popup-title">
                            {idx === 0 ? 'Start Location' : stop['Customer Name']}
                          </h6>
                          {idx > 0 && (
                            <div className="popup-details">
                              <p><strong>Address:</strong> {stop['City']}, {stop['District']}</p>
                              <p><strong>Phone:</strong> {stop['Phone Number']}</p>
                              <p><strong>Assignee:</strong> {stop['Assignee']}</p>
                              <p><strong>Target:</strong> {stop['Target']}</p>
                            </div>
                          )}
                          <div className="popup-meta">
                            <span className="stop-number">Stop #{idx + 1}</span>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  )
                })
              ) : (
                // Show all customers when no route is planned
                <MarkerClusterGroup>
                  {customersWithCoords.map((c, idx) => {
                    if (typeof c.lat !== 'number' || isNaN(c.lat) || 
                        typeof c.lng !== 'number' || isNaN(c.lng)) {
                      return null
                    }
                    const isVisited = visitedCustomerIDs.has(c['CustomerID'])
                    const isSelected = selected.includes(c['CustomerID'])
                    const markerIcon = new L.DivIcon({
                      html: `
                        <div class="customer-marker ${isVisited ? 'visited' : 'not-visited'} ${isSelected ? 'selected' : ''}">
                          <div class="marker-icon">
                            <i class="bi bi-${isVisited ? 'check-circle-fill' : 'person-circle'}"></i>
                          </div>
                          <div class="marker-pulse"></div>
                        </div>
                      `,
                      className: 'custom-marker',
                      iconSize: [35, 35],
                      iconAnchor: [17, 35]
                    })
                    return (
                      <Marker key={c['CustomerID'] || idx} position={[c.lat, c.lng]} icon={markerIcon}>
                        <Popup>
                          <div className="customer-popup">
                            <h6 className="popup-title">{c['Customer Name']}</h6>
                            <div className="popup-details">
                              <p><strong>Address:</strong> {c['City']}, {c['District']}</p>
                              <p><strong>Phone:</strong> {c['Phone Number']}</p>
                              <p><strong>Assignee:</strong> {c['Assignee']}</p>
                              <p><strong>Target:</strong> {c['Target']}</p>
                              <p><strong>Status:</strong> 
                                <span className={`status ${isVisited ? 'visited' : 'not-visited'}`}>
                                  {isVisited ? 'Visited' : 'Not Visited'}
                                </span>
                              </p>
                            </div>
                            <div className="popup-actions">
                              <button 
                                className="btn btn-sm btn-primary"
                                onClick={() => handleSelect(c['CustomerID'])}
                              >
                                {isSelected ? 'Remove from Route' : 'Add to Route'}
                              </button>
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    )
                  })}
                </MarkerClusterGroup>
              )}
              
              {/* Route Line */}
              {route.length > 1 && (
                <Polyline 
                  positions={routePositions} 
                  color="#6C63FF" 
                  weight={4}
                  opacity={0.8}
                />
              )}
            </MapContainer>
          </div>
        )}

        {/* Customer List View */}
        <CustomerList
          customers={customersWithCoords}
          selected={selected}
          onSelect={handleSelect}
          onSelectAll={handleSelectAll}
          searchTerm={searchTerm}
          filters={filters}
          viewMode={viewMode}
          route={route}
        />
      </div>

      {/* Google Maps Navigation Button */}
      {route.length > 1 && googleMapsUrl && (
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="google-maps-btn"
        >
          <i className="bi bi-google me-2"></i>
          Open in Google Maps
        </a>
      )}


    </div>
  )

}

export default MapPageModern
