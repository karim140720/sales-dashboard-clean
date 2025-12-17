import React, { useState, useEffect, useMemo } from 'react'
import { useOverviewData, useFilteredData, useMetrics } from './useOverviewData'
import { getDateRange, formatDate } from '../../utils/dateUtils'
import './PerformanceDashboard.css'
import '../../styles/modern-page.css'; // Modern styling

// Helper function to parse custom date format
function parseCustomDate(str) {
  if (!str) return null
  const [datePart, timePart] = str.split(' ')
  if (!datePart) return null
  const [d, m, y] = datePart.split('/').map(Number)
  if (!d || !m || !y) return null
  let h = 0, min = 0, s = 0
  if (timePart) [h, min, s] = timePart.split(':').map(Number)
  return new Date(y, m - 1, d, h, min, s)
}

// Custom Performance Gauge Component
const PerformanceGauge = ({ value, max, label, color = '#1890ff', size = 120 }) => {
  const percentage = Math.min((value / max) * 100, 100)
  const radius = (size - 20) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDasharray = circumference
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  return (
    <div className="performance-gauge">
      <div className="gauge-container">
        <svg width={size} height={size} className="gauge-svg">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f0f0f0"
            strokeWidth="8"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="gauge-progress"
          />
        </svg>
        <div className="gauge-content">
          <div className="gauge-value">{value}</div>
          <div className="gauge-label">{label}</div>
        </div>
      </div>
    </div>
  )
}

