import React, { useMemo } from 'react'
import CIcon from '@coreui/icons-react'
import {
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CBadge,
} from '@coreui/react'
import { useOverviewData, useFilteredData } from '../views/overview/useOverviewData'
import { calculateUserTaskStats } from '../features/tasks/utils/teamApi'
import './LeaderboardKPIs.css'

const LeaderboardKPIs = ({ title, stats, tasks = [], workingDays = 22, dateRange = {}, listView = false }) => {
  // Pull overview raw data and compute filtered/scaled targets (use the dateRange prop)
  const overview = useOverviewData()
  const normalizedDateRange = {
    start: dateRange.start || (typeof window !== 'undefined' ? window.dateRangeStart : null),
    end: dateRange.end || (typeof window !== 'undefined' ? window.dateRangeEnd : null),
  }
  const filteredOverview = useFilteredData(overview, normalizedDateRange) || {}
  const targets = Array.isArray(filteredOverview.targets) ? filteredOverview.targets : []
  const loading = overview?.loading

  // Build a USER_TARGETS map keyed by email and multiple name variations
  const USER_TARGETS = useMemo(() => {
    return targets.reduce((acc, t) => {
      // Map by email (both original and lowercase)
      const email = (t.email || '').toString()
      if (email) {
        acc[email] = t
        acc[email.toLowerCase()] = t
      }

      // Map by user field from Targets sheet
      const sheetUser = (t.user || '').toString().trim()
      if (sheetUser) {
        acc[sheetUser] = t
        acc[sheetUser.toLowerCase()] = t
        // Also map without dots and spaces
        acc[sheetUser.toLowerCase().replace(/[.\s]/g, '')] = t
      }

      // Map by any additional names
      const altNames = [
        t.displayName,
        t.name,
        sheetUser.replace(/^A\. /, 'A '), // Handle 'A. AL batea' -> 'A AL batea'
        sheetUser.split(' ')[0], // First name only
      ].filter(Boolean)

      altNames.forEach((name) => {
        const n = name.toString().trim()
        if (n) {
          acc[n] = t
          acc[n.toLowerCase()] = t
          acc[n.toLowerCase().replace(/[.\s]/g, '')] = t
        }
      })

      return acc
    }, {})
  }, [targets])

  // Helper to check if a date falls within the selected range
  const isInDateRange = (dateStr) => {
    if (!normalizedDateRange.start || !normalizedDateRange.end || !dateStr) return true
    const date = new Date(dateStr)
    return date >= new Date(normalizedDateRange.start) && date <= new Date(normalizedDateRange.end)
  }

  // Helper to calculate working days between two dates (excluding Sunday only)
  const calculateWorkingDays = () => {
    if (!normalizedDateRange.start || !normalizedDateRange.end) return workingDays
    const start = new Date(normalizedDateRange.start)
    const end = new Date(normalizedDateRange.end)
    let count = 0
    const current = new Date(start)
    
    while (current <= end) {
      const dayOfWeek = current.getDay()
      if (dayOfWeek !== 0) { // Exclude Sunday (0) only, include Saturday (6)
        count++
      }
      current.setDate(current.getDate() + 1)
    }
    return count
  }

  // Helper to get today's date metrics for a user
  const getTodayMetrics = (stat) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayGmv = stat.salesByDate?.reduce((sum, sale) => {
      const saleDate = new Date(sale.date)
      saleDate.setHours(0, 0, 0, 0)
      return saleDate.getTime() === today.getTime() ? sum + (sale.amount || 0) : sum
    }, 0) || 0

    const todayVisits = stat.visitsByDate?.filter((visit) => {
      const visitDate = new Date(visit.date)
      visitDate.setHours(0, 0, 0, 0)
      return visitDate.getTime() === today.getTime()
    }).length || 0

    const todayQuotations = stat.quotationsByDate?.filter((q) => {
      const qDate = new Date(q.date)
      qDate.setHours(0, 0, 0, 0)
      return qDate.getTime() === today.getTime()
    }).length || 0

    const todayCalls = stat.callsByDate?.filter((call) => {
      const callDate = new Date(call.date)
      callDate.setHours(0, 0, 0, 0)
      return callDate.getTime() === today.getTime()
    }).length || 0

    return { todayGmv, todayVisits, todayQuotations, todayCalls }
  }

  // Calculate today's working days (just 1 if today is not Sunday)
  const getTodayWorkingDays = () => {
    const today = new Date()
    return today.getDay() === 0 ? 0 : 1
  }

  // Calculate the scaling factor based on date range
  const currentWorkingDays = calculateWorkingDays()
  const targetScaleFactor = currentWorkingDays / workingDays

  // Helper to get targets for a user
  function getUserTargets(user) {
    if (!user)
      return {
        GMV: 0,
        Visits: 0,
        Quotations: 0,
        Calls: 0,
      }

    // Normalize the user string for lookup
    const normalizedUser = user.toString().trim()
    const lookupKeys = [
      normalizedUser,
      normalizedUser.toLowerCase(),
      normalizedUser.toLowerCase().replace(/[.\s]/g, ''),
      // Handle common variations
      normalizedUser.replace(/^A\. /, 'A '),
      normalizedUser.split(' ')[0], // First name
      normalizedUser.split('@')[0], // Local part of email
    ]

    // Try all possible variations
    for (const key of lookupKeys) {
      const t = USER_TARGETS[key]
      if (t) {
        return {
          GMV: Number(t.target_gmv || 0),
          Visits: Number(t.target_visits || 0),
          Quotations: Number(t.target_quotations || 0),
          Calls: Number(t.target_calls || 0),
        }
      }
    }

    return {
      GMV: 0,
      Visits: 0,
      Quotations: 0,
      Calls: 0,
    }
  }

  // Calculate metrics for each user
  const leaderboardData = useMemo(() => {
    if (!stats || !Array.isArray(stats) || stats.length === 0) return []

    return stats.filter(Boolean).map((stat) => {
      const user = stat.user || stat.email || stat.name
      const userEmail = stat.email || user
      const targets = getUserTargets(user)

      // Use date-filtered metrics from stats (already filtered by date range in Overview.js)
      // If stats have date arrays, filter them; otherwise use the pre-filtered totals
      const gmv =
        stat.salesByDate?.length > 0
          ? stat.salesByDate
              .filter((sale) => isInDateRange(sale.date))
              .reduce((sum, sale) => sum + (sale.amount || 0), 0)
          : (stat.totalSales ?? 0)

      const visits =
        stat.visitsByDate?.length > 0
          ? stat.visitsByDate.filter((visit) => isInDateRange(visit.date)).length
          : (stat.totalVisits ?? 0)

      const quotations =
        stat.quotationsByDate?.length > 0
          ? stat.quotationsByDate.filter((q) => isInDateRange(q.date)).length
          : (stat.quotationsCount ?? 0)

      const calls =
        stat.callsByDate?.length > 0
          ? stat.callsByDate.filter((call) => isInDateRange(call.date)).length
          : (stat.totalTickets ?? 0)

      // Get today's metrics
      const { todayGmv, todayVisits, todayQuotations, todayCalls } = getTodayMetrics(stat)
      const todayWorkingDays = getTodayWorkingDays()

      // Calculate task stats (NOT affected by date range - uses all tasks)
      const taskStats = calculateUserTaskStats(userEmail, tasks)
      const tasksLate = taskStats.late || 0
      const tasksAssigned = taskStats.total || 0

      // compute per-day targets (total target / working days in range)
      const visitsDayTarget = currentWorkingDays > 0 ? Math.round(targets.Visits / currentWorkingDays) : 0
      const callsDayTarget = currentWorkingDays > 0 ? Math.round(targets.Calls / currentWorkingDays) : 0
      const quotationsDayTarget = currentWorkingDays > 0 ? Math.round(targets.Quotations / currentWorkingDays) : 0
      const gmvDayTarget = currentWorkingDays > 0 ? Math.round((targets.GMV || 0) / currentWorkingDays) : 0

      const visitsRemaining = Math.round(Math.round(targets.Visits * targetScaleFactor) - (stat.visitsByDate?.length > 0 ? stat.visitsByDate.filter(v=>isInDateRange(v.date)).length : (stat.totalVisits ?? 0)))
      const callsRemaining = Math.round(Math.round(targets.Calls * targetScaleFactor) - (stat.callsByDate?.length > 0 ? stat.callsByDate.filter(c=>isInDateRange(c.date)).length : (stat.totalTickets ?? 0)))
      const quotationsRemaining = Math.round(Math.round(targets.Quotations * targetScaleFactor) - (stat.quotationsByDate?.length > 0 ? stat.quotationsByDate.filter(q=>isInDateRange(q.date)).length : (stat.quotationsCount ?? 0)))
      const gmvRemaining = Math.round(Math.round(targets.GMV * targetScaleFactor) - (stat.salesByDate?.length > 0 ? stat.salesByDate.filter(s=>isInDateRange(s.date)).reduce((sA, sB) => sA + (sB.amount || 0), 0) : (stat.totalSales ?? 0)))

      return {
        user,
        email: userEmail,
        visits,
        visitsTarget: Math.round(targets.Visits * targetScaleFactor),
        visitsDayTarget,
        visitsRemaining,
        calls,
        callsTarget: Math.round(targets.Calls * targetScaleFactor),
        callsDayTarget,
        callsRemaining,
        quotations,
        quotationsTarget: Math.round(targets.Quotations * targetScaleFactor),
        quotationsDayTarget,
        quotationsRemaining,
        gmv,
        gmvTarget: Math.round(targets.GMV * targetScaleFactor),
        gmvDayTarget,
        gmvRemaining,
        tasksLate,
        tasksAssigned,
        todayVisits,
        todayVisitsTarget: todayWorkingDays > 0 ? Math.round(targets.Visits * targetScaleFactor / currentWorkingDays) : 0,
        todayCalls,
        todayCallsTarget: todayWorkingDays > 0 ? Math.round(targets.Calls * targetScaleFactor / currentWorkingDays) : 0,
        todayQuotations,
        todayQuotationsTarget: todayWorkingDays > 0 ? Math.round(targets.Quotations * targetScaleFactor / currentWorkingDays) : 0,
        todayGmv,
        todayGmvTarget: todayWorkingDays > 0 ? Math.round(targets.GMV * targetScaleFactor / currentWorkingDays) : 0,
      }
    })
  }, [stats, tasks, USER_TARGETS, normalizedDateRange, workingDays])

  const getPercent = (made, target) => {
    if (!target || target === 0) return 0
    return Math.round((made / target) * 100)
  }

  const getBadgeColor = (percent) => {
    if (percent >= 100) return 'success'
    if (percent >= 75) return 'info'
    if (percent >= 50) return 'warning'
    if (percent >= 0) return 'danger'
    return 'secondary'
  }

  // If requested, render a compact list/table view showing all users together
  if (listView) {
    return (
      <div className="leaderboard-kpis-wrapper">
        {title && <h5 className="leaderboard-kpis-title">{title}</h5>}
        {loading ? (
          <div className="leaderboard-kpis-empty">
            <div className="text-muted">Loading targets...</div>
          </div>
        ) : !leaderboardData || leaderboardData.length === 0 ? (
          <div className="leaderboard-kpis-empty">
            <div className="text-muted">No data</div>
          </div>
        ) : (
          <div className="leaderboard-table-container">
            <CTable className="modern-leaderboard-table" hover responsive>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell scope="col">#</CTableHeaderCell>
                  <CTableHeaderCell scope="col">User</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Visits</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Calls</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Quotations</CTableHeaderCell>
                  <CTableHeaderCell scope="col">GMV</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Tasks</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {leaderboardData.map((row, idx) => (
                  <CTableRow key={row.email || row.user || idx}>
                    <CTableDataCell className="rank">{idx + 1}</CTableDataCell>
                    <CTableDataCell style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="leader-avatar">{(row.user || '?').charAt(0).toUpperCase()}</div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 600 }}>{row.user || row.email}</div>
                        <div style={{ fontSize: '0.8rem', color: '#6B7280' }}>{row.email}</div>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div style={{ fontWeight: 600 }}>{row.visits}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>{row.visitsTarget} target</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Remaining: {row.visitsRemaining}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Day: {row.visitsDayTarget}</div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div style={{ fontWeight: 600 }}>{row.calls}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>{row.callsTarget} target</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Remaining: {row.callsRemaining}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Day: {row.callsDayTarget}</div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div style={{ fontWeight: 600 }}>{row.quotations}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>{row.quotationsTarget} target</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Remaining: {row.quotationsRemaining}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Day: {row.quotationsDayTarget}</div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div style={{ fontWeight: 600 }}>{row.gmv.toLocaleString()} ﷼</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>{row.gmvTarget.toLocaleString()} target</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Remaining: {row.gmvRemaining.toLocaleString()} ﷼</div>
                      <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Day: {row.gmvDayTarget.toLocaleString()} ﷼</div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div style={{ fontWeight: 600 }}>{row.tasksAssigned}</div>
                      {row.tasksLate > 0 && <div style={{ fontSize: '0.75rem', color: '#dc2626' }}>{row.tasksLate} late</div>}
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="leaderboard-kpis-wrapper">
      {title && <h5 className="leaderboard-kpis-title">{title}</h5>}
      {loading ? (
        <div className="leaderboard-kpis-empty">
          <div className="text-muted">Loading targets...</div>
        </div>
      ) : !leaderboardData || leaderboardData.length === 0 ? (
        <div className="leaderboard-kpis-empty">
          <div className="text-muted">No data</div>
        </div>
      ) : (
        <div className="leaderboard-cards-container">
          {leaderboardData.map((row, idx) => {
            // Calculate percentages for period
            const visitsPercent = getPercent(row.visits, row.visitsTarget)
            const callsPercent = getPercent(row.calls, row.callsTarget)
            const quotationsPercent = getPercent(row.quotations, row.quotationsTarget)
            const gmvPercent = getPercent(row.gmv, row.gmvTarget)

            // Calculate percentages for today
            const todayVisitsPercent = getPercent(row.todayVisits, row.todayVisitsTarget)
            const todayCallsPercent = getPercent(row.todayCalls, row.todayCallsTarget)
            const todayQuotationsPercent = getPercent(row.todayQuotations, row.todayQuotationsTarget)
            const todayGmvPercent = getPercent(row.todayGmv, row.todayGmvTarget)

            // Get badge colors
            const visitsColor = getBadgeColor(visitsPercent)
            const callsColor = getBadgeColor(callsPercent)
            const quotationsColor = getBadgeColor(quotationsPercent)
            const gmvColor = getBadgeColor(gmvPercent)

            const todayVisitsColor = getBadgeColor(todayVisitsPercent)
            const todayCallsColor = getBadgeColor(todayCallsPercent)
            const todayQuotationsColor = getBadgeColor(todayQuotationsPercent)
            const todayGmvColor = getBadgeColor(todayGmvPercent)

            return (
              <div key={row.user || idx} className="leaderboard-user-card">
                {/* User Header */}
                <div className="card-user-header">
                  <div className="user-avatar" style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, rgb(139,123,184) 0%, rgb(99,78,155) 100%)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                    fontWeight: 600,
                    boxShadow: '0 2px 8px rgba(99, 78, 155, 0.2)',
                    flexShrink: 0,
                  }}>
                    {(row.user || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="user-info">
                    <div className="user-name">{row.user || row.email || '-'}</div>
                    <div className="user-email">{row.email}</div>
                  </div>
                </div>

                {/* KPI Cards Grid */}
                <div className="kpi-metrics-grid">
                  {/* Visits Card */}
                  <div className="kpi-metric-card">
                    <div className="metric-title">Visits</div>
                    <div className="metric-period-section">
                      <div className="metric-label">Period</div>
                      <div className="metric-values">
                        <div className="metric-row">
                          <span className="metric-label-small">Achieved:</span>
                          <span className="metric-value">{row.visits}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Target:</span>
                          <span className="metric-value">{row.visitsTarget}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Remaining:</span>
                          <span className="metric-value remaining" style={{ 
                            color: row.visitsTarget - row.visits < 0 ? '#16a34a' : '#dc2626' 
                          }}>
                                {row.visitsRemaining}
                          </span>
                        </div>
                            <div className="metric-row">
                              <span className="metric-label-small">Day Target:</span>
                              <span className="metric-value">{row.visitsDayTarget}</span>
                            </div>
                        <div className="metric-row">
                          <CBadge 
                            color={visitsColor} 
                            style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 8px', 
                              borderRadius: '6px',
                              fontWeight: 600,
                              width: '100%',
                              textAlign: 'center'
                            }}
                          >
                            {visitsPercent}%
                          </CBadge>
                        </div>
                      </div>
                    </div>
                    <div className="metric-today-section">
                      <div className="metric-label">Today</div>
                      <div className="metric-values">
                        <div className="metric-row">
                          <span className="metric-label-small">Achieved:</span>
                          <span className="metric-value">{row.todayVisits}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Target:</span>
                          <span className="metric-value">{row.todayVisitsTarget}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Remaining:</span>
                          <span className="metric-value remaining" style={{ 
                            color: row.todayVisitsTarget - row.todayVisits < 0 ? '#16a34a' : '#dc2626' 
                          }}>
                            {row.todayVisitsTarget - row.todayVisits}
                          </span>
                        </div>
                        <div className="metric-row">
                          <CBadge 
                            color={todayVisitsColor} 
                            style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 8px', 
                              borderRadius: '6px',
                              fontWeight: 600,
                              width: '100%',
                              textAlign: 'center'
                            }}
                          >
                            {todayVisitsPercent}%
                          </CBadge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Calls Card */}
                  <div className="kpi-metric-card">
                    <div className="metric-title">Calls</div>
                    <div className="metric-period-section">
                      <div className="metric-label">Period</div>
                      <div className="metric-values">
                        <div className="metric-row">
                          <span className="metric-label-small">Achieved:</span>
                          <span className="metric-value">{row.calls}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Target:</span>
                          <span className="metric-value">{row.callsTarget}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Remaining:</span>
                          <span className="metric-value remaining" style={{ 
                            color: row.callsTarget - row.calls < 0 ? '#16a34a' : '#dc2626' 
                          }}>
                            {row.callsRemaining}
                          </span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Day Target:</span>
                          <span className="metric-value">{row.callsDayTarget}</span>
                        </div>
                        <div className="metric-row">
                          <CBadge 
                            color={callsColor} 
                            style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 8px', 
                              borderRadius: '6px',
                              fontWeight: 600,
                              width: '100%',
                              textAlign: 'center'
                            }}
                          >
                            {callsPercent}%
                          </CBadge>
                        </div>
                      </div>
                    </div>
                    <div className="metric-today-section">
                      <div className="metric-label">Today</div>
                      <div className="metric-values">
                        <div className="metric-row">
                          <span className="metric-label-small">Achieved:</span>
                          <span className="metric-value">{row.todayCalls}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Target:</span>
                          <span className="metric-value">{row.todayCallsTarget}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Remaining:</span>
                          <span className="metric-value remaining" style={{ 
                            color: row.todayCallsTarget - row.todayCalls < 0 ? '#16a34a' : '#dc2626' 
                          }}>
                            {row.todayCallsTarget - row.todayCalls}
                          </span>
                        </div>
                        <div className="metric-row">
                          <CBadge 
                            color={todayCallsColor} 
                            style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 8px', 
                              borderRadius: '6px',
                              fontWeight: 600,
                              width: '100%',
                              textAlign: 'center'
                            }}
                          >
                            {todayCallsPercent}%
                          </CBadge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quotations Card */}
                  <div className="kpi-metric-card">
                    <div className="metric-title">Quotations</div>
                    <div className="metric-period-section">
                      <div className="metric-label">Period</div>
                      <div className="metric-values">
                        <div className="metric-row">
                          <span className="metric-label-small">Achieved:</span>
                          <span className="metric-value">{row.quotations}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Target:</span>
                          <span className="metric-value">{row.quotationsTarget}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Remaining:</span>
                          <span className="metric-value remaining" style={{ 
                            color: row.quotationsTarget - row.quotations < 0 ? '#16a34a' : '#dc2626' 
                          }}>
                            {row.quotationsRemaining}
                          </span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Day Target:</span>
                          <span className="metric-value">{row.quotationsDayTarget}</span>
                        </div>
                        <div className="metric-row">
                          <CBadge 
                            color={quotationsColor} 
                            style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 8px', 
                              borderRadius: '6px',
                              fontWeight: 600,
                              width: '100%',
                              textAlign: 'center'
                            }}
                          >
                            {quotationsPercent}%
                          </CBadge>
                        </div>
                      </div>
                    </div>
                    <div className="metric-today-section">
                      <div className="metric-label">Today</div>
                      <div className="metric-values">
                        <div className="metric-row">
                          <span className="metric-label-small">Achieved:</span>
                          <span className="metric-value">{row.todayQuotations}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Target:</span>
                          <span className="metric-value">{row.todayQuotationsTarget}</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Remaining:</span>
                          <span className="metric-value remaining" style={{ 
                            color: row.todayQuotationsTarget - row.todayQuotations < 0 ? '#16a34a' : '#dc2626' 
                          }}>
                            {row.todayQuotationsTarget - row.todayQuotations}
                          </span>
                        </div>
                        <div className="metric-row">
                          <CBadge 
                            color={todayQuotationsColor} 
                            style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 8px', 
                              borderRadius: '6px',
                              fontWeight: 600,
                              width: '100%',
                              textAlign: 'center'
                            }}
                          >
                            {todayQuotationsPercent}%
                          </CBadge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Total GMV Card */}
                  <div className="kpi-metric-card">
                    <div className="metric-title">Total GMV</div>
                    <div className="metric-period-section">
                      <div className="metric-label">Period</div>
                      <div className="metric-values">
                        <div className="metric-row">
                          <span className="metric-label-small">Achieved:</span>
                          <span className="metric-value">{row.gmv.toLocaleString()} ﷼</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Target:</span>
                          <span className="metric-value">{row.gmvTarget.toLocaleString()} ﷼</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Remaining:</span>
                          <span className="metric-value remaining" style={{ 
                            color: row.gmvTarget - row.gmv < 0 ? '#16a34a' : '#dc2626' 
                          }}>
                            {row.gmvRemaining.toLocaleString()} ﷼
                          </span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Day Target:</span>
                          <span className="metric-value">{row.gmvDayTarget.toLocaleString()} ﷼</span>
                        </div>
                        <div className="metric-row">
                          <CBadge 
                            color={gmvColor} 
                            style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 8px', 
                              borderRadius: '6px',
                              fontWeight: 600,
                              width: '100%',
                              textAlign: 'center'
                            }}
                          >
                            {gmvPercent}%
                          </CBadge>
                        </div>
                      </div>
                    </div>
                    <div className="metric-today-section">
                      <div className="metric-label">Today</div>
                      <div className="metric-values">
                        <div className="metric-row">
                          <span className="metric-label-small">Achieved:</span>
                          <span className="metric-value">{row.todayGmv.toLocaleString()} ﷼</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Target:</span>
                          <span className="metric-value">{row.todayGmvTarget.toLocaleString()} ﷼</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label-small">Remaining:</span>
                          <span className="metric-value remaining" style={{ 
                            color: row.todayGmvTarget - row.todayGmv < 0 ? '#16a34a' : '#dc2626' 
                          }}>
                            {(row.todayGmvTarget - row.todayGmv).toLocaleString()} ﷼
                          </span>
                        </div>
                        <div className="metric-row">
                          <CBadge 
                            color={todayGmvColor} 
                            style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 8px', 
                              borderRadius: '6px',
                              fontWeight: 600,
                              width: '100%',
                              textAlign: 'center'
                            }}
                          >
                            {todayGmvPercent}%
                          </CBadge>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default LeaderboardKPIs
