# Complete Project File Tree & Architecture

## Project Overview
Sales Dashboard - React + FastAPI Backend
- Frontend: React 18 with Vite build tool
- Backend: FastAPI with PDF processing
- Database: Supabase/Google Sheets integration
- Styling: SCSS with responsive layout components
- State Management: Redux + React Context APIs
- Maps: Leaflet for location visualization
- PWA Support: Service Worker for offline functionality

---

## ROOT LEVEL FILES

### Core Configuration Files

**package.json**
- Purpose: Node.js project dependencies and scripts
- Key Scripts: 
  - `npm run dev` - Start Vite dev server
  - `npm run build` - Production build
  - `npm run lint` - ESLint validation
- Contains: React, Redux, Leaflet, Chart.js, Supabase, Axios, Google APIs, PDF libraries
- Important: Dual setup for both development and production builds

**vite.config.mjs**
- Purpose: Vite build configuration for optimized bundling
- Key Features:
  - Code splitting with vendor chunks (React, CoreUI, Charts, Maps, PDF)
  - terser minification with console removal
  - PWA plugin integration
  - HMR (Hot Module Replacement) support
  - Asset optimization and image handling
- Important: Chunk strategy prevents duplicate library instances

**index.html**
- Purpose: Main HTML entry point
- Contains: Meta tags, manifest link, favicon, root div for React mounting
- Important: No-cache headers for version control, viewport meta for mobile

**Dockerfile**
- Purpose: Frontend container image for production deployment
- Base: Node.js Alpine image
- Process: npm install → npm run build → serve dist folder
- Important: Multi-stage build not used (single stage)

**docker-compose.yml**
- Purpose: Orchestrate frontend and backend containers
- Services: frontend (Vite), backend (FastAPI/Uvicorn)
- Port Mapping: Frontend 3009, Backend 8000
- Important: Development environment setup

**Jenkinsfile**
- Purpose: CI/CD pipeline configuration
- Process: Build → Test → Deploy stages
- Important: Automated deployment to production

**nginx.conf & nginx.prod.conf**
- Purpose: Web server configuration for production
- Features: Gzip compression, caching, SSL/TLS setup
- Important: Reverse proxy for API calls, static asset serving

**eslint.config.mjs**
- Purpose: JavaScript code quality and style enforcement
- Rules: React best practices, hook dependencies, accessibility
- Important: Prevents common bugs and inconsistencies

**.prettierrc.js** (implied in dependencies)
- Purpose: Code formatting consistency
- Standard: 2-space indentation, single quotes

**ws-hmr-server.js / ws-hmr-server.mjs**
- Purpose: WebSocket Hot Module Reload server alternative to Vite's default HMR
- Important: Custom HMR implementation for development

**README_CLEAN_PROJECT.md**
- Purpose: Project documentation and setup guide

**SETUP_AND_TESTING_GUIDE.md**
- Purpose: Development environment setup instructions

---

## SRC/ FOLDER - Main Application Code

### **App.js**
- Purpose: Root component with routing and providers
- Key Features:
  - HashRouter for single-page app routing
  - Context providers: Auth, Notification, Location, GlobalLocation, Toast
  - Error boundaries and loading boundaries
  - Permission manager initialization
  - Session event tracking
  - Inactivity timeout (60 minutes)
  - Location permission prompts and tracking
  - Manual check-in modal
  - Connection status monitoring
  - KPI blocker component
- Important: All global providers wrap the entire app, handles auth state, location tracking, and inactivity logout

### **index.js**
- Purpose: Application bootstrap and entry point
- Key Features:
  - Redux store provider
  - Smart polyfill loading for IE11 compatibility
  - Safe reload guard to prevent infinite reload loops
  - Error tracking and recovery
  - Service worker registration
  - React root mounting
- Important: Must run before all other code, handles critical setup

### **routes.js**
- Purpose: Centralized route definitions using React.lazy for code splitting
- Routes Include:
  - Help center pages (Getting Started, UI Overview, Sales Fundamentals, etc.)
  - Dashboard pages (Dashboard, Daily Tasks, Customers, Orders)
  - Theme pages (Colors, Typography)
  - Base components showcase (Accordions, Breadcrumbs, Cards, etc.)
  - Form pages (Checks, Floating Labels, Form Controls)
  - Icon showcase
  - Notification pages
- Important: All routes use lazy loading for performance, protected with ProtectedRoute component

### **store.js**
- Purpose: Redux store configuration
- State:
  - `sidebarShow`: Boolean for sidebar visibility
  - `sidebarUnfoldable`: Boolean for sidebar collapse/expand
  - `theme`: 'light' or 'dark' theme selection
- Important: Legacy Redux implementation, reducer uses spread operator for immutability

---

## SRC/CONFIG/ - Configuration

**constants.js**
- Purpose: Application-wide constants
- Contains: API endpoints, sheet IDs, configuration values
- Important: Single source of truth for hardcoded values

**googleSheetsConfig.js**
- Purpose: Google Sheets integration configuration
- Contains: Sheet IDs, GIDs (grid IDs), headers mapping
- Important: Links to external data sources

---

## SRC/CONSTANTS/ - Application Constants

**map.js**
- Purpose: Map-related constants
- Contains: Default coordinates, zoom levels, marker icons config
- Important: Leaflet map configuration values

**permissions.js**
- Purpose: Permission level definitions
- Contains: User role-based permission mappings
- Important: Access control definitions

---

## SRC/CONTEXT/ - React Context (State Management)

**AuthContext.js** (336 lines)
- Purpose: Authentication and user management
- Key Functions:
  - `hashPassword()`: SHA-256 password hashing
  - `fallbackHash()`: Fallback hash for crypto API failures
  - User roles: admin, supervisor, manager, sales_agent, telesales
  - Login/Logout functionality
  - User cache management (5 min TTL)
  - Force logout on logout event
  - Login attempt rate limiting
- Exports: `useAuth()` hook, `AuthProvider` component
- Important: Handles user session, authentication state, role-based access

**LocationContext.js**
- Purpose: Location tracking context
- Provides: Current location state, location permissions
- Important: Used by location-dependent components

