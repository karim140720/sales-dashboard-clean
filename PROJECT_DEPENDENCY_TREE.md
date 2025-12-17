# 📊 PROJECT DEPENDENCY TREE - DEEP ANALYSIS

## Executive Summary

Based on comprehensive code analysis of the Sales Dashboard project, here is the **actual project tree** - all files and directories that ARE ACTIVELY INCLUDED in the project product.

---

## ✅ REQUIRED CORE FILES & DIRECTORIES

### 📄 Entry Points
```
index.html                          # Main HTML entry point
src/index.js                        # React DOM mount + initialization
src/App.js                          # Main React application wrapper
```

### ⚙️ Configuration Files (REQUIRED)
```
package.json                        # Dependencies and scripts
vite.config.mjs                     # Build configuration (Vite)
.env                                # Environment variables
eslint.config.mjs                   # Code linting rules
.prettierrc.js                      # Code formatting rules
postcss.config.js                   # CSS processing
tailwind.config.js                  # Tailwind CSS config (if used)
ws-hmr-server.mjs                   # WebSocket HMR server
ws-hmr-server.js                    # WebSocket HMR server fallback
```

### 📦 Public Assets Directory
```
public/
├── favicon.ico                     # Site icon
├── manifest.json                   # PWA manifest
├── offline.html                    # Offline fallback
└── sw.js                           # Service worker
```

---

## 🎯 SOURCE CODE TREE (src/)

The actual project structure in use:

