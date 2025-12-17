import React, { useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { CIcon } from '@coreui/icons-react'
import { cilPeople, cilTask, cilInfo, cilUser, cilNotes, cilChartPie, cilMap, cilSpreadsheet, cilBuilding, cilCalculator, cilBell } from '@coreui/icons'

// Inline SVG for cilChartPie
const ChartPieIcon = ({ style = {} }) => (
  <svg viewBox="0 0 512 512" fill="currentColor" width="16px" height="16px" style={style} aria-hidden="true" focusable="false">
    <path d="M256 32c-13.3 0-24 10.7-24 24v184h-184c-13.3 0-24 10.7-24 24C24 380.5 131.5 488 256 488s232-107.5 232-232S380.5 32 256 32zm24 24c0-13.3-10.7-24-24-24s-24 10.7-24 24v192h192c13.3 0 24 10.7 24 24 0 114.9-93.1 208-208 208S48 386.9 48 272c0-13.3 10.7-24 24-24h160V56z"/>
  </svg>
)

// Sidebar item list - matches _nav.js, add routes as needed
const sidebarNavItems = [
  {
    to: '/overview',
    icon: <ChartPieIcon style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Dashboard Overview',  
  },
  {
    to: '/customers',
    icon: <CIcon icon={cilPeople} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Customers',
  },
  {
    to: '/orders',
    icon: <CIcon icon={cilSpreadsheet} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Orders',
  },
  {
    to: '/customer-management',
    icon: <CIcon icon={cilPeople} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Customers Management',
  },
  {
    to: '/vendors',
    icon: <CIcon icon={cilBuilding} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Vendors',
  },
  {
    to: '/rep-routes',
    icon: <CIcon icon={cilMap} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Heat Map',
  },
  {
    to: '/map',
    icon: <CIcon icon={cilMap} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Routing',
  },
  {
    to: '/smart-recommendations',
    icon: <CIcon icon={cilChartPie} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Smart Recommendations',
  },
  {
    to: '/quotation-generator',
    icon: <CIcon icon={cilCalculator} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Quotation Generator',
  },
  {
    to: '/notification-center',
    icon: <CIcon icon={cilBell} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Notification Center',
  },  
  {
    to: '/tasks',
    icon: <CIcon icon={cilTask} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Tasks Management',
  },  
  {
    to: '/tasks?view=team',
    icon: <CIcon icon={cilTask} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Team Structure',
  },
  {
    to: '/user-management',
    icon: <CIcon icon={cilUser} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'User Management',
  },
  {
    to: '/help-center',
    icon: <CIcon icon={cilInfo} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Help Center',
  },
  {
    to: '/audit-log',
    icon: <CIcon icon={cilNotes} style={{ color: 'white', width: 16, height: 16 }} />,
    label: 'Audit Log',
  },
]

/**
 * Memoized individual nav item component
 * Prevents re-renders of unchanged items
 */
const NavItemComponent = React.memo(({ item }) => (
  <div
    className="dashboard-card"
    style={{
      margin: '0.35rem 0',
      borderRadius: 10,
      background: '#fff',
      overflow: 'hidden',
      padding: 0,
      willChange: 'auto'
    }}
  >
    <NavLink
      to={item.to}
      className="sidebar-nav-link"
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.6rem 0.9rem',
        textDecoration: 'none',
        background: isActive
          ? 'linear-gradient(135deg, rgba(99, 78, 155, 0.15) 0%, rgba(139, 123, 184, 0.12) 100%)'
          : 'transparent',
        color: isActive ? 'rgb(99,78,155)' : '#22223b',
        fontWeight: 600,
        borderRadius: 12,
        willChange: 'background, color',
        transition: 'background 0.2s ease, color 0.2s ease'
      })}
    >
      <span
        className="stat-card-icon"
        style={{
          width: 28,
          height: 28,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.9rem',
          borderRadius: 8,
          background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
          color: '#fff',
          marginRight: '0.5rem',
          flexShrink: 0,
          willChange: 'auto'
        }}
      >
        {item.icon}
      </span>
      <span
        style={{
          fontSize: '0.8rem',
          letterSpacing: '0.01em',
          flex: 1,
          minWidth: 0,
        }}
      >
        {item.label}
      </span>
      {item.badge && (
        <span
          className="user-badge"
          style={{
            display: 'inline-block',
            padding: '0.25rem 0.7rem',
            borderRadius: 8,
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#fff',
            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
            marginLeft: 'auto',
            minWidth: 'unset'
          }}
        >
          {item.badge}
        </span>
      )}
    </NavLink>
  </div>
))

NavItemComponent.displayName = 'NavItem'

/**
 * Optimized AppSidebarNav Component
 * - Memoizes navigation items array
 * - Uses memoized individual nav items to prevent cascading re-renders
 * - Only re-renders when navigation data changes
 */
export const AppSidebarNav = React.memo(() => {
  // Memoize items array to prevent new references on every render
  const memoizedItems = useMemo(() => sidebarNavItems, [])

  return (
    <nav style={{ width: '100%', willChange: 'auto' }}>
      {memoizedItems.map((item) => (
        <NavItemComponent key={item.to} item={item} />
      ))}
    </nav>
  )
}, () => {
  // Custom comparison: this component has no props that change
  // So it should never need to re-render
  return true
})