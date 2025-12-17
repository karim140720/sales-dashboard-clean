import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { AppContent, AppFooter, AppHeader } from '../components/index'
// Use optimized sidebar for better PWA performance (reduces re-renders and heavy DOM)
import OptimizedAppSidebar from '../components/OptimizedAppSidebar'
import AppBottomNav from '../components/AppBottomNav'
import CacheModal from '../components/cachemodal'
import { useAuth } from '../context/AuthContext'
import NotificationToast from '../components/NotificationToast'

const DefaultLayout = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)

  // Calculate sidebar width dynamically - MUST match sidebar and header calculations
  const getSidebarWidth = () => {
    if (!sidebarShow) return 0
    return unfoldable ? 280 : 60  // Fixed: was 80, should be 60 to match sidebar
  }

  const sidebarWidth = getSidebarWidth()
  
  // Set CSS custom property for synchronized transitions
  React.useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', `${sidebarWidth}px`)
  }, [sidebarWidth])

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [user, navigate])

  // Performance tracking: Measure time to homepage render (immediate - when layout renders)
  useEffect(() => {
    // Mark homepage render immediately when DefaultLayout mounts
    // This happens right after purple loading screen closes
    if (typeof window !== 'undefined' && window.performance) {
      // Mark homepage render immediately (not waiting for data)
      if (window.performance.mark) {
        window.performance.mark('homepage-render')
      }
      
      // Calculate and log times from both PWA open and app start
      const times = []
      
      // Time from PWA open (most accurate for user experience)
      if (window.__PWA_START_TIME__) {
        const timeFromPWA = performance.now() - window.__PWA_START_TIME__
        times.push(`PWA Open → Homepage: ${timeFromPWA.toFixed(2)}ms`)
        
        // Try to measure using Performance API
        if (window.performance.measure) {
          try {
            window.performance.measure('pwa-to-homepage', 'pwa-open-start', 'homepage-render')
            const measure = window.performance.getEntriesByName('pwa-to-homepage')[0]
            if (measure) {
              times[0] = `PWA Open → Homepage: ${measure.duration.toFixed(2)}ms`
            }
          } catch (e) {
            // Fallback already set
          }
        }
      }
      
      // Time from app start (JavaScript execution)
      if (window.__APP_START_TIME__) {
        const timeFromAppStart = performance.now() - window.__APP_START_TIME__
        times.push(`App Start → Homepage: ${timeFromAppStart.toFixed(2)}ms`)
      }
      
      // Log all measurements
      if (times.length > 0) {
        console.log(`⏱️ Homepage Load Times (UI Visible):\n  • ${times.join('\n  • ')}`)
        console.log(`📊 Note: Data is loading in background - homepage UI is visible immediately`)
      }
    }
  }, []) // Run once on mount - don't wait for user
  
  // Listen for global open-manual-checkin event (dispatched by AppBottomNav)
  useEffect(() => {
    const handler = (e) => {
      // Navigate to customers page and include state to indicate the modal should open
      navigate('/customers', { state: { openManualCheckin: true } })
    }
    window.addEventListener('open-manual-checkin', handler)
    return () => window.removeEventListener('open-manual-checkin', handler)
  }, [navigate])
  
  return (
    <div className="d-flex min-vh-100">
      {/* Use optimized sidebar implementation */}
      <OptimizedAppSidebar />
      <div
        className={`wrapper flex-grow-1 d-flex flex-column min-vh-100 main-content-area ${
          sidebarShow && unfoldable ? 'sidebar-expanded' : ''
        }`}
        style={{
          marginLeft: `${sidebarWidth}px`,
          transition: 'margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          minHeight: '100vh',
          overflowX: 'hidden',
          willChange: sidebarWidth > 0 ? 'margin-left' : 'auto',
          backgroundColor: 'transparent',
          boxShadow: 'none',
          paddingTop: '0px'
        }}
      >
        <AppHeader />
        <div className="body flex-grow-1" style={{ overflowX: 'hidden' }}>
          <AppContent />
        </div>
        <AppFooter />
      </div>
      <AppBottomNav />
      {/* Global cache modal for inactivity timeout (hidden, only triggers on timeout) */}
      <CacheModal visible={false} onClose={() => {}} />
      {/* <NotificationToast /> */}
    </div>
  )
}

export default DefaultLayout
