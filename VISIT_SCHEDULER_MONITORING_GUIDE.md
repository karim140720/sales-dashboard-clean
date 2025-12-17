# 🗺️ Enhanced Visit Scheduler - Monitoring Dashboard & Google Maps Integration

## 🎯 Overview

The Visit Scheduler page now includes a powerful **Monitoring Dashboard** tab with seamless Google Maps integration. This enables users to:

- View daily routes in a beautiful monitoring dashboard
- Start navigation directly to Google Maps with all stops pre-configured
- See visit previews with customer information
- Optimize routes with one click

---

## ✨ New Features

### 1. **Dual Tab Navigation**
Two tabs at the top of the page:
- **Schedule Tab**: Original scheduling features (configure, auto-assign, generate schedules)
- **Monitoring Dashboard Tab**: New route monitoring and navigation interface

### 2. **Monitoring Dashboard View**
When you generate a schedule and switch to the "Monitoring Dashboard" tab:

```
Rep: Agent Name
├─ Monday (5 visits | ~12.5 km)
│  ├─ Customer A (Grade A)
│  ├─ Customer B (Grade B)
│  └─ [START ROUTE Button]
├─ Tuesday (3 visits | ~7.5 km)
│  └─ [START ROUTE Button]
└─ ... (for each day)
```

**Each day card displays:**
- Day name and total visits
- Estimated distance
- "START ROUTE" button (opens Google Maps)
- "View Map" button (shows map popup)
- Preview list of all customers for that day

### 3. **Google Maps Integration**

#### How it works:
1. Click **"START ROUTE"** or **"NAVIGATE"** button
2. Your browser opens Google Maps with:
   - **Origin**: Company HQ location (24.7762228, 46.5773151)
   - **Waypoints**: All customer locations (except the last one)
   - **Destination**: Last customer location
   - **Travel Mode**: Driving

3. Google Maps automatically calculates the optimal route and provides turn-by-turn directions

#### URL Example:
```
https://www.google.com/maps/dir/?api=1
&origin=24.7762228,46.5773151
&waypoints=24.75,46.72|24.72,46.60|24.78,46.62
&destination=24.70,46.58
&travelmode=driving
```

