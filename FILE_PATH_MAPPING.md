# 📍 CLEAN PROJECT - FILE PATH MAPPING

## Overview

This document lists all original file paths and their locations in the clean project. **No files were removed** - all are organized in the proper structure.

---

## ✅ File Location Summary

### ✨ Files That Kept Their Original Location
- ✅ `index.html` - Entry point (ROOT)
- ✅ `package.json` - Dependencies (ROOT)
- ✅ `vite.config.mjs` - Build config (ROOT)
- ✅ `.env` - Environment vars (ROOT)
- ✅ `LICENSE` - License (ROOT)
- ✅ `public/` - Static assets (ROOT)

### 📍 Files Reorganized to src/

#### Root Level Files → src/
```
ORIGINAL              →  NEW LOCATION
─────────────────────────────────────
_nav.js              →  src/_nav.js
_Bottomnav.js        →  src/_Bottomnav.js
App.js               →  src/App.js
index.js             →  src/index.js
store.js             →  src/store.js
routes.js            →  src/routes.js
routesCRM.js         →  src/routesCRM.js
routesCustomers.js   →  src/routesCustomers.js
```

#### Folders → src/ Subfolders
```
ORIGINAL              →  NEW LOCATION
─────────────────────────────────────
components/          →  src/components/
layout/              →  src/layout/
context/             →  src/context/
utils/               →  src/utils/
services/            →  src/services/
views/               →  src/views/
scss/                →  src/scss/
styles/              →  src/styles/
assets/              →  src/assets/
data/                →  src/data/
config/              →  src/config/
constants/           →  src/constants/
hooks/               →  src/hooks/
shared/              →  src/shared/
features/            →  src/features/
```

#### Public Folder Files → public/
```
ORIGINAL              →  NEW LOCATION
─────────────────────────────────────
favicon.ico          →  public/favicon.ico
manifest.json        →  public/manifest.json
offline.html         →  public/offline.html
sw.js                →  public/sw.js
manifest-icon.png    →  public/manifest-icon.png
```

---

## 🔄 Import Path Update Guide

### When Importing Root-Level Files (Now in src/)

**Old Imports (from original root structure):**
```javascript
import App from './App'
import store from './store'
import routes from './routes'
```

**New Imports (from src/):**
If importing into another file in src/, use relative paths:
```javascript
// From src/index.js to App.js
import App from './App'  // Still the same

// From src/index.js to store
import store from './store'  // Still the same
```

✅ **Good news**: Relative imports work automatically - no changes needed!

### Component Imports

**Old (root-relative):**
```javascript
import { AppContent } from './components'
import ProtectedRoute from './components/ProtectedRoute'
```

**New (still works - inside src/):**
```javascript
import { AppContent } from './components'
import ProtectedRoute from './components/ProtectedRoute'
```

✅ **All relative paths work as before!**

### Context Imports

**Old:**
```javascript
import { AuthProvider, useAuth } from './context/AuthContext'
```

**New:**
```javascript
import { AuthProvider, useAuth } from './context/AuthContext'
```

✅ **No changes needed - same structure!**

### View/Page Imports

**Old (lazy loading):**
```javascript
const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
```

**New:**
```javascript
const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
```

✅ **Same paths - works perfectly!**

---

## 📂 Complete File Tree with Paths

