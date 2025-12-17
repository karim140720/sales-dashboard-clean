import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilSpeedometer, cilChartLine, cilNotes, cilBasket, cilPeople } from '@coreui/icons'

/**
 * BottomNav Component - Example navigation component for documentation
 * Used in the Tabs documentation page to show bottom navigation patterns
 */
const BottomNav = () => {
  return (
    <nav className="app-bottom-nav d-md-none">
      <ul className="nav">
        <li>
          <a href="#/dashboard" aria-label="Dashboard">
            <CIcon icon={cilSpeedometer} size="lg" className="icon-speedometer" />
            <span className="nav-label">Dashboard</span>
          </a>
        </li>
        <li>
          <a href="#/overview" aria-label="Overview">
            <CIcon icon={cilChartLine} size="lg" className="icon-pie-chart" />
            <span className="nav-label">Overview</span>
          </a>
        </li>
        <li>
          <a href="#/tasks" aria-label="Tasks">
            <CIcon icon={cilNotes} size="lg" className="icon-notebook" />
            <span className="nav-label">Tasks</span>
          </a>
        </li>
        <li>
          <a href="#/orders" aria-label="Orders">
            <CIcon icon={cilBasket} size="lg" className="icon-basket" />
            <span className="nav-label">Orders</span>
          </a>
        </li>
        <li>
          <a href="#/customers" aria-label="Customers">
            <CIcon icon={cilPeople} size="lg" className="icon-people" />
            <span className="nav-label">Customers</span>
          </a>
        </li>
      </ul>
    </nav>
  )
}

export default BottomNav
export { BottomNav }