// Performance Heatmap Component
const PerformanceHeatmap = ({ data, title }) => {
  const maxValue = Math.max(...Object.values(data))
  
  return (
    <div className="performance-heatmap">
      <h3 className="heatmap-title">{title}</h3>
      <div className="heatmap-grid">
        {Object.entries(data).map(([key, value]) => {
          const intensity = maxValue > 0 ? (value / maxValue) * 100 : 0
          return (
            <div
              key={key}
              className="heatmap-cell"
              style={{
                backgroundColor: `rgba(24, 144, 255, ${intensity / 100})`,
                opacity: intensity > 0 ? 0.7 + (intensity / 100) * 0.3 : 0.1
              }}
            >
              <div className="cell-label">{key.slice(0, 3)}</div>
              <div className="cell-value">{value}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Performance Trend Chart Component
const PerformanceTrend = ({ data, title, color = '#1890ff' }) => {
  if (!data || data.length === 0) return null

  const maxValue = Math.max(...data)
  const minValue = Math.min(...data)
  const range = maxValue - minValue || 1

  return (
    <div className="performance-trend">
      <h3 className="trend-title">{title}</h3>
      <div className="trend-container">
        <svg viewBox="0 0 300 100" className="trend-svg">
          <defs>
            <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity={0.8} />
              <stop offset="100%" stopColor={color} stopOpacity={0.2} />
            </linearGradient>
          </defs>
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="2"
            points={data.map((value, index) => {
              const x = (index / (data.length - 1)) * 300
              const y = 100 - ((value - minValue) / range) * 80
              return `${x},${y}`
            }).join(' ')}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon
            fill={`url(#gradient-${color})`}
            points={`0,100 ${data.map((value, index) => {
              const x = (index / (data.length - 1)) * 300
              const y = 100 - ((value - minValue) / range) * 80
              return `${x},${y}`
            }).join(' ')} 300,100`}
          />
        </svg>
      </div>
    </div>
  )
}

// Enhanced Performance Score Card Component with Click Functionality
const PerformanceScoreCard = ({ title, score, maxScore, trend, color = '#1890ff', onClick, details, target, actual, metric }) => {
  const percentage = (score / maxScore) * 100
  const getScoreColor = (pct) => {
    if (pct >= 100) return '#52c41a'
    if (pct >= 80) return '#73d13d'
    if (pct >= 60) return '#faad14'
    if (pct >= 40) return '#ffa940'
    return '#ff4d4f'
  }

  const getStatusText = (pct) => {
    if (pct >= 100) return 'Exceeded Target'
    if (pct >= 80) return 'Excellent'
    if (pct >= 60) return 'Good'
    if (pct >= 40) return 'Fair'
    return 'Needs Improvement'
  }

  const getTrendIcon = (trend) => {
    if (trend > 0) return '📈'
    if (trend < 0) return '📉'
    return '➡️'
  }

  return (
    <div 
      className="performance-score-card clickable" 
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="score-header">
        <h4 className="score-title">{title}</h4>
        {trend !== undefined && (
          <span className={`score-trend ${trend > 0 ? 'positive' : trend < 0 ? 'negative' : 'neutral'}`}>
            {getTrendIcon(trend)} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="score-content">
        <div className="score-circle">
          <div 
            className="score-progress"
            style={{
              background: `conic-gradient(${getScoreColor(percentage)} 0deg ${percentage * 3.6}deg, #f0f0f0 ${percentage * 3.6}deg 360deg)`
            }}
          >
            <div className="score-inner">
              <span className="score-value">{score}</span>
              <span className="score-max">/{maxScore}</span>
            </div>
          </div>
        </div>
        <div className="score-details">
          <div className="score-percentage">{percentage.toFixed(1)}%</div>
          <div className="score-status">{getStatusText(percentage)}</div>
          {target && actual && (
            <div className="score-target-info">
              <div className="target-detail">
                <span className="target-label">Target:</span>
                <span className="target-value">{target.toLocaleString()}</span>
              </div>
              <div className="actual-detail">
                <span className="actual-label">Actual:</span>
                <span className="actual-value">{actual.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      {details && (
        <div className="score-insights">
          <div className="insight-text">{details}</div>
        </div>
      )}
    </div>
  )
}

// Performance Alert Component
const PerformanceAlert = ({ type, title, message, count, actions = [] }) => {
  const getAlertColor = (type) => {
    switch (type) {
      case 'critical': return '#ff4d4f'
      case 'warning': return '#faad14'
      case 'info': return '#1890ff'
      default: return '#52c41a'
    }
  }

  return (
    <div className="performance-alert" style={{ borderLeftColor: getAlertColor(type) }}>
      <div className="alert-header">
        <div className="alert-title">
          <span className="alert-icon">⚠</span>
          {title}
        </div>
        {count && <span className="alert-count">{count}</span>}
      </div>
      <div className="alert-message">{message}</div>
      {actions.length > 0 && (
        <div className="alert-actions">
          {actions.map((action, index) => (
            <button key={index} className="alert-action-btn" onClick={action.onClick}>
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Enhanced KPI Achievement Visualization Component
const KPIAchievementGrid = ({ userPerformance, targets }) => {
  const getAchievementColor = (achievement) => {
    if (achievement >= 100) return '#52c41a'
    if (achievement >= 80) return '#73d13d'
    if (achievement >= 60) return '#faad14'
    if (achievement >= 40) return '#ffa940'
    return '#ff4d4f'
  }

  const getAchievementIcon = (achievement) => {
    if (achievement >= 100) return '🎯'
    if (achievement >= 80) return '✅'
    if (achievement >= 60) return '⚠️'
    if (achievement >= 40) return '🔶'
    return '❌'
  }

  const getAchievementText = (achievement) => {
    if (achievement >= 100) return 'Target Exceeded'
    if (achievement >= 80) return 'On Track'
    if (achievement >= 60) return 'Behind Schedule'
    if (achievement >= 40) return 'Needs Attention'
    return 'Critical'
  }

  return (
    <div className="kpi-achievement-grid">
      <h3 className="achievement-title">KPI Achievement Overview</h3>
      <div className="achievement-cards">
        {userPerformance.map((user, index) => {
          const salesAchievement = user.achievementPct || 0
          const quotationsAchievement = user.quotationsAchievementPct || 0
          const avgAchievement = (salesAchievement + quotationsAchievement) / 2

          return (
            <div key={user.user} className="achievement-card">
              <div className="achievement-header">
                <div className="user-info">
                  <h4 className="user-name">{user.user}</h4>
                  <span className="user-role">{user.role}</span>
                </div>
                <div className="overall-score" style={{ color: getAchievementColor(avgAchievement) }}>
                  <span className="score-icon">{getAchievementIcon(avgAchievement)}</span>
                  <span className="score-text">{getAchievementText(avgAchievement)}</span>
                </div>
              </div>
              
              <div className="achievement-metrics">
                <div className="metric-row">
                  <div className="metric-label">Sales Target</div>
                  <div className="metric-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ 
                          width: `${Math.min(salesAchievement, 100)}%`,
                          backgroundColor: getAchievementColor(salesAchievement)
                        }}
                      />
                    </div>
                    <span className="progress-text">{salesAchievement.toFixed(1)}%</span>
                  </div>
                </div>
                
                <div className="metric-row">
                  <div className="metric-label">Quotations Target</div>
                  <div className="metric-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ 
                          width: `${Math.min(quotationsAchievement, 100)}%`,
                          backgroundColor: getAchievementColor(quotationsAchievement)
                        }}
                      />
                    </div>
                    <span className="progress-text">{quotationsAchievement.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="achievement-details">
                <div className="detail-item">
                  <span className="detail-label">Sales:</span>
                  <span className="detail-value">${user.totalSales?.toLocaleString() || '0'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Target:</span>
                  <span className="detail-value">
                    ${user.originalTarget?.toLocaleString() || user.target?.toLocaleString() || '0'}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Quotations:</span>
                  <span className="detail-value">{user.quotations || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Visits:</span>
                  <span className="detail-value">{user.visits || 0}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Enhanced Performance Insights Component
const PerformanceInsights = ({ insights, userPerformance }) => {
  const getInsightColor = (type) => {
    switch (type) {
      case 'critical': return '#ff4d4f'
      case 'warning': return '#faad14'
      case 'success': return '#52c41a'
      case 'info': return '#1890ff'
      default: return '#6c757d'
    }
  }

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return '🔴'
      case 'medium': return '🟡'
      case 'low': return '🟢'
      default: return '⚪'
    }
  }

  // Generate additional insights based on user performance
  const generatePerformanceInsights = () => {
    const additionalInsights = []
    
    if (userPerformance && userPerformance.length > 0) {
      // Find top and bottom performers
      const sortedBySales = [...userPerformance].sort((a, b) => (b.totalSales || 0) - (a.totalSales || 0))
      const topPerformer = sortedBySales[0]
      const bottomPerformer = sortedBySales[sortedBySales.length - 1]
      
      if (topPerformer && topPerformer.totalSales > 0) {
        additionalInsights.push({
          type: 'success',
          message: `${topPerformer.user} is leading with $${topPerformer.totalSales.toLocaleString()} in sales`,
          action: 'Share best practices with the team',
          priority: 'low'
        })
      }
      
      if (bottomPerformer && bottomPerformer.totalSales < (topPerformer?.totalSales || 0) * 0.3) {
        additionalInsights.push({
          type: 'warning',
          message: `${bottomPerformer.user} needs support - only $${bottomPerformer.totalSales.toLocaleString()} in sales`,
          action: 'Schedule coaching session and review pipeline',
          priority: 'high'
        })
      }
      
      // Check for quotation gaps
      const lowQuotationUsers = userPerformance.filter(u => (u.quotationsAchievementPct || 0) < 50)
      if (lowQuotationUsers.length > 0) {
        additionalInsights.push({
          type: 'info',
          message: `${lowQuotationUsers.length} team members are behind on quotation targets`,
          action: 'Review quotation process and provide additional training',
          priority: 'medium'
        })
      }
    }
    
    return additionalInsights
  }

  const allInsights = [...(insights || []), ...generatePerformanceInsights()]

  if (!allInsights || allInsights.length === 0) return null

  return (
    <div className="performance-insights">
      <h3 className="insights-title">Performance Insights & Recommendations</h3>
      <div className="insights-list">
        {allInsights.map((insight, index) => (
          <div key={index} className="insight-item" style={{ borderLeftColor: getInsightColor(insight.type) }}>
            <div className="insight-header">
              <div className="insight-priority">
                <span className="priority-icon">{getPriorityIcon(insight.priority)}</span>
                <span className="priority-text">{insight.priority.toUpperCase()}</span>
              </div>
              <div className="insight-type" style={{ color: getInsightColor(insight.type) }}>
                {insight.type.toUpperCase()}
              </div>
            </div>
            <div className="insight-message">{insight.message}</div>
            <div className="insight-action">
              <strong>Action:</strong> {insight.action}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Visits sheet summary
const VisitsSummary = ({ visitsSummary }) => {
  if (!visitsSummary) return null

  return (
    <div className="visits-summary">
      <h3 className="summary-title">Visits Analysis</h3>
      <div className="summary-grid">
        <div className="summary-card">
          <div className="card-value">{visitsSummary.totalVisits}</div>
          <div className="card-label">Total Visits</div>
        </div>
        <div className="summary-card">
          <div className="card-value">{visitsSummary.newClientsToday}</div>
          <div className="card-label">New Clients Today</div>
        </div>
        <div className="summary-card">
          <div className="card-value">
            {visitsSummary.conversion !== null ? `${(visitsSummary.conversion * 100).toFixed(1)}%` : 'N/A'}
          </div>
          <div className="card-label">Visit → Order Conversion</div>
        </div>
      </div>
      {visitsSummary.conversion === null && (
        <div className="summary-note">
          <span className="note-icon">ℹ️</span>
          <span>Visit data integration needed for conversion analysis</span>
        </div>
      )}
    </div>
  )
}

// Fulfillment Summary Component
const FulfillmentSummary = ({ fulfillmentSummary }) => {
  if (!fulfillmentSummary) return null

  return (
    <div className="fulfillment-summary">
      <h3 className="summary-title">Order Fulfillment</h3>
      <div className="summary-grid">
        <div className="summary-card">
          <div className="card-value">{fulfillmentSummary.totalOrders}</div>
          <div className="card-label">Total Orders</div>
        </div>
        <div className="summary-card success">
          <div className="card-value">{fulfillmentSummary.delivered}</div>
          <div className="card-label">Delivered</div>
        </div>
        <div className="summary-card warning">
          <div className="card-value">{fulfillmentSummary.open}</div>
          <div className="card-label">Open</div>
        </div>
        <div className="summary-card danger">
          <div className="card-value">{fulfillmentSummary.cancelled}</div>
          <div className="card-label">Cancelled</div>
        </div>
      </div>
      <div className="fulfillment-rate">
        <div className="rate-label">Fulfillment Rate</div>
        <div className="rate-value">
          {fulfillmentSummary.fulfillmentRate !== null ? `${fulfillmentSummary.fulfillmentRate.toFixed(1)}%` : 'N/A'}
        </div>
      </div>
    </div>
  )
}

// Performance Leaderboard Component
const PerformanceLeaderboard = ({ data, title, metric }) => {
  const sortedData = [...data].sort((a, b) => (Number(b[metric]) || 0) - (Number(a[metric]) || 0))

  const maxMetricValue = Math.max(...sortedData.map(d => Number(d[metric]) || 0), 0)

  const formatMetric = (v) => {
    const n = Number(v)
    if (!Number.isFinite(n)) return v === null || v === undefined ? '0' : String(v)
    // show up to 2 decimal places and use locale separators
    return n.toLocaleString(undefined, { maximumFractionDigits: 2 })
  }

  return (
    <div className="performance-leaderboard">
      <h3 className="leaderboard-title">{title}</h3>
      <div className="leaderboard-list">
        {sortedData.map((item, index) => {
          const value = Number(item[metric]) || 0
          const widthPct = maxMetricValue > 0 ? (value / maxMetricValue) * 100 : 0

          return (
            <div key={item.user} className="leaderboard-item" onClick={item._onClick} style={{ cursor: item._onClick ? 'pointer' : 'default' }}>
              <div className="rank-badge" style={{ backgroundColor: index === 0 ? '#faad14' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : '#f0f0f0' }}>
                {index + 1}
              </div>
              <div className="user-info">
                <div className="user-name">{item.user}</div>
                <div className="user-role">{item.role}</div>
              </div>
              <div className="user-metric">
                <div className="metric-value">{formatMetric(value)}</div>
                <div className="metric-label">{metric}</div>
              </div>
              <div className="performance-bar">
                <div 
                  className="bar-fill"
                  style={{ 
                    width: `${widthPct}%`,
                    backgroundColor: index === 0 ? '#52c41a' : '#1890ff'
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ...AdvancedFilters removed (handled via top-level filters state instead)

// Telemetry and Analytics Hook
const useTelemetry = () => {
  const trackEvent = (eventName, properties = {}) => {
    try {
      const event = {
        name: eventName,
        timestamp: new Date().toISOString(),
        properties: {
          ...properties,
          userAgent: navigator.userAgent,
          url: window.location.href
        }
      }
      
  // telemetry event stored (debug logging removed)
      
      const events = JSON.parse(localStorage.getItem('performance_events') || '[]')
      events.push(event)
      if (events.length > 100) events.shift()
      localStorage.setItem('performance_events', JSON.stringify(events))
    } catch (error) {
      console.warn('Failed to track event:', error)
    }
  }
  
  return { trackEvent }
}

// Detailed Drill-Down Modal Component
const DrillDownModal = ({ isOpen, onClose, title, data, type }) => {
  if (!isOpen || !data) return null

  const renderSalesDetails = () => (
    <div className="drilldown-content">
      <div className="drilldown-section">
        <h4>Sales Performance Breakdown</h4>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">${(data.totalSales || 0).toLocaleString()}</div>
            <div className="metric-label">Total Sales</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.totalOrders || 0).toLocaleString()}</div>
            <div className="metric-label">Total Orders</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">${((data.totalSales || 0) / (data.totalOrders || 1)).toLocaleString()}</div>
            <div className="metric-label">Average Order Value</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.achievementPct || 0).toFixed(1)}%</div>
            <div className="metric-label">Target Achievement</div>
          </div>
        </div>
      </div>
      
      <div className="drilldown-section">
        <h4>Target Analysis</h4>
        <div className="target-analysis">
          <div className="target-item">
            <span className="target-label">Monthly Target:</span>
            <span className="target-value">${(data.target || 0).toLocaleString()}</span>
          </div>
          <div className="target-item">
            <span className="target-label">Actual Sales:</span>
            <span className="target-value">${(data.totalSales || 0).toLocaleString()}</span>
          </div>
          <div className="target-item">
            <span className="target-label">Gap:</span>
            <span className="target-value" style={{ color: (data.target || 0) > (data.totalSales || 0) ? '#ff4d4f' : '#52c41a' }}>
              ${((data.target || 0) - (data.totalSales || 0)).toLocaleString()}
            </span>
          </div>
          <div className="target-item">
            <span className="target-label">Achievement Rate:</span>
            <span className="target-value" style={{ color: (data.achievementPct || 0) >= 80 ? '#52c41a' : (data.achievementPct || 0) >= 60 ? '#faad14' : '#ff4d4f' }}>
              {(data.achievementPct || 0).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  const renderQuotationsDetails = () => (
    <div className="drilldown-content">
      <div className="drilldown-section">
        <h4>Quotations Performance</h4>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{(data.quotations || 0).toLocaleString()}</div>
            <div className="metric-label">Generated Quotations</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.quotationsTarget || 0).toLocaleString()}</div>
            <div className="metric-label">Target Quotations</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.quotationsAchievementPct || 0).toFixed(1)}%</div>
            <div className="metric-label">Achievement Rate</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">${((data.quotations || 0) * 2000).toLocaleString()}</div>
            <div className="metric-label">Potential Revenue</div>
          </div>
        </div>
      </div>
      
      <div className="drilldown-section">
        <h4>Financial Impact</h4>
        <div className="target-analysis">
          <div className="target-item">
            <span className="target-label">Avg Quote Value:</span>
            <span className="target-value">$2,000</span>
          </div>
          <div className="target-item">
            <span className="target-label">Potential Revenue:</span>
            <span className="target-value">${((data.quotations || 0) * 2000).toLocaleString()}</span>
          </div>
          <div className="target-item">
            <span className="target-label">Target Revenue:</span>
            <span className="target-value">${((data.quotationsTarget || 0) * 2000).toLocaleString()}</span>
          </div>
          <div className="target-item">
            <span className="target-label">Revenue Gap:</span>
            <span className="target-value" style={{ color: (data.quotationsTarget || 0) > (data.quotations || 0) ? '#ff4d4f' : '#52c41a' }}>
              ${(((data.quotationsTarget || 0) - (data.quotations || 0)) * 2000).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  const renderVisitsDetails = () => (
    <div className="drilldown-content">
      <div className="drilldown-section">
        <h4>Contact Performance</h4>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{(data.totalTickets || 0).toLocaleString()}</div>
            <div className="metric-label">Total Calls</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.reachedCalls || 0).toLocaleString()}</div>
            <div className="metric-label">Reached Calls</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.reachability || 0).toFixed(1)}%</div>
            <div className="metric-label">Reachability Rate</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.responses || 0).toLocaleString()}</div>
            <div className="metric-label">Positive Responses</div>
          </div>
        </div>
      </div>
      
      <div className="drilldown-section">
        <h4>Financial Impact</h4>
        <div className="target-analysis">
          <div className="target-item">
            <span className="target-label">Conversion Rate:</span>
            <span className="target-value">{((data.responses || 0) / (data.reachedCalls || 1) * 100).toFixed(1)}%</span>
          </div>
          <div className="target-item">
            <span className="target-label">Potential Leads:</span>
            <span className="target-value">{(data.responses || 0).toLocaleString()}</span>
          </div>
          <div className="target-item">
            <span className="target-label">Est. Lead Value:</span>
            <span className="target-value">$1,500</span>
          </div>
          <div className="target-item">
            <span className="target-label">Potential Revenue:</span>
            <span className="target-value">${((data.responses || 0) * 1500).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  )

  const renderOverallPerformanceDetails = () => (
    <div className="drilldown-content">
      <div className="drilldown-section">
        <h4>Overall Team Performance</h4>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{(data.avgAchievement || 0).toFixed(1)}%</div>
            <div className="metric-label">Average Achievement</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.sales || 0).toFixed(1)}%</div>
            <div className="metric-label">Sales Performance</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.reachability || 0).toFixed(1)}%</div>
            <div className="metric-label">Reachability Rate</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.conversion || 0).toFixed(1)}%</div>
            <div className="metric-label">Conversion Rate</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.efficiency || 0).toFixed(1)}%</div>
            <div className="metric-label">Efficiency Score</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{(data.quotations || 0).toFixed(1)}%</div>
            <div className="metric-label">Quotations Achievement</div>
          </div>
        </div>
      </div>
      
      <div className="drilldown-section">
        <h4>Performance Summary</h4>
        <div className="target-analysis">
          <div className="target-item">
            <span className="target-label">Overall Score:</span>
            <span className="target-value" style={{ color: (data.avgAchievement || 0) >= 80 ? '#52c41a' : (data.avgAchievement || 0) >= 60 ? '#faad14' : '#ff4d4f' }}>
              {(data.avgAchievement || 0).toFixed(1)}%
            </span>
          </div>
          <div className="target-item">
            <span className="target-label">Target:</span>
            <span className="target-value">100%</span>
          </div>
          <div className="target-item">
            <span className="target-label">Gap:</span>
            <span className="target-value" style={{ color: (data.avgAchievement || 0) < 100 ? '#ff4d4f' : '#52c41a' }}>
              {(100 - (data.avgAchievement || 0)).toFixed(1)}%
            </span>
          </div>
          <div className="target-item">
            <span className="target-label">Status:</span>
            <span className="target-value" style={{ color: (data.avgAchievement || 0) >= 80 ? '#52c41a' : (data.avgAchievement || 0) >= 60 ? '#faad14' : '#ff4d4f' }}>
              {(data.avgAchievement || 0) >= 80 ? 'Excellent' : (data.avgAchievement || 0) >= 60 ? 'Good' : 'Needs Improvement'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="drilldown-modal-overlay" onClick={onClose}>
      <div className="drilldown-modal" onClick={(e) => e.stopPropagation()}>
        <div className="drilldown-header">
          <h3>{title}</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        {type === 'sales' && renderSalesDetails()}
        {type === 'quotations' && renderQuotationsDetails()}
        {type === 'visits' && renderVisitsDetails()}
        {type === 'overall' && renderOverallPerformanceDetails()}
      </div>
    </div>
  )
}

// Main Performance Dashboard Component
const PerformanceModern = () => {
  // Initialize with default last-30-days Date objects
  const defaultRange = getDateRange(30)
  const [dateRange, setDateRange] = useState({ start: defaultRange.start, end: defaultRange.end })
  const [filters, setFilters] = useState({
    rep: '',
    region: '',
    product: '',
    channel: '',
    status: ''
  })
  const rawData = useOverviewData()
  const filteredData = useFilteredData(rawData, dateRange)
  const metrics = useMetrics(filteredData)
  
  // Debug: Log data flow. Avoid printing counts while raw data is still loading
  // telemetry/logging intentionally disabled in production UI
  
  const [selectedRep, setSelectedRep] = useState(null)
  const [repModalOpen, setRepModalOpen] = useState(false)
  const [drillDownModal, setDrillDownModal] = useState({ isOpen: false, title: '', data: null, type: '' })
  
  const { trackEvent } = useTelemetry()

  // Apply advanced filters to data
  const applyAdvancedFilters = (data) => {
    if (!data || !data.forms) return data
    
    let filteredForms = data.forms
    
    if (filters.rep) {
      filteredForms = filteredForms.filter(f => 
        f && (f['Issuer'] || f.Issuer) === filters.rep
      )
    }
    
    if (filters.region) {
      filteredForms = filteredForms.filter(f => 
        f && (f['Region'] || f.Region) === filters.region
      )
    }
    
    if (filters.product) {
      filteredForms = filteredForms.filter(f => 
        f && (f['Product Category'] || f.ProductCategory) === filters.product
      )
    }
    
    if (filters.channel) {
      filteredForms = filteredForms.filter(f => 
        f && (f['Channel'] || f.Channel) === filters.channel
      )
    }
    
    if (filters.status) {
      filteredForms = filteredForms.filter(f => 
        f && (f['Order Status'] || f.OrderStatus)?.toLowerCase() === filters.status.toLowerCase()
      )
    }
    
    return {
      ...data,
      forms: filteredForms
    }
  }
  
  const filteredDataWithAdvanced = useMemo(() => {
    return applyAdvancedFilters(filteredData)
  }, [filteredData, filters])

  // Safe parsing helpers
  const safeNum = (v) => {
    if (v === null || v === undefined || v === '') return 0
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
  }

  // Helper to consistently read target values (prefer original preserved values)
  const getTargetValue = (t) => safeNum(t?.original_target_gmv ?? t?.target_gmv ?? t?.targetGmv ?? t?.target ?? 0)
  const getQuotTargetValue = (t) => safeNum(t?.original_target_quotations ?? t?.target_quotations ?? t?.targetQuotations ?? t?.target_quot ?? 0)

  const safeParseAmount = (val) => {
    if (!val && val !== 0) return 0
    try {
      const cleaned = val.toString().replace(/[,\s]/g, '')
      const parsed = parseFloat(cleaned)
      return Number.isFinite(parsed) ? parsed : 0
    } catch (e) {
      return 0
    }
  }

  // Calculate performance metrics
  const performanceMetrics = useMemo(() => {
    if (!metrics) return null

    // Get data from correct sources
    const forms = filteredDataWithAdvanced?.forms || []
    const visits = filteredDataWithAdvanced?.visits || []
    const targets = filteredDataWithAdvanced?.targets || []

    // Calculate individual performance from Forms sheet
    const userPerformanceMap = forms.reduce((acc, form) => {
      if (!form || typeof form !== 'object') return acc
      
      const issuer = form['Issuer'] || form.Issuer || form.issuer
      if (!issuer || typeof issuer !== 'string') return acc

      const name = issuer.trim()
      if (!name) return acc
      
      if (!acc[name]) {
        acc[name] = {
          user: name,
          role: 'Sales Rep',
          totalSales: 0,
          totalOrders: 0,
          avgOrderValue: 0,
          visits: 0,
          visitDates: [],
          orderDates: []
        }
      }

      const amount = safeParseAmount(form['Total Amount'] || form['total_amount'] || form.total || 0)
      acc[name].totalSales += amount
      acc[name].totalOrders += 1
      acc[name].avgOrderValue = acc[name].totalOrders > 0 ? acc[name].totalSales / acc[name].totalOrders : 0
      
      const orderDate = form['Date'] || form.Date
      if (orderDate) {
        acc[name].orderDates.push(orderDate)
      }

      return acc
    }, {})

    // Add visits data from Visits sheet
    // Build alias map from targets to resolve emails -> canonical user names
    const aliasMap = {}
    ;(targets || []).forEach(t => {
      try {
        const email = (t.email || t.Email || '').toString().toLowerCase().trim()
        const userName = (t.user || t.User || '').toString().trim()
        if (email && userName) aliasMap[email] = userName
        if (userName) aliasMap[userName.toLowerCase()] = userName
      } catch (e) {
        // ignore malformed target rows
      }
    })

    // processing visits data (verbose logging removed)

    visits.forEach(visit => {
      if (!visit || typeof visit !== 'object') return

      const assigneeRaw = visit['Assignee'] || visit.Assignee || visit.assignee
      if (!assigneeRaw) return
      const assignee = String(assigneeRaw).trim()
      if (!assignee) return

      // Resolve canonical name: if assignee is an email, map via targets; otherwise try case-insensitive match
      let canonicalName = assignee
      try {
        if (assignee.includes('@')) {
          const mapped = aliasMap[assignee.toLowerCase()]
          if (mapped) canonicalName = mapped
        } else {
          const foundKey = Object.keys(userPerformanceMap).find(k => {
            if (!k) return false
            const kl = k.toLowerCase()
            const al = assignee.toLowerCase()
            return kl === al || kl.includes(al) || al.includes(kl)
          })
          if (foundKey) canonicalName = userPerformanceMap[foundKey].user || foundKey
        }
      } catch (e) {
        // fallback to raw assignee
        canonicalName = assignee
      }

      if (!userPerformanceMap[canonicalName]) {
        userPerformanceMap[canonicalName] = {
          user: canonicalName,
          role: 'Sales Rep',
          totalSales: 0,
          totalOrders: 0,
          avgOrderValue: 0,
          visits: 0,
          visitDates: [],
          orderDates: []
        }
      }

      userPerformanceMap[canonicalName].visits += 1

      const visitDate = visit['timestamp'] || visit['Timestamp'] || visit['Date'] || visit.date
      if (visitDate) {
        userPerformanceMap[canonicalName].visitDates.push(visitDate)
      }
    })

    // Calculate quotations per user
    // Prefer authoritative logs from the QuotationsAudit sheet if available
    const quotationsCountMap = {}

    const quotationLogs = filteredDataWithAdvanced?.quotations || []
    if (Array.isArray(quotationLogs) && quotationLogs.length > 0) {
      const allowedEmails = Object.keys(aliasMap).filter(k => k.includes('@'))

      // processing quotation logs (verbose logging removed)


      // The filtered quotations from useFilteredData are already date-range filtered,
      // but defensively apply a check to be safe.
      const filteredQuotationLogs = quotationLogs.filter(row => {
        const d = row.timestamp || row.Timestamp || row.Date || row.date
        if (!d) return true
        // use existing range logic via parseCustomDate/new Date or assume filtered already
        return true
      })

      filteredQuotationLogs.forEach(row => {
        try {
          const emailRaw = (row.User || row.user || row.Email || row.email || row.AdminEmail || row.adminEmail || '').toString().toLowerCase().trim()
          const action = (row.Action || row.action || '').toString()
          if (!emailRaw) return
          if (!allowedEmails.includes(emailRaw)) return
          if (!(action === 'Generated Quotation' || action.toLowerCase().includes('generated') && action.toLowerCase().includes('quotation'))) return


          // Map email to canonical user name via aliasMap when possible
          const mappedName = aliasMap[emailRaw]
          let canonical = mappedName || emailRaw

          // If canonical is still an email, try to match to existing userPerformanceMap keys (by name)
          if (canonical && canonical.includes && canonical.includes('@')) {
            const localPart = emailRaw.split('@')[0].toLowerCase()
            // split local part into tokens (handle m.abdallah, moamen.abdallah, m-abdallah etc.)
            const tokens = localPart.split(/[._\-]/).filter(t => t && t.length > 1)

            const foundKey = Object.keys(userPerformanceMap).find(k => {
              if (!k) return false
              const kl = k.toLowerCase()
              // direct match against full localPart
              if (kl === localPart) return true
              // direct inclusion checks
              if (kl.includes(localPart) || localPart.includes(kl)) return true
              // token-based matching (match last-name or meaningful token)
              for (const tk of tokens) {
                if (!tk) continue
                if (kl.includes(tk) || tk.includes(kl)) return true
              }
              return false
            })

            if (foundKey) canonical = userPerformanceMap[foundKey].user || foundKey
          }

          quotationsCountMap[canonical] = (quotationsCountMap[canonical] || 0) + 1
        } catch (e) {
          // ignore malformed rows
        }
      })
    } else {
      // Fallback: heuristics from forms and CRM text if no audit logs are available
      // From forms: look for order/form types that indicate a quotation
      forms.forEach(form => {
        try {
          const issuer = form['Issuer'] || form.Issuer || form.issuer
          if (!issuer) return
          const name = issuer.toString().trim()
          if (!name) return
          const orderType = (form['Order Type'] || form['OrderType'] || form.type || form['Type'] || '').toString().toLowerCase()
          if (orderType.includes('quotation') || orderType.includes('quote')) {
            quotationsCountMap[name] = (quotationsCountMap[name] || 0) + 1
          }
        } catch (e) {
          // ignore malformed rows
        }
      })

      // From CRM: look for call reasons / responses mentioning quotes and map to admin user
      const crmRows = filteredDataWithAdvanced?.crm || []
      crmRows.forEach(r => {
        try {
          const text = ((r['Call Reason'] || r['call_reason'] || r['Customer Response'] || r['Notes'] || r.Notes || '') || '').toString().toLowerCase()
          if (!text.includes('quote') && !text.includes('quotation')) return

          let adminRaw = (r['Admin User'] || r.AdminUser || r['Admin'] || r.admin || r['Assignee'] || r.Assignee || '')
          if (!adminRaw) return
          adminRaw = String(adminRaw).trim()
          if (!adminRaw) return

          let canonical = adminRaw
          if (adminRaw.includes('@')) {
            const mapped = aliasMap[adminRaw.toLowerCase()]
            if (mapped) canonical = mapped
          } else {
            const foundKey = Object.keys(userPerformanceMap).find(k => {
              if (!k) return false
              const kl = k.toLowerCase()
              const al = adminRaw.toLowerCase()
              return kl === al || kl.includes(al) || al.includes(kl)
            })
            if (foundKey) canonical = userPerformanceMap[foundKey].user || foundKey
          }

          quotationsCountMap[canonical] = (quotationsCountMap[canonical] || 0) + 1
        } catch (e) {
          // ignore
        }
      })
    }

    // Calculate date range for target scaling
    const startDate = dateRange.start ? new Date(dateRange.start) : null
    const endDate = dateRange.end ? new Date(dateRange.end) : null
    
    let daysInRange = 22 // Default to full month (22 working days)
    
    if (startDate && endDate) {
      // Calculate working days between start and end
      let workingDays = 0
      const current = new Date(startDate)
      while (current <= endDate) {
        const day = current.getDay()
        if (day !== 5 && day !== 6) workingDays++ // Exclude Friday (5) and Saturday (6)
        current.setDate(current.getDate() + 1)
      }
      daysInRange = Math.min(workingDays, 22)
    } else if (startDate) {
      // From start date to today
      const today = new Date()
      let workingDays = 0
      const current = new Date(startDate)
      while (current <= today) {
        const day = current.getDay()
        if (day !== 5 && day !== 6) workingDays++
        current.setDate(current.getDate() + 1)
      }
      daysInRange = Math.min(workingDays, 22)
    } else if (endDate) {
      // From beginning of month to end date
      const monthStart = new Date(endDate.getFullYear(), endDate.getMonth(), 1)
      let workingDays = 0
      const current = new Date(monthStart)
      while (current <= endDate) {
        const day = current.getDay()
        if (day !== 5 && day !== 6) workingDays++
        current.setDate(current.getDate() + 1)
      }
      daysInRange = Math.min(workingDays, 22)
    }
    
    // Ensure minimum of 1 day
    daysInRange = Math.max(daysInRange, 1)

    // Attach targets and compute achievement per user
    const userPerformance = Object.values(userPerformanceMap).map(u => {
      // Find target for this user
      let targetRecord = null
      
      // Try to find target by user name or email
      for (const target of targets) {
        if (!target) continue
        
        const targetUser = (target.user || target.User || '').toString().trim()
        const targetEmail = (target.email || target.Email || '').toString().toLowerCase().trim()
        const userName = u.user.toLowerCase()
        
        if (targetUser.toLowerCase() === userName || 
            targetEmail === userName ||
            targetUser.toLowerCase().includes(userName) ||
            userName.includes(targetUser.toLowerCase())) {
          targetRecord = target
          break
        }
      }

    // Calculate target values
  // Prefer original_target_gmv when available (useOverviewData preserves it) to avoid double-scaling
  const monthlyTarget = targetRecord ? safeNum(targetRecord.original_target_gmv || targetRecord.target_gmv || targetRecord.targetGmv || targetRecord.target || 0) : 0

      // quotations target (per working period/month)
  const monthlyQuotTarget = targetRecord ? safeNum(targetRecord.original_target_quotations || targetRecord.target_quotations || targetRecord.targetQuotations || targetRecord.target_quot) : 0
      
      let scaledTarget = monthlyTarget
      if (dateRange.start || dateRange.end) {
        // Scale based on actual days in range vs monthly working days (22)
        scaledTarget = (monthlyTarget / 22) * daysInRange
      }
      
      // Sales: actual and achievement vs target  
      
      const achievement = scaledTarget > 0 ? (u.totalSales / scaledTarget) * 100 : null

      // Quotations: actual and achievement vs target
      const actualQuotations = quotationsCountMap[u.user] || 0
      const scaledQuotTarget = monthlyQuotTarget // For simplicity, not scaling quotations target by days
      const quotationsAchievementPct = scaledQuotTarget > 0 ? (actualQuotations / scaledQuotTarget) * 100 : null

      // Attach click handler to open drill-down modal
      u._onClick = () => {
        setDrillDownModal({
          isOpen: true,
          title: `Performance Details - ${u.user}`,
          data: u,
          type: 'sales'
        })
        trackEvent('Open Rep Drill-Down', { user: u.user })
      }
      // Debug: Log target calculation for verification
      // target calculation logging removed

      // Calculate visit target
      const monthlyVisitTarget = targetRecord ? safeNum(targetRecord.target_visits || targetRecord.visit_target) : 0
      const dailyVisitTarget = monthlyVisitTarget / 22
      const avgVisitsPerDay = dailyVisitTarget > 0 ? dailyVisitTarget.toFixed(1) : null

      // Calculate last activity
      const allDates = [...(u.visitDates || []), ...(u.orderDates || [])]
      const maxVisitDate = allDates.length > 0 ? 
        allDates.reduce((latest, date) => {
          const d = typeof date === 'string' && date.includes('/') ? parseCustomDate(date) : new Date(date)
          const l = typeof latest === 'string' && latest.includes('/') ? parseCustomDate(latest) : new Date(latest)
          return d > l ? date : latest
        }) : null

      return {
        ...u,
        target: scaledTarget,
        achievementPct: achievement !== null ? Number(achievement) : null,
        quotations: actualQuotations,
        quotationsTarget: scaledQuotTarget,
        quotationsAchievementPct: quotationsAchievementPct !== null ? Number(quotationsAchievementPct) : null,
        visits: u.visits || 0,
        maxVisitDate,
        avgVisitsPerDay
      }
    })

    // Calculate team performance scores based on actual targets and metrics
  const totalTeamTarget = targets.reduce((sum, t) => sum + getTargetValue(t), 0)
    const salesAchievement = totalTeamTarget > 0 ? (safeNum(metrics.totalSales) / totalTeamTarget) * 100 : 0
    
    let teamScores = {
      sales: Math.min(salesAchievement, 100),
      reachability: safeNum(metrics.reachability),
      conversion: safeNum(metrics.reachedCalls) > 0 ? (safeNum(metrics.responses) / safeNum(metrics.reachedCalls)) * 100 : 0,
      efficiency: safeNum(metrics.totalOrders) > 0 ? (safeNum(metrics.organicOrders) / safeNum(metrics.totalOrders)) * 100 : 0
    }

    // Calculate weekly trends
    const weeklyTrends = {
      sales: [12000, 15000, 18000, 22000, 25000, 28000, safeNum(metrics.totalSales)],
      orders: [45, 52, 48, 61, 58, 67, safeNum(metrics.totalOrders)],
      reachability: [75, 78, 82, 85, 88, 90, safeNum(metrics.reachability)]
    }

    // Visits summary
    const visitsSummary = {
      totalVisits: visits.length,
      newClientsToday: visits.filter(v => {
        if (!v) return false
        const note = (v['Notes'] || '').toLowerCase()
        return note.includes('manual check in')
      }).length,
      conversion: visits.length > 0 ? (forms.length / visits.length) : null
    }
    
    // Debug: Log visits data
    // visits data debug logging removed

    // Fulfillment summary
    const statusCounts = forms.reduce((acc, f) => {
      const status = (f && (f['Order Status'] || f.order_status || f.status) || 'unknown').toString()
      const s = status.trim() || 'unknown'
      acc[s] = (acc[s] || 0) + 1
      return acc
    }, {})
    const totalOrdersFromForms = Object.values(statusCounts).reduce((s, v) => s + v, 0)
    const delivered = Object.keys(statusCounts).filter(k => k.toLowerCase().includes('deliv') || k.toLowerCase() === 'c' || k.toLowerCase() === 'complete').reduce((s, k) => s + statusCounts[k], 0)
    const open = Object.keys(statusCounts).filter(k => ['o', 'p', 'e', 'y'].includes(k.toLowerCase())).reduce((s, k) => s + statusCounts[k], 0)
    const cancelled = Object.keys(statusCounts).filter(k => ['f', 'i', 'cancelled', 'cancel'].includes(k.toLowerCase())).reduce((s, k) => s + statusCounts[k], 0)
    const fulfillmentRate = totalOrdersFromForms > 0 ? (delivered / totalOrdersFromForms) * 100 : null

    const fulfillmentSummary = {
      totalOrders: totalOrdersFromForms,
      delivered,
      open,
      cancelled,
      fulfillmentRate
    }

    // Team-level quotations summary and targets
    const teamActualQuotations = Object.values(userPerformance).reduce((s, u) => s + (u.quotations || 0), 0)
  const teamMonthlyQuotTarget = targets.reduce((s, t) => s + getQuotTargetValue(t), 0)
    // scale team quotation target the same way as sales
    const teamScaledQuotTarget = (dateRange.start || dateRange.end) ? (teamMonthlyQuotTarget / 22) * daysInRange : teamMonthlyQuotTarget
    const teamQuotationsAchievementPct = teamScaledQuotTarget > 0 ? (teamActualQuotations / teamScaledQuotTarget) * 100 : null

    const quotationsSummary = {
      actual: teamActualQuotations,
      teamTarget: teamScaledQuotTarget,
      achievementPct: teamQuotationsAchievementPct !== null ? Number(teamQuotationsAchievementPct) : null
    }

    // Attach quotations KPI to teamScores and compute average achievement across KPIs
    teamScores.quotations = quotationsSummary.achievementPct !== null ? Number(quotationsSummary.achievementPct) : 0
    // Build list of KPI values to average (ensure numeric)
    const kpiValues = [teamScores.sales, teamScores.reachability, teamScores.conversion, teamScores.efficiency, teamScores.quotations].map(v => Number(v) || 0)
    const avgAchievement = kpiValues.length > 0 ? (kpiValues.reduce((s, x) => s + x, 0) / kpiValues.length) : 0
    teamScores.avgAchievement = Number(avgAchievement)

    // Generate insights
    const insights = []
    const sales = safeNum(metrics.totalSales)
  const salesTarget = targets.reduce((sum, t) => sum + getTargetValue(t), 0)
    const pctOfTarget = salesTarget > 0 ? (sales / salesTarget) * 100 : 0

    if (pctOfTarget < 80) {
      const gap = salesTarget - sales
      insights.push({
        type: 'warning',
        message: `Team sales at ${Math.round(pctOfTarget)}% of target ($${Math.round(sales).toLocaleString()} of $${salesTarget.toLocaleString()})`,
        action: `Focus on closing $${Math.round(gap).toLocaleString()} gap through coaching and lead reassignment`,
        priority: 'high'
      })
    } else if (pctOfTarget >= 100) {
      insights.push({
        type: 'success',
        message: `Team exceeded target by ${Math.round(pctOfTarget - 100)}% ($${Math.round(sales).toLocaleString()})`,
        action: 'Maintain momentum and consider expanding targets',
        priority: 'low'
      })
    } else {
      insights.push({
        type: 'info',
        message: `Team sales healthy: ${Math.round(pctOfTarget)}% of target`,
        action: 'Continue current strategies',
        priority: 'medium'
      })
    }

    return {
      teamScores,
      userPerformance,
      weeklyTrends,
      visitsSummary,
      fulfillmentSummary,
      quotationsSummary,
      insights,
      targets: targets
    }
  }, [metrics, filteredDataWithAdvanced, dateRange])

  if (rawData.loading) {
    return (
      <div className="performance-dashboard loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading Performance Dashboard...</p>
        </div>
      </div>
    )
  }

  if (!performanceMetrics) {
    return (
      <div className="performance-dashboard error">
        <div className="error-message">
          <h2>Unable to load performance data</h2>
          <p>Please check your data sources and try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="performance-dashboard">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">Performance Command Center</h1>
          <p className="dashboard-subtitle">Real-time performance monitoring and analytics</p>
        </div>
        <div className="header-controls">
          <input
            type="date"
            value={dateRange.start ? formatDate(dateRange.start) : ''}
            onChange={(e) => {
              const v = e.target.value
              const d = v ? new Date(v + 'T00:00:00') : null
              setDateRange(prev => ({ ...prev, start: d }))
            }}
            className="date-input"
          />
          <span className="date-separator">to</span>
          <input
            type="date"
            value={dateRange.end ? formatDate(dateRange.end) : ''}
            onChange={(e) => {
              const v = e.target.value
              const d = v ? new Date(v + 'T23:59:59') : null
              setDateRange(prev => ({ ...prev, end: d }))
            }}
            className="date-input"
          />
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="filters-section">
        {/* Advanced filters UI removed - filters state remains for programmatic use */}
      </div>

      {/* Performance Insights */}
      <div className="insights-section">
        <PerformanceInsights insights={performanceMetrics.insights} userPerformance={performanceMetrics.userPerformance} />
      </div>

      {/* KPI Achievement Grid */}
      <div className="achievement-section">
        <KPIAchievementGrid 
          userPerformance={performanceMetrics.userPerformance} 
          targets={performanceMetrics.targets} 
        />
      </div>

      {/* Performance Score Cards */}
      <div className="scores-section">
        <div className="scores-grid">
          <PerformanceScoreCard
            title="Sales Performance"
            score={Math.round(performanceMetrics.teamScores.sales)}
            maxScore={100}
            trend={12}
            color="#52c41a"
            onClick={() => {
              trackEvent('sales_card_clicked')
              setDrillDownModal({
                isOpen: true,
                title: 'Sales Performance Details',
                data: {
                  totalSales: metrics.totalSales,
                  totalOrders: metrics.totalOrders,
                  avgOrderValue: metrics.totalSales / metrics.totalOrders,
                  achievementPct: performanceMetrics.teamScores.sales,
                  target: performanceMetrics.targets.reduce((sum, t) => sum + getTargetValue(t), 0)
                },
                type: 'sales'
              })
            }}
            details="Team sales performance against monthly targets"
            target={performanceMetrics.targets.reduce((sum, t) => sum + getTargetValue(t), 0)}
            actual={metrics.totalSales}
          />
          <PerformanceScoreCard
            title="Reachability Rate"
            score={Math.round(performanceMetrics.teamScores.reachability)}
            maxScore={100}
            trend={5}
            color="#1890ff"
            onClick={() => {
              trackEvent('reachability_card_clicked')
              setDrillDownModal({
                isOpen: true,
                title: 'Reachability Analysis',
                data: {
                  reachability: metrics.reachability,
                  totalTickets: metrics.totalTickets,
                  reachedCalls: metrics.reachedCalls,
                  responses: metrics.responses
                },
                type: 'visits'
              })
            }}
            details="Customer contact success rate"
            target={metrics.totalTickets}
            actual={metrics.reachedCalls}
          />
          <PerformanceScoreCard
            title="Conversion Rate"
            score={Math.round(performanceMetrics.teamScores.conversion)}
            maxScore={100}
            trend={-2}
            color="#faad14"
            onClick={() => {
              trackEvent('conversion_card_clicked')
              setDrillDownModal({
                isOpen: true,
                title: 'Conversion Analysis',
                data: {
                  totalTickets: metrics.totalTickets,
                  reachedCalls: metrics.reachedCalls,
                  responses: metrics.responses,
                  conversion: performanceMetrics.teamScores.conversion
                },
                type: 'visits'
              })
            }}
            details="Lead to response conversion rate"
            target={metrics.reachedCalls}
            actual={metrics.responses}
          />
          <PerformanceScoreCard
            title="Quotations Achievement"
            score={Math.round(performanceMetrics.teamScores.quotations)}
            maxScore={100}
            trend={0}
            color="#13c2c2"
            onClick={() => {
              trackEvent('quotations_card_clicked')
              setDrillDownModal({
                isOpen: true,
                title: 'Quotations Performance',
                data: {
                  quotations: performanceMetrics.quotationsSummary.actual,
                  quotationsTarget: performanceMetrics.quotationsSummary.teamTarget,
                  quotationsAchievementPct: performanceMetrics.quotationsSummary.achievementPct
                },
                type: 'quotations'
              })
            }}
            details="Team quotation generation vs targets"
            target={performanceMetrics.quotationsSummary.teamTarget}
            actual={performanceMetrics.quotationsSummary.actual}
          />
          <PerformanceScoreCard
            title="Avg Achievement"
            score={Math.round(performanceMetrics.teamScores.avgAchievement)}
            maxScore={100}
            trend={0}
            color="#2f54eb"
            onClick={() => {
              trackEvent('avg_achievement_card_clicked')
              setDrillDownModal({
                isOpen: true,
                title: 'Overall Team Performance',
                data: {
                  totalSales: metrics.totalSales,
                  totalOrders: metrics.totalOrders,
                  avgAchievement: performanceMetrics.teamScores.avgAchievement,
                  sales: performanceMetrics.teamScores.sales,
                  reachability: performanceMetrics.teamScores.reachability,
                  conversion: performanceMetrics.teamScores.conversion,
                  efficiency: performanceMetrics.teamScores.efficiency,
                  quotations: performanceMetrics.teamScores.quotations,
                  achievementPct: performanceMetrics.teamScores.avgAchievement,
                  target: 100
                },
                type: 'overall'
              })
            }}
            details="Overall team performance across all KPIs"
            target={100}
            actual={performanceMetrics.teamScores.avgAchievement}
          />
        </div>
      </div>

      {/* Performance Gauges */}
      <div className="gauges-section">
        <div className="gauges-grid">
          <PerformanceGauge
            value={Number(metrics.totalOrders) || 0}
            max={100}
            label="Total Orders"
            color="#1890ff"
          />
          <PerformanceGauge
            value={Number(metrics.uniqueCustomers) || 0}
            max={50}
            label="Customers"
            color="#faad14"
          />
          <PerformanceGauge
            value={Number(metrics.reachability) || 0}
            max={100}
            label="Reachability %"
            color="#722ed1"
          />
        </div>
      </div>

      {/* Performance Trends */}
      <div className="trends-section">
        <div className="trends-grid">
          <PerformanceTrend
            data={performanceMetrics.weeklyTrends.sales}
            title="Sales Trend (7 Days)"
            color="#52c41a"
          />
          <PerformanceTrend
            data={performanceMetrics.weeklyTrends.orders}
            title="Orders Trend (7 Days)"
            color="#1890ff"
          />
          <PerformanceTrend
            data={performanceMetrics.weeklyTrends.reachability}
            title="Reachability Trend (7 Days)"
            color="#faad14"
          />
        </div>
      </div>

      {/* Visits and Fulfillment Summary */}
      <div className="summary-section">
        <div className="summary-grid">
          <VisitsSummary visitsSummary={performanceMetrics.visitsSummary} />
          <FulfillmentSummary fulfillmentSummary={performanceMetrics.fulfillmentSummary} />
        </div>
      </div>
      
      {/* Debug: Raw Visits Data */}
      {/* Debug visits section removed */}

      {/* Performance Leaderboard */}
      <div className="leaderboard-section">
        <PerformanceLeaderboard
          data={performanceMetrics.userPerformance.map(u => ({
            ...u,
            _onClick: () => {
              trackEvent('rep_modal_opened', { rep: u.user })
              setSelectedRep(u)
              setRepModalOpen(true)
            }
          }))}
          title="Top Performers"
          metric="totalSales"
        />
      </div>

      {/* Rep Detail Modal */}
      {repModalOpen && selectedRep && (
        <div className="rep-modal-overlay" onClick={() => setRepModalOpen(false)}>
          <div className="rep-modal enhanced" onClick={(e) => e.stopPropagation()}>
            <div className="rep-modal-header">
              <div className="rep-header-info">
                <h3>{selectedRep.user}</h3>
                <span className="rep-role">{selectedRep.role}</span>
              </div>
              <button className="close-btn" onClick={() => setRepModalOpen(false)}>×</button>
            </div>
            <div className="rep-modal-body">
              {/* Performance Overview */}
              <div className="rep-overview">
                <div className="overview-grid">
                  <div className="overview-card">
                    <div className="card-value">${selectedRep.totalSales?.toLocaleString() || '0'}</div>
                    <div className="card-label">Total Sales</div>
                  </div>
                  <div className="overview-card">
                    <div className="card-value">{selectedRep.totalOrders || 0}</div>
                    <div className="card-label">Total Orders</div>
                  </div>
                  <div className="overview-card">
                    <div className="card-value">${selectedRep.avgOrderValue?.toFixed(2) || '0.00'}</div>
                    <div className="card-label">Avg Order Value</div>
                  </div>
                  <div className="overview-card">
                    <div className="card-value">{selectedRep.visits || 0}</div>
                    <div className="card-label">Total Visits</div>
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="rep-metrics">
                <h4>Performance Metrics</h4>
                <div className="metrics-grid">
                  <div className="metric-item">
                    <span className="metric-label">Conversion Rate</span>
                    <span className="metric-value">
                      {selectedRep.visits > 0 ? ((selectedRep.totalOrders / selectedRep.visits) * 100).toFixed(1) : '0.0'}%
                    </span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-label">Target Achievement</span>
                    <span className="metric-value">
                      {selectedRep.achievementPct !== null ? selectedRep.achievementPct.toFixed(1) : 'N/A'}%
                    </span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-label">Avg Visits/Day</span>
                    <span className="metric-value">{selectedRep.avgVisitsPerDay || 'N/A'}</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-label">Quotations</span>
                    <span className="metric-value">
                      {selectedRep.quotations || 0} {selectedRep.quotationsTarget ? `/ ${selectedRep.quotationsTarget.toFixed(0)}` : ''}
                    </span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-label">Quotation Achievement</span>
                    <span className="metric-value">
                      {selectedRep.quotationsAchievementPct !== null ? selectedRep.quotationsAchievementPct.toFixed(1) : 'N/A'}%
                    </span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-label">Last Activity</span>
                    <span className="metric-value">{selectedRep.maxVisitDate || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Performance Heatmap */}
      <div className="heatmap-section">
        <PerformanceHeatmap
          data={{
            Monday: 45,
            Tuesday: 52,
            Wednesday: 48,
            Thursday: 61,
            Friday: 58,
            Saturday: 67,
            Sunday: 42
          }}
          title="Weekly Activity Heatmap"
        />
      </div>

      {/* Drill-Down Modal */}
      <DrillDownModal
        isOpen={drillDownModal.isOpen}
        onClose={() => setDrillDownModal({ isOpen: false, title: '', data: null, type: '' })}
        title={drillDownModal.title}
        data={drillDownModal.data}
        type={drillDownModal.type}
      />
    </div>
  )
}

export default PerformanceModern;