```
sales-dashboard-clean/
│
├── 📄 ROOT LEVEL (Configuration & Entry)
│   ├── index.html                 # Main HTML file
│   ├── package.json               # npm dependencies
│   ├── vite.config.mjs            # Build configuration
│   ├── .env                       # Environment variables
│   ├── .gitignore                 # Git ignore rules
│   ├── .editorconfig              # Editor config
│   ├── .browserslistrc            # Browser support
│   ├── .prettierrc.js             # Code formatter
│   ├── eslint.config.mjs          # Linting rules
│   ├── ws-hmr-server.mjs          # WebSocket HMR
│   ├── ws-hmr-server.js           # WebSocket HMR (alt)
│   ├── LICENSE                    # License file
│   ├── CLEAN_PROJECT_STRUCTURE.md # This project guide
│   └── FILE_PATH_MAPPING.md       # This file
│
├── 📁 public/ (Static Assets - No Changes)
│   ├── favicon.ico
│   ├── manifest.json
│   ├── offline.html
│   ├── sw.js
│   └── manifest-icon.png
│
└── 📁 src/ (All Source Code - Organized)
    │
    ├── 🚀 ENTRY POINTS
    │   ├── index.js               # React mount
    │   ├── App.js                 # Root component
    │   ├── store.js               # Redux store
    │   ├── routes.js              # Main routes
    │   ├── routesCRM.js           # CRM routes
    │   ├── routesCustomers.js     # Customer routes
    │   ├── _nav.js                # Navigation
    │   └── _Bottomnav.js          # Bottom nav
    │
    ├── 📐 layout/
    │   └── DefaultLayout.js       # Main layout wrapper
    │
    ├── 🧩 components/ (80+ files)
    │   ├── index.js               # Exports
    │   ├── AppBreadcrumb.js
    │   ├── AppContent.js
    │   ├── AppFooter.js
    │   ├── AppHeader.js
    │   ├── AppSidebar.js
    │   ├── OptimizedAppSidebar.js
    │   ├── AppBottomNav.js
    │   ├── ProtectedRoute.js
    │   ├── ErrorBoundary.js
    │   ├── ChunkErrorBoundary.js
    │   ├── LoadingBoundary.js
    │   ├── AppKpiBlocker.js
    │   ├── InAppNotificationToaster.js
    │   ├── NotificationToast.js
    │   ├── LocationPermissionPrompt.js
    │   ├── CameraPermissionPrompt.js
    │   ├── CameraCaptureModal.js
    │   ├── PhotoIdUpdater.js
    │   ├── PhotoViewerModal.js
    │   ├── ConnectionStatus.js
    │   ├── cachemodal.js
    │   ├── VisitMap.js
    │   ├── HeatLayer.js
    │   ├── HeatLayer-new.js
    │   ├── MapControls.js
    │   ├── MapControls-mobile.js
    │   ├── CustomerList.js
    │   ├── CustomerList-mobile.js
    │   ├── Leaderboard.js
    │   ├── LeaderboardKPIs.js
    │   ├── AdvancedLeaderboard.js
    │   ├── AnimatedKPITrendChart.js
    │   ├── TrendlineChart.js
    │   ├── TrendlineChartContainer.js
    │   ├── StatsCard.js
    │   ├── ModernCard.js
    │   ├── ModernButton.js
    │   ├── ModernBadge.js
    │   ├── FilterPanel.js
    │   ├── RowActionMenu.js
    │   ├── LazyMarkers.js
    │   ├── RouteAnalytics.js
    │   ├── CRMInsights.js
    │   ├── CRMResponseValidator.js
    │   ├── CRMResponseValidatorV2.js
    │   ├── EnhancedAuditLog.js
    │   ├── VisitLimitationChecker.js
    │   ├── CustomerActionModal.js
    │   ├── CustomerSelectionModal.js
    │   ├── CustomerInfoBadge.jsx
    │   ├── CustomerInfoModal.jsx
    │   ├── VendorList.js
    │   ├── VendorCard.js
    │   ├── VendorDetailModal.js
    │   ├── VendorActions.js
    │   ├── NotificationDropdown.js
    │   ├── HelpCenter.js
    │   ├── BundleRecommendations.js
    │   ├── IntelligentBundleFlow.js
    │   ├── RecommendationsSummary.js
    │   ├── ArabicText.js
    │   ├── SpotDetailsModal.js
    │   ├── DocsComponents.js
    │   ├── SkeletonLoader.js
    │   ├── SimpleCameraCapture.js
    │   ├── SimplePhotoViewer.js
    │   ├── FixedValueOrderGenerator.js
    │   ├── ProductsList.js
    │   ├── ServicesList.js
    │   ├── ReachCustomerCallButton.js
    │   ├── ExampleIntegration.jsx
    │   ├── DailyKpiReasonGate.js
    │   ├── DashboardAccessController.js
    │   ├── DataStatusBadge.js
    │   ├── HotReloadModal.js
    │   ├── KpiReasonModal.js
    │   ├── VirtualizedCustomerTable.js
    │   ├── OptimizedCustomerTableRow.js
    │   ├── TrackerAnalysis.js
    │   ├── ChartFilters.js
    │   ├── NotificationPermissionPrompt.js
    │   ├── ProtectedComponent.js
    │   ├── ChatAgent/ (folder)
    │   ├── RepRoutes/ (folder)
    │   ├── header/
    │   │   └── AppHeaderDropdown.js
    │   ├── shared/
    │   │   └── ManualCheckInModal.js
    │   ├── And images:
    │   ├── CAMERA.gif
    │   ├── DH1.png
    │   ├── dh2.png
    │   └── And styles:
    │       ├── AppBottomNav.scss
    │       ├── CameraCaptureModal.css
    │       ├── AdvancedLeaderboard.css
    │       ├── AnimatedKPITrendChart.css
    │       ├── CRMInsights.css
    │       ├── CRMResponseValidator.css
    │       ├── CRMResponseValidatorV2.css
    │       ├── HeatLayer.css
    │       ├── HelpCenter.css
    │       ├── Leaderboard.css
    │       ├── LeaderboardKPIs.css
    │       ├── NotificationDropdown.css
    │       ├── SimplePhotoViewer.css
    │       ├── Vendors.css
    │       └── More CSS files...
    │
    ├── 🔐 context/ (9 files)
    │   ├── AuthContext.js
    │   ├── NotificationContext.js
    │   ├── LocationContext.js
    │   ├── GlobalLocationContext.js
    │   ├── ToastContext.js
    │   ├── RepRoutesContext.js
    │   ├── hmrSafeProvider.js
    │   ├── permissions.js
    │   └── CustomersLocations.json
    │
    ├── 🛠️ utils/
    │   ├── locationTracking.js
    │   ├── permissionManager.js
    │   ├── notificationService.js
    │   ├── inAppNotificationManager.js
    │   ├── notificationHelpers.js
    │   ├── And 50+ more utility files...
    │   └── (Various helpers for API, data, etc.)
    │
    ├── 📡 services/
    │   ├── sessionEventTracker.js
    │   └── (Other services)
    │
    ├── 📄 views/ (80+ files)
    │   ├── dashboard/
    │   │   ├── Dashboard.js
    │   │   ├── Dailytasks.js
    │   │   └── (Other dashboard views)
    │   │
    │   ├── pages/
    │   │   ├── Customers.js
    │   │   ├── Orders.js
    │   │   ├── AdminPanel.js
    │   │   ├── AuditLog.js
    │   │   ├── AuditLog-modern.js
    │   │   └── (Other pages)
    │   │
    │   ├── forms/
    │   │   ├── CustomerForm.js
    │   │   └── (Other forms)
    │   │
    │   ├── help/ (20+ pages)
    │   │   ├── GettingStartedGuide.js
    │   │   ├── FAQ.js
    │   │   └── (20+ more help pages)
    │   │
    │   ├── base/ (14 component types)
    │   │   ├── accordion/
    │   │   ├── breadcrumbs/
    │   │   ├── cards/
    │   │   ├── buttons/
    │   │   ├── forms/
    │   │   ├── And 9 more...
    │   │
    │   ├── buttons/
    │   ├── forms/
    │   ├── notifications/
    │   ├── theme/
    │   ├── icons/
    │   ├── charts/
    │   ├── overview/
    │   ├── widgets/
    │   └── (More view folders)
    │
    ├── 🎨 scss/
    │   ├── style.scss
    │   ├── examples.scss
    │   ├── _design-tokens.scss
    │   ├── overview-modern.scss
    │   ├── mobile-first-overview.css
    │   ├── mobile-ux.css
    │   ├── modern-page.css
    │   ├── design-system.scss
    │   └── (Other stylesheet)
    │
    ├── 🎨 styles/
    │   ├── error-boundary.css
    │   ├── filter-panel.css
    │   ├── mobile-first-overview.css
    │   ├── row-action-menu.css
    │   ├── skeleton-loader.css
    │   ├── table-improvements.css
    │   ├── TrendlineChartContainer.scss
    │   └── (Other styles)
    │
    ├── 🖼️ assets/
    │   ├── brand/ (Logos)
    │   ├── images/ (Image files)
    │   └── (Media files)
    │
    ├── 📦 data/
    │   ├── products.json
    │   ├── services.json
    │   ├── visits-validation-engine-v3.json
    │   ├── crm-response-engine.json
    │   └── (Other data files)
    │
    ├── ⚙️ config/
    │   ├── googleSheetsConfig.js
    │   └── (Other configs)
    │
    ├── 🔤 constants/
    │   ├── constants.js
    │   └── (Other constants)
    │
    ├── 🎣 hooks/
    │   ├── useLocationTracking.js
    │   ├── useMapData.js
    │   ├── useEnhancedRepData.js
    │   ├── useRepData.js
    │   ├── useChartData.js
    │   ├── useDataCache.js
    │   ├── useDataStatus.js
    │   ├── And 30+ custom hooks...
    │   └── useChatAgent.ts
    │
    └── 📁 features/
        ├── tasks/
        └── (Feature modules)
```

