# 🎯 Clean Sales Dashboard - Project Structure

## Overview

This is a **cleaned and optimized version** of the Sales Dashboard project. All essential files have been copied, and the structure has been organized for maintainability.

**Note**: No files were removed - all content is here and organized properly.

---

## 📁 Project Structure

```
sales-dashboard-clean/
│
├── 📄 ROOT CONFIGURATION FILES
│   ├── index.html                  # Main HTML entry point
│   ├── package.json                # Dependencies and scripts
│   ├── vite.config.mjs             # Vite build configuration
│   ├── .env                        # Environment variables
│   ├── .gitignore                  # Git ignore rules
│   ├── .editorconfig               # Editor configuration
│   ├── .prettierrc.js              # Code formatter config
│   ├── eslint.config.mjs           # Linting rules
│   ├── postcss.config.js           # PostCSS configuration
│   ├── tailwind.config.js          # Tailwind CSS config
│   ├── .browserslistrc             # Browser support config
│   ├── ws-hmr-server.mjs           # WebSocket HMR server (ES modules)
│   ├── ws-hmr-server.js            # WebSocket HMR server (CommonJS)
│   └── LICENSE                     # License file
│
├── 📁 public/
│   ├── favicon.ico                 # Site icon
│   ├── manifest.json               # PWA manifest
│   ├── sw.js                       # Service worker
│   ├── offline.html                # Offline fallback page
│   └── (other static assets)
│
└── 📁 src/ (Main Source Code)
    │
    ├── 🚀 ENTRY POINTS
    │   ├── index.js                # React DOM mount point
    │   ├── App.js                  # Root component
    │   ├── store.js                # Redux store configuration
    │   ├── routes.js               # Main route definitions
    │   ├── routesCRM.js            # CRM-specific routes
    │   ├── routesCustomers.js      # Customer-specific routes
    │   ├── _nav.js                 # Navigation definitions
    │   └── _Bottomnav.js           # Bottom navigation definitions
    │
    ├── 📐 LAYOUT
    │   └── layout/
    │       └── DefaultLayout.js    # Main application layout wrapper
    │
    ├── 🧩 COMPONENTS (80+ files)
    │   └── components/
    │       ├── index.js            # Component exports
    │       ├── AppBreadcrumb.js
    │       ├── AppContent.js
    │       ├── AppFooter.js
    │       ├── AppHeader.js
    │       ├── AppSidebar.js
    │       ├── OptimizedAppSidebar.js
    │       ├── AppBottomNav.js
    │       ├── ProtectedRoute.js
    │       ├── ErrorBoundary.js
    │       ├── ChunkErrorBoundary.js
    │       ├── LoadingBoundary.js
    │       ├── AppKpiBlocker.js
    │       ├── InAppNotificationToaster.js
    │       ├── NotificationToast.js
    │       ├── LocationPermissionPrompt.js
    │       ├── CameraPermissionPrompt.js
    │       ├── CameraCaptureModal.js
    │       ├── PhotoIdUpdater.js
    │       ├── PhotoViewerModal.js
    │       ├── ConnectionStatus.js
    │       ├── cachemodal.js
    │       ├── VisitMap.js
    │       ├── HeatLayer.js
    │       ├── MapControls.js
    │       ├── CustomerList.js
    │       ├── Leaderboard.js
    │       ├── AnimatedKPITrendChart.js
    │       ├── TrendlineChart.js
    │       ├── (and 50+ more component files)
    │       │
    │       ├── header/
    │       │   └── AppHeaderDropdown.js
    │       │
    │       └── shared/
    │           └── ManualCheckInModal.js
    │
    ├── 🔐 CONTEXT (State Management - 9 files)
    │   └── context/
    │       ├── AuthContext.js              # Authentication
    │       ├── NotificationContext.js      # Notifications
    │       ├── LocationContext.js          # Location data
    │       ├── GlobalLocationContext.js    # Global location
    │       ├── ToastContext.js             # Toast notifications
    │       ├── RepRoutesContext.js         # Rep routes
    │       ├── hmrSafeProvider.js          # HMR-safe wrapper
    │       ├── permissions.js              # Permissions
    │       └── CustomersLocations.json     # Location data
    │
    ├── 🛠️ UTILITIES
    │   └── utils/
    │       ├── locationTracking.js        # GPS tracking logic
    │       ├── permissionManager.js       # Permission requests
    │       ├── notificationService.js     # Notifications
    │       ├── inAppNotificationManager.js # Toast manager
    │       ├── notificationHelpers.js     # Helper functions
    │       └── (other utilities)
    │
    ├── 📡 SERVICES
    │   └── services/
    │       ├── sessionEventTracker.js     # Session tracking
    │       └── (other services)
    │
    ├── 📄 VIEWS / PAGES (80+ files)
    │   └── views/
    │       ├── dashboard/
    │       │   ├── Dashboard.js           # Main dashboard
    │       │   ├── Dailytasks.js         # Daily tasks
    │       │   └── (other dashboard pages)
    │       │
    │       ├── pages/
    │       │   ├── Customers.js           # Customers page
    │       │   ├── Orders.js              # Orders page
    │       │   ├── AdminPanel.js          # Admin panel
    │       │   └── (other pages)
    │       │
    │       ├── forms/
    │       │   ├── CustomerForm.js        # Customer form
    │       │   └── (other forms)
    │       │
    │       ├── help/                      # 20+ help documentation pages
    │       │   ├── GettingStartedGuide.js
    │       │   ├── FAQ.js
    │       │   └── (20+ more help pages)
    │       │
    │       ├── base/                      # CoreUI component examples
    │       │   ├── accordion/
    │       │   ├── cards/
    │       │   ├── buttons/
    │       │   ├── forms/
    │       │   └── (14 example sections)
    │       │
    │       ├── buttons/                   # Button examples
    │       ├── forms/                     # Form examples
    │       ├── notifications/             # Alert examples
    │       ├── theme/                     # Theme showcase
    │       ├── icons/                     # Icon library
    │       ├── charts/                    # Chart examples
    │       └── (more view directories)
    │
    ├── 🎨 STYLES
    │   ├── scss/
    │   │   ├── style.scss                 # Main stylesheet
    │   │   └── examples.scss              # Example styles
    │   │
    │   └── styles/
    │       └── (CSS modules)
    │
    ├── 🖼️ ASSETS
    │   └── assets/
    │       ├── brand/                     # Logos and branding
    │       └── (images, media)
    │
    ├── 📦 DATA
    │   └── data/
    │       └── (static data files)
    │
    ├── ⚙️ CONFIG
    │   └── config/
    │       └── (configuration files)
    │
    ├── 🔤 CONSTANTS
    │   └── constants/
    │       └── (constant definitions)
    │
    └── 🎣 HOOKS
        └── hooks/
            └── (custom React hooks)
```

