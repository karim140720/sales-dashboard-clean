import React, { useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { CIcon } from '@coreui/icons-react'
import { cilPeople, cilTask, cilInfo, cilUser, cilNotes, cilChartPie, cilMap, cilSpreadsheet, cilBuilding, cilCalculator, cilBell } from '@coreui/icons'

/**
 * Optimized Navigation Item Component
 * Memoized to prevent re-renders of unchanged items
 */
const NavItemMemo = React.memo(({ item, unfoldable }) => (
  <div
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
        transition: 'background 0.2s ease, color 0.2s ease',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: unfoldable ? 'normal' : 'nowrap'
      })}
    >
      <span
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
      {unfoldable && (
        <span
          style={{
            fontSize: '0.8rem',
            letterSpacing: '0.01em',
            flex: 1,
            minWidth: 0,
          }}
        >
          {item.name}
        </span>
      )}
      {item.badge && (
        <span
          style={{
            display: 'inline-block',
            padding: '0.25rem 0.7rem',
            borderRadius: 8,
            fontSize: '0.75rem',
            backgroundColor: '#f43f5e',
            color: '#fff',
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {item.badge}
        </span>
      )}
    </NavLink>
  </div>
))

NavItemMemo.displayName = 'NavItem'

/**
 * Optimized Sidebar Navigation Component
 * Only re-renders when data or unfoldable state changes
 * Individual nav items are memoized to prevent cascading re-renders
 */
const OptimizedAppSidebarNav = React.memo(({ items = [], unfoldable = true }) => {
  // Memoize items array
  const memoizedItems = useMemo(() => items, [items])
  const memoizedUnfoldable = useMemo(() => unfoldable, [unfoldable])

  return (
    <nav style={{ width: '100%', willChange: 'auto' }}>
      {memoizedItems.map((item) => (
        <NavItemMemo
          key={item.to}
          item={item}
          unfoldable={memoizedUnfoldable}
        />
      ))}
    </nav>
  )
}, (prevProps, nextProps) => {
  // Custom comparison function
  // Return true if props are equal (no re-render needed)
  return (
    prevProps.unfoldable === nextProps.unfoldable &&
    prevProps.items === nextProps.items &&
    prevProps.items.length === nextProps.items.length
  )
})

OptimizedAppSidebarNav.displayName = 'OptimizedAppSidebarNav'

export default OptimizedAppSidebarNav
