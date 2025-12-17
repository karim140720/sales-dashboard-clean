# 🎯 Visit Scheduler - Complete Workflow Guide

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Visit Scheduler Page                     │
│              (/visit-scheduler route)                        │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                                                       │  │
│  │  LEFT PANEL              RIGHT PANEL                 │  │
│  │  ─────────────           ────────────                 │  │
│  │  • Select Team      →    • Auto-Assign Stats         │  │
│  │  • Choose Agents    →    • Schedule Stats            │  │
│  │  • Set Date                • Export Button           │  │
│  │  • Grade Distribution      • Download CSV             │  │
│  │                                                       │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↓                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           Weekly Schedule Display                     │  │
│  │   Rep: Agent 1          Rep: Agent 2                  │  │
│  │  ┌─────────────┐      ┌─────────────┐               │  │
│  │  │ Saturday    │      │ Saturday    │ ...            │  │
│  │  │ 5 visits    │      │ 3 visits    │               │  │
│  │  ├─────────────┤      ├─────────────┤               │  │
│  │  │ #1 Customer │      │ #1 Customer │               │  │
│  │  │ District A  │      │ District B  │               │  │
│  │  │ Grade A     │      │ Grade C     │               │  │
│  │  └─────────────┘      └─────────────┘               │  │
│  │                                                       │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
         ↓ Uses
┌─────────────────────────────────────────────────────────────┐
│               useSchedulerData Hook                          │
│  • Fetches customers from API                               │
│  • Retrieves visits history                                 │
│  • Gets CRM activities                                      │
│  • Handles loading states                                   │
└─────────────────────────────────────────────────────────────┘
         ↓ Uses
┌─────────────────────────────────────────────────────────────┐
│           visitSchedulingUtils Functions                    │
│  • K-means clustering for geography                         │
│  • Workload balancing by grade                              │
│  • Route optimization (nearest neighbor)                    │
│  • Schedule generation (6-day cycle)                        │
│  • CSV export                                               │
└─────────────────────────────────────────────────────────────┘
```

## Step-by-Step Workflow

### 1️⃣ User Opens Visit Scheduler
```
URL: /visit-scheduler
Action: Component mounts → useSchedulerData hook runs → Fetches all customers
Result: Customer list loaded, assignee dropdown populated
```

### 2️⃣ Select Team Member
```
User selects: "Ahmed" from dropdown
Action: filteredCustomers = customers filtered by "Ahmed"
Result: Shows Ahmed's 45 customers with grade distribution
        A: 5 | B: 10 | C: 20 | D: 10
```

### 3️⃣ Configure Sub-Agents
```
User input: Number of Sub-Agents = 4
Action: Sets numAgents state to 4
Result: Ready to distribute Ahmed's customers to 4 sub-agents
```

### 4️⃣ Click Auto-Assign
```
Action: handleAutoAssign() called
        ↓
        performKMeansClustering(45 customers, 4 clusters)
        ↓
        K-means Algorithm:
        • Random centroids from customer locations
        • 20 iterations: assign customers to nearest centroid
        • Recalculate centroid positions
        ↓
        autoAssignCustomersToAgents() adds suggestedAgent field
        ↓
        Display distribution: 
        Agent 1: 12 customers (A:1, B:3, C:6, D:2)
        Agent 2: 11 customers (A:1, B:2, C:6, D:2)
        Agent 3: 11 customers (A:2, B:3, C:5, D:1)
        Agent 4: 11 customers (A:1, B:2, C:6, D:2)

Result: autoAssignments state populated with suggestions
```

### 5️⃣ Generate Schedule
```
User clicks: "Schedule (Auto)"
Action: handleGenerateSchedule('auto-assigned')
        ↓
        generateWeeklySchedule(autoAssignments, 'Assignee')
        ↓
        For each agent (Agent 1-4):
          • Group all their customers
          • Sort by grade priority (A→D)
          • Distribute across 6 days: Sat, Sun, Mon, Tue, Wed, Thu
          • Per day: optimize route with nearest neighbor
        ↓
        optimizeRouteNearestNeighbor algorithm:
        • Start with first customer
        • Find nearest unvisited customer
        • Add to route, mark as visited
        • Repeat until all visited

Result: schedule object created with full weekly plan
```

### 6️⃣ View Schedule
```
Display for each agent:
┌─ Agent 1 ─────────────────────┐
│ Saturday (2 visits)           │
│ ├─ #1 Customer A - Grade A    │
│ ├─ #2 Customer B - Grade C    │
│ Sunday (3 visits)             │
│ ├─ #1 Customer C - Grade B    │
│ ├─ #2 Customer D - Grade D    │
│ ├─ #3 Customer E - Grade A    │
│ ... (continues for all 6 days)
└───────────────────────────────┘

Stats shown:
• Total Reps: 4
• Total Visits: 45
• Avg per Rep: 11
```

### 7️⃣ Export to CSV
```
User clicks: "Export Schedule to CSV"
Action: exportScheduleToCSV(schedule, startDate)
        ↓
        CSV Format:
        Sales Rep,Day,Visit Order,Customer Name,District,Grade,Latitude,Longitude
        Agent 1,Saturday,1,Customer A,Downtown,A,24.7256,46.6753
        Agent 1,Saturday,2,Customer B,Suburbs,C,24.7300,46.6800
        ... (all 45 visits)