---

## 📊 File Summary

| Category | Count | Location |
|----------|-------|----------|
| Components | 80+ | `src/components/` |
| Views | 80+ | `src/views/` |
| Context | 9 | `src/context/` |
| Utilities | 10+ | `src/utils/` |
| Services | 3+ | `src/services/` |
| Styles | 20+ | `src/scss/` & `src/styles/` |
| Configuration | 12 | Root & `src/` |
| Public Assets | 4 | `public/` |
| **TOTAL** | **250+** | **Clean & Organized** |

---

## 🚀 Setup & Installation

### 1. Install Dependencies

```bash
cd sales-dashboard-clean
npm install
```

### 2. Setup Environment Variables

Check if `.env` file exists, if not create it:

```bash
# Copy from .env.example if available, or create new .env
# The .env should contain:
# VITE_API_URL=your_api_url
# Other environment variables as needed
```

### 3. Install WebSocket Server (if needed)

If you want to use hot reload with WebSocket:

```bash
npm install ws
```

### 4. Run Development Server

```bash
npm run dev
```

The app will start at `http://localhost:5173` (or your configured port)

### 5. Build for Production

```bash
npm run build
```

Output will be in `dist/` folder

---

## 🔧 Available npm Scripts

```bash
npm run dev              # Start development server with Vite
npm run build            # Build for production
npm run serve            # Preview production build locally
npm run lint             # Run ESLint
npm run build:dictionary # Build assessment dictionary
npm start                # Start with react-scripts (legacy)
```

---

## 🗂️ Import Paths Reference

All imports use relative paths and are correctly configured:

### Root Level Imports
```javascript
// Entry files
import App from './App'
import store from './store'

// Routes
import routes from './routes'
import routesCRM from './routesCRM'

// Navigation
import nav from './_nav'
```

### Component Imports
```javascript
// Components
import { AppContent } from './components'
import ProtectedRoute from './components/ProtectedRoute'
import OptimizedAppSidebar from './components/OptimizedAppSidebar'
```

### Context Imports
```javascript
// Contexts
import { AuthProvider, useAuth } from './context/AuthContext'
import { LocationProvider } from './context/LocationContext'
import { NotificationProvider } from './context/NotificationContext'
```

### View Imports
```javascript
// Views (lazy loaded)
const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Customers = React.lazy(() => import('./views/pages/Customers'))
```

### Utility Imports
```javascript
// Utils
import locationTracking from './utils/locationTracking'
import permissionManager from './utils/permissionManager'
import notificationService from './utils/notificationService'
```

---

## 📝 Important Notes

### No Files Removed
- ✅ All source code is intact
- ✅ All components are included
- ✅ All utilities are available
- ✅ All views are present
- ✅ Full functionality preserved

### Clean Structure
- ✅ Organized by functionality
- ✅ Clear separation of concerns
- ✅ Easy to navigate
- ✅ Standard React patterns

### Ready for Development
- ✅ All dependencies configured
- ✅ Build system ready
- ✅ Development server configured
- ✅ Linting configured

---

## 🔗 Key Files Reference

### Entry Points
- **index.html** - Main HTML file that loads React app
- **src/index.js** - React DOM mount point
- **src/App.js** - Root React component with routing

### Configuration
- **vite.config.mjs** - Build configuration
- **package.json** - Dependencies list
- **.env** - Environment variables
- **eslint.config.mjs** - Code quality rules
- **.prettierrc.js** - Code formatting rules

### Main Components
- **DefaultLayout.js** - Main layout wrapper
- **AppHeader.js** - Top navigation
- **OptimizedAppSidebar.js** - Side navigation
- **AppContent.js** - Main content area
- **AppBottomNav.js** - Mobile bottom navigation

### State Management
- **AuthContext.js** - User authentication
- **LocationContext.js** - Location tracking
- **NotificationContext.js** - Notifications
- **ToastContext.js** - Toast messages

### Routes
- **routes.js** - Main route definitions
- **routesCRM.js** - CRM routes
- **routesCustomers.js** - Customer routes

---

## ✨ Next Steps

1. **Install Dependencies**: `npm install`
2. **Configure Environment**: Create/update `.env`
3. **Start Development**: `npm run dev`
4. **Test Features**: Navigate through the app
5. **Build for Production**: `npm run build`

---

## 🎯 Project Status

✅ **Project Structure**: Clean and organized
✅ **All Files**: Copied and preserved
✅ **Import Paths**: Correctly configured
✅ **Configuration**: Ready for development
✅ **Ready for**: `npm install` → `npm run dev`

---

**Created**: December 10, 2025
**Version**: 1.0 (Clean Edition)
**Status**: ✅ Ready for Development
