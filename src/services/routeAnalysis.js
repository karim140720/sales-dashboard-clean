/**
 * Route Optimization & Efficiency Analysis
 * Analyzes visit sequence, identifies inefficient routing, backtracking, and wasted time
 */

import { calculateHaversineDistance } from './spatialAnalysis';

/**
 * Extract time from various date formats
 */
function extractTime(dateStr) {
  if (!dateStr) return '00:00';

  if (dateStr.includes(' ')) {
    const parts = dateStr.split(' ');
    if (parts[1]) return parts[1].substring(0, 5);
  }

  if (dateStr.includes('T')) {
    return dateStr.split('T')[1].substring(0, 5);
  }

  return '00:00';
}

/**
 * Parse date string
 */
function parseDate(dateStr) {
  if (!dateStr) return null;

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

  try {
    return new Date(dateStr);
  } catch (e) {
    return null;
  }
}

/**
 * Find cluster for a visit
 */
function findClusterForVisit(visit, clusters) {
  if (!visit.lat || !visit.lng || !clusters || clusters.length === 0) {
    return 'UNKNOWN';
  }

  for (const cluster of clusters) {
    const inCluster = cluster.visitIndices.some((idx, i) => {
      const clusterVisit = cluster.properties[i];
      return clusterVisit === visit.CustomerName;
    });

    if (inCluster) return cluster.name;
  }

  return 'UNASSIGNED';
}

/**
 * Calculate TSP-like optimal distance using nearest neighbor heuristic
 */
function calculateNearestNeighborTSP(visits) {
  const validVisits = visits.filter(
    v =>
      v.lat !== undefined &&
      v.lng !== undefined &&
      typeof v.lat === 'number' &&
      typeof v.lng === 'number'
  );

  if (validVisits.length <= 1) return 0;

  // Start from first visit
  let totalDistance = 0;
  const visited = new Set([0]);
  let current = 0;

  while (visited.size < validVisits.length) {
    let nearest = -1;
    let nearestDist = Infinity;

    for (let i = 0; i < validVisits.length; i++) {
      if (visited.has(i)) continue;

      const dist = calculateHaversineDistance(
        validVisits[current].lat,
        validVisits[current].lng,
        validVisits[i].lat,
        validVisits[i].lng
      );

      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = i;
      }
    }

    if (nearest !== -1) {
      totalDistance += nearestDist;
      visited.add(nearest);
      current = nearest;
    }
  }

  return totalDistance;
}

/**
 * Detect backtracking in route
 */
function detectBacktracks(routeSequence, clusters) {
  const backtracks = [];
  const clusterHistory = [];

  routeSequence.forEach((visit, i) => {
    if (i === 0) {
      clusterHistory.push(visit.clusterName);
      return;
    }

    const currentCluster = visit.clusterName;
    const prevCluster = routeSequence[i - 1].clusterName;

    // Check if returning to cluster seen before (not immediately)
    if (
      currentCluster !== prevCluster &&
      clusterHistory.includes(currentCluster) &&
      clusterHistory[clusterHistory.length - 1] !== currentCluster
    ) {
      backtracks.push({
        from: prevCluster,
        to: currentCluster,
        distance: visit.distanceFromPrevious,
        visitIndexFrom: i - 1,
        visitIndexTo: i,
        timeWasted: (visit.distanceFromPrevious / 30) * 60, // Assuming 30 km/h
        reason: `Returned to ${currentCluster} after visiting ${prevCluster}`
      });
    }

    clusterHistory.push(currentCluster);
  });

  return backtracks;
}

/**
 * Analyze route efficiency
 * @param {Array} visits - Array of visit objects
 * @param {Array} clusters - Array of cluster objects from spatial analysis
 * @param {string} agentEmail - Email of agent (optional)
 * @returns {Object} Route analysis result
 */