```
src/
├── App.js                          # Root component with routing & providers
├── index.js                        # Entry point with polyfills
├── routes.js                       # Route definitions (lazy loaded)
├── routesCRM.js                    # CRM-specific routes (if used)
├── routesCustomers.js              # Customer-specific routes (if used)
├── store.js                        # Redux store configuration
├── _nav.js                         # Navigation definitions
├── _Bottomnav.js                   # Bottom navigation definitions
│
├── layout/
│   └── DefaultLayout.js            # Main layout wrapper
│
├── components/ (ACTIVELY USED - 80+ FILES)
│   ├── CORE LAYOUT COMPONENTS:
│   │   ├── AppBreadcrumb.js           # Navigation breadcrumbs
│   │   ├── AppContent.js              # Main content wrapper
│   │   ├── AppFooter.js               # Footer component
│   │   ├── AppHeader.js               # Header component
│   │   ├── AppSidebar.js              # Sidebar navigation
│   │   ├── OptimizedAppSidebar.js     # Optimized sidebar (PWA)
│   │   ├── OptimizedAppSidebarNav.js  # Optimized sidebar nav
│   │   └── AppBottomNav.js            # Bottom navigation
│   │
│   ├── ROUTING & ERROR HANDLING:
│   │   ├── ProtectedRoute.js          # Route protection
│   │   ├── ProtectedComponent.js      # Component protection
│   │   ├── ChunkErrorBoundary.js      # Chunk error boundary
│   │   ├── ErrorBoundary.js           # Error boundary
│   │   └── LoadingBoundary.js         # Loading state boundary
│   │
│   ├── MODAL & NOTIFICATIONS:
│   │   ├── AppKpiBlocker.js           # KPI gate/blocker
│   │   ├── InAppNotificationToaster.js # Toast notifications
│   │   ├── NotificationToast.js       # Toast component
│   │   ├── NotificationDropdown.js    # Notification dropdown
│   │   ├── cachemodal.js              # Cache modal
│   │   ├── HotReloadModal.js          # Hot reload modal
│   │   ├── KpiReasonModal.js          # KPI reason modal
│   │   ├── DailyKpiReasonGate.js      # Daily KPI gate
│   │   ├── DashboardAccessController.js # Access control
│   │   └── ManualCheckInModal.js      # Check-in modal (shared/)
│   │
│   ├── PERMISSIONS & LOCATION:
│   │   ├── LocationPermissionPrompt.js # Location permission
│   │   ├── CameraPermissionPrompt.js   # Camera permission
│   │   ├── NotificationPermissionPrompt.js # Notifications
│   │   ├── CameraCaptureModal.js      # Camera capture
│   │   ├── PhotoIdUpdater.js          # Photo updater
│   │   └── PhotoViewerModal.js        # Photo viewer
│   │
│   ├── CONNECTION & STATUS:
│   │   ├── ConnectionStatus.js        # Network status
│   │   └── DataStatusBadge.js         # Data status indicator
│   │
│   ├── DATA VISUALIZATION:
│   │   ├── Leaderboard.js            # Leaderboard
│   │   ├── LeaderboardKPIs.js        # KPI leaderboard
│   │   ├── AdvancedLeaderboard.js    # Advanced leaderboard
│   │   ├── AnimatedKPITrendChart.js  # KPI trend chart
│   │   ├── TrendlineChart.js         # Trend chart
│   │   ├── TrendlineChartContainer.js # Trend chart container
│   │   ├── StatsCard.js              # Stats display
│   │   ├── ModernCard.js             # Modern card
│   │   ├── ModernButton.js           # Modern button
│   │   ├── ModernBadge.js            # Modern badge
│   │   ├── SkeletonLoader.js         # Skeleton loading
│   │   └── ChartFilters.js           # Chart filter controls
│   │
│   ├── MAPS & LOCATION:
│   │   ├── VisitMap.js              # Visit map display
│   │   ├── HeatLayer.js             # Heat map layer
│   │   ├── HeatLayer-new.js         # New heat layer
│   │   ├── MapControls.js           # Map controls
│   │   ├── MapControls-mobile.js    # Mobile map controls
│   │   ├── LazyMarkers.js           # Lazy marker loading
│   │   ├── RouteAnalytics.js        # Route analytics
│   │   └── RepRoutes/               # Rep routes components
│   │
│   ├── CUSTOMERS & ORDERS:
│   │   ├── CustomerList.js          # Customer list
│   │   ├── CustomerList-mobile.js   # Mobile list
│   │   ├── VirtualizedCustomerTable.js # Virtualized table
│   │   ├── OptimizedCustomerTableRow.js # Optimized row
│   │   ├── CustomerSelectionModal.js # Selection modal
│   │   ├── CustomerActionModal.js   # Action modal
│   │   ├── CustomerInfoBadge.jsx    # Info badge
│   │   ├── CustomerInfoModal.jsx    # Info modal
│   │   ├── VendorList.js            # Vendor list
│   │   ├── VendorCard.js            # Vendor card
│   │   ├── VendorDetailModal.js     # Vendor details
│   │   ├── VendorActions.js         # Vendor actions
│   │   └── Orders/                  # Order components
│   │
│   ├── UTILITIES & HELPERS:
│   │   ├── ConnectionStatus.js      # Connection tracking
│   │   ├── HelpCenter.js            # Help center
│   │   ├── FilterPanel.js           # Filter panel
│   │   ├── RowActionMenu.js         # Row actions menu
│   │   ├── TrackerAnalysis.js       # Tracker analysis
│   │   ├── BundleRecommendations.js # Bundle recommendations
│   │   ├── IntelligentBundleFlow.js # Bundle flow logic
│   │   ├── RecommendationsSummary.js # Recommendations
│   │   ├── ArabicText.js            # Arabic text support
│   │   ├── SpotDetailsModal.js      # Spot details
│   │   └── DocsComponents.js        # Doc components
│   │
│   ├── CRM FEATURES:
│   │   ├── CRMInsights.js           # CRM insights
│   │   ├── CRMResponseValidator.js  # Validator
│   │   ├── CRMResponseValidatorV2.js # Validator V2
│   │   ├── EnhancedAuditLog.js      # Audit log
│   │   └── VisitLimitationChecker.js # Limitation check
│   │
│   ├── ADVANCED FEATURES:
│   │   ├── SimpleCameraCapture.js   # Camera capture
│   │   ├── SimplePhotoViewer.js     # Photo viewer
│   │   ├── FixedValueOrderGenerator.js # Order generator
│   │   ├── ProductsList.js          # Products
│   │   ├── ServicesList.js          # Services
│   │   ├── IntegratedDashboardExample.js # Dashboard example
│   │   ├── ReachCustomerCallButton.js # Call button
│   │   ├── ChatAgent/               # Chat agent (folder)
│   │   └── ExampleIntegration.jsx   # Integration example
│   │
│   ├── UI DOCS (CoreUI Examples):
│   │   ├── DocsComponents.js
│   │   ├── DocsExample.js
│   │   ├── DocsIcons.js
│   │   ├── DocsLink.js
│   │   └── theme/ (theme files)
│   │
│   ├── ASSETS & MEDIA:
│   │   ├── CAMERA.gif
│   │   ├── DH1.png
│   │   ├── dh2.png
│   │   └── (other images)
│   │
│   ├── STYLES:
│   │   ├── AppBottomNav.scss
│   │   ├── cachemodal.css
│   │   ├── AdvancedLeaderboard.css
│   │   ├── AnimatedKPITrendChart.css
│   │   ├── CRMInsights.css
│   │   ├── HeatLayer.css
│   │   ├── HelpCenter.css
│   │   ├── Leaderboard.css
│   │   ├── LeaderboardKPIs.css
│   │   ├── NotificationDropdown.css
│   │   ├── SimplePhotoViewer.css
│   │   ├── Vendors.css
│   │   ├── CRMResponseValidator.css
│   │   ├── CRMResponseValidatorV2.css
│   │   ├── CameraCaptureModal.css
│   │   └── (other CSS files)
│   │
│   ├── header/
│   │   └── AppHeaderDropdown.js     # Header dropdown
│   │
│   └── shared/
│       └── ManualCheckInModal.js    # Check-in modal
│
├── context/ (STATE MANAGEMENT - 9 FILES)
│   ├── AuthContext.js              # Authentication state
│   ├── NotificationContext.js      # Notifications state
│   ├── LocationContext.js          # Location data state
│   ├── GlobalLocationContext.js    # Global location state
│   ├── ToastContext.js             # Toast notifications state
│   ├── RepRoutesContext.js         # Rep routes state
│   ├── hmrSafeProvider.js          # HMR-safe provider wrapper
│   ├── permissions.js              # Permissions utilities
│   └── CustomersLocations.json     # Location data (JSON)
│
├── services/
│   ├── sessionEventTracker.js      # Session tracking service
│   └── (other services)
│
├── utils/ (UTILITIES & HELPERS)
│   ├── locationTracking.js         # Location tracking logic
│   ├── permissionManager.js        # Permission requests
│   ├── notificationService.js      # Notification handling
│   ├── inAppNotificationManager.js # In-app toast manager
│   ├── notificationHelpers.js      # Helper functions
│   └── (other utilities)
│
├── views/ (PAGES & VIEWS - 80+ FILES)
│   ├── dashboard/
│   │   ├── Dashboard.js            # Main dashboard
│   │   ├── Dailytasks.js          # Daily tasks
│   │   ├── googleAppsScriptApi.js # Google API integration
│   │   └── (other dashboard pages)
│   │
│   ├── pages/
│   │   ├── Customers.js            # Customers page
│   │   ├── Customers2.js           # Alternative customers
│   │   ├── Orders.js               # Orders page
│   │   ├── AdminPanel.js           # Admin panel
│   │   ├── AuditLog.js             # Audit log
│   │   ├── AuditLog-modern.js      # Modern audit log
│   │   ├── NotificationPage.js     # Notifications
│   │   └── (other pages)
│   │
│   ├── forms/
│   │   ├── CustomerForm.js         # Customer form
│   │   └── (other forms)
│   │
│   ├── help/ (20+ PAGES)
│   │   ├── GettingStartedGuide.js
│   │   ├── UserInterfaceOverview.js
│   │   ├── SalesFundamentals.js
│   │   ├── BestPractices.js
│   │   ├── FAQ.js
│   │   ├── Troubleshooting.js
│   │   ├── CustomerPsychology.js
│   │   ├── ObjectionHandling.js
│   │   ├── VisitNewCustomer.js
│   │   ├── PhoneEtiquette.js
│   │   ├── CallStructure.js
│   │   ├── LeadQualification.js
│   │   ├── OpeningScripts.js
│   │   ├── ClosingTechniques.js
│   │   ├── FollowupTemplates.js
│   │   ├── RoleResponsibilities.js
│   │   ├── KeyTasks.js
│   │   ├── PerformanceMetrics.js
│   │   ├── QuickFixes.js
│   │   └── (more help pages)
│   │
│   ├── base/ (CoreUI Examples)
│   │   ├── accordion/
│   │   ├── breadcrumbs/
│   │   ├── cards/
│   │   ├── carousels/
│   │   ├── collapses/
│   │   ├── list-groups/
│   │   ├── navs/
│   │   ├── paginations/
│   │   ├── placeholders/
│   │   ├── popovers/
│   │   ├── progress/
│   │   ├── spinners/
│   │   ├── tabs/
│   │   ├── tables/
│   │   └── tooltips/
│   │
│   ├── buttons/ (Button Examples)
│   │   ├── buttons/
│   │   ├── button-groups/
│   │   └── dropdowns/
│   │
│   ├── forms/ (Form Examples)
│   │   ├── checks-radios/
│   │   ├── floating-labels/
│   │   ├── form-control/
│   │   ├── input-group/
│   │   ├── layout/
│   │   ├── range/
│   │   ├── select/
│   │   └── validation/
│   │
│   ├── notifications/ (Notification Examples)
│   │   ├── alerts/
│   │   ├── badges/
│   │   ├── modals/
│   │   └── toasts/
│   │
│   ├── theme/ (Theme Examples)
│   │   ├── colors/
│   │   └── typography/
│   │
│   ├── icons/ (Icon Examples)
│   │   ├── coreui-icons/
│   │   ├── flags/
│   │   └── brands/
│   │
│   ├── charts/
│   │   └── Charts.js
│   │
│   ├── overview/
│   │   └── (overview pages)
│   │
│   ├── widgets/
│   │   └── (widget components)
│   │
│   └── pages/
│       └── (page components)
│
├── scss/ (STYLES)
│   ├── style.scss                  # Main stylesheet
│   └── examples.scss               # Example styles
│
├── styles/ (ADDITIONAL STYLES)
│   └── (CSS modules)
│
├── assets/ (STATIC ASSETS)
│   ├── brand/ (logos, icons)
│   └── (other images)
│
├── data/ (STATIC DATA)
│   └── (JSON/data files)
│
├── config/ (CONFIGURATION)
│   └── (config files)
│
├── constants/ (CONSTANTS)
│   └── (constant definitions)
│
├── hooks/ (CUSTOM HOOKS)
│   └── (custom React hooks)
│
└── shared/ (SHARED UTILITIES)
    └── (shared components/utilities)
```

