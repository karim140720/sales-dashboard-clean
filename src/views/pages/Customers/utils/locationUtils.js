/**
 * Location and Distance Utilities
 * Handles geolocation, coordinate extraction, and distance calculations
 */


/**
 * Get browser geolocation and format as 'lat,lng'
 * @returns {Promise<string>} Formatted coordinate string 'lat,lng'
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
 * Utility to lock/unlock scroll on modal open/close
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

/**
 * Fast distance calculation using equirectangular approximation
 * Much faster than Haversine formula for nearby distances
 * @param {string} coord1 - First coordinate 'lat,lng'
 * @param {string} coord2 - Second coordinate 'lat,lng'
 * @returns {number} Distance in meters
 */
export function getDistanceMeters(coord1, coord2) {
  const [lat1, lng1] = coord1.split(',').map(Number);
  const [lat2, lng2] = coord2.split(',').map(Number);
  
  // Convert to radians
  const lat1Rad = lat1 * Math.PI / 180;
  const lat2Rad = lat2 * Math.PI / 180;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  
  // Equirectangular approximation (much faster than Haversine)
  const x = dLng * Math.cos((lat1Rad + lat2Rad) / 2);
  const y = dLat;
  const distance = Math.sqrt(x * x + y * y) * 6371000;
  
  return distance;
}

/**
 * Even faster distance calculation for initial filtering
 * Uses simple Euclidean distance approximation
 * @param {string} coord1 - First coordinate 'lat,lng'
 * @param {string} coord2 - Second coordinate 'lat,lng'
 * @returns {number} Distance in meters (approximate)
 */
export function getDistanceMetersFast(coord1, coord2) {
  const [lat1, lng1] = coord1.split(',').map(Number);
  const [lat2, lng2] = coord2.split(',').map(Number);
  
  // Simple Euclidean distance approximation (very fast)
  const latDiff = lat2 - lat1;
  const lngDiff = lng2 - lng1;
  const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 111000;
  
  return distance;
}

/**
 * Check if two coordinates are approximately the same
 * @param {string} coord1 - First coordinate 'lat,lng'
 * @param {string} coord2 - Second coordinate 'lat,lng'
 * @param {number} toleranceMeters - Tolerance in meters (default 50)
 * @returns {boolean} True if coordinates are within tolerance
 */
export function areCoordinatesSimilar(coord1, coord2, toleranceMeters = 50) {
  if (!coord1 || !coord2) return false;
  try {
    const distance = getDistanceMetersFast(coord1, coord2);
    return distance <= toleranceMeters;
  } catch {
    return false;
  }
}

/**
 * Extract coordinates from tracking point row
 * Tries multiple field name conventions
 * @param {object} trackRow - Row object from location tracking sheet
 * @returns {string|null} Coordinate string 'lat,lng' or null
 */
export function extractTrackingCoords(trackRow) {
  // Try explicit Lat / Lng fields first
  const latCandidates = ['Lat', 'lat', 'LAT', 'latitude', 'Latitude', 'LATITUDE'];
  const lngCandidates = ['Lng', 'lng', 'LNG', 'longitude', 'Longitude', 'LONGITUDE'];

  for (let i = 0; i < latCandidates.length; i++) {
    const lat = trackRow[latCandidates[i]];
    const lng = trackRow[lngCandidates[i]];
    
    if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
      return `${Number(lat)},${Number(lng)}`;
    }
  }

  // Fallback: combined field like 'lat,lng'
  const combinedKeys = Object.keys(trackRow).filter(k => 
    /lat.*[, _]?lng|lat_lng|latlng|coords|location|coordinates/i.test(k)
  );
  
  for (const key of combinedKeys) {
    const val = trackRow[key];
    if (typeof val === 'string' && val.includes(',')) {
      const parts = val.split(',').map(p => parseFloat(p.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return `${parts[0]},${parts[1]}`;
      }
    }
  }

  return null;
}

/**
 * Determine if a customer is visited based on location matching
 * Checks: 1) Direct location match (50m tolerance)
 *         2) Proximity to user's location tracking points (100-200m)
 * @param {object} customer - Customer object
 * @param {array} visits - Array of visit records
 * @param {array} userLocationTrackingPoints - Array of user location tracking points
 * @returns {boolean} True if customer appears to be visited
 */
export function isCustomerVisited(customer, visits, userLocationTrackingPoints) {
  if (!customer.CustomerLocation) return false;
  
  // Check 1: Match with visit locations
  if (Array.isArray(visits) && visits.length > 0) {
    for (const visit of visits) {
      const visitLoc = visit.CustomerLocation || visit['Customer Location'];
      if (visitLoc && areCoordinatesSimilar(customer.CustomerLocation, visitLoc, 50)) {
        return true;
      }
    }
  }
  
  // Check 2: Proximity to user's location tracking points
  if (Array.isArray(userLocationTrackingPoints) && userLocationTrackingPoints.length > 0) {
    for (const trackPoint of userLocationTrackingPoints) {
      const trackCoords = extractTrackingCoords(trackPoint);
      if (trackCoords && areCoordinatesSimilar(customer.CustomerLocation, trackCoords, 200)) {
        return true;
      }
    }
  }
  
  return false;
}
