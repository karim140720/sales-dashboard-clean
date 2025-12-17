import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilSpeedometer, cilPieChart, cilNotes, cilBasket, cilPeople } from '@coreui/icons'
const _bottomNav = (
  <nav className="app-bottom-nav d-md-none">
    <ul className="nav">
      <li>
        <a href="#/dashboard" aria-label="Dashboard">
          <i className="icon-speedometer" />
          <span className="nav-label">Dashboard</span>
        </a>
      </li>
      <li>
        <a href="#/overview" aria-label="Overview">
          <i className="icon-pie-chart" />
          <span className="nav-label">Overview</span>
        </a>
      </li>
      <li>
        <a href="#/dailytasks" aria-label="Tasks">
          <i className="icon-notebook" />
          <span className="nav-label">Tasks</span>
        </a>
      </li>
      <li>
        <a href="#/orders" aria-label="Orders">
          <i className="icon-basket" />
          <span className="nav-label">Orders</span>
        </a>
      </li>
      <li>
        <a href="#/customers" aria-label="Customers">
          <i className="icon-people" />
          <span className="nav-label">Customers</span>
        </a>
      </li>
    </ul>
  </nav>
) // Example bottom nav structure

export default _bottomNav