Result: File "sales_schedule_2024-12-21.csv" downloaded to user's computer
```

## Data Transformation Pipeline

```
Raw Customer Data
    ↓
    {
      CustomerName: "Ahmed Corp",
      Latitude: 24.7256,
      Longitude: 46.6753,
      District: "Downtown",
      grade: "A",
      Assignee: "Ahmed",
      Area: "Riyadh"
    }
    ↓
After Clustering
    ↓
    {
      ... (all above fields)
      suggestedAgent: "Agent 1",
      suggestedAgentNum: 1,
      assignmentCluster: 0,
      workloadScore: 4
    }
    ↓
After Route Optimization
    ↓
    {
      ... (all above fields)
      dayAssigned: "Saturday",
      visitOrder: 1,
      distanceFromPrevious: 2.3 // km (calculated on display)
    }
```

## Key Algorithms Explained

### K-Means Clustering
**Purpose**: Group customers geographically for efficient territory management

```
INPUT: 45 customers, 4 clusters needed

STEP 1: Initialize
  Randomly pick 4 customers as centroids
  Centroid 1: (24.70°N, 46.67°E)
  Centroid 2: (24.75°N, 46.70°E)
  Centroid 3: (24.65°N, 46.65°E)
  Centroid 4: (24.80°N, 46.75°E)

STEP 2: Assign (iterate up to 20 times)
  For each customer:
    Calculate distance to all 4 centroids
    Assign to nearest centroid
  
STEP 3: Recalculate
  Move each centroid to average position of its customers
  
STEP 4: Repeat STEP 2-3 until no changes OR 20 iterations

OUTPUT: Cluster assignments [0, 1, 2, 0, 1, 3, ...] for each customer
```

### Nearest Neighbor Route Optimization
**Purpose**: Minimize travel distance for daily visits

```
INPUT: [Customer A at (24.7, 46.6),
        Customer B at (24.8, 46.7),
        Customer C at (24.6, 46.5)]

ALGORITHM:
  route = [Start with Customer A]
  remaining = [B, C]
  
  While remaining has customers:
    current = last customer in route (A)
    Find nearest: B is 15km, C is 12km
    Add nearest (C) to route: [A, C]
    Remove C from remaining: [B]
    
    current = C
    Find nearest: B is 18km
    Add B to route: [A, C, B]
    remaining = []

OUTPUT: Optimized route [A → C → B] with ~27km total
        vs. random [A → B → C] with ~32km total
```

## Performance Characteristics

| Operation | Customers | Time | Notes |
|-----------|-----------|------|-------|
| Load data | 1000 | <1s | Parallel API calls |
| K-means clustering | 100 | <0.1s | 20 iterations |
| Route optimization | 50/day | <0.1s | Nearest neighbor |
| Generate 6-day schedule | 200 customers | <0.5s | All routes optimized |
| Export to CSV | 500 visits | <0.1s | String building |

## Error Handling

```javascript
// No coordinates
if (!customer.Latitude || !customer.Longitude) {
  SKIP: Filter out in data processing
}

// Invalid cluster count
if (numAgents >= customers.length) {
  FIX: Reduce to customers.length
}

// API failure
if (fetchCustomers() fails) {
  SHOW: "Failed to fetch customers" error message
  ALLOW: Manual retry via refetch button
}

// Empty selection
if (selectedAssignee is null and customers is []) {
  SHOW: "No customers selected" empty state
  SUGGEST: Select team member first
}
```

## Integration Points with Existing System

### 1. Authentication
```javascript
import { useAuth } from '../context/AuthContext'
const { user } = useAuth()
// Used to: Identify user for API calls
```

### 2. Customer Data
```javascript
Same API as Customers.js
BASE_URL: https://script.google.com/macros/d/1e2ioqQAKPbGhkVwYzN0g1QNZfLzQnOvJXu3-6Ck9qBs/usercache
Endpoint: getAllCustomers
```

### 3. Navigation
```javascript
import { useNavigate } from 'react-router-dom'
// Added route: /visit-scheduler
// Can navigate from Customers page
```

## Customization Checklist

- [ ] Test with your customer data
- [ ] Adjust grade weights if needed (visitSchedulingUtils.js)
- [ ] Change working days if not Sat-Thu (visitSchedulingUtils.js)
- [ ] Customize colors in VisitScheduler.scss
- [ ] Add navigation button to sidebar
- [ ] Update documentation with your business rules
- [ ] Train team on how to use
- [ ] Set up export process (CSV → your system)

## Troubleshooting Guide

| Issue | Cause | Solution |
|-------|-------|----------|
| No customers in dropdown | API not returning data | Check AuthContext, API keys |
| Clustering creates uneven groups | Random initialization | Re-run clustering or adjust iterations |
| Schedule shows same customer twice | Data duplication | Check customer data for duplicates |
| Export file is empty | No schedule generated | Generate schedule first |
| Coordinates out of range | Invalid lat/lng in data | Validate coordinates before use |

## Next Enhancement Ideas

1. **Drag & Drop** - Allow managers to manually adjust assignments
2. **Conflict Detection** - Warn if customer already visited today
3. **Drive Time API** - Replace distance calc with real driving times
4. **Historical Data** - Show average visit times per customer
5. **Territory Balance** - Visual heatmap showing workload distribution
6. **Notes** - Store schedule notes in database
7. **Mobile App** - Push schedule to field reps' phones
8. **Analytics** - Track which schedule variations work best
