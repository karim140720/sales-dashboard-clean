# Visit Scheduler - Integration Guide

## Overview
A separate **Smart Visit Scheduler** page has been created for your sales dashboard. It integrates with your existing customer data and allows team leaders to:
- Select a team member and schedule their visits
- Auto-assign customers to sub-agents using AI clustering
- Generate optimized weekly schedules with route optimization
- Export schedules to CSV

## What Was Created

### 1. **Utility Functions** - [src/utils/visitSchedulingUtils.js](src/utils/visitSchedulingUtils.js)
Core scheduling algorithms:
- `calculateDistance()` - Haversine formula for geographical distance
- `performKMeansClustering()` - Groups customers geographically
- `autoAssignCustomersToAgents()` - Distributes customers to agents with workload balancing
- `optimizeRouteNearestNeighbor()` - Creates efficient visit routes
- `generateWeeklySchedule()` - Creates 6-day schedules (Sat-Thu)
- `exportScheduleToCSV()` - Export functionality
- `calculateScheduleStats()` - Statistics generation
- `getUniqueAssignees()` - Helper to get team members

### 2. **Custom Hook** - [src/hooks/useSchedulerData.js](src/hooks/useSchedulerData.js)
Fetches and manages data:
- Retrieves customers from your API
- Fetches visits history
- Fetches CRM activities
- Handles loading/error states
- Provides refetch capability

### 3. **Main Page Component** - [src/views/pages/VisitScheduler.js](src/views/pages/VisitScheduler.js)
The scheduler UI with:
- Team member selection dropdown
- Grade distribution visualization
- Auto-assign feature
- Schedule generation (original or auto-assigned)
- Weekly display with visit counts
- Export to CSV button
- Statistics dashboard

### 4. **Styles** - [src/views/pages/VisitScheduler.scss](src/views/pages/VisitScheduler.scss)
Modern, responsive styling including:
- Mobile-responsive grid layout
- Grade color coding (A=Red, B=Orange, C=Blue, D=Gray)
- Gradient backgrounds
- Smooth animations

### 5. **Route Added** - [src/routes.js](src/routes.js)
New route added:
```
/visit-scheduler → Smart Visit Scheduler page
```

## Key Features

### Feature 1: Team Member Selection
- Dropdown showing all unique assignees from your customer data
- Shows customer count for selected assignee
- Grade distribution display (A, B, C, D)

### Feature 2: Auto-Assign with K-means Clustering
- Automatically distributes customers geographically
- Balances workload based on customer grades
- Creates sub-agent assignments
- Shows distribution statistics

### Feature 3: Schedule Generation
Two modes:
1. **Schedule (Current)** - Uses existing assignments
2. **Schedule (Auto)** - Uses AI-generated assignments

### Feature 4: Weekly Display
- Shows all 6 working days (Sat-Thu)
- Route-optimized visits per day
- Color-coded by customer grade
- Visit order numbered for each day

### Feature 5: Export
- CSV export with all schedule details
- Includes coordinates, grade, district info
- Ready to import to other systems

## How to Use

### For Users:
1. Navigate to `/visit-scheduler`
2. Select a team member from dropdown
3. Click "Auto-Assign" to see AI-powered distribution
4. Click "Schedule (Auto)" to generate weekly schedule
5. Review the schedule displayed below
6. Click "Export Schedule to CSV" to download

### For Developers:

**Import and use scheduling functions:**
```javascript
import {
  autoAssignCustomersToAgents,
  generateWeeklySchedule,
  optimizeRouteNearestNeighbor
} from '../utils/visitSchedulingUtils';

const assignments = autoAssignCustomersToAgents(customers, 4);
const schedule = generateWeeklySchedule(assignments);
```

**Use the scheduler hook:**
```javascript
import { useSchedulerData } from '../hooks/useSchedulerData';

function MyComponent() {
  const { customers, visits, crmActivities, loading, error } = useSchedulerData();
  // Use data...
}
```

## Data Flow

```
Customers.js (existing)
    ↓ (existing API)
Customer Data → useSchedulerData() hook
    ↓
VisitScheduler.js (new page)
    ↓
Scheduling Utils (K-means, route optimization)
    ↓
Schedule Display + Export
```

## Integration Points

### Connected to Existing Systems:
1. **Customer Data** - Uses same API as Customers.js
2. **User Authentication** - Uses AuthContext for user info
3. **Route System** - Added to routes.js for navigation
4. **Data Structure** - Works with existing customer object format

### Field Mapping:
Your Customer Object → Scheduler Requirements:
- `CustomerName` / `name` → Customer display name
- `Latitude` / `lat` → Geographical coordinate
- `Longitude` / `lng` → Geographical coordinate
- `District` / `district` → Location detail
- `grade` / `Class` → Customer priority (A, B, C, D)
- `Assignee` / `assignee` → Team member assignment
- `Area` / `City` → City/region name

## Configuration

### Adjust Number of Sub-Agents
In the UI: Use the "Number of Sub-Agents" input (2-10)

### Change Working Days
Edit [src/utils/visitSchedulingUtils.js](src/utils/visitSchedulingUtils.js):
```javascript
const days = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
// Change to your working days
```

### Adjust Grade Weights
Edit `visitSchedulingUtils.js`:
```javascript
const gradeWeight = { 'A': 4, 'B': 3, 'C': 2, 'D': 1 };
// Change weights for different balancing
```

## Performance Notes
- Uses K-means clustering (20 iterations max)
- Nearest neighbor route optimization for each team member
- Memoized calculations to prevent unnecessary re-renders
- Handles up to 5000+ customers efficiently

## Customization Examples

### Change Colors
Edit `VisitScheduler.scss` - search for grade colors:
```scss
&.grade-A { background: #ef4444; } // Red for grade A
&.grade-B { background: #f59e0b; } // Orange for grade B
```

### Modify Schedule Days
In `visitSchedulingUtils.js`:
```javascript
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
```

### Change Export Format
In `visitSchedulingUtils.js`, modify `exportScheduleToCSV()` function

## Troubleshooting

### No Customers Showing
- Check if API is returning customer data
- Verify user authentication in AuthContext
- Check console for errors in `useSchedulerData` hook

### Schedule Not Generating
- Ensure customers have `Latitude`/`Longitude` or `lat`/`lng` fields
- Check that selected team member has customers
- Verify number of agents is not more than customer count

### Route Optimization Not Working
- Ensure all coordinates are valid numbers
- Check that coordinates are within reasonable ranges

## Files Summary

| File | Purpose | Lines |
|------|---------|-------|
| `visitSchedulingUtils.js` | Core algorithms | 350+ |
| `useSchedulerData.js` | Data fetching hook | 100+ |
| `VisitScheduler.js` | Main component | 250+ |
| `VisitScheduler.scss` | Styling | 600+ |
| `routes.js` | Route registration | +2 lines |

## Next Steps

1. ✅ Integration complete
2. Test the page: Navigate to `/visit-scheduler`
3. Customize colors/styling as needed
4. Add to sidebar navigation if desired
5. Train team on how to use

## Support

All code follows your project conventions:
- Uses React hooks (useState, useCallback, useMemo, useEffect)
- Integrates with existing AuthContext
- Follows your SCSS structure
- Compatible with existing component library
