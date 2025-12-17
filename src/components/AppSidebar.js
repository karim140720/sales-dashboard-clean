import React from 'react'
import { useSelector, useDispatch } from 'react-redux'

import { AppSidebarNav } from './AppSidebarNav'

// sidebar nav config
import navigation from '../_nav'
import logoImage from './DH1.png'

const AppSidebar = () => {
  const dispatch = useDispatch()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)

  return (
    <>
      {/* Modern Sidebar */}
      <div
        className={`sidebar-overlay top-0 start-0 d-flex flex-column bg-white duration-300 position-fixed ${
          sidebarShow ? 'slide-in' : 'slide-out'
        }`}
        style={{
          direction: 'ltr',
          width: unfoldable ? '280px' : '60px',
          height: '100vh',
          minHeight: '100vh',
          borderRight: '1px solid #e9ecef',
          zIndex: 1030
        }}
      >
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between p-3 border-bottom">
          {unfoldable && sidebarShow && (
            <div className="d-flex align-items-center">
              <img
                src={logoImage}
                alt="DhyafaTech Logo"
                className="rounded"
                style={{
                  width: '180px',
                  height: 'auto',
                }}
              />
            </div>
          )}
          {!unfoldable && sidebarShow && (
            <div className="d-flex align-items-center">
              <img
                src={logoImage}
                alt="DhyafaTech Logo"
                className="rounded"
                style={{
                  width: '40px',
                  height: 'auto',
                  marginLeft: '-0.4rem'
                }}
              />
            </div>
          )}

          {/* Close button for mobile - left arrow at top center */}
          {sidebarShow && (
            <button
              className="d-lg-none position-absolute bg-white border-0 shadow-sm rounded-circle align-items-center justify-content-center sidebar-close-btn"
              onClick={() => dispatch({ type: 'set', sidebarShow: false })}
              aria-label="Close Sidebar"
              style={{
                width: '40px',
                height: '40px',
                top: '1.25rem',
                left: unfoldable ? '1rem' : '50%',
                zIndex: 1050,
                transition: 'all 0.3s ease',
                                display: 'flex',
                cursor: 'pointer',
                border: '2px solid #634e9b'
              }}
            >
              <i className="bi bi-arrow-left" style={{ fontSize: '1.3rem', color: '#634e9b', fontWeight: 'bold' }}></i>
            </button>
          )}

          {/* Toggle button for desktop */}
          <button
            className="d-none d-lg-flex bg-white border-0 shadow rounded-circle align-items-center justify-content-center"
            onClick={() => dispatch({ type: 'set', sidebarUnfoldable: !unfoldable })}
            aria-label="Toggle Sidebar Width"
            style={{
              width: '38px',
              height: '38px',
              boxShadow: '0 2px 8px rgba(32,40,62,0.10)'
            }}
          >
            <i className={`bi bi-chevron-${unfoldable ? 'left' : 'right'}`}></i>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-grow-1 overflow-auto" style={{ scrollbarWidth: 'none' }}>
          <AppSidebarNav items={navigation} />
        </div>

        {/* Footer */}
        <div className="p-3 border-top bg-light">
          <div className="d-flex align-items-center justify-content-center">
            <small className="text-muted">
              {unfoldable ? 'Sales Dashboard v2.0' : 'v2.0'}
            </small>
          </div>
        </div>
      </div>
    </>
  )
}

export default React.memo(AppSidebar)
