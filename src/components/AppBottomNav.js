import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import CIcon from '@coreui/icons-react'
import {
  cilMenu,
  cilChartLine,
  cilTask,
  cilCart,
  cilPeople,
} from '@coreui/icons'
import './AppBottomNav.scss'

const AppBottomNav = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const sidebarShow = useSelector((state) => state.sidebarShow)

  const navItems = [
    {
      icon: cilChartLine,
      label: 'Overview',
      path: '/overview',
      ariaLabel: 'Overview',
    },
    {
      icon: cilTask,
      label: 'Tasks',
      path: '/tasks',
      ariaLabel: 'Tasks',
    },
    {
      icon: cilCart,
      label: 'Orders',
      path: '/orders',
      ariaLabel: 'Orders',
    },
    {
      icon: cilPeople,
      label: 'Customers',
      path: '/customers',
      ariaLabel: 'Customers',
    },
  ]

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/')
  }

  const activeIndex = navItems.findIndex(item => isActive(item.path))
  const hasActiveItem = activeIndex >= 0

  const handleSidebarToggle = () => {
    dispatch({ type: 'set', sidebarShow: !sidebarShow })
  }

  return (
    <nav className="app-bottom-nav d-md-none">
      <div className="nav-backdrop"></div>
      <div className="nav-glow"></div>
      
      {/* Sidebar Toggle Button */}
      <button
        className={`nav-item sidebar-toggle ${sidebarShow ? 'active' : ''}`}
        onClick={handleSidebarToggle}
        aria-label="Toggle Sidebar"
        type="button"
        title="Menu"
        style={{ '--item-index': -1 }}
      >
        <div className="nav-item-backdrop"></div>
        <div className="nav-icon-wrapper">
          <CIcon icon={cilMenu} size="lg" className="nav-icon" />
          <div className="icon-glow"></div>
        </div>
        <span className="nav-label">Menu</span>
        <div className="nav-ripple"></div>
      </button>

      {/* Navigation Items */}
      {navItems.map((item, index) => (
        <button
          key={item.path}
          className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
          aria-label={item.ariaLabel}
          type="button"
          title={item.label}
          style={{ '--item-index': index }}
        >
          <div className="nav-item-backdrop"></div>
          <div className="nav-icon-wrapper">
            <CIcon icon={item.icon} size="lg" className="nav-icon" />
            <div className="icon-glow"></div>
          </div>
          <span className="nav-label">{item.label}</span>
          <div className="nav-ripple"></div>
        </button>
      ))}
      
      {hasActiveItem && (
        <div 
          className="nav-indicator" 
          style={{ '--active-index': activeIndex + 1 }}
        ></div>
      )}
    </nav>
  )
}

export default AppBottomNav