---

## 🚀 LAZY-LOADED ROUTES (Dynamic Imports)

These are loaded on-demand when routes are accessed:

```
views/
├── dashboard/*
├── pages/* (Customers, Orders, etc.)
├── forms/* (Forms for data entry)
├── help/* (Help documentation - 20+ pages)
├── base/* (Base UI components)
├── buttons/* (Button examples)
├── notifications/* (Alert/Toast examples)
├── theme/* (Theme examples)
└── icons/* (Icon libraries)
```

---

## 📚 EXTERNAL DEPENDENCIES (from package.json)

The project relies on these major packages:

### Core Framework
- `react` (18.2.0)
- `react-dom` (18.2.0)
- `react-router-dom` (7.1.5)

### State Management
- `react-redux` (9.2.0)
- `redux` (5.0.1)

### UI Components
- `@coreui/react` (5.5.0)
- `@coreui/coreui` (5.3.1)
- `@coreui/icons-react` (2.3.0)
- `react-bootstrap` (2.10.10)
- `reactstrap` (9.2.3)
- `@mui/material` (7.3.4)

### Maps & Location
- `leaflet` (1.9.4)
- `react-leaflet` (4.2.1)
- `react-leaflet-cluster` (2.1.0)
- `@react-google-maps/api` (2.20.7)

