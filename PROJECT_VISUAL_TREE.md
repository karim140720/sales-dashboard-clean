# 🎯 VISUAL PROJECT DEPENDENCY TREE

## Complete Architecture Map

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SALES DASHBOARD - COMPLETE STRUCTURE                     │
└─────────────────────────────────────────────────────────────────────────────┘

                                 ┌──────────────────┐
                                 │   index.html     │
                                 │ (Entry Point)    │
                                 └────────┬─────────┘
                                          │
                                          ▼
                        ┌─────────────────────────────────┐
                        │   src/index.js                  │
                        │ (React DOM Mount + Polyfills)   │
                        └────────────┬────────────────────┘
                                     │
                                     ▼
                        ┌─────────────────────────────────┐
                        │   src/App.js                    │
                        │ (Root React Component)          │
                        └────────┬────────────────────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              │                  │                  │
              ▼                  ▼                  ▼
    ┌──────────────────┐ ┌──────────────┐ ┌──────────────────┐
    │ src/store.js     │ │ src/routes.js│ │ Context          │
    │ (Redux)          │ │ (Routes)     │ │ Providers        │
    └──────────────────┘ └──────┬───────┘ └────────┬─────────┘
                                 │                  │
                    ┌────────────┘                  │
                    │                               │
                    ▼                               ▼
        ┌───────────────────────────────────────────────────┐
        │ AuthContext                                       │
        │ NotificationContext                               │
        │ LocationContext                                   │
        │ GlobalLocationContext                             │
        │ ToastContext                                      │
        │ RepRoutesContext                                  │
        └───────────┬──────────────────────────────────────┘
                    │
                    ▼
        ┌───────────────────────────────────────┐
        │ src/layout/DefaultLayout.js           │
        │ (Main Application Layout)             │
        └──────────────────┬────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
    ┌─────────────┐  ┌──────────────┐  ┌───────────────┐
    │AppHeader.js │  │ AppContent   │  │AppFooter.js   │
    │ + Dropdown  │  │ (Main Area)  │  │               │
    └─────────────┘  └──────┬───────┘  └───────────────┘
                            │
              ┌─────────────┼──────────────┐
              │             │              │
              ▼             ▼              ▼
        ┌───────────┐  ┌──────────┐  ┌──────────────┐
        │Sidebar    │  │Views/    │  │Bottom Nav    │
        │Navigation │  │Pages     │  │(Mobile Only) │
        └───────────┘  └──────┬───┘  └──────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
        ┌────────────┐  ┌─────────────┐  ┌──────────┐
        │ Dashboard  │  │ Customers   │  │ Orders   │
        │  Pages     │  │  Management │  │  Pages   │
        └────────────┘  └─────────────┘  └──────────┘
                              │
              ┌───────────────┴────────────┐
              │                            │
              ▼                            ▼
        ┌──────────────────┐       ┌──────────────────┐
        │ Data Tables:     │       │ Forms:           │
        │ ├─ CustomerList │       │ ├─ CustomerForm  │
        │ ├─ OrdersList    │       │ └─ Other Forms   │
        │ ├─ VendorList    │       └──────────────────┘
        │ └─ Virtualized   │
        │    Tables        │
        └──────────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                            SUPPORTING MODULES                               │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────┐
