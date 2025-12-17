/**
 * ORS Fleet Optimization
 * Advanced Vehicle Routing Problem (VRP) solver
 * Supports: multiple vehicles, time windows, capacities, skills, cost optimization
 * 
 * API: https://openrouteservice.org/dev/#/api-docs/v2/optimization
 * Based on: Vroom project (https://github.com/VROOM-Project/vroom)
 */

import { ORS_API_KEY, ORS_BASE_URL, ORS_TIMEOUT } from '../config/orsConfig';

/**
 * Create a fleet optimization job
 * Solves Vehicle Routing Problem with multiple constraints
 * 
 * @param {Object} config - Optimization configuration
 * @returns {Promise<Object>} Optimization result with routes for each vehicle
 */
export async function optimizeFleet(config) {
  const {
    vehicles = [],           // Fleet configuration
    jobs = [],              // Customer delivery/pickup jobs
    shipments = [],         // Pickups + deliveries (optional)
    startLocation = null,   // Depot/company location
    options = {},           // Additional ORS options
  } = config;

  if (!ORS_API_KEY || ORS_API_KEY === 'your_ors_api_key_here') {
    console.error('❌ ORS API key not configured');
    return null;
  }

  if (jobs.length === 0 && shipments.length === 0) {
    console.warn('⚠️ No jobs or shipments provided');
    return [];
  }

  try {
    // Build ORS optimization payload
    const payload = {
      vehicles: formatVehicles(vehicles, startLocation),
      jobs: formatJobs(jobs),
      shipments: formatShipments(shipments),
      options: {
        g: true, // include geometry
        format: 'geojson',
        ...options,
      },
    };

    console.log('📦 Sending fleet optimization request...');
    console.log(`   Vehicles: ${payload.vehicles.length}`);
    console.log(`   Jobs: ${payload.jobs.length}`);
    console.log(`   Shipments: ${payload.shipments.length}`);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ORS_TIMEOUT);

    const res = await fetch(`${ORS_BASE_URL}/optimization`, {
      method: 'POST',
      headers: {
        'Authorization': ORS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const errData = await res.json();
      console.error('❌ ORS optimization error:', res.status, errData);
      return null;
    }

    const result = await res.json();
    console.log(`✅ Optimization complete: ${result.routes?.length || 0} routes`);
    return processOptimizationResult(result);
  } catch (err) {
    console.error('❌ Fleet optimization failed:', err.message);
    return null;
  }
}

/**
 * Format vehicles for ORS API
 * Each vehicle has: id, start location, capacity, time window, skills
 */
function formatVehicles(vehicles, startLocation) {
  return vehicles.map((v, idx) => ({
    id: v.id || idx + 1,
    start: [v.startLng || startLocation?.lng || 46.5773151, v.startLat || startLocation?.lat || 24.7762228],
    end: [v.endLng || startLocation?.lng || 46.5773151, v.endLat || startLocation?.lat || 24.7762228],
    capacity: v.capacity || [100], // delivery units
    time_window: v.timeWindow || [0, 86400], // [start_sec, end_sec] - 24hrs default
    speed_factor: v.speedFactor || 1.0, // adjust for traffic, driver style
    max_tasks: v.maxTasks || 15, // max customers per vehicle
    skills: v.skills || [], // e.g. ['delivery', 'cash_collect']
    costs: {
      fixed: v.fixedCost || 0, // cost per route
      variable: v.variableCost || 1, // cost per km
      waiting: v.waitingCost || 0, // cost per hour waiting
    },
  }));
}

/**
 * Format jobs (simple deliveries or pickups)
 * Each job: location, time_window, duration, amount, skills
 */
function formatJobs(jobs) {
  return jobs.map((j, idx) => ({
    id: j.id || j.name || idx + 1,
    location: [parseFloat(j.lng || j.Longitude), parseFloat(j.lat || j.Latitude)],
    service: j.serviceDuration || 300, // service time in seconds (5 min default)
    amount: j.amount || [1], // units to deliver
    time_window: j.timeWindow || undefined, // e.g. [28800, 32400] = 8am-9am
    priority: j.priority || 0, // higher = more urgent
    skills: j.skills || [], // required vehicle skills
  }));
}

/**
 * Format shipments (pickup + delivery pairs)
 * Ensures pickup happens before delivery
 */
function formatShipments(shipments) {
  return shipments.map((s, idx) => ({
    id: s.id || idx + 1,
    pickup: {
      id: s.pickupId || `pickup_${idx}`,
      location: [parseFloat(s.pickupLng), parseFloat(s.pickupLat)],
      service: s.pickupDuration || 300,
      time_window: s.pickupTimeWindow || undefined,
    },
    delivery: {
      id: s.deliveryId || `delivery_${idx}`,
      location: [parseFloat(s.deliveryLng), parseFloat(s.deliveryLat)],
      service: s.deliveryDuration || 300,
      time_window: s.deliveryTimeWindow || undefined,
    },
    amount: s.amount || [1],
    skills: s.skills || [],
  }));
}

/**
 * Process ORS optimization result
 * Extract routes, stats, and unserved jobs
 */
function processOptimizationResult(result) {
  if (!result.routes) return { routes: [], summary: null, unserved: [] };

  const routes = result.routes.map((route, idx) => ({
    vehicleId: route.vehicle,
    stops: route.steps.map((step) => ({
      type: step.type, // 'start', 'job', 'pickup', 'delivery', 'end'
      jobId: step.job,
      location: step.location,
      arrival: step.arrival, // unix timestamp
      duration: step.duration, // cumulative time
      distance: step.distance, // cumulative distance
      load: step.load, // current vehicle load
    })),
    distance: route.distance, // total km
    duration: route.duration, // total seconds
    cost: route.cost,
  }));

  return {
    routes,
    summary: result.summary || {
      totalDistance: routes.reduce((sum, r) => sum + r.distance, 0),
      totalDuration: routes.reduce((sum, r) => sum + r.duration, 0),
      totalCost: routes.reduce((sum, r) => sum + r.cost, 0),
    },
    unserved: result.unserved || [],
  };
}

/**
 * Create a simple fleet for single-day scheduling
 * Helper function to quickly set up vehicles
 */
export function createFleet(numVehicles, startLocation, options = {}) {
  return Array.from({ length: numVehicles }, (_, i) => ({
    id: `Vehicle_${i + 1}`,
    startLat: startLocation.lat,
    startLng: startLocation.lng,
    endLat: startLocation.lat,
    endLng: startLocation.lng,
    capacity: options.capacity || [100],
    timeWindow: options.timeWindow || [0, 86400], // 24 hours
    maxTasks: options.maxTasks || 15,
    speedFactor: options.speedFactor || 1.0,
    fixedCost: options.fixedCost || 50, // e.g. daily vehicle cost
    variableCost: options.variableCost || 1, // per km
  }));
}

/**
 * Convert customers to ORS jobs
 * Helper to format customer data for optimization
 */
export function customersToJobs(customers) {
  return customers.map((c) => ({
    id: c.id || c['Customer ID'] || c.CustomerID,
    name: c.name || c['Customer Name'] || c.CustomerName,
    lat: c.lat || c.Latitude,
    lng: c.lng || c.Longitude,
    serviceDuration: 300, // 5 minutes per customer
    amount: [1], // 1 unit per delivery
    priority: c.grade === 'A' ? 2 : c.grade === 'B' ? 1 : 0,
    skills: c.skills || [],
  }));
}

export default {
  optimizeFleet,
  createFleet,
  customersToJobs,
};