**GlobalLocationContext.js**
- Purpose: Global location state across app
- Features: Location tracking status, location errors
- Important: Separate from individual component location state

**NotificationContext.js**
- Purpose: Notification system state
- Features: Toast notifications, system messages
- Important: Used for user feedback

**ToastContext.js**
- Purpose: Toast notification management
- Features: Toast queue, success/error/info types
- Important: Lightweight notification system

**RepRoutesContext.js**
- Purpose: Sales rep routes and assignments
- Contains: Route data, visit tracking
- Important: Critical for field sales operations

**hmrSafeProvider.js**
- Purpose: Hot Module Reload safe context provider wrapper
- Features: Prevents context recreation during HMR
- Important: Development-only optimization

**permissions.js**
- Purpose: Permission management context
- Contains: Role-based permission definitions

**CustomersLocations.json**
- Purpose: Preconfigured customer location data
- Format: JSON with customer coordinates
- Important: Seed data for map visualization

---

## SRC/HOOKS/ - Custom React Hooks

**useChartData.js**
- Purpose: Fetch and format chart data
- Returns: Formatted data for Chart.js components
- Important: Data transformation for visual components

**useChatAgent.ts**
- Purpose: AI chat agent integration
- Features: Message sending, response handling
- Important: TypeScript implementation

**useCRMResponseEngine.js**
- Purpose: CRM response validation and processing
- Returns: Validated CRM data
- Important: Version 1 - check V2 for updates

**useCRMResponseEngine-v2.js**
- Purpose: Improved CRM response handling
- Features: Enhanced validation, error handling
- Important: Recommended over V1

**useDataCache.js**
- Purpose: Data caching with TTL
- Features: Cache hit/miss, expiration handling
- Important: Reduces API calls

**useDataStatus.js**
- Purpose: Track data loading/error states
- Returns: Loading, error, data states
- Important: For UI state management

**useEnhancedRepData.js**
- Purpose: Fetch and enhance sales rep data
- Features: Data enrichment, relationship mapping
- Important: Performance-optimized rep data fetching

**useGemini.ts**
- Purpose: Google Gemini AI integration
- Features: AI text generation, analysis
- Important: TypeScript implementation

**useLocationAwareValidation.js**
- Purpose: Validate data based on location context
- Features: Location-based business rules
- Important: Prevents invalid data for different locations

**useLocationTracking.js**
- Purpose: Real-time location tracking
- Features: Permission handling, update frequency control
- Important: Battery-optimized tracking

**useMapData.js**
- Purpose: Format data for map components
- Returns: Markers, layers, geographic data
- Important: Leaflet data preparation

**useOptimizedFiltering.js**
- Purpose: Efficient data filtering with memoization
- Features: Fast filtering on large datasets
- Important: Performance optimization for tables

**useRepData.js**
- Purpose: Basic sales rep data fetching
- Returns: Rep information, assignments
- Important: Foundation for rep-related features

**useTableOptimization.js**
- Purpose: Virtual scrolling and table optimization
- Features: Lazy rendering for large tables
- Important: Essential for customer lists with 1000+ rows

**useUrlNavigation.js**
- Purpose: URL-based state management
- Features: Sync component state with URL parameters
- Important: Enables bookmarkable app states

**useValidationAgent.js**
- Purpose: Data validation against business rules
- Features: Rule engine, error reporting
- Important: Ensures data quality

**useVirtualization.js**
- Purpose: Virtual window rendering
- Features: Render only visible items
- Important: Performance for large lists

**useVisitsValidation.js**
- Purpose: Validate customer visits
- Features: Location verification, timestamp validation
- Important: Fraud detection

---

## SRC/LAYOUT/ - Main Layout Components

**DefaultLayout.js** (127 lines)
- Purpose: Main app layout wrapper
- Components: AppHeader, AppSidebar, AppContent, AppFooter, AppBottomNav
- Features:
  - Sidebar width calculation (280px expanded, 60px collapsed)
  - CSS custom property synchronization
  - Auth guard - redirects to login if not authenticated
  - Performance tracking markers
  - Inactivity timeout handling
  - Theme detection
- Important: CRITICAL - All authenticated pages use this layout, width calculations must sync with sidebar

---

## SRC/COMPONENTS/ - Reusable UI Components

### Core Layout Components

**AppHeader.js** (174 lines)
- Purpose: Top navigation bar
- Features:
  - Logo/brand area
  - Navigation links
  - Theme toggle (light/dark)
  - Notifications dropdown
  - User profile dropdown
  - Sidebar toggle button
  - Mobile responsive hamburger menu
  - Background location service integration
- Important: Uses sidebar width variable, must match sidebar calculations

**AppSidebar.js** (117 lines)
- Purpose: Left sidebar navigation
- Features:
  - Navigation menu from `_nav.js`
  - Logo display
  - Sidebar collapse/expand
  - Smooth transition animations
  - Mobile overlay backdrop
  - Fixed positioning with z-index management
- Important: CRITICAL WIDTH - 280px expanded, 60px collapsed (must sync with DefaultLayout)

**AppSidebarNav.js**
- Purpose: Sidebar navigation items renderer
- Features: Recursive menu item rendering, active state highlighting, badge support
- Important: Parses navigation config and renders nav items

**AppContent.js**
- Purpose: Main content area wrapper
- Features: Route placeholder, padding/margin adjustments for sidebar
- Important: Flex container for route content

**AppFooter.js**
- Purpose: Bottom footer component
- Contains: Copyright, links, version info
- Important: Minimal footer

**AppBreadcrumb.js**
- Purpose: Breadcrumb navigation
- Features: Route-based breadcrumb generation
- Important: Navigation aid for users

### Data Display Components

**CustomerList.js** (105 lines)
- Purpose: Render customer list with filtering
- Features:
  - Search by name, city, district
  - Filter by visited/not-visited status
  - Memoized filtering for performance
  - List/grid view modes
  - Bulk selection
- Important: Reusable for multiple customer list views

**CustomerList-mobile.js**
- Purpose: Mobile-optimized customer list
- Features: Touch-friendly layout, larger touch targets
- Important: Auto-selected on mobile devices