│        COMPONENTS (80+ FILES)        │
├──────────────────────────────────────┤
│ • Core Layout Components             │
│   ├─ AppSidebar                      │
│   ├─ AppHeader                       │
│   ├─ AppContent                      │
│   ├─ AppFooter                       │
│   └─ BottomNav                       │
│                                      │
│ • Modal & Dialogs                    │
│   ├─ AppKpiBlocker                   │
│   ├─ CacheModal                      │
│   ├─ CustomerActionModal             │
│   ├─ PhotoViewerModal                │
│   └─ SpotDetailsModal                │
│                                      │
│ • Error Handling                     │
│   ├─ ErrorBoundary                   │
│   ├─ ChunkErrorBoundary              │
│   └─ LoadingBoundary                 │
│                                      │
│ • Routing Protection                 │
│   ├─ ProtectedRoute                  │
│   ├─ ProtectedComponent              │
│   └─ DashboardAccessController       │
│                                      │
│ • Notifications                      │
│   ├─ InAppNotificationToaster        │
│   ├─ NotificationToast               │
│   ├─ NotificationDropdown            │
│   └─ NotificationPermissionPrompt    │
│                                      │
│ • Permissions & Location             │
│   ├─ LocationPermissionPrompt        │
│   ├─ CameraPermissionPrompt          │
│   ├─ CameraCaptureModal              │
│   ├─ SimplePhotoViewer               │
│   └─ PhotoIdUpdater                  │
│                                      │
│ • Maps & Tracking                    │
│   ├─ VisitMap                        │
│   ├─ HeatLayer                       │
│   ├─ MapControls                     │
│   ├─ LazyMarkers                     │
│   └─ RouteAnalytics                  │
│                                      │
│ • Data Display                       │
│   ├─ Leaderboard                     │
│   ├─ AnimatedKPITrendChart           │
│   ├─ TrendlineChart                  │
│   ├─ StatsCard                       │
│   └─ DataStatusBadge                 │
│                                      │
│ • Form Controls                      │
│   ├─ FilterPanel                     │
│   ├─ CustomerSelectionModal          │
│   ├─ CustomerInfoModal               │
│   └─ VendorDetailModal               │
│                                      │
│ • CRM Features                       │
│   ├─ CRMInsights                     │
│   ├─ CRMResponseValidator            │
│   ├─ EnhancedAuditLog                │
│   └─ VisitLimitationChecker          │
│                                      │
│ • Status & Connection                │
│   ├─ ConnectionStatus                │
│   ├─ DataStatusBadge                 │
│   └─ HotReloadModal                  │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│         CONTEXT (9 FILES)            │
├──────────────────────────────────────┤
│ • AuthContext.js                     │
│   └─ Manages authentication state    │
│                                      │
│ • LocationContext.js                 │
│   └─ Manages user location data      │
│                                      │
│ • GlobalLocationContext.js           │
│   └─ Global location tracking        │
│                                      │
│ • NotificationContext.js             │
│   └─ Manages notifications           │
│                                      │
│ • ToastContext.js                    │
│   └─ Toast notification management   │
│                                      │
│ • RepRoutesContext.js                │
│   └─ Rep route information           │
│                                      │
│ • Others                             │
│   └─ hmrSafeProvider, permissions    │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│      UTILITIES & SERVICES            │
├──────────────────────────────────────┤
│ Services:                            │
│ • sessionEventTracker.js             │
│   └─ Session and event tracking      │
│                                      │
│ Utilities:                           │
│ • locationTracking.js                │
│   └─ GPS location logic              │
│ • permissionManager.js               │
│   └─ Permission requests             │
│ • notificationService.js             │
│   └─ Notification handling           │
│ • inAppNotificationManager.js        │
│   └─ Toast manager                   │
│ • notificationHelpers.js             │
│   └─ Notification helpers            │
│ + Many more...                       │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│       VIEWS / PAGES (80+ FILES)      │
├──────────────────────────────────────┤
│ Dashboard:                           │
│ ├─ Dashboard.js (Main)               │
│ └─ Dailytasks.js                     │
│                                      │
│ Pages:                               │
│ ├─ Customers.js                      │
│ ├─ Orders.js                         │
│ ├─ AdminPanel.js                     │
│ ├─ AuditLog.js                       │
│ └─ NotificationPage.js               │
│                                      │
│ Forms:                               │
│ ├─ CustomerForm.js                   │
│ └─ Other forms...                    │
│                                      │
│ Help (20+ pages):                    │
│ ├─ GettingStartedGuide.js            │
│ ├─ FAQ.js                            │
│ ├─ CustomerPsychology.js             │
│ ├─ ObjectionHandling.js              │
│ ├─ OpeningScripts.js                 │
│ └─ 15+ more help pages               │
│                                      │
│ UI Component Examples:               │
│ ├─ base/ (14 component types)        │
│ ├─ buttons/ (Button examples)        │
│ ├─ forms/ (Form examples)            │
│ ├─ notifications/ (Alert examples)   │
│ ├─ theme/ (Theme showcase)           │
│ ├─ icons/ (Icon library)             │
│ └─ charts/ (Chart examples)          │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│      STYLING & ASSETS                │
├──────────────────────────────────────┤
│ Stylesheets:                         │
│ ├─ scss/style.scss (Main)            │
│ ├─ scss/examples.scss                │
│ └─ Component-specific CSS files      │
│                                      │
│ Static Assets:                       │
│ ├─ assets/brand/ (Logos)             │
│ ├─ assets/images/ (Images)           │
│ └─ public/ (PWA assets)              │
│                                      │
│ Data:                                │
│ ├─ Constants definitions             │
│ ├─ Static JSON files                 │
│ └─ Configuration files               │
└──────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                         EXTERNAL DEPENDENCIES                               │
└─────────────────────────────────────────────────────────────────────────────┘

