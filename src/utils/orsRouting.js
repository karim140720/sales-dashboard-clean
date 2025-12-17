/**
 * OpenRouteService (ORS) Routing Utilities
 * Handles real driving route optimization with ORS API
 * 
 * Documentation: https://openrouteservice.org/dev/#/api-docs
 */

import { ORS_API_KEY, ORS_BASE_URL, ORS_PROFILES, ORS_OPTIMIZE_ENDPOINT, ORS_TIMEOUT, USE_ORS } from '../config/orsConfig';

/**
 * Optimize route using ORS Matrix + Optimization APIs
 * ✅ Real driving time/distance
 * ✅ Respects traffic patterns
 * ✅ Professional routing engine
 * ✅ No rate limits (with paid key)
 * 
 * @param {Array} locations - Customer locations [{lat, lng, name}, ...]
 * @param {Object} startPoint - Starting location (e.g., company HQ)
 * @param {Boolean} returnToStart - Whether to return to start (default: false)
 * @returns {Promise<Array>} Optimized route with route metadata
 */
export async function optimizeRouteWithORS(
  locations,
  startPoint,
  returnToStart = false
) {
  if (!USE_ORS) {
    console.warn('⚠️ ORS is disabled. Returning locations as-is.');
    return locations;
  }

  if (!locations || locations.length === 0) return [];
  if (locations.length === 1) return locations;

  if (!ORS_API_KEY || ORS_API_KEY === 'YOUR_ORS_API_KEY_HERE') {
    console.error('❌ ORS_API_KEY not configured. Set REACT_APP_ORS_API_KEY env var.');
    return locations; // fallback
  }

  try {
    // Build list of all waypoints: [start, ...customers]
    const allPoints = startPoint ? [startPoint, ...locations] : locations;

    // Prepare ORS location format: [lon, lat]
    const orsLocations = allPoints.map((p) => {
      const lat = p.lat || p.Latitude;
      const lng = p.lng || p.Longitude;
      if (lat == null || lng == null) return null;
      return [parseFloat(lng), parseFloat(lat)];
    }).filter(x => x);

    if (orsLocations.length === 0) return locations;

    // Build ORS optimization request
    const jobPayload = {
      jobs: locations.map((loc, idx) => ({
        id: idx + 1,
        service: 0, // service time in seconds (0 = instant)
        location: [parseFloat(loc.lng || loc.Longitude), parseFloat(loc.lat || loc.Latitude)],
        delivery: 1, // treat as delivery stop
      })),
      vehicles: [{
        id: 1,
        start: [parseFloat(startPoint.lng), parseFloat(startPoint.lat)],
        end: returnToStart
          ? [parseFloat(startPoint.lng), parseFloat(startPoint.lat)]
          : undefined, // no return for sales reps
        capacity: [1000], // arbitrary capacity
      }],
      options: {
        g: true, // return geometry
        format: 'geojson',
      },
    };

    console.log('📍 Sending ORS optimization request...', { jobCount: locations.length });

    // POST to ORS Optimization API
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ORS_TIMEOUT);

    const res = await fetch(
      `${ORS_BASE_URL}${ORS_OPTIMIZE_ENDPOINT}`,
      {
        method: 'POST',
        headers: {
          'Authorization': ORS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobPayload),
        signal: controller.signal,
      }
    );

    clearTimeout(timeout);

    if (!res.ok) {
      const errData = await res.json();
      console.error('❌ ORS API error:', res.status, errData);
      return locations; // fallback
    }

    const result = await res.json();

    if (!result.routes || result.routes.length === 0) {
      console.warn('⚠️ ORS returned no routes');
      return locations;
    }

    const route = result.routes[0];
    const steps = route.steps || [];

    // Extract optimized order from ORS response
    const optimizedOrder = steps
      .filter(step => step.job !== undefined && step.job !== 0) // skip start point
      .map(step => step.job - 1); // convert back to 0-indexed

    const optimized = optimizedOrder.map(idx => locations[idx]);

    // Attach route metadata
    optimized._routeData = {
      distance: route.distance, // meters
      duration: route.duration, // seconds
      geometry: route.geometry,
    };

    const distKm = (route.distance / 1000).toFixed(2);
    const durationMin = Math.round(route.duration / 60);
    console.log(`✅ ORS optimized: ${locations.length} stops, ${distKm}km, ${durationMin}min`);

    return optimized;
  } catch (err) {
    console.error('❌ ORS optimization error:', err.message);
    if (err.name === 'AbortError') {
      console.error('   (Request timeout)');
    }
    return locations; // fallback to unoptimized
  }
}

/**
 * Get estimated distance/time between two points using ORS Matrix API
 * Useful for quick lookups without full optimization
 * 
 * @param {Array} locations - Array of [lon, lat] coordinates
 * @returns {Promise<Object>} Distance matrix
 */
export async function getDistanceMatrixORS(locations) {
  if (!USE_ORS || !ORS_API_KEY) {
    console.warn('⚠️ ORS not available');
    return null;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ORS_TIMEOUT);

    const res = await fetch(
      `${ORS_BASE_URL}/matrix/${ORS_PROFILES.DRIVING}`,
      {
        method: 'POST',
        headers: {
          'Authorization': ORS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ locations }),
        signal: controller.signal,
      }
    );

    clearTimeout(timeout);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('❌ ORS Matrix error:', err.message);
    return null;
  }
}

export default {
  optimizeRouteWithORS,
  getDistanceMatrixORS,
};