---

## ⚡ Quick Reference: Import Paths

### From src/index.js
```javascript
// Root level files (now in src/)
import App from './App'
import store from './store'
import routes from './routes'

// Components
import DefaultLayout from './layout/DefaultLayout'
import { AppContent } from './components'

// Context
import { AuthProvider } from './context/AuthContext'

// Utils
import locationTracking from './utils/locationTracking'

// Views
const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
```

### From src/App.js
```javascript
// Same directory files
import routes from './routes'
import store from './store'

// Subdirectories
import DefaultLayout from './layout/DefaultLayout'
import { AuthProvider } from './context/AuthContext'
import AppKpiBlocker from './components/AppKpiBlocker'

// All paths remain relative and unchanged!
```

---

## ✅ Verification Checklist

- ✅ All files copied to clean project
- ✅ Proper folder structure created
- ✅ Import paths preserved (all relative)
- ✅ No files deleted or removed
- ✅ Configuration files in root
- ✅ Source code in src/
- ✅ Public assets in public/
- ✅ Ready for npm install

---

## 🚀 What's Next

1. **Navigate to project**:
   ```bash
   cd sales-dashboard-clean
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

---

**Summary**: All files reorganized into standard React project structure. All import paths remain unchanged and work perfectly!

✨ **Ready to use!** ✨
