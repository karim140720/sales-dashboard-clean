// Geographic and distance calculation utilities

/**
 * Get browser's current location as a coordinate string "lat,lng"
 * @returns {Promise<string>} Location string in format "latitude,longitude"
 */
export function getBrowserLocationString() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        resolve(`${latitude},${longitude}`);
      },
      (err) => reject(err.message || 'Location error')
    );
  });
}

/**
 * Fast distance calculation using equirectangular approximation
 * Much faster than Haversine formula for nearby distances
 * @param {string} coord1 - First coordinate as "lat,lng"
 * @param {string} coord2 - Second coordinate as "lat,lng"
 * @returns {number} Distance in meters
 */
export function getDistanceMeters(coord1, coord2) {
  const [lat1, lng1] = coord1.split(',').map(Number)
  const [lat2, lng2] = coord2.split(',').map(Number)
  
  // Convert to radians
  const lat1Rad = lat1 * Math.PI / 180
  const lat2Rad = lat2 * Math.PI / 180
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  
  // Equirectangular approximation (much faster than Haversine)
  const x = dLng * Math.cos((lat1Rad + lat2Rad) / 2)
  const y = dLat
  const distance = Math.sqrt(x * x + y * y) * 6371000 // Earth radius in meters
  
  return distance
}

/**
 * Even faster distance calculation for initial filtering using simple Euclidean distance
 * @param {string} coord1 - First coordinate as "lat,lng"
 * @param {string} coord2 - Second coordinate as "lat,lng"
 * @returns {number} Approximate distance in meters
 */
export function getDistanceMetersFast(coord1, coord2) {
  const [lat1, lng1] = coord1.split(',').map(Number)
  const [lat2, lng2] = coord2.split(',').map(Number)
  
  // Simple Euclidean distance approximation (very fast)
  const latDiff = lat2 - lat1
  const lngDiff = lng2 - lng1
  const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 111000 // Rough conversion to meters
  
  return distance
}

/**
 * Check if two coordinates are approximately the same (within tolerance in meters)
 * @param {string} coord1 - First coordinate as "lat,lng"
 * @param {string} coord2 - Second coordinate as "lat,lng"
 * @param {number} toleranceMeters - Tolerance in meters (default 50)
 * @returns {boolean} True if coordinates are similar within tolerance
 */
export function areCoordinatesSimilar(coord1, coord2, toleranceMeters = 50) {
  if (!coord1 || !coord2) return false
  try {
    const distance = getDistanceMeters(coord1, coord2)
    return distance <= toleranceMeters
  } catch {
    return false
  }
}

/**
 * Extract coordinates from a tracking row with flexible field name matching
 * Tries explicit Lat/Lng fields first, then combined fields
 * @param {object} trackRow - Row object from tracking data
 * @returns {string|null} Coordinates as "lat,lng" or null if not found
 */
export function extractTrackingCoords(trackRow) {
  // Try explicit Lat / Lng fields first
  const latCandidates = ['Lat', 'lat', 'LAT', 'latitude', 'Latitude', 'LATITUDE']
  const lngCandidates = ['Lng', 'lng', 'LNG', 'longitude', 'Longitude', 'LONGITUDE']

  for (let i = 0; i < latCandidates.length; i++) {
    const latField = trackRow[latCandidates[i]]
    const lngField = trackRow[lngCandidates[i]]
    if (latField && lngField) {
      const latVal = parseFloat(latField)
      const lngVal = parseFloat(lngField)
      if (!isNaN(latVal) && !isNaN(lngVal)) {
        return `${latVal},${lngVal}`
      }
    }
  }

  // Fallback: combined field like 'lat,lng'
  const combinedKeys = Object.keys(trackRow).filter(k => 
    /lat.*[, _]?lng|lat_lng|latlng|coords|location|coordinates/i.test(k)
  )
  for (const key of combinedKeys) {
    const v = (trackRow[key] || '').toString()
    const parts = v.split(/,|\s+/).map(s => s.trim()).filter(Boolean)
    if (parts.length >= 2) {
      const latVal = parseFloat(parts[0])
      const lngVal = parseFloat(parts[1])
      if (!isNaN(latVal) && !isNaN(lngVal)) {
        return `${latVal},${lngVal}`
      }
    }
  }

  return null
}

/**
 * Utility function to lock/unlock scroll on modal open/close
 * @param {boolean} locked - True to lock scroll, false to unlock
 */
export function setModalScrollLock(locked) {
  if (locked) {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }
}
