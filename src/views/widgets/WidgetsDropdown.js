import React from 'react'
import PropTypes from 'prop-types'
import { CRow, CCol } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilMoney,
  cilBasket,
  cilChartLine,
  cilPeople,
} from '@coreui/icons'
import './WidgetsDropdown.css'

const WidgetsDropdown = ({ stats = {}, className = '' }) => {
  return (
    <CRow className={`${className} g-4 mb-4 align-items-stretch`}>
      <CCol xs={12} sm={6} md={3}>
        <div className="dashboard-stat-card">
          <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
            <CIcon icon={cilMoney} />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-label">Total Sales</div>
            <div className="stat-card-value">{Number(stats.monthlyOrderAmount || 0).toLocaleString()}</div>
          </div>
        </div>
      </CCol>
      <CCol xs={12} sm={6} md={3}>
        <div className="dashboard-stat-card">
          <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
            <CIcon icon={cilBasket} />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-label">Total Orders</div>
            <div className="stat-card-value">{stats.monthlyOrders || 0}</div>
          </div>
        </div>
      </CCol>
      <CCol xs={12} sm={6} md={3}>
        <div className="dashboard-stat-card">
          <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
            <CIcon icon={cilChartLine} />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-label">Average Daily Orders</div>
            <div className="stat-card-value">{stats.avgVisitsPerDay || 0}</div>
          </div>
        </div>
      </CCol>
      <CCol xs={12} sm={6} md={3}>
        <div className="dashboard-stat-card">
          <div className="stat-card-icon" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
            <CIcon icon={cilPeople} />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-label">Total Customers</div>
            <div className="stat-card-value">{stats.monthlyCustomers || 0}</div>
          </div>
        </div>
      </CCol>
    </CRow>
  )
}

WidgetsDropdown.propTypes = {
  className: PropTypes.string,
  stats: PropTypes.shape({
    monthlyOrderAmount: PropTypes.number,
    monthlyOrders: PropTypes.number,
    avgVisitsPerDay: PropTypes.number,
    monthlyCustomers: PropTypes.number,
  }),
}

export default WidgetsDropdown
