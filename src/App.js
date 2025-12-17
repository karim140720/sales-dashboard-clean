import React, { Suspense, useEffect, useRef } from 'react'
import { HashRouter, Route, Routes, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { LocationProvider } from './context/LocationContext'
import { GlobalLocationProvider, useGlobalLocation } from './context/GlobalLocationContext'
import { ToastProvider } from './context/ToastContext'
import LocationTracker from './utils/locationTracking'
import permissionManager from './utils/permissionManager'
import notificationService from './utils/notificationService'
import sessionEventTracker from './services/sessionEventTracker'
import ChunkErrorBoundary from './components/ChunkErrorBoundary'
import LoadingBoundary from './components/LoadingBoundary'
import VisitScheduler from './views/pages/VisitScheduler'
import ConnectionStatus from './components/ConnectionStatus'
import InAppNotificationToaster from './components/InAppNotificationToaster'
import ManualCheckInModal from './components/shared/ManualCheckInModal'
import LocationPermissionPrompt from './components/LocationPermissionPrompt'
import { CSpinner, useColorModes } from '@coreui/react'
import { cilCalendar } from '@coreui/icons';
import './scss/style.scss'
import './scss/examples.scss'

const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))
const Login = React.lazy(() => import('./views/pages/login/Login'))
const Register = React.lazy(() => import('./views/pages/register/Register'))
const Page404 = React.lazy(() => import('./views/pages/page404/Page404'))
const Page500 = React.lazy(() => import('./views/pages/page500/Page500'))

const INACTIVITY_LIMIT = 60 * 60 * 1000

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner-border" role="status" aria-hidden="true" />
        <span className="visually-hidden">Loading...</span>
      </div>
    )
  }
  return user ? children : <Navigate to="/login" replace />
}

const AppContent = () => {
  const { isColorModeSet, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')
  const storedTheme = useSelector((state) => state.theme)
  const { logout, user } = useAuth()
  const { isTracking, locationError } = useGlobalLocation()
  const timerRef = useRef(null)

  // Session event tracking
  useEffect(() => {
    if (user && !sessionEventTracker.isInitialized) {
      sessionEventTracker.initialize(
        user.id || user.email,
        user.email,
        user.role || user.userRole
      ).catch(error => {
        console.error('Failed to initialize session event tracker:', error)
      })
    } else if (user && sessionEventTracker.isInitialized) {
      sessionEventTracker.updateUser(
        user.id || user.email,
        user.email,
        user.role || user.userRole
      )
    } else if (!user && sessionEventTracker.isInitialized) {
      sessionEventTracker.stop().catch(error => {
        console.error('Failed to stop session event tracker:', error)
      })
    }
  }, [user])

  // Inactivity logout
  useEffect(() => {
    if (!user) return
    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => logout(), INACTIVITY_LIMIT)
    }
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click', 'submit']
    events.forEach(event => window.addEventListener(event, resetTimer, true))
    resetTimer()

    const checkForceLogout = () => {
      if (localStorage.getItem('forceLogoutAll')) {
        logout()
        localStorage.removeItem('forceLogoutAll')
      }
    }
    window.addEventListener('storage', checkForceLogout)
    checkForceLogout()

    return () => {
      events.forEach(event => window.removeEventListener(event, resetTimer, true))
      if (timerRef.current) clearTimeout(timerRef.current)
      window.removeEventListener('storage', checkForceLogout)
    }
  }, [user, logout])

  // Theme initialization
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split('?')[1])
    const theme = urlParams.get('theme') && urlParams.get('theme').match(/^[A-Za-z0-9\s]+/)[0]
    if (theme) {
      setColorMode(theme)
    }
    if (isColorModeSet()) {
      return
    }
    setColorMode(storedTheme)
  }, [])

  // Log location errors only
  useEffect(() => {
    if (locationError && locationError !== 'No user logged in. Please log in to start location tracking.') {
      console.error('❌ Location tracking error:', locationError)
    }
  }, [isTracking, locationError])

  return (
    <ChunkErrorBoundary>
      <LoadingBoundary timeout={100}>
        <Routes>
          <Route exact path="/login" name="Login Page" element={<Login />} />
          <Route exact path="/register" name="Register Page" element={<Register />} />
          <Route exact path="/404" name="Page 404" element={<Page404 />} />
          <Route exact path="/500" name="Page 500" element={<Page500 />} />
          <Route
            path="*"
            name="Home"
            element={
              <PrivateRoute>
                  <DefaultLayout />
              </PrivateRoute>
            }
          />
        </Routes>
      </LoadingBoundary>
    </ChunkErrorBoundary>
  )
}

const App = () => {
  // Initialize services on app startup
  useEffect(() => {
    // Initialize session event tracker
    sessionEventTracker.initialize().catch(error => {
      console.warn('Failed to initialize session event tracker:', error)
    })

    // Initialize services in parallel
    const initServices = async () => {
      try {
        await permissionManager.initializePermissions()
        
        notificationService.initialize().catch(error => {
          console.warn('Failed to initialize notification service:', error)
        })

        setTimeout(async () => {
          try {
            const status = notificationService.getPermissionStatus()
            if (status.permission === 'default') {
              await notificationService.requestPermission()
            }
          } catch (error) {
            console.log('Notification permission status:', notificationService.getPermissionStatus().permission)
          }
        }, 3000)
      } catch (error) {
        console.error('Error initializing services:', error)
      }
    }

    initServices()

    // Handle service worker messages
    const handleServiceWorkerMessage = (event) => {
      if (event.data) {
        if (event.data.type === 'NOTIFICATION_CLICK') {
          console.log('Notification clicked:', event.data)
        } else if (event.data.type === 'NAVIGATE') {
          console.log('Navigating to:', event.data.destination)
          window.location.hash = event.data.destination
        }
      }
    }

    navigator.serviceWorker?.addEventListener('message', handleServiceWorkerMessage)

    return () => {
      navigator.serviceWorker?.removeEventListener('message', handleServiceWorkerMessage)
    }
  }, [])

  return (
    <HashRouter>
      <AuthProvider>
        <NotificationProvider>
          <LocationProvider>
            <GlobalLocationProvider>
              <ToastProvider>
                <ConnectionStatus />
                <InAppNotificationToaster />
                <AppContent />
                <ManualCheckInModal />
                <LocationPermissionPrompt />
              </ToastProvider>
            </GlobalLocationProvider>
          </LocationProvider>
        </NotificationProvider>
      </AuthProvider>
    </HashRouter>
  )
}

export default App