React Ecosystem:              UI Frameworks:           Data & Maps:
├─ react 18.2.0              ├─ @coreui/react         ├─ leaflet 1.9.4
├─ react-dom 18.2.0          ├─ @coreui/icons         ├─ react-leaflet 4.2.1
├─ react-router-dom 7.1.5    ├─ @mui/material         ├─ leaflet.heat
├─ react-redux 9.2.0         ├─ react-bootstrap       ├─ openrouteservice-js
└─ redux 5.0.1               └─ reactstrap            └─ @react-google-maps/api

Utilities:                    Visualization:          Server:
├─ axios 1.10.0              ├─ chart.js 4.5.0        ├─ express 5.1.0
├─ date-fns 4.1.0            ├─ react-chartjs-2       └─ ws 8.16.0
├─ uuid 13.0.0               └─ Animated charts
├─ papaparse 5.5.3
└─ react-select 5.10.2       PDF & Export:
                             ├─ jspdf 3.0.1
                             ├─ html2pdf.js 0.10.3
                             └─ pdfjs-dist 5.4.296


┌─────────────────────────────────────────────────────────────────────────────┐
│                              FILE COUNT SUMMARY                              │
└─────────────────────────────────────────────────────────────────────────────┘

ACTIVE PRODUCT FILES:                   REMOVABLE FILES:
├─ Core Files              3            ├─ Test Files           ~30
├─ Configuration           8            ├─ Demo HTML            ~8
├─ Public Assets           4            ├─ Duplicate Components  5
├─ Components            80+            ├─ Old Folders          ~8
├─ Views/Pages           80+            ├─ Infrastructure      10+
├─ Context                9            ├─ Documentation       50+
├─ Utilities            10+            ├─ Data Artifacts      10+
├─ Services              3+            ├─ Build Artifacts      5+
├─ Styles              20+            └─ Miscellaneous        10+
├─ Assets              50+            
└─ Other               30+            TOTAL REMOVABLE: ~150-200
                                        
TOTAL ACTIVE: ~250-300                 

┌──────────────────────────────────────┐
│  Project Utilization: 56-67%         │
│  Cleanup Potential: -33-44%          │
└──────────────────────────────────────┘
```

---

## Data Flow Diagram

```
User Interaction (Browser)
         │
         ▼
    index.html
         │
         ▼
    src/index.js (Load Polyfills)
         │
         ▼
    src/App.js (Root Component)
         │
    ┌────┼────────────────────┐
    │    │                    │
    ▼    ▼                    ▼
 Routes Store          Context Providers
    │    │             ├─ Auth
    │    │             ├─ Location
    │    │             ├─ Notifications
    │    │             └─ Others
    │    │                    │
    └────┴────────────────────┘
         │
         ▼
  DefaultLayout.js
    │
    ├─ Header
    ├─ Sidebar  ──┐
    ├─ Content ──┼─ Route Handler
    ├─ Footer  ──┤
    └─ BottomNav─┘
         │
         ▼
   Components + Views
    │
    ├─ Page Component
    ├─ Modal Components
    ├─ Form Components
    └─ Data Components
    │
    ├─ Call Services
    ├─ Access Utils
    ├─ Use Hooks
    └─ Dispatch Actions
    │
    ▼
  External APIs
  ├─ Supabase (Backend)
  ├─ Google APIs
  ├─ Maps API
  └─ Other Services
```

---

## Component Hierarchy

```
<App>
  <Router>
    <AuthProvider>
      <NotificationProvider>
        <LocationProvider>
          <GlobalLocationProvider>
            <ToastProvider>
              <ErrorBoundary>
                <DefaultLayout>
                  <AppHeader>
                    <AppHeaderDropdown />
                  </AppHeader>
                  
                  <div className="body">
                    <OptimizedAppSidebar>
                      <SidebarNav />
                    </OptimizedAppSidebar>
                    
                    <AppContent>
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/customers" element={<Customers />} />
                        <Route path="/orders" element={<Orders />} />
                        <!-- 50+ more routes -->
                      </Routes>
                    </AppContent>
                  </div>
                  
                  <AppFooter />
                  
                  <AppBottomNav /> {/* Mobile only */}
                </DefaultLayout>
                
                <ConnectionStatus />
                <InAppNotificationToaster />
                <LocationPermissionPrompt />
                <ManualCheckInModal />
              </ErrorBoundary>
            </ToastProvider>
          </GlobalLocationProvider>
        </LocationProvider>
      </NotificationProvider>
    </AuthProvider>
  </Router>
</App>
```

---

This visual map shows the **complete, actual architecture** of the Sales Dashboard project!