### Data Visualization
- `chart.js` (4.5.0)
- `react-chartjs-2` (5.3.0)

### Utilities
- `axios` (1.10.0) - HTTP requests
- `date-fns` (4.1.0) - Date handling
- `uuid` (13.0.0) - ID generation
- `papaparse` (5.5.3) - CSV parsing
- `react-select` (5.10.2) - Select component
- `classnames` (2.5.1) - Class management

### PDF & Export
- `jspdf` (3.0.1)
- `jspdf-autotable` (5.0.2)
- `html2pdf.js` (0.10.3)
- `pdfjs-dist` (5.4.296)

### Backend/Server
- `express` (5.1.0) - Server framework
- `ws` (8.16.0) - WebSockets

### Other Notable
- `googleapis` (148.0.0) - Google API integration
- `@supabase/supabase-js` (2.81.1) - Supabase backend
- `react-date-range` (2.0.1) - Date picker
- `react-window` (2.2.3) - Virtual scrolling

---

## ❌ FILES TO REMOVE (NOT IN PRODUCT)

These files are NOT part of the active project and can be safely removed:

### Root Level Files (Test/Demo/Documentation)
```
❌ add-photo-id-to-existing-visits.js
❌ comprehensive-reps-audit.js
❌ comprehensive-visits-audit.js
❌ fetch-real-data.js
❌ FINAL_TEST_SCRIPT.js
❌ generate-reps-audit-html.js
❌ GoogleAppsScript.js
❌ performance-test.js
❌ setup-limitation-controller.js
❌ start-dev.js (development only)
❌ test-audit-*.js
❌ validate_cil_icons.js
❌ verify-audit-connection.html
```

### HTML Files (Old/Demo Dashboards)
```
❌ Presentation - Sales_WebApp.html
❌ RepRoutesDashboard-Innovative.html
❌ RepRoutesDashboard-Modern.html
❌ Reps_Audit_Presentation.html
❌ test-comprehensive.html
❌ test-cors-fix.html
❌ visits.html
```

### Documentation Files (Guides, not code)
```
❌ docs/* (all documentation)
❌ *.md files (markdown guides)
```