**VirtualizedCustomerTable.js**
- Purpose: Large customer table with virtual scrolling
- Features: Render only visible rows, handles 10,000+ rows
- Important: Essential for performance on customer lists

**OptimizedCustomerTableRow.js**
- Purpose: Optimized table row component
- Features: Memoized to prevent unnecessary re-renders
- Important: Used by virtualized table

**VisitMap.js**
- Purpose: Leaflet map showing visit route
- Features: Polyline connecting visit points, markers with popups
- Data: `points`: [{lat, lng, label}]
- Important: Shows customer visit paths

**Leaderboard.js & LeaderboardKPIs.js** (CSS + JS)
- Purpose: Sales performance rankings
- Features: User rankings, KPI displays, score calculations
- Important: Motivational/competitive view of team performance

**AdvancedLeaderboard.js & AdvancedLeaderboard.css**
- Purpose: Enhanced leaderboard with more metrics
- Features: Multiple KPI columns, sorting, filtering
- Important: Detailed performance analysis

**HeatLayer.js & HeatLayer-new.js & HeatLayer.css**
- Purpose: Geographic heat map visualization
- Features: Density visualization of customer locations
- Important: Identifies sales hotspots and coverage gaps

### Modal & Dialog Components

**CustomerInfoModal.jsx**
- Purpose: Display detailed customer information
- Features: Contact info, order history, notes
- Important: Quick customer view without navigation

**CustomerActionModal.js**
- Purpose: Perform actions on customer (call, SMS, visit)
- Features: Action selection, history tracking
- Important: Common customer interactions

**CustomerSelectionModal.js**
- Purpose: Search and select customers
- Features: Search, filter, multi-select
- Important: Used in bulk operations

**SpotDetailsModal.js**
- Purpose: Show location/spot details
- Features: Address, coordinates, metadata
- Important: Location information dialog

**VendorDetailModal.js**
- Purpose: Display vendor information
- Features: Vendor profile, contact, services
- Important: Vendor information dialog

**PhotoViewerModal.js**
- Purpose: Full-screen photo viewer
- Features: Lightbox display, swipe navigation
- Important: Photo management

**KpiReasonModal.js**
- Purpose: Explain KPI values
- Features: Show reason for KPI, historical context
- Important: Educational tool for KPIs

**ManualCheckInModal.jsx** (in shared/)
- Purpose: Manual customer visit check-in
- Features: Date/time picker, notes
- Important: Fallback for location-based check-in

### Camera & Media Components

**CameraCaptureModal.js & CameraCaptureModal.css**
- Purpose: Capture photo from device camera
- Features: Live camera preview, snapshot capture
- Important: Customer photo collection

**SimpleCameraCapture.js**
- Purpose: Simple camera capture (no modal)
- Features: Basic photo capture functionality
- Important: Lightweight alternative

**PhotoIdUpdater.js**
- Purpose: Update customer photo ID
- Features: File upload, image validation
- Important: Customer photo management

**SimplePhotoViewer.js & SimplePhotoViewer.css**
- Purpose: Basic image viewer
- Features: Display photo, rotate, zoom
- Important: Lightweight photo display

### Permission & Location Components

**LocationPermissionPrompt.js**
- Purpose: Request location permissions
- Features: Permission request dialog, explanation
- Important: Required for location tracking

**CameraPermissionPrompt.js**
- Purpose: Request camera permissions
- Features: Permission request for photo capture
- Important: Required for camera features

**NotificationPermissionPrompt.js**
- Purpose: Request notification permissions
- Features: Push notification permission request
- Important: For mobile notifications

### Status & Monitoring Components

**ConnectionStatus.js**
- Purpose: Display online/offline status
- Features: Connection indicator, reconnection handling
- Important: User awareness of connectivity issues

**DataStatusBadge.js**
- Purpose: Show data freshness status
- Features: Last sync time, data age indicator
- Important: Data currency feedback

**AppKpiBlocker.js**
- Purpose: Block access if KPIs not met
- Features: Modal blocking, KPI requirements
- Important: Access control based on performance

**DailyKpiReasonGate.js**
- Purpose: Gate access to features based on daily KPI
- Features: Reason requirement, KPI validation
- Important: Incentive mechanism

**VisitLimitationChecker.js**
- Purpose: Check visit limits and restrictions
- Features: Remaining visits calculation, warnings
- Important: Visit quota management

### Notification & Toast Components

**NotificationDropdown.js & NotificationDropdown.css**
- Purpose: Notification center in header
- Features: Notification list, mark as read, clear
- Important: Central notification access point

**NotificationToast.js**
- Purpose: Toast notification display
- Features: Auto-dismiss, action buttons
- Important: Lightweight notifications

**InAppNotificationToaster.js**
- Purpose: In-app notification system
- Features: Queue management, animation
- Important: System-wide notifications

### Chart & Analytics Components

**AnimatedKPITrendChart.js & AnimatedKPITrendChart.css**
- Purpose: Animated KPI trend visualization
- Features: Line chart animation, tooltip
- Important: Visual KPI progression

**TrendlineChart.js & TrendlineChartContainer.js**
- Purpose: Trendline chart with data
- Features: Multiple series support, legend
- Important: Time-series visualization

**CRMInsights.js & CRMInsights.css**
- Purpose: CRM data insights panel
- Features: Summary statistics, insights
- Important: CRM performance overview

### Validation & Analysis Components

**CRMResponseValidator.js & CRMResponseValidator.css**
- Purpose: Validate CRM response data
- Features: Schema validation, error highlighting
- Important: Data quality assurance

**CRMResponseValidatorV2.js & CRMResponseValidatorV2.css**
- Purpose: Improved CRM validation
- Features: Enhanced rules, better UX
- Important: Use instead of V1

**ValidationAgent.js** (reference to service)
- Purpose: Validate data against rules
- Important: Linked to service version

**EnhancedAuditLog.js**
- Purpose: Audit trail display
- Features: Timestamp, user, action, details
- Important: Compliance and debugging

**RouteAnalytics.js**
- Purpose: Route efficiency analysis
- Features: Distance, time, optimization suggestions
- Important: Route optimization insights

**TrackerAnalysis.js**
- Purpose: Location tracker analysis
- Features: Movement pattern analysis
- Important: Geolocation insights