### 4. **Visual Route Information**
Each visit in the preview shows:
- **Visit Order** (#1, #2, #3, etc.)
- **Customer Name**
- **District**
- **Grade Color** (A=Red, B=Orange, C=Blue, D=Gray)
- **Estimated Distance** to next visit

---

## 🎨 User Interface

### Schedule Tab (Original + Enhanced)
```
┌─────────────────────────────────────────┐
│ ⬜ Configuration Panel          ⬜ Results Panel
│ ├─ Select Team Members        ├─ Auto-Assignment Stats
│ ├─ Grade Distribution         ├─ Schedule Statistics
│ ├─ Start Date                 └─ Export Buttons
│ ├─ Action Buttons
│ └─ Preview Summary
└─────────────────────────────────────────┘
│ Weekly Schedule
├─ Rep: Agent 1
│  ├─ Saturday (5 visits)
│  │  ├─ [View Map] [Navigate]  ← NEW Navigate Button
│  │  └─ #1 Customer A, #2 Customer B, ...
│  └─ Sunday (3 visits)
└─ Rep: Agent 2
```

### Monitoring Dashboard Tab (NEW)
```
┌─────────────────────────────────────────┐
│ 🗺️  Route Monitoring & Navigation
│ Click "Start Route" to navigate using Google Maps
├─────────────────────────────────────────┤
│ Rep: Agent 1                             │
│ ┌─────────────────────────────────────┐  │
│ │ Monday | 5 visits | ~12.5 km        │  │
│ │ [START ROUTE]                       │  │
│ │ Preview:                            │  │
│ │ ① Customer A - District 1 (Grade A) │  │
│ │ ② Customer B - District 2 (Grade B) │  │
│ │ ③ Customer C - District 3 (Grade C) │  │
│ │ [View Map]                          │  │
│ └─────────────────────────────────────┘  │
│ ┌─────────────────────────────────────┐  │
│ │ Tuesday | 3 visits | ~7.5 km        │  │
│ │ [START ROUTE]                       │  │
│ │ ... (and so on)                     │  │
│ └─────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

---

## 🚀 How to Use

### Step 1: Generate a Schedule
1. Go to **Schedule** tab
2. Select team members
3. Click **"Auto-Assign"** or **"Schedule (Current)"**
4. A schedule will be generated

### Step 2: View Monitoring Dashboard
1. Click **"Monitoring Dashboard"** tab
2. You'll see all reps and their daily routes

### Step 3: Start Navigation
**Option A: Quick Navigation**
- Click **"START ROUTE"** button for any day
- Google Maps opens with full route prepared
- Click "Directions" → "Driving" to see turn-by-turn instructions

**Option B: View Map Popup**
- Click **"View Map"** button
- A popup appears with an interactive map
- Shows your route visually before navigating

---

## 📊 Data Structure

### Schedule Format
```javascript
{
  "Agent 1": {
    "Saturday": [
      {
        "id": "cust1",
        "CustomerName": "Customer A",
        "District": "District 1",
        "Grade": "A",
        "Latitude": 24.75,
        "Longitude": 46.72
      },
      // ... more customers
    ],
    "Sunday": [
      // ...
    ]
  },
  "Agent 2": {
    // ...
  }
}
```

### Route Points (Internal)
```javascript
[
  {
    lat: 24.75,
    lng: 46.72,
    name: "Customer A"
  },
  {
    lat: 24.72,
    lng: 46.60,
    name: "Customer B"
  }
  // ...
]
```

---

## 🔧 Technical Implementation

### New Functions in `VisitScheduler.js`

#### `startGoogleMapsRoute(rep, day, dayVisits)`
- **Purpose**: Open Google Maps with pre-configured route
- **Parameters**:
  - `rep`: Representative name
  - `day`: Day name (Saturday, Sunday, etc.)
  - `dayVisits`: Array of customer objects for that day
- **Process**:
  1. Extracts lat/lng from customer data
  2. Builds Google Maps URL with waypoints
  3. Opens in new browser tab

#### State Management
```javascript
const [activeTab, setActiveTab] = useState('schedule'); // 'schedule' or 'monitoring'
```

### New UI Components

#### Tab Navigation
```jsx
<div className="tabs-navigation">
  <button className={`tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}>
    Schedule
  </button>
  <button className={`tab-btn ${activeTab === 'monitoring' ? 'active' : ''}`}>
    Monitoring Dashboard
  </button>
</div>
```

#### Monitoring Grid
```jsx
<div className="monitoring-grid">
  {/* Rep cards rendered here */}
</div>
```

---

## 🎨 Styling

### New CSS Classes

| Class | Purpose |
|-------|---------|
| `.tabs-navigation` | Tab button container |
| `.tab-btn` | Individual tab button |
| `.tab-btn.active` | Active tab styling |
| `.monitoring-view` | Main monitoring view container |
| `.monitoring-grid` | Grid layout for rep cards |
| `.rep-monitoring-card` | Individual rep card with gradient background |
| `.day-monitoring-card` | Day card with visit preview |
| `.day-monitor-header` | Day header with start route button |
| `.btn-start-route` | Google Maps navigation button |
| `.visit-preview` | Scrollable list of visits |
| `.visit-preview-item` | Individual visit item in preview |
| `.btn-google-maps` | Navigate button in schedule view |

### Color Scheme
- **Primary**: Gradient from `#667eea` to `#764ba2`
- **Success**: `#11998e` to `#38ef7d`
- **Grades**:
  - Grade A: `#ef4444` (Red)
  - Grade B: `#f97316` (Orange)
  - Grade C: `#3b82f6` (Blue)
  - Grade D: `#9ca3af` (Gray)

---

## 📱 Responsive Design

The monitoring dashboard is fully responsive:

- **Desktop (>768px)**: Multi-column grid layout
- **Tablet (768px)**: Flexible columns with 2-3 reps per row
- **Mobile (<768px)**: Single column, full-width cards with optimized buttons

---

## 🔗 API Integration

### Coordinate Extraction
The system extracts coordinates from multiple possible fields:
- `Latitude` & `Longitude`
- `lat` & `lng`
- `CustomerLocation` (parsed from "lat,lng" format)

### COMPANY_LOCATION
Configured in `src/config/companyConfig.js`:
```javascript
{
  lat: 24.7762228,
  lng: 46.5773151,
  name: 'Company HQ',
  city: 'Riyadh',
  country: 'Saudi Arabia'
}
```

---

## ⚠️ Error Handling

- **No valid coordinates**: Shows alert "No valid coordinates found for this route"
- **Empty schedule**: Shows empty state in monitoring dashboard
- **Multiple tabs**: Can switch between tabs without losing data

---

## 🎯 Features Highlight

| Feature | Benefit |
|---------|---------|
| **Dual Tabs** | Easy switching between planning and execution |
| **Google Maps Integration** | Real-time navigation with traffic |
| **Visual Preview** | Know exactly who to visit and when |
| **Distance Estimation** | Quick assessment of daily workload |
| **Grade Coloring** | Instant visual priority identification |
| **Responsive Design** | Works on all devices |
| **One-Click Navigation** | No manual route planning needed |

---

## 🚀 Usage Scenarios

### Scenario 1: Field Manager Planning Day
1. Generate schedule for Monday
2. Switch to Monitoring Dashboard
3. Review the day's route
4. Share the map with team via Google Maps link

### Scenario 2: On-the-Go Navigation
1. Pull up Monitoring Dashboard on mobile
2. Click "START ROUTE" for today's visits
3. Google Maps provides turn-by-turn directions
4. App automatically tracks visited customers

### Scenario 3: Route Optimization Review
1. Compare schedule view (optimal ordering)
2. Check monitoring dashboard (visual layout)
3. Confirm distance savings with map preview

---

## 📈 Performance Tips

- **Best for up to 20 customers/day** (Google Maps limit ~25 waypoints)
- **Coordinates should be valid** (within Riyadh: 24.4-25.0°N, 46.4-47.0°E)
- **Mobile navigation** works best with cellular connection

---

## 🔄 Future Enhancements

Potential features to add:
- [ ] Real-time GPS tracking integration
- [ ] Actual travel time calculation (Google Maps API)
- [ ] Traffic-aware routing
- [ ] Customer photo/signature capture
- [ ] Delivery proof attachment
- [ ] Route history & analytics
- [ ] Multi-language support (Arabic/English)
- [ ] Offline mode with cached maps

---

## 📞 Support

For issues or questions:
1. Check if coordinates are in Riyadh region
2. Verify all customers have latitude/longitude
3. Clear browser cache if styling seems off
4. Check browser console for error messages

---

**Version**: 1.0  
**Last Updated**: December 17, 2025  
**Compatibility**: React 18+, CoreUI 4+, Leaflet 1.9+