export function analyzeRouteEfficiency(visits, clusters = [], agentEmail = null) {
  // Filter and sort by date
  const validVisits = (visits || [])
    .filter(v => v.lat !== undefined && v.lng !== undefined)
    .sort((a, b) => {
      const dateA = parseDate(a.VisitDate);
      const dateB = parseDate(b.VisitDate);
      if (!dateA || !dateB) return 0;
      return dateA - dateB;
    });

  if (validVisits.length === 0) {
    return {
      routeSequence: [],
      efficiency: {
        totalDistance: 0,
        optimalDistance: 0,
        wastedDistance: 0,
        efficiencyRatio: 0,
        backtracks: [],
        totalBacktrackDistance: 0,
        totalTimeWasted: 0
      },
      analysis: { visitCount: 0 }
    };
  }

  // Build route sequence
  const routeSequence = [];
  let totalDistance = 0;

  for (let i = 0; i < validVisits.length; i++) {
    const current = validVisits[i];
    const prev = i > 0 ? validVisits[i - 1] : null;

    let distanceFromPrevious = 0;
    if (
      prev &&
      current.lat &&
      current.lng &&
      prev.lat &&
      prev.lng
    ) {
      distanceFromPrevious = calculateHaversineDistance(
        prev.lat,
        prev.lng,
        current.lat,
        current.lng
      );
      totalDistance += distanceFromPrevious;
    }

    routeSequence.push({
      visitIndex: i,
      customerName: current.CustomerName || `Visit ${i + 1}`,
      lat: current.lat,
      lng: current.lng,
      clusterName: findClusterForVisit(current, clusters),
      time: extractTime(current.VisitDate),
      distanceFromPrevious: distanceFromPrevious
    });
  }

  // Calculate optimal distance
  const optimalDistance = calculateNearestNeighborTSP(validVisits);

  // Detect backtracks
  const backtracks = detectBacktracks(routeSequence, clusters);

  // Calculate efficiency
  const wastedDistance = Math.max(
    0,
    totalDistance - optimalDistance
  );
  const efficiencyRatio = optimalDistance > 0 ? optimalDistance / totalDistance : 0;

  // Calculate time wasted
  const totalTimeWasted = backtracks.reduce((sum, b) => sum + b.timeWasted, 0);

  // Find longest gap
  let longestGap = { from: '', to: '', distance: 0 };
  routeSequence.forEach((visit, i) => {
    if (i > 0 && visit.distanceFromPrevious > longestGap.distance) {
      longestGap = {
        from: routeSequence[i - 1].customerName,
        to: visit.customerName,
        distance: visit.distanceFromPrevious
      };
    }
  });

  // Infer average speed
  const totalTimeHours =
    validVisits.length > 1
      ? (parseDate(validVisits[validVisits.length - 1].VisitDate) -
          parseDate(validVisits[0].VisitDate)) /
        (1000 * 60 * 60)
      : 1;
  const averageSpeed =
    totalTimeHours > 0 ? (totalDistance / totalTimeHours).toFixed(1) : 0;

  // Generate recommendations
  const recommendations = [];

  if (wastedDistance > 5) {
    recommendations.push({
      priority: 'HIGH',
      action: 'Reorder visits to reduce backtracking. Plan route before day starts.',
      expectedImprovement: {
        distanceSaved: wastedDistance,
        timeSaved: (wastedDistance / 30) * 60
      }
    });
  }

  if (longestGap.distance > 10) {
    recommendations.push({
      priority: 'MEDIUM',
      action: `Skip ${longestGap.to} on this day. Combine with nearby visits on another route.`,
      expectedImprovement: {
        distanceSaved: longestGap.distance / 2,
        timeSaved: (longestGap.distance / 30 / 2) * 60
      }
    });
  }

  return {
    routeSequence,
    efficiency: {
      totalDistance: totalDistance.toFixed(2),
      optimalDistance: optimalDistance.toFixed(2),
      wastedDistance: wastedDistance.toFixed(2),
      efficiencyRatio: efficiencyRatio.toFixed(2),
      backtracks,
      totalBacktrackDistance: backtracks.reduce((sum, b) => sum + b.distance, 0).toFixed(2),
      totalTimeWasted: Math.round(totalTimeWasted)
    },
    recommendations,
    analysis: {
      visitCount: validVisits.length,
      clusterCount: new Set(routeSequence.map(v => v.clusterName)).size,
      avgDistanceBetweenVisits: (totalDistance / Math.max(1, validVisits.length - 1)).toFixed(1),
      longestGap,
      averageSpeed
    }
  };
}

export default {
  analyzeRouteEfficiency
};
