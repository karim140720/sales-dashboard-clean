/**
 * Geographic Clustering Engine
 * Converts GPS coordinates into identifiable geographic clusters (territories/zones)
 */

/**
 * Calculate Haversine distance between two points
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lng1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lng2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
export function calculateHaversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * DBSCAN clustering algorithm for geographic points
 * @param {Array} visits - Array of visit objects with lat/lng
 * @param {number} maxDistance - Max distance in km to form a cluster
 * @returns {Array} Array of clusters
 */
function performDBSCANClustering(visits, maxDistance = 2) {
  const clusters = [];
  const visited = new Set();
  const noise = [];

  for (let i = 0; i < visits.length; i++) {
    if (visited.has(i)) continue;

    const neighbors = findNeighbors(visits, i, maxDistance);

    if (neighbors.length < 2) {
      noise.push(i);
      visited.add(i);
      continue;
    }

    // Start new cluster
    const cluster = [i];
    visited.add(i);

    let j = 0;
    while (j < neighbors.length) {
      const nIdx = neighbors[j];

      if (!visited.has(nIdx)) {
        visited.add(nIdx);
        cluster.push(nIdx);

        const newNeighbors = findNeighbors(visits, nIdx, maxDistance);
        if (newNeighbors.length >= 2) {
          neighbors.push(
            ...newNeighbors.filter(idx => !neighbors.includes(idx))
          );
        }
      }
      j++;
    }

    if (cluster.length >= 2) {
      clusters.push(cluster);
    }
  }

  return clusters;
}

/**
 * Find neighbors within distance threshold
 */
function findNeighbors(visits, pointIdx, maxDistance) {
  const point = visits[pointIdx];
  const neighbors = [pointIdx];

  for (let i = 0; i < visits.length; i++) {
    if (i === pointIdx) continue;

    const dist = calculateHaversineDistance(
      point.lat,
      point.lng,
      visits[i].lat,
      visits[i].lng
    );

    if (dist <= maxDistance) {
      neighbors.push(i);
    }
  }

  return neighbors;
}

/**
 * Extract time from various date formats
 */
function extractTime(dateStr) {
  if (!dateStr) return '00:00';

  // Handle "DD/MM/YYYY HH:mm:ss" format
  if (dateStr.includes(' ')) {
    const parts = dateStr.split(' ');
    if (parts[1]) return parts[1].substring(0, 5); // HH:mm
  }

  // Handle ISO format
  if (dateStr.includes('T')) {
    return dateStr.split('T')[1].substring(0, 5);
  }

  return '00:00';
}

/**
 * Parse date string in various formats
 */
function parseDate(dateStr) {
  if (!dateStr) return null;

  // Handle "DD/MM/YYYY HH:mm:ss" format
  if (dateStr.includes('/')) {
    const parts = dateStr.split(' ');
    const datePart = parts[0];
    const [d, m, y] = datePart.split('/').map(Number);

    if (!d || !m || !y) return null;

    let h = 0,
      min = 0,
      s = 0;
    if (parts[1]) {
      const timeParts = parts[1].split(':');
      h = parseInt(timeParts[0]) || 0;
      min = parseInt(timeParts[1]) || 0;
      s = parseInt(timeParts[2]) || 0;
    }

    return new Date(y, m - 1, d, h, min, s);
  }

  // Handle ISO format
  try {
    return new Date(dateStr);
  } catch (e) {
    return null;
  }
}

/**
 * Calculate centroid of cluster
 */
function calculateCentroid(visits, indices) {
  const sum = indices.reduce(
    (acc, idx) => ({
      lat: acc.lat + visits[idx].lat,
      lng: acc.lng + visits[idx].lng
    }),
    { lat: 0, lng: 0 }
  );

  return {
    lat: sum.lat / indices.length,
    lng: sum.lng / indices.length
  };
}

/**
 * Calculate bounds of cluster
 */
function calculateBounds(visits, indices) {
  const lats = indices.map(i => visits[i].lat);
  const lngs = indices.map(i => visits[i].lng);

  return {
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
    minLng: Math.min(...lngs),
    maxLng: Math.max(...lngs)
  };
}

/**
 * Calculate radius of cluster
 */
function calculateRadius(centroid, visits, indices) {
  const maxDist = Math.max(
    ...indices.map(i =>
      calculateHaversineDistance(
        centroid.lat,
        centroid.lng,
        visits[i].lat,
        visits[i].lng
      )
    )
  );
  return maxDist;
}

/**
 * Calculate efficiency score (0-1)
 */
function calculateEfficiencyScore(visits, indices) {
  // Higher density = higher efficiency
  const bounds = calculateBounds(visits, indices);
  const latDist = calculateHaversineDistance(
    bounds.minLat,
    bounds.minLng,
    bounds.maxLat,
    bounds.minLng
  );
  const lngDist = calculateHaversineDistance(
    bounds.minLat,
    bounds.minLng,
    bounds.minLat,
    bounds.maxLng
  );

  const areaKm2 = (latDist * lngDist) / 1; // rough approximation
  const density = indices.length / Math.max(areaKm2, 0.1);

  // Normalize: density > 5 visits/km² = high efficiency
  return Math.min(density / 5, 1);
}