### Product & Service Components

**ProductsList.js**
- Purpose: Display available products
- Features: Product list, pricing, filters
- Important: Product catalog display

**ServicesList.js**
- Purpose: Display available services
- Features: Service list, descriptions
- Important: Service catalog display

**BundleRecommendations.js**
- Purpose: Recommend product bundles
- Features: Smart recommendations, savings calc
- Important: Sales optimization

**RecommendationsSummary.js**
- Purpose: Summary of recommendations
- Features: List of recommended bundles
- Important: Recommendation overview

**FixedValueOrderGenerator.js**
- Purpose: Generate orders with fixed values
- Features: Order template system
- Important: Quick order creation

### Vendor Components

**VendorList.js**
- Purpose: Display list of vendors
- Features: Vendor filtering, search
- Important: Vendor management

**VendorCard.js**
- Purpose: Vendor information card
- Features: Summary display, action buttons
- Important: Vendor preview

**VendorActions.js**
- Purpose: Actions available for vendors
- Features: Call, visit, message
- Important: Vendor interaction

**Vendors.css**
- Purpose: Styling for vendor components
- Contains: Layout, cards, responsive styles
- Important: Vendor section styling

### Chat & Help Components

**ChatAgent/** (folder)
- Purpose: AI chat agent interface
- Features: Chat UI, message history
- Important: AI assistant integration

**HelpCenter.js & HelpCenter.css**
- Purpose: Help and documentation center
- Features: Search, categories, articles
- Important: In-app help system

**DocsComponents.js**
- Purpose: Documentation component showcase
- Important: Dev reference

**DocsExample.js, DocsIcons.js, DocsLink.js**
- Purpose: Documentation examples and helpers
- Important: Dev reference

### UI Building Blocks

**ModernBadge.js**
- Purpose: Modern badge component
- Features: Status badges, labels
- Important: Modern UI element

**ModernButton.js**
- Purpose: Modern button component
- Features: Various states, sizes
- Important: Modern UI element

**ModernCard.js**
- Purpose: Modern card component
- Features: Elevation, padding, shadow
- Important: Modern UI element

**StatsCard.js**
- Purpose: Statistics display card
- Features: Value, label, trend
- Important: KPI display component

**CustomerInfoBadge.jsx**
- Purpose: Small customer info badge
- Features: Avatar, name, status
- Important: Quick customer reference

**DataStatusBadge.js**
- Purpose: Data synchronization status badge
- Important: Sync status indicator

### Specialized Components

**FilterPanel.js**
- Purpose: Advanced filtering interface
- Features: Multiple filters, presets
- Important: Data filtering

**ChartFilters.js**
- Purpose: Chart-specific filters
- Features: Date range, metrics selection
- Important: Chart customization

**MapControls.js & MapControls-mobile.js**
- Purpose: Map interaction controls
- Features: Zoom, pan, layer toggle
- Important: Map UI controls

**LazyMarkers.js**
- Purpose: Lazy-load map markers
- Features: On-demand marker loading
- Important: Map performance optimization

**RowActionMenu.js**
- Purpose: Context menu for table rows
- Features: Edit, delete, more actions
- Important: Row-level actions

**DashboardAccessController.js**
- Purpose: Control dashboard access
- Features: Permission checking, feature gates
- Important: Access control

**ReachCustomerCallButton.js**
- Purpose: Quick call customer button
- Features: Direct call integration
- Important: Customer communication

**IntelligentBundleFlow.js**
- Purpose: Guided bundle selling flow
- Features: Step-by-step wizard
- Important: Sales process automation

**ExampleIntegration.jsx**
- Purpose: Example integration component
- Important: Reference implementation

**IntegratedDashboardExample.js**
- Purpose: Example dashboard integration
- Important: Reference implementation

### Layout & Navigation Components

**AppBottomNav.js & AppBottomNav.scss**
- Purpose: Bottom navigation for mobile
- Features: Icon buttons, routing
- Important: Mobile-optimized navigation

**BottomNav.js, _Bottomnav.js**
- Purpose: Alternative bottom nav implementations
- Important: Mobile navigation variants

**AppBreadcrumb.js**
- Purpose: Breadcrumb navigation
- Important: Navigation aid

### Error Handling & Loading

**ErrorBoundary.js** (53 lines)
- Purpose: React error boundary for catching component errors
- Features:
  - Catches rendering errors
  - Displays error alert with details
  - Shows stack trace in development
  - Prevents white screen of death
- Important: CRITICAL - Must wrap sensitive sections to prevent complete app crash

**ChunkErrorBoundary.js**
- Purpose: Error boundary for lazy-loaded chunks
- Features: Handles chunk loading failures
- Important: Prevents blank screens from failed code splitting

**LoadingBoundary.js**
- Purpose: Loading state boundary
- Features: Displays loading spinner
- Important: Wraps async content

**SkeletonLoader.js**
- Purpose: Skeleton loading animation
- Features: Placeholder UI while loading
- Important: Better UX during data fetch

### Other Components

**HotReloadModal.js**
- Purpose: HMR reload notification
- Features: Notify user of hot reload
- Important: Development UX

**cachemodal.js**
- Purpose: Cache update notification
- Features: PWA cache update prompts
- Important: Service worker cache management

**_nav.js** (root level)
- Purpose: Navigation menu configuration
- Format: Nested array of menu items
- Important: Single source of navigation structure

**index.js**
- Purpose: Component index/exports
- Important: Centralized component exports

### Theme Components

**theme/ThemeColor.js**
- Purpose: Theme color configuration
- Important: Centralized color management

**header/AppHeaderDropdown.js, header/index.js**
- Purpose: Header dropdown components
- Important: Header utilities

### Sub-folders with Multiple Components

**Orders/**
- **Orders.js**
  - Purpose: Order management page
  - Features: Order list, create, edit, delete
  - Important: Core business functionality

**RepRoutes/**
- Contains: Route management components
- Purpose: Rep route planning and tracking
- Important: Sales operations

**ChatAgent/**
- Contains: Chat interface components
- Purpose: AI assistant chat
- Important: AI integration

---

## SRC/UTILS/ - Utility Functions (43 files)

### API & Data Service Utilities

**dataService.js** (158 lines)
- Purpose: Google Sheets CSV export integration
- Key Functions:
  - `fetchSheet()`: Fetch and parse Google Sheets as CSV
  - Papa Parse integration for CSV parsing
  - Header mapping and data transformation
  - Handles duplicate header warnings
- Important: Core data fetching from Google Sheets

**unifiedDataService.js**
- Purpose: Unified data access layer
- Combines: Multiple data sources (Sheets, API, Cache)
- Important: Single entry point for data

**fetchDataFromSheets.js**
- Purpose: Specific data fetching from Google Sheets
- Features: Retry logic, error handling
- Important: Data fetch with resilience

**googleSheets.js**
- Purpose: Google Sheets API integration
- Features: Sheet manipulation, data writing
- Important: Bidirectional sheet access

**supabaseClient.js**
- Purpose: Supabase database client initialization
- Features: Auth setup, table access
- Important: Database client configuration

**apiErrorHandler.js**
- Purpose: Centralized API error handling
- Features: Error code mapping, user messages
- Important: Consistent error handling

### Location & Geographic Utilities

**locationTracking.js** (252 lines)
- Purpose: GPS location tracking manager
- Key Class: `LocationTracker`
- Features:
  - Geolocation watchPosition with retry
  - Configurable update intervals (60s min, 300s force)
  - Battery optimization (high accuracy disabled by default)
  - Backoff strategy for failed attempts
  - Google Sheets integration for location storage
- Important: CRITICAL - Watches location continuously, update frequency affects battery

**backgroundLocationService.js**
- Purpose: Background location tracking when app is backgrounded
- Features: Service Worker integration
- Important: Continues tracking when browser minimized

**backgroundWorker.js**
- Purpose: Web Worker for background tasks
- Important: Offload heavy computation from main thread

**mapUtils.js**
- Purpose: Map calculation utilities
- Functions: Distance calc, bounds, routing
- Important: Leaflet helper functions

**mapIcons.js**
- Purpose: Custom map marker icons
- Contains: Icon configurations for different marker types
- Important: Marker visual customization

### Text & Translation Utilities

**translateText.js**
- Purpose: Text translation service
- Uses: deep-translator or similar
- Important: Arabic/English translation

**useArabic.js**
- Purpose: Arabic language support
- Features: RTL handling, text direction
- Important: RTL layout management

**sentenceContextMatcher.js**
- Purpose: Match text in context
- Important: Text search and analysis

### File Processing Utilities

**pdfExtractor.js**
- Purpose: PDF text extraction
- Uses: PDF.js
- Important: Frontend PDF processing

### Time & Date Utilities

**dateUtils.js**
- Purpose: Date manipulation helpers
- Uses: date-fns
- Important: Date formatting and calculations

**parseTimestamp.js**
- Purpose: Parse timestamps from various formats
- Important: Timestamp normalization

### Data Processing & Analysis

**columnMappings.js**
- Purpose: Map between different column name formats
- Important: Data transformation

**contextualMapper.js**
- Purpose: Context-aware data mapping
- Important: Intelligent field mapping

**filterUtils.js**
- Purpose: Filtering utilities
- Functions: Apply filters, validate filter states
- Important: Data filtering helpers

**smartClassifier.js**
- Purpose: AI-based data classification
- Features: Automatic categorization
- Important: Smart data organization

**comprehensiveOutcomeClassifier.js** (in services/)
- Purpose: Classify outcomes/results
- Important: Result analysis

**spatialAnalysis.js** (in services/)
- Purpose: Geographic analysis
- Features: Location clustering, hotspot detection
- Important: Geo-spatial insights

**temporalAnalysis.js** (in services/)
- Purpose: Time-based analysis
- Features: Trend detection, seasonal patterns
- Important: Temporal insights

### Business Logic Utilities

**bundleRecommendation.js**
- Purpose: Generate product bundle recommendations
- Features: Cross-sell suggestions
- Important: Sales optimization

**customerBundleRecommendation.js**
- Purpose: Customer-specific bundle recommendations
- Features: Personalized suggestions based on history
- Important: Targeted recommendations

**dailyAssignmentRecommendation.js**
- Purpose: Recommend daily assignments
- Features: Route optimization, workload balancing
- Important: Daily planning automation

**visitValidation.js**
- Purpose: Validate customer visits
- Features: Location verification, time validation
- Important: Fraud detection

**fraudDetection.js**
- Purpose: Detect fraudulent activities
- Features: Anomaly detection
- Important: Risk management

**leadQualityAnalysis.js** (in services/)
- Purpose: Analyze lead quality
- Important: Lead scoring

**limitationController.js** (in services/)
- Purpose: Control visit limitations
- Features: Quota management
- Important: Visit quota enforcement

**punchlineGenerator.js** (in services/)
- Purpose: Generate sales punchlines/talking points
- Important: Sales enablement

**routeAnalysis.js** (in services/)
- Purpose: Analyze route efficiency
- Important: Route optimization insights

### User Interface Utilities

**setElementStyles.js**
- Purpose: Dynamic style application
- Important: Runtime styling

**tableRenderOptimizer.js**
- Purpose: Optimize table rendering
- Features: Virtual scrolling setup
- Important: Large table performance

**mobilePerformanceOptimizations.js**
- Purpose: Mobile-specific optimizations
- Features: Lazy loading, lazy rendering
- Important: Mobile app performance

**performanceOptimizations.js**
- Purpose: General performance optimizations
- Features: Code splitting, caching
- Important: App-wide performance

**performanceMonitor.js**
- Purpose: Monitor app performance
- Features: Metrics collection, reporting
- Important: Performance tracking

### Notification & UI Helpers

**notificationService.js**
- Purpose: Notification delivery service
- Features: Toast, push notifications
- Important: Notification system

**notificationHelpers.js**
- Purpose: Helper functions for notifications
- Important: Notification utilities

**notification.js**
- Purpose: Basic notification function
- Important: Simple notification

**inAppNotificationManager.js**
- Purpose: Manage in-app notifications
- Features: Queue, prioritization
- Important: Notification management

**notificationTest.js**
- Purpose: Test notification functionality
- Important: Testing utilities

### Permission Management

**permissionManager.js**
- Purpose: Manage app permissions
- Features: Request permissions, check status
- Important: Permission lifecycle management

### Other Utilities

**corsProxy.js**
- Purpose: CORS proxy for API calls
- Important: Handle CORS issues

**productInventoryMapper.js**
- Purpose: Map product inventory data
- Important: Inventory data transformation

**recommendationParser.js**
- Purpose: Parse recommendation data
- Important: Parse recommendations

**suggestionGenerator.js**
- Purpose: Generate suggestions
- Important: AI-powered suggestions

**dynamicUserExtensionRTC.js**
- Purpose: Real-time collaboration extension
- Important: RTC features

**updatePhotoId.js**
- Purpose: Update customer photo ID
- Important: Photo management

**hash.js**
- Purpose: Hashing utilities
- Important: Data hashing

**helpMediaHelper.js**
- Purpose: Load help media resources
- Important: Help center media

**audit.js**
- Purpose: Audit logging
- Important: Compliance logging

---

## SRC/SERVICES/ - Business Logic Services (11 files)

**sessionEventTracker.js** (55 lines)
- Purpose: Track user session events (stub implementation)
- Methods:
  - `initialize(userId, email, role)`: Start tracking
  - `updateUser()`: Update user info
  - `stop()`: Stop tracking
  - `getEvents()`: Retrieve events
- Important: Placeholder - full implementation pending

**vendorService.js**
- Purpose: Vendor business logic
- Features: CRUD operations, vendor data
- Important: Vendor management service

**ValidationAgent.js**
- Purpose: Validate data against rules
- Important: Business rule validation

**ValidationAgent.test.js**
- Purpose: Tests for ValidationAgent
- Important: Testing

**leadQualityAnalysis.js**
- Purpose: Analyze lead quality scores
- Important: Lead evaluation

**comprehensiveOutcomeClassifier.js**
- Purpose: Classify outcomes
- Important: Result categorization

**limitationController.js**
- Purpose: Control visit limitations
- Important: Quota management service

**punchlineGenerator.js**
- Purpose: Generate sales talking points
- Important: Sales enablement

**routeAnalysis.js**
- Purpose: Analyze route performance
- Important: Route optimization

**spatialAnalysis.js**
- Purpose: Geographic analysis
- Important: Spatial data analysis

**temporalAnalysis.js**
- Purpose: Time-based analysis
- Important: Temporal patterns

---

## SRC/SHARED/ - Shared Components

**ManualCheckInModal.jsx**
- Purpose: Manual check-in dialog
- Features: Date/time selection, notes
- Important: Backup to GPS check-in

---

## SRC/VIEWS/ - Page Components

### Dashboard Views

**dashboard/Dashboard.js**
- Purpose: Main dashboard page
- Features: KPI cards, charts, recent activity
- Important: Application homepage

**dashboard/Dailytasks.js**
- Purpose: Daily tasks view
- Features: Task list, assignments, tracking
- Important: Daily operations center

**dashboard/Dashboard.css**
- Purpose: Dashboard styling
- Important: Dashboard layout

**dashboard/MainChart.js**
- Purpose: Main dashboard chart
- Features: Sales trends, KPIs
- Important: Key visualization

**dashboard/OrdersTable.js**
- Purpose: Recent orders table
- Important: Order summary

**dashboard/GoogleMapView.js & GoogleMapView.js**
- Purpose: Google Maps visualization
- Features: Customer locations, routes
- Important: Geographic view

**dashboard/OpenStreetMapView.js**
- Purpose: OpenStreetMap visualization
- Features: Alternative map provider
- Important: Map provider option

**dashboard/googleAppsScriptApi.js**
- Purpose: Google Apps Script integration
- Features: Call Google Sheets functions
- Important: External API integration

**dashboard/googleSheets.js**
- Purpose: Google Sheets data access
- Important: Sheet integration

**dashboard/ors.config**
- Purpose: OpenRouteService configuration
- Important: Routing service setup

**dashboard/google-apps-script.js & google-apps-script-updated.js**
- Purpose: Google Apps Script helpers
- Important: Script integration

---

### Customer Management Views

**pages/Customers.js**
- Purpose: Main customer management page
- Features: Customer list, search, map, actions
- Important: Core customer management

**pages/Customers2.js**
- Purpose: Alternative customer view
- Features: Different layout/features
- Important: Customer view variant

**pages/CustomersMobileOptimizations.js**
- Purpose: Mobile-optimized customer view
- Important: Mobile customer management

**pages/CustomersOptimizations.js**
- Purpose: Optimized customer page
- Features: Performance improvements
- Important: Optimized version

**pages/CustomerProfile.js**
- Purpose: Individual customer profile
- Features: Details, history, notes
- Important: Customer detail view

**pages/CustomerEdit.js**
- Purpose: Edit customer information
- Features: Form, validation, saving
- Important: Customer data editing

**pages/CustomerInteractionsDrawer.js**
- Purpose: Interaction history side drawer
- Features: Call log, notes, activities
- Important: Interaction history

**pages/customersnewstyle.css**
- Purpose: Alternate customer styling
- Important: Style variant

**pages/Customers.RECOMMENDATIONS.md**
- Purpose: Customer feature recommendations
- Important: Development notes

**pages/CustomerManagement/**
- Purpose: Customer management submodules
- Important: Organized customer features

**pages/Customers/**
- Purpose: Customer page variations
- Important: Customer page variants

---

### Map Views

**pages/MapPage.js & MapPage-mobile.js**
- Purpose: Interactive map page
- Features: Customer locations, visit routes, controls
- Important: Geographic operations center

**pages/MapPage.css & MapPage-mobile.css**
- Purpose: Map styling
- Important: Map layout

**pages/MapPage-modern.js**
- Purpose: Modern map interface
- Features: Updated UI/UX
- Important: Modern map variant

---

### Orders & Quotations

**pages/Orders.js & Orders-modern.js**
- Purpose: Order management page
- Features: Order list, create, track
- Important: Sales order management

**pages/QuotationGenerator.js & QuotationGenerator-modern.js**
- Purpose: Generate quotations
- Features: Template, PDF export
- Important: Quote creation

---

### User Management

**pages/UserManagement.js & UserManagement-modern.js**
- Purpose: Admin user management
- Features: User CRUD, roles, permissions
- Important: User administration

**pages/UserManagementEnhanced.js**
- Purpose: Enhanced user management
- Features: Advanced features
- Important: Extended user management

**pages/UserProfile.js & UserProfilePage.js**
- Purpose: User profile pages
- Features: Profile info, settings
- Important: User profile views

**pages/UserRoles.js & UserRolesManagement.js & UserRolesManagement-modern.js**
- Purpose: Role management
- Features: Create/edit roles, permissions
- Important: Role management

---

### Vendor Management

**pages/Vendors.js & Vendors-modern.js**
- Purpose: Vendor management page
- Features: Vendor list, details, actions
- Important: Vendor operations

**pages/Vendors.css**
- Purpose: Vendor styling
- Important: Vendor layout

---

### Rep Routes

**pages/RepRoutesPageClean.js & RepRoutesPageNew.js**
- Purpose: Sales rep route management
- Features: Route planning, assignments
- Important: Field sales operations

**pages/RepRoutesPageClean.css & RepRoutesPageNew.css**
- Purpose: Route page styling
- Important: Route layout

---

### Advanced Features

**pages/NotificationCenter.js & NotificationCenter-modern.js**
- Purpose: Notification management center
- Features: Notifications list, settings
- Important: Notification hub

**pages/NotificationTest.js**
- Purpose: Test notification system
- Important: Testing

**pages/SmartRecommendationsDashboard.js**
- Purpose: AI recommendations dashboard
- Features: Personalized recommendations
- Important: AI insights

**pages/AuditLog.js & AuditLog-modern.js**
- Purpose: Audit trail viewer
- Features: Event log, filtering
- Important: Compliance/debugging

**pages/AdminPanel.js**
- Purpose: Admin control panel
- Features: System settings, user mgmt
- Important: Admin operations

---

### Help & Documentation

**pages/help/** (multiple files)
- **GettingStartedGuide.js**
- **UserInterfaceOverview.js**
- **SalesFundamentals.js**
- **BestPractices.js**
- **FAQ.js**
- **Troubleshooting.js**
- **CustomerPsychology.js**
- **ObjectionHandling.js**
- **VisitNewCustomer.js**
- **PhoneEtiquette.js**
- **CallStructure.js**
- **LeadQualification.js**
- **OpeningScripts.js**
- **ClosingTechniques.js**
- **FollowupTemplates.js**
- **RoleResponsibilities.js**
- **KeyTasks.js**
- **PerformanceMetrics.js**
- **QuickFixes.js**

Purpose: Comprehensive help documentation
Features: Sales training, procedures, FAQs
Important: In-app learning center

---

### Base Components Demo

**pages/base/** (component showcase)
- Accordions, Breadcrumbs, Cards, Carousels, Collapses
- ListGroups, Navs, Paginations, Placeholders, Popovers
- Progress, Spinners, Tabs, Tables, Tooltips

Purpose: UI component library showcase
Important: Reference implementations

---

### Buttons & Forms Demo

**pages/buttons/** 
- Buttons, ButtonGroups, Dropdowns

**pages/forms/**
- ChecksRadios, FloatingLabels, FormControl, etc.

Purpose: Form and button component showcase
Important: Reference implementations

---

### Theme Demo

**pages/theme/**
- Colors, Typography
- Widgets and other theme components

Purpose: Design system showcase
Important: Reference implementations

---

## SRC/SCSS/ - Styles

**style.scss** (main stylesheet)
- Purpose: Primary stylesheet
- Imports: Design tokens, utilities, components
- Important: Central style file

**examples.scss**
- Purpose: Example component styles
- Important: Demo styles

**overview-modern.scss**
- Purpose: Modern overview layout styles
- Important: Modern design styles

**TrendlineChartContainer.scss**
- Purpose: Trendline chart styles
- Important: Chart styling

**_design-tokens.scss**
- Purpose: CSS custom properties and design tokens
- Contains: Colors, spacing, typography
- Important: CRITICAL - Centralized design values

**vendors/**
- Purpose: Third-party library style overrides
- Important: Customize external library styles

---

## SRC/ASSETS/ - Static Assets

**brand/**
- Logo files (various formats and sizes)
- Brand guidelines images

**images/**
- Application images (banners, icons, illustrations)
- CAMERA.gif - Camera interaction animation
- DH1.png, dh2.png - Dashboard images
- Customer/vendor profile images

---

## SRC/DATA/ - Static Data Files

**CustomersLocations.json** (context)
- Purpose: Preconfigured customer location data
- Format: GeoJSON or coordinate array
- Important: Seed data for maps

---

## PUBLIC/ - Static Public Assets

**manifest.json**
- Purpose: PWA manifest configuration
- Contains: App name, icons, display mode, theme colors
- Important: PWA configuration

**offline.html**
- Purpose: Offline fallback page
- Shows: Offline message when no internet
- Important: Service worker fallback

**sw.js** (823 lines)
- Purpose: Service Worker for offline support
- Features:
  - Cache versioning strategy
  - Multiple cache groups (core, images, API, dynamic)
  - Offline fallback routing
  - Push notification handling
  - Background sync for offline actions
  - API caching with stale-while-revalidate
  - Precaching critical assets
- Key Events:
  - `install`: Cache resources
  - `activate`: Clean old caches
  - `fetch`: Intercept requests, serve from cache
  - `push`: Handle push notifications
  - `message`: Receive messages from clients
- Important: CRITICAL - Handles offline functionality, PWA features

**validation-visits-result.json**
- Purpose: Sample validation result data
- Important: Test data

---

## BACKEND/ - Python FastAPI Backend

### **app/main.py** (87 lines)
- Purpose: FastAPI application bootstrap
- Features:
  - CORS middleware configuration (localhost + production URLs from env)
  - FastAPI app creation with title/description
  - Endpoint registration (pdf_analyzer, translation, session_events)
  - Uvicorn server configuration
- Important: Entry point for backend, handles CORS for frontend communication

### **app/core/config.py**
- Purpose: Backend configuration
- Contains: API settings, database config, feature flags
- Important: Centralized backend configuration

### API Endpoints - **app/api/v1/endpoints/**

**pdf_analyzer.py** (145 lines)
- Endpoint: `POST /pdf/extract-text`
- Purpose: Extract text from PDF files
- Parameters: PDF file upload
- Response: Extracted text, metadata
- Features:
  - File type validation (.pdf only)
  - Text extraction from complex PDFs
  - Arabic and English support
  - Structured output with metadata
- Important: Core PDF processing feature

**translation.py**
- Endpoint: Translate text
- Purpose: Arabic ↔ English translation
- Uses: deep-translator library
- Important: Language support

**session_events.py**
- Endpoint: Track session events
- Purpose: Log user activities
- Important: Analytics and compliance

### Services - **app/services/**

**pdf_processor.py**
- Purpose: PDF file processing
- Methods:
  - `extract_text()`: Main extraction method
  - Handles multiple PDF libraries (PyMuPDF, pdfplumber, PyPDF2)
  - Fallback strategy if primary fails
  - Arabic text support
- Important: Core PDF extraction logic

**text_analyzer.py**
- Purpose: Analyze extracted text
- Methods:
  - Text cleaning and normalization
  - Language detection
  - Entity extraction
- Important: Post-extraction text processing

**arabic_translator.py** (app/)
- Purpose: Arabic translation service
- Features: Text translation utilities
- Important: Language translation

### Configuration - **app/core/**

**__init__.py**
- Package initialization

### Entry Points

**run_simple.py**
- Purpose: Simple dev server starter
- Command: `python run_simple.py`
- Important: Quick local testing

**start_server.sh & start_server.bat**
- Purpose: Production server startup scripts
- Important: Server launch automation

### Dependencies - **requirements.txt**

```
fastapi==0.115.0 - Web framework
uvicorn[standard]==0.32.0 - ASGI server
python-multipart==0.0.12 - Form data parsing
PyMuPDF==1.24.0 - PDF processing (primary)
pdfplumber==0.11.0 - PDF processing (secondary)
PyPDF2==3.0.1 - PDF processing (tertiary)
regex==2024.11.6 - Advanced regex
python-dateutil==2.9.0 - Date utilities
pydantic==2.9.2 - Data validation
python-dotenv==1.0.1 - Environment variables
deep-translator==1.11.4 - Translation service
colorlog==6.8.2 - Colored logging
```

Important: Multiple PDF libraries for robustness and Arabic support

### Deployment

**Dockerfile**
- Purpose: Backend container image
- Base: Python Alpine
- Process: Copy files → Install deps → Run uvicorn

**deploy/pdf_backend.service**
- Purpose: Systemd service file for Linux deployment
- Important: Production service management

**PRODUCTION_SETUP.md**
- Purpose: Production deployment guide

**README.md**
- Purpose: Backend documentation

---

## CONFIGURATION FILES (Root)

**FILE_PATH_MAPPING.md**
- Purpose: Document mapping between old and new file paths
- Important: Migration reference

**CLEAN_PROJECT_STRUCTURE.md**
- Purpose: Document cleaned project structure
- Important: Architecture reference

**PROJECT_ANALYSIS_INDEX.md**
- Purpose: Index of project analysis documents
- Important: Documentation index

**PROJECT_STRUCTURE_QUICK_REFERENCE.md**
- Purpose: Quick reference guide
- Important: Quick navigation

**PROJECT_VISUAL_TREE.md**
- Purpose: Visual tree representation
- Important: Structure visualization

**PROJECT_DEPENDENCY_TREE.md**
- Purpose: Dependency relationships
- Important: Module dependencies

**PROJECT_ANALYSIS_COMPLETE.md**
- Purpose: Comprehensive analysis document
- Important: Full analysis

---

## KEY ARCHITECTURE NOTES

### Critical Width/Size Calculations
- **Sidebar Expanded**: 280px
- **Sidebar Collapsed**: 60px
- **Header Height**: Standard (check CSS)
- **Must sync**: DefaultLayout, AppHeader, AppSidebar, CSS

### State Management
- **Redux**: UI state (sidebar, theme)
- **Context APIs**: Auth, Location, Notifications, Toast
- **Local State**: Component-specific state with useState

### Performance Optimizations
- Virtual scrolling for large tables
- Code splitting with React.lazy
- Memoization in hooks (useCallback, useMemo)
- Service Worker caching strategy
- Image optimization and lazy loading

### Offline Support
- Service Worker with multi-strategy caching
- Offline fallback pages
- IndexedDB or localStorage for data persistence
- Sync queue for offline actions

### Key Dependencies
- React 18 + React Router v7
- Redux for global UI state
- Leaflet + React-Leaflet for maps
- Chart.js + React-ChartJS-2 for charts
- Axios for HTTP requests
- Supabase for database/auth
- Google APIs for Sheets/Docs integration
- PDF.js for PDF handling
- Formik/React-Hook-Form for forms (implied)

### Important Features
- GPS location tracking with battery optimization
- Real-time customer visit tracking
- PDF document processing
- Arabic/English language support
- Mobile-responsive design
- PWA capabilities
- Offline functionality
- Role-based access control
- Audit logging

---

## WHEN REBUILDING THIS PROJECT

### Core Files to Replicate
1. **Auth System** (AuthContext.js) - User management, roles, permissions
2. **Layout System** (DefaultLayout.js, AppHeader, AppSidebar) - Navigation structure
3. **Data Services** (dataService.js, unifiedDataService.js) - Data fetching layer
4. **Map/Location** (VisitMap.js, locationTracking.js) - Geographic features
5. **Service Worker** (sw.js) - Offline support
6. **Redux Store** (store.js) - State management

### Key Considerations for Replacement
- Sidebar width must be carefully managed (280px expanded, 60px collapsed)
- Auth context must support multiple user roles
- Location tracking requires battery-optimized settings
- Map components should support Leaflet
- Service Worker caching strategy is critical for PWA
- CORS configuration for backend communication

---

END OF PART 1
