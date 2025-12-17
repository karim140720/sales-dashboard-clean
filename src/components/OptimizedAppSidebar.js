import React, { useMemo, useCallback, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import OptimizedAppSidebarNav from './OptimizedAppSidebarNav'
import navigation from '../_nav'
import logoImage from './DH1.png'
import logoImage2 from './dh2.png'

/**
 * Optimized AppSidebar Component
 * - Memoizes sidebar state
 * - Prevents unnecessary DOM manipulations
 * - Optimizes image loading with lazy loading
 * - Uses CSS transitions instead of JS for animations
 * - Ensures sidebar auto-closes on mobile when a nav link is clicked
 */
const OptimizedAppSidebar = () => {
  const dispatch = useDispatch()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)

  // Memoize navigation items
  const memoizedNav = useMemo(() => navigation, [navigation])

  // Memoize toggle handlers
  const handleToggleSidebar = useCallback(() => {
    dispatch({ type: 'set', sidebarUnfoldable: !unfoldable })
  }, [unfoldable, dispatch])

  const handleCloseSidebar = useCallback(() => {
    dispatch({ type: 'set', sidebarShow: false })
  }, [dispatch])

  // Handler to close sidebar on mobile after nav item click (including react-router NavLink & <a>)
  useEffect(() => {
    if (!sidebarShow || window.innerWidth >= 992) return

    // Delegate click: if it's a link or inside a nav-link, close the sidebar
    const sidebar = document.querySelector('.sidebar-overlay')
    if (!sidebar) return
    const handler = (e) => {
      // Only fire for left click
      if (e.button !== undefined && e.button !== 0) return

      let el = e.target
      // Traverse up to find a <a> or .nav-link
      while (el && el !== sidebar) {
        if (
          (el.tagName && el.tagName.toLowerCase() === 'a' && el.href) ||
          el.classList?.contains('nav-link')
        ) {
          // Only close for internal navigation (not external links with target="_blank")
          if (
            !el.target ||
            el.target === '_self' ||
            (el.target === '' && (!el.hasAttribute('rel') || !el.rel.includes('external')))
          ) {
            handleCloseSidebar()
          }
          break
        }
        el = el.parentNode
      }
    }
    sidebar.addEventListener('click', handler)
    return () => sidebar.removeEventListener('click', handler)
  }, [sidebarShow, handleCloseSidebar])

  // Fallback: for direct children rendering, e.g., if onNavItemClick is called from sidebar nav component
  const handleNavItemClick = useCallback(() => {
    if (window.innerWidth < 992) {
      handleCloseSidebar()
    }
  }, [handleCloseSidebar])

  // Outside click detection for mobile
  React.useEffect(() => {
    if (!sidebarShow || window.innerWidth >= 992) return
    const handleClickOutside = (e) => {
      const sidebar = document.querySelector('.sidebar-overlay')
      if (sidebar && !sidebar.contains(e.target)) {
        handleCloseSidebar()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [sidebarShow, handleCloseSidebar])

  return (
    <>
      <div
        className="sidebar-overlay"
        style={{
          position: 'fixed',
          left: 0,
          right: 'auto',
          top: 0,
          bottom: 0,
          width: unfoldable ? '280px' : '60px',
          height: '100vh',
          zIndex: 1030,
          backgroundColor: '#fff',
          borderRight: '1px solid #e9ecef',
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          willChange: sidebarShow ? 'width' : 'auto',
          display: sidebarShow ? 'flex' : 'none',
          flexDirection: 'column',
          boxShadow: '0 2px 8px rgba(32,40,62,0.10)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem',
            borderBottom: '1px solid #e9ecef',
            minHeight: '70px',
            willChange: 'auto'
          }}
        >
          {unfoldable && sidebarShow && (
            <img
              src={logoImage2}
              alt="DhyafaTech Logo"
              loading="lazy"
              decoding="async"
              style={{
                width: '180px',
                height: 'auto',
                willChange: 'auto'
              }}
            />
          )}
          {!unfoldable && sidebarShow && (
            <img
              src={logoImage}
              alt="DhyafaTech Logo"
              loading="lazy"
              decoding="async"
              style={{
                width: '40px',
                height: 'auto',
                marginLeft: '-0.4rem'
              }}
            />
          )}

          {/* Close button for mobile */}
          {sidebarShow && (
            <button
              className="d-lg-none sidebar-close-btn"
              onClick={handleCloseSidebar}
              aria-label="Close Sidebar"
              style={{
                width: '40px',
                height: '40px',
                position: 'absolute',
                top: '1.25rem',
                left: unfoldable ? '1rem' : '50%',
                transform: unfoldable ? 'none' : 'translateX(-50%)',
                zIndex: 1050,
                backgroundColor: '#ffffff',
                border: '2px solid #634e9b',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 12px rgba(99, 78, 155, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = unfoldable ? 'scale(1.1)' : 'translateX(-50%) scale(1.1)'
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(99, 78, 155, 0.4)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = unfoldable ? 'none' : 'translateX(-50%)'
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(99, 78, 155, 0.3)'
              }}
            >
              <i className="bi bi-arrow-left" style={{ fontSize: '1.3rem', color: '#634e9b' }}></i>
            </button>
          )}

          {/* Toggle button for desktop */}
          <button
            className="d-none d-lg-flex"
            onClick={handleToggleSidebar}
            aria-label="Toggle Sidebar Width"
            style={{
              width: '38px',
              height: '38px',
              backgroundColor: '#ffffff',
              border: 'none',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(32,40,62,0.10)',
              transition: 'all 0.2s ease',
              willChange: 'auto'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(32,40,62,0.15)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(32,40,62,0.10)'
            }}
          >
            <i className={`bi bi-chevron-${unfoldable ? 'left' : 'right'}`}></i>
          </button>
        </div>

        {/* Navigation - Optimized */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'thin',
            willChange: 'auto'
          }}
        >
          <OptimizedAppSidebarNav items={memoizedNav} unfoldable={unfoldable} onNavItemClick={handleNavItemClick} />
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '1rem',
            borderTop: '1px solid #e9ecef',
            backgroundColor: '#f8f9fa',
            textAlign: 'center',
            willChange: 'auto'
          }}
        >
          <small style={{ color: '#6c757d', fontSize: '0.75rem' }}>
            {unfoldable ? 'Sales Dashboard v2.0' : 'v2.0'}
          </small>
        </div>
      </div>
    </>
  )
}

export default React.memo(OptimizedAppSidebar)
