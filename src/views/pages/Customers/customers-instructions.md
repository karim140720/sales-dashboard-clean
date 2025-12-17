<!-- TODO: Investigate Customers page freezing and lack of caching. Locate main implementation and data fetching logic for optimization. -->

# Customers Page Architecture & Development Guidelines

## 🎯 Strategic Importance

The **Customers Page** is the **cornerstone of the sales management system**. It serves as the central hub for:
- Real-time customer proximity detection & check-ins
- Sales performance tracking & visit management
- Customer interaction history & recommendations
- Location-based targeting & bulk assignments
- Multi-language support (EN/AR) & responsive design

**Status**: Production-critical. Any changes must maintain 99.9% uptime and sub-100ms render times.

---

## 📋 Core Architecture Overview

### Main Component: `CustomersModern`
- **Responsibility**: Orchestrate all customer page functionality
- **Size**: ~1000+ LOC (intentionally complex)
- **Pattern**: Custom hooks + state management + memoization

---

## 🏗️ State Management Layers

### 1. **Custom Hook States** (Do NOT add to `Customers.js`)
Location: `/src/hooks/` or `/src/stores/`

- `useCheckInState()` → Manual check-in, nearby customers, interactions drawer
- `useRecommendationState()` → Daily recommendations, target assignments
- `useModalState()` → All modal open/close states
- `useTableState()` → Pagination, sorting, filtering, search
- `useOnlineOrderState()` → Order ID management, bundle orders

**Rule**: Extract any new state logic into a dedicated hook file.

### 2. **Component-Level State** (Allowed in main)
- Language toggle (`lang`)
- Location tracking (`userLocation`, `userLocationTrackingPoints`)
- Data fetching flags (`isLoading`, `isPending`)
- Mobile responsive state (`isMobile`, `expandedCardId`)

---

## 📊 Data Flow Architecture

```
API/Sheets → Fetch Data → Transform & Enrich
              ↓
          Memoized Maps (visitLookupMap, crmLookupMap)
              ↓
          sortedData → filteredData → pagedData
              ↓
          Render Row Components
```

### Memoization Strategy
All computations must use `React.useMemo` to prevent O(n²) re-renders:
- `sortedData` - Depends on: `tableData`, `sortConfig`
- `sortedDataWithDistance` - Depends on: `sortedData`, `userLocation`, visit stats
- `filteredData` - Depends on: `sortedDataWithDistance`, filters, search
- `pagedData` - Depends on: `filteredData`, `currentPage`

---

## 🎨 UI/UX Component Structure


### Required Subcomponents
| Component | Purpose | Location |
|-----------|---------|----------|
| `OptimizedCustomerTableRow.jsx` | Single row render (desktop) | `components/Customers/rows/` |
| `CustomerCard.jsx` | Mobile card layout | `components/Customers/cards/` |
| `ManualCheckInModal.jsx` | New customer check-in | `components/Customers/modals/` |
| `CustomerActionModal.jsx` | Unified check-in/call/visit | `components/Customers/modals/` |
| `RecommendationModal.jsx` | Daily recommendations | `components/Customers/modals/` |
| `InteractionsDrawer.jsx` | Customer history sidebar | `components/Customers/drawers/` |
| `FilterPanel.jsx` | Column & date filters | `components/Customers/filters/` |
| `DistanceModal.jsx` | Location confirmation | `components/Customers/modals/` |

**Note**: These components are organized within the existing `/src/components/Customers/` folder structure.


---

## ⚙️ Critical Functions Breakdown

### 📍 **Geolocation & Proximity Detection**
```
handleReachClick()
  → getUserLocation()
    → getCurrentLocation() [browser geolocation]
    → saveTodaysTargetToSheets()
      → processNearbyCustomers()
        → [Direct/Batch processing]
```

### ✅ **Check-In Flow**
```
handleCheckInClick() → CustomerActionModal
  → getCachedLocation() [cached promise]
  → [Distance validation from DistanceModal]
  → handlePictureCapture() [camera modal]
  → doSubmitCheckIn() [write to Sheets + Forms]
```

### 🎯 **Daily Recommendations**
```
handleGenerateRecommendations()
  → AI analysis (distance, visit frequency, seasonality)
  → saveTodaysTargetToSheets()
  → updateRecommendationState
```

---

## 📁 Folder Structure (Enforced)
```plaintext
src/
├── views/
│   └── pages/
│       └── Customers/
│           └── Customers.js ← MAIN ORCHESTRATOR (imports/hooks/components only)
├── components/
│   └── Customers/
│       ├── rows/
│       │   └── OptimizedCustomerTableRow.jsx
│       ├── cards/
│       │   └── CustomerCard.jsx
│       ├── modals/
│       │   ├── ManualCheckInModal.jsx
│       │   ├── CustomerActionModal.jsx
│       │   ├── RecommendationModal.jsx
│       │   └── DistanceModal.jsx
│       ├── drawers/
│       │   └── InteractionsDrawer.jsx
│       └── filters/
│           └── FilterPanel.jsx
├── hooks/
│   ├── useCheckInState.js
│   ├── useRecommendationState.js
│   ├── useModalState.js
│   ├── useTableState.js
│   └── useOnlineOrderState.js
├── services/
│   ├── customerService.js
│   └── locationService.js
└── constants/
    └── customerConstants.js
```

**Golden Rule**: 
- ✅ ADD new features → Create file in `/components/Customers/`
- ✅ ADD new state → Create hook in `/hooks/`
- ❌ NEVER modify `Customers.js` main file after initial setup

---

## 🚀 Performance Checklist

- [ ] All tables rows use `React.memo()` to prevent re-render
- [ ] Data fetches use `fetchInProgressRef` to avoid duplicates
- [ ] Location caching via `getLocationPromise.useRef()`
- [ ] Lookup maps (`visitLookupMap`) for O(1) access instead of `.filter()`
- [ ] `useTransition()` defers heavy computations
- [ ] Pagination limits render to `PAGE_SIZE` rows
- [ ] Mobile layout switches via media query (not state)
- [ ] Images lazy-loaded with intersection observer

---

## 🌐 Multi-Language Support

All text must use translation helper:
```javascript
const t = (en, ar) => lang === 'ar' ? ar : en;
// Usage: t('Check In', 'تسجيل دخول')
```

**Location**: `/src/constants/customerTranslations.js`

---

## 📝 Development Workflow

### When Adding a Feature:
1. Create modal/component in `/components/Customers/`
2. Create state hook in `/hooks/` if needed
3. Import & use in `Customers.js` main file only
4. **Never edit `Customers.js` implementation details**

### When Fixing a Bug:
1. Identify which hook/component owns the state
2. Fix in that isolated file
3. Test in isolation before integration

---

## 🔍 Debugging Resources

- **Data Flow Logs**: Check `React.useEffect` at end of main file
- **Memoization Issues**: React DevTools Profiler tab
- **Location Cache**: Inspect `getLocationPromise.useRef()`
- **Mobile Responsiveness**: Toggle `isMobile` state in DevTools