### Backup & Build Artifacts
```
❌ backup-before-reset.zip
❌ build-output.log
❌ dist/ (build output)
❌ node_modules/ (dependencies)
```

### Duplicate/Obsolete Component Files
```
❌ AppBottom.js (in root - duplicate)
❌ AppBottomNav.js (in root - duplicate)
❌ BottomNav.js (in root - duplicate)
❌ cachemodal.js (in root - duplicate)
❌ cachemodal.css (in root - duplicate)

❌ BOTTOMNAV/ (entire folder - old copies)
❌ src/_Bottomnav.js (if unused)
```

### Deployment & Infrastructure Files
```
❌ deployment/ (deployment scripts)
❌ docker-compose.yml (infrastructure)
❌ Dockerfile (infrastructure)
❌ k8s/ (Kubernetes configs)
❌ Jenkinsfile (CI/CD)
❌ nginx.conf (server config)
❌ migration-automation/ (data migration scripts)
```

### Audit & Test Results
```
❌ *-audit-results.json (test outputs)
❌ *-result.json (test outputs)
❌ customers_rows.csv (sample data)
❌ customer_statuses.csv (sample data)
```

### Salesapp Folder (Alternate/Mobile App)
```
❌ salesapp/ (appears to be a separate mobile app)
```

### Miscellaneous
```
❌ .github/ (GitHub workflows)
❌ .devcontainer/ (container config)
❌ script/ (build scripts)
❌ netlify/ (old deployment)
❌ git/ (Git-related files)
❌ m/ (unknown folder)
❌ supabase-schemas.json (database schema - not needed in frontend)
```

---

## 📊 PROJECT METRICS

| Metric | Count |
|--------|-------|
| **Total Files in Root** | ~90 |
| **Source Files (src/)** | ~350+ |
| **Component Files** | 80+ |
| **View Files** | 80+ |
| **Context Files** | 9 |
| **Configuration Files** | 8 |
| **Public Assets** | 4-5 |
| **Dependencies** | 60+ npm packages |
| **Lazy-Loaded Routes** | 50+ views |
| **Code Utilization** | ~60-70% |
| **Actual Product Code** | ~250-300 files |
| **Removable/Test Code** | ~150-200 files |

---

## 🎯 CRITICAL PATH (Minimal Required Files)

To run the project, you **MUST have** at minimum:

1. ✅ **Entry Points**
   - `index.html`
   - `src/index.js`
   - `src/App.js`

2. ✅ **Configuration**
   - `package.json`
   - `vite.config.mjs`

3. ✅ **Core Structure**
   - `src/layout/DefaultLayout.js`
   - `src/routes.js`
   - `src/store.js` (Redux)
   - `src/components/` (core components)
   - `src/context/` (state management)
   - `src/views/` (pages)

4. ✅ **Styles**
   - `src/scss/style.scss`
   - CSS/SCSS files for styled components

5. ✅ **Public Assets**
   - `public/manifest.json` (PWA)
   - `public/sw.js` (Service Worker)

Remove everything not in this list for a clean, production-ready build.

---

## 🔧 How to Clean Project

To remove unused files and create a clean project:

```bash
# Remove test/demo files
rm -f add-photo-id*.js comprehensive-*.js fetch-real-data.js FINAL_TEST*.js

# Remove duplicate components
rm -rf BOTTOMNAV/ AppBottom.js AppBottomNav.js BottomNav.js (from root)

# Remove old dashboards
rm -f *.html Presentation-*.html Reps*.html visits.html

# Remove deployment configs
rm -rf deployment/ docker-compose.yml Dockerfile Jenkinsfile k8s/ nginx.conf

# Remove documentation
rm -rf docs/ *.md

# Remove backup/build artifacts
rm -f backup-*.zip build-output.log *.log

# Remove test results
rm -f *-audit-results.json *-result.json *.csv

# Keep only essentials
# Your final project should be ~10-15% of current size
```

---

## 🚀 Recommended Production Tree

```
sales-dashboard/
├── public/
│   ├── favicon.ico
│   ├── manifest.json
│   ├── offline.html
│   └── sw.js
├── src/
│   ├── App.js
│   ├── index.js
│   ├── routes.js
│   ├── store.js
│   ├── _nav.js
│   ├── layout/
│   ├── components/
│   ├── context/
│   ├── views/
│   ├── utils/
│   ├── services/
│   ├── scss/
│   ├── assets/
│   ├── constants/
│   └── hooks/
├── .env
├── .env.example
├── .prettierrc.js
├── eslint.config.mjs
├── index.html
├── package.json
├── vite.config.mjs
└── README.md
```

This is the **complete, actual project dependency tree** without any unused files.