/**
 * Detect location name from addresses (simple heuristic)
 */
function detectLocationName(visits, indices) {
  const addresses = indices
    .map(i => (visits[i].CustomerLocation || '').toUpperCase())
    .filter(a => a.length > 0);

  if (addresses.length === 0) return 'Zone ' + indices[0];

  // Find common prefix
  const firstAddr = addresses[0];
  const commonWords = firstAddr
    .split(' ')
    .filter(
      word =>
        word.length > 2 &&
        addresses.every(addr => addr.includes(word))
    );

  return commonWords.length > 0
    ? commonWords[0]
    : firstAddr.split(' ')[0];
}

/**
 * Identify geographic clusters
 * @param {Array} visits - Array of visit objects
 * @param {Object} options - Configuration options
 * @returns {Object} Clustering analysis result
 */
export function identifyGeographicClusters(visits, options = {}) {
  const maxDistance = options.maxDistance || 2; // km
  const minVisits = options.minVisits || 2;

  // Filter valid visits with GPS coordinates
  const validVisits = (visits || []).filter(
    v =>
      v.lat !== undefined &&
      v.lng !== undefined &&
      typeof v.lat === 'number' &&
      typeof v.lng === 'number' &&
      !isNaN(v.lat) &&
      !isNaN(v.lng)
  );

  if (validVisits.length < minVisits) {
    return {
      clusters: [],
      analysis: {
        clusterCount: 0,
        message: 'Insufficient GPS data'
      }
    };
  }

  // Perform clustering
  const clusterIndices = performDBSCANClustering(validVisits, maxDistance);

  // Enrich clusters with metadata
  const enrichedClusters = clusterIndices.map((indices, clusterIdx) => {
    const centroid = calculateCentroid(validVisits, indices);
    const radius = calculateRadius(centroid, validVisits, indices);
    const bounds = calculateBounds(validVisits, indices);
    const efficiency = calculateEfficiencyScore(validVisits, indices);

    // Extract time window
    const times = indices
      .map(i => extractTime(validVisits[i].VisitDate))
      .sort();
    const earliest = times[0];
    const latest = times[times.length - 1];

    // Calculate time duration
    const [eH, eM] = earliest.split(':').map(Number);
    const [lH, lM] = latest.split(':').map(Number);
    const durationMin = (lH * 60 + lM) - (eH * 60 + eM);

    // Get properties and location name
    const properties = indices.map(i => validVisits[i].CustomerName);
    const locationName = detectLocationName(validVisits, indices);

    return {
      id: `CLUSTER_${clusterIdx + 1}`,
      name: locationName,
      centroid,
      radius,
      bounds,
      visitIndices: indices,
      visitCount: indices.length,
      properties,
      timeWindow: {
        earliest,
        latest,
        duration: Math.max(0, durationMin)
      },
      efficiency: {
        density: (indices.length / ((radius * radius * Math.PI) || 0.1)).toFixed(2),
        score: efficiency
      },
      locationNames: [locationName]
    };
  });

  // Sort by efficiency and visit count
  const sorted = enrichedClusters.sort((a, b) => {
    const scoreA = a.efficiency.score + (a.visitCount / 10) * 0.1;
    const scoreB = b.efficiency.score + (b.visitCount / 10) * 0.1;
    return scoreB - scoreA;
  });

  // Calculate coverage
  const allLats = validVisits.map(v => v.lat);
  const allLngs = validVisits.map(v => v.lng);
  const overallBounds = {
    minLat: Math.min(...allLats),
    maxLat: Math.max(...allLats),
    minLng: Math.min(...allLngs),
    maxLng: Math.max(...allLngs)
  };

  const latDist = calculateHaversineDistance(
    overallBounds.minLat,
    overallBounds.minLng,
    overallBounds.maxLat,
    overallBounds.minLng
  );
  const lngDist = calculateHaversineDistance(
    overallBounds.minLat,
    overallBounds.minLng,
    overallBounds.minLat,
    overallBounds.maxLng
  );

  const totalArea = (latDist * lngDist) / 1;
  const concentration = Math.min(
    1,
    (validVisits.length / Math.max(totalArea, 1)) * 0.2
  );

  return {
    clusters: sorted,
    topClusters: sorted.slice(0, 3),
    analysis: {
      clusterCount: sorted.length,
      avgClusterSize: (validVisits.length / sorted.length).toFixed(1),
      maxRadius: Math.max(...sorted.map(c => c.radius)).toFixed(2),
      bestEfficiencyCluster: sorted[0] || null,
      worstEfficiencyCluster: sorted[sorted.length - 1] || null,
      avgTimeWindow: Math.round(
        sorted.reduce((sum, c) => sum + c.timeWindow.duration, 0) /
          Math.max(1, sorted.length)
      ),
      coverage: {
        area: totalArea.toFixed(1),
        concentration: concentration.toFixed(2)
      }
    }
  };
}

export default {
  identifyGeographicClusters,
  calculateHaversineDistance
};
