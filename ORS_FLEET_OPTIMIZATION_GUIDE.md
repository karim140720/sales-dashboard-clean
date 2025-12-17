# ORS Fleet Optimization Guide

## Overview

This implementation uses OpenRouteService's `/optimization` endpoint to solve **Vehicle Routing Problems (VRP)** with advanced constraints:

- ✅ **Multiple Vehicles** - optimize entire fleet
- ✅ **Time Windows** - respect customer availability (8am-5pm)
- ✅ **Capacities** - max deliveries per vehicle
- ✅ **Priorities** - high-grade customers first
- ✅ **Skills** - vehicle specialization (cash collect, delivery, etc.)
- ✅ **Costs** - minimize total fleet cost (not just distance)
- ✅ **Time-dependent routing** - traffic, peak hours

---

## File Structure

```
src/
├── utils/
│   ├── orsFleetOptimization.js       ← Fleet optimization logic
│   ├── orsRouting.js                 ← Single-route optimization
│   └── visitSchedulingUtils.js       ← Integration layer
├── config/
│   └── orsConfig.js                  ← ORS settings
└── components/
    └── FleetScheduler.js             ← UI component (optional)
```

---

## Quick Start Example

### 1. Simple Fleet Optimization

```javascript
import { optimizeFleet, createFleet, customersToJobs } from './utils/orsFleetOptimization';
import { COMPANY_LOCATION } from './config/companyConfig';

// Your customers
const customers = [
  { id: 1, name: 'Customer A', lat: 24.7, lng: 46.5, grade: 'A' },
  { id: 2, name: 'Customer B', lat: 24.8, lng: 46.6, grade: 'B' },
  // ... more customers
];

// Create 3-vehicle fleet
const vehicles = createFleet(3, COMPANY_LOCATION, {
  capacity: [50],        // max 50 deliveries per vehicle
  maxTasks: 15,          // max 15 customers per vehicle
  timeWindow: [0, 86400], // 24-hour window
});

// Convert customers to jobs
const jobs = customersToJobs(customers);

// Run optimization
const result = await optimizeFleet({
  vehicles,
  jobs,
  startLocation: COMPANY_LOCATION,
});

// Result: { routes: [...], summary: {...}, unserved: [...] }
result.routes.forEach(route => {
  console.log(`Vehicle ${route.vehicleId}:`);
  console.log(`  Distance: ${route.distance}m`);
  console.log(`  Duration: ${route.duration}s`);
  console.log(`  Stops: ${route.stops.length}`);
});
```

---

## Advanced Configuration

### Time Windows (Customer Availability)

```javascript
const jobs = [
  {
    id: 1,
    location: [46.5, 24.7],
    serviceDuration: 300,        // 5 minutes
    timeWindow: [28800, 32400],  // 8am-9am (seconds since midnight)
    priority: 2,                 // High priority (0-n)
  },
];
```

**Convert time to seconds:**
- 8am = 28,800 seconds
- 9am = 32,400 seconds
- 5pm = 61,200 seconds

### Vehicle Specialization (Skills)

```javascript
const vehicles = [
  {
    id: 'Van_1',
    skills: ['delivery'],        // standard delivery
  },
  {
    id: 'Truck_1',
    skills: ['bulk_delivery'],   // large items
  },
];

const jobs = [
  {
    id: 'order_1',
    skills: ['bulk_delivery'],   // requires truck
  },
];
```

### Cost Optimization

```javascript
const vehicle = {
  id: 'Vehicle_1',
  costs: {
    fixed: 100,       // $100 per day regardless
    variable: 0.5,    // $0.50 per km
    waiting: 10,      // $10 per hour waiting
  },
};
```

---

## Shipments (Pickup + Delivery)

For orders requiring pickup and delivery:

```javascript
const shipments = [
  {
    id: 'shipment_1',
    pickup: {
      location: [46.5, 24.7],
      serviceDuration: 300,
      timeWindow: [28800, 32400], // 8am-9am
    },
    delivery: {
      location: [46.6, 24.8],
      serviceDuration: 300,
      timeWindow: [32400, 36000], // 9am-10am (after pickup)
    },
    amount: [1],
  },
];

const result = await optimizeFleet({
  vehicles,
  shipments,
  startLocation: COMPANY_LOCATION,
});
```

---

## Integration with Visit Scheduler

```javascript
// In VisitScheduler.js
import { generateFleetOptimizedSchedule } from '../utils/visitSchedulingUtils';

const handleFleetOptimization = async () => {
  const result = await generateFleetOptimizedSchedule(
    filteredCustomers,
    numAgents,
    {
      capacity: [100],
      maxTasks: 15,
      timeWindow: [0, 86400],
      fixedCost: 50,
      variableCost: 1,
    }
  );

  console.log('Fleet routes:', result.routes);
  console.log('Unserved jobs:', result.unserved);
  setFleetSchedule(result);
};
```

---

## Response Format

```javascript
{
  routes: [
    {
      vehicleId: 1,
      distance: 45230,    // meters
      duration: 7200,     // seconds
      cost: 145.5,        // total cost
      stops: [
        {
          type: 'start',
          jobId: 0,
          arrival: 0,
          distance: 0,
          duration: 0,
          load: [50],
        },
        {
          type: 'job',
          jobId: 1,
          arrival: 1200,
          distance: 2340,
          duration: 1500,
          load: [49],
        },
        // ... more stops
      ],
    },
  ],
  summary: {
    totalDistance: 135690,  // all vehicles combined
    totalDuration: 21600,
    totalCost: 436.5,
  },
  unserved: [
    {
      id: 5,
      reason: 'time window unmet',
    },
  ],
}
```

---

## API Response Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Invalid request (malformed JSON, missing required field) |
| 401 | Unauthorized (invalid API key) |
| 429 | Rate limit exceeded (free tier: 40/min, 2500/day) |
| 500 | Server error |

---

## Troubleshooting

### "Unserved jobs"

Jobs may be unserved if:
- ❌ Time window conflicts (too tight for any vehicle)
- ❌ Capacity exceeded (all vehicles full)
- ❌ Skills mismatch (no vehicle has required skill)
- ❌ No feasible route found

**Solution:** Relax time windows, add vehicles, or increase capacity.

### "Route timeout"

If optimization takes >30 seconds:
- ❌ Too many customers (>100 per fleet)
- ❌ Complex time window constraints
- ❌ Network delay

**Solution:** Split into smaller fleets, use simpler constraints, or increase timeout.

### "Performance issues"

Optimization scales roughly O(n²):
- 10 customers: ~0.1 sec
- 50 customers: ~0.5 sec
- 100 customers: ~2 sec
- 200+ customers: may timeout

---

## Best Practices

1. **Set realistic time windows**
   - Avoid overly tight windows (e.g., 1-minute slots)
   - Use 1-2 hour windows for better feasibility

2. **Balance vehicles and capacity**
   - 15 customers per vehicle is typical
   - Adjust based on service duration

3. **Use priorities wisely**
   - Assign high priority (2+) to A/B grade customers
   - Let solver optimize rest

4. **Monitor costs**
   - Track fixed vs variable costs
   - Optimize for total fleet cost, not just distance

5. **Handle unserved jobs**
   - Plan additional vehicles if >5% unserved
   - Consider time window extensions

---

## ORS API Reference

Full documentation: https://openrouteservice.org/dev/#/api-docs/v2/optimization

Key endpoints:
- `POST /optimization` - Submit VRP job
- `GET /optimization/{job_id}` - Check status (async mode)
- `DELETE /optimization/{job_id}` - Cancel job

---

## Environment Setup

```bash
# .env
REACT_APP_ORS_API_KEY=your_key_here
```

Get key: https://openrouteservice.org/dev/#/signup

Pricing:
- **Free**: 40 requests/min, 2500/day
- **Paid**: starts at $20/month for unlimited

---

## Example: Multi-Day Fleet Schedule

```javascript
// Schedule optimization across 6 days
const dailySchedules = [];

for (let day = 0; day < 6; day++) {
  const dayCustomers = customers.filter(
    c => Math.floor(Math.random() * 6) === day
  );

  const result = await generateFleetOptimizedSchedule(
    dayCustomers,
    4, // 4 vehicles per day
    {
      timeWindow: [
        28800,  // 8am
        57600,  // 4pm (8 hour shift)
      ],
    }
  );

  dailySchedules.push({
    day: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'][day],
    routes: result.routes,
    stats: result.summary,
  });
}
```

---

## See Also

- [orsRouting.js](./src/utils/orsRouting.js) - Single-route optimization
- [orsConfig.js](./src/config/orsConfig.js) - Configuration
- [COMPANY_LOCATION](./src/config/companyConfig.js) - Company HQ coordinates
