import React, { useMemo } from 'react'
import './AdvancedLeaderboard.css'
import { parseTimestamp } from '../utils/dateUtils'

const AdvancedLeaderboard = ({ 
  stats = [], 
  dateRange = {}, 
  workingDays = 22,
  loading = false,
  onUserClick = null
}) => {
  // Date helpers
  const startOfDay = (d) => { const x = new Date(d); x.setHours(0,0,0,0); return x }
  const endOfDay = (d) => { const x = new Date(d); x.setHours(23,59,59,999); return x }
  const isWorkingDay = (d) => { const day = new Date(d).getDay(); return day !== 5 && day !== 6 }
  const ONE_DAY_MS = 86400000

  const getInitials = (name) => {
    if (!name) return '?'
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    return name.substring(0, 2).toUpperCase()
  }

  const getStatusClass = (value = 0, target = 0) => {
    if (!target || target === 0) return value > 0 ? 'success' : ''
    const ratio = value / target
    if (ratio >= 1) return 'success'
    if (ratio >= 0.7) return 'warning'
    return 'danger'
  }

  const today = startOfDay(new Date())
  const yesterday = startOfDay(new Date(Date.now() - ONE_DAY_MS))

  const countWorkingDaysBetween = (start, end) => {
    if (!start || !end) return 0
    let s = startOfDay(new Date(start))
    const e = startOfDay(new Date(end))
    let count = 0
    while (s <= e) {
      if (isWorkingDay(s)) count++
      s.setDate(s.getDate() + 1)
    }
    return count
  }

  const lastNWorkingDaysRange = (n) => {
    const arr = []
    let d = startOfDay(new Date())
    d.setDate(d.getDate() - 1)
    while (arr.length < n) {
      if (isWorkingDay(d)) arr.push(new Date(d))
      d.setDate(d.getDate() - 1)
    }
    return { start: startOfDay(arr[arr.length - 1]), end: endOfDay(arr[0]) }
  }

  const startOfMonth = (ref = new Date()) => new Date(ref.getFullYear(), ref.getMonth(), 1)

  const inRange = (d, s, e) => {
    if (!d) return false
    const parsed = parseTimestamp(d)
    if (!parsed || isNaN(parsed.getTime())) return false
    const dt = startOfDay(parsed)
    const start = s ? startOfDay(new Date(s)) : startOfDay(new Date(0))
    const end = e ? endOfDay(new Date(e)) : endOfDay(new Date())
    return dt >= start && dt <= end
  }

  const selectedRangeWorkingDays = (() => {
    if (dateRange?.start && dateRange?.end) return countWorkingDaysBetween(dateRange.start, dateRange.end)
    return countWorkingDaysBetween(startOfMonth(), today) || workingDays
  })()

  const last6Range = lastNWorkingDaysRange(6)
  const mtdRange = { start: startOfMonth(), end: endOfDay(new Date()) }
  const last3MonthsRange = (() => {
    const t = new Date()
    return { start: startOfDay(new Date(t.getFullYear(), t.getMonth() - 3, t.getDate())), end: endOfDay(t) }
  })()

  const countByRange = (arr = [], dateField = 'date', rangeStart, rangeEnd) => {
    if (!Array.isArray(arr) || arr.length === 0) return 0
    return arr.reduce((acc, item) => {
      const d = item[dateField] || item.timestamp || item.Date || item.date
      return acc + (inRange(d, rangeStart, rangeEnd) ? 1 : 0)
    }, 0)
  }

  const sumByRange = (arr = [], dateField = 'date', amountField = 'amount', rangeStart, rangeEnd) => {
    if (!Array.isArray(arr) || arr.length === 0) return 0
    return arr.reduce((acc, item) => {
      const d = item[dateField] || item.timestamp || item.Date || item.date
      if (!inRange(d, rangeStart, rangeEnd)) return acc
      const amt = Number(item[amountField] || 0)
      return acc + (isNaN(amt) ? 0 : amt)
    }, 0)
  }

  const rows = useMemo(() => {
    try {
      const processed = (Array.isArray(stats) ? stats : []).map((s) => {
        const user = s.user || s.email || s.name || 'Unknown'
        const email = s.email || ''
        const avatar = s.avatar || s.photo || ''

        // Targets
        const visitsTarget = Number(s.visitsTarget || 0)
        const callsTarget = Number(s.callsTarget || 0)
        const quotationsTarget = Number(s.quotationsTarget || 0)
        const gmvTarget = Number(s.gmvTarget || 0)

        // Day targets
        const dayVisits = selectedRangeWorkingDays > 0 ? Math.round(visitsTarget / selectedRangeWorkingDays) : 0
        const dayCalls = selectedRangeWorkingDays > 0 ? Math.round(callsTarget / selectedRangeWorkingDays) : 0
        const dayQuotations = selectedRangeWorkingDays > 0 ? Math.round(quotationsTarget / selectedRangeWorkingDays) : 0
        const dayGmv = selectedRangeWorkingDays > 0 ? Math.round(gmvTarget / selectedRangeWorkingDays) : 0

        // Window working days
        const todayWD = isWorkingDay(today) ? 1 : 0
        const yesterdayWD = isWorkingDay(yesterday) ? 1 : 0
        const last6WD = countWorkingDaysBetween(last6Range.start, last6Range.end)
        const mtdWD = countWorkingDaysBetween(mtdRange.start, mtdRange.end)
        const last3MonthsWD = countWorkingDaysBetween(last3MonthsRange.start, last3MonthsRange.end)

        // Visits
        const visitsToday = s.visitsByDate?.length > 0 ? countByRange(s.visitsByDate, 'date', today, today) : (s.totalVisits || 0)
        const visitsYesterday = s.visitsByDate?.length > 0 ? countByRange(s.visitsByDate, 'date', yesterday, yesterday) : 0
        const visitsLast6 = s.visitsByDate?.length > 0 ? countByRange(s.visitsByDate, 'date', last6Range.start, last6Range.end) : 0
        const visitsMTD = s.visitsByDate?.length > 0 ? countByRange(s.visitsByDate, 'date', mtdRange.start, mtdRange.end) : (s.visits || s.totalVisits || 0)
        const visitsLast3M = s.visitsByDate?.length > 0 ? countByRange(s.visitsByDate, 'date', last3MonthsRange.start, last3MonthsRange.end) : 0

        // Calls
        const callsToday = s.callsByDate?.length > 0 ? countByRange(s.callsByDate, 'date', today, today) : (s.calls || 0)
        const callsYesterday = s.callsByDate?.length > 0 ? countByRange(s.callsByDate, 'date', yesterday, yesterday) : 0
        const callsLast6 = s.callsByDate?.length > 0 ? countByRange(s.callsByDate, 'date', last6Range.start, last6Range.end) : 0
        const callsMTD = s.callsByDate?.length > 0 ? countByRange(s.callsByDate, 'date', mtdRange.start, mtdRange.end) : (s.calls || 0)
        const callsLast3M = s.callsByDate?.length > 0 ? countByRange(s.callsByDate, 'date', last3MonthsRange.start, last3MonthsRange.end) : 0

        // Quotations
        const quotesToday = s.quotationsByDate?.length > 0 ? countByRange(s.quotationsByDate, 'date', today, today) : (s.quotations || 0)
        const quotesYesterday = s.quotationsByDate?.length > 0 ? countByRange(s.quotationsByDate, 'date', yesterday, yesterday) : 0
        const quotesLast6 = s.quotationsByDate?.length > 0 ? countByRange(s.quotationsByDate, 'date', last6Range.start, last6Range.end) : 0
        const quotesMTD = s.quotationsByDate?.length > 0 ? countByRange(s.quotationsByDate, 'date', mtdRange.start, mtdRange.end) : (s.quotations || 0)
        const quotesLast3M = s.quotationsByDate?.length > 0 ? countByRange(s.quotationsByDate, 'date', last3MonthsRange.start, last3MonthsRange.end) : 0

        // GMV
        const gmvToday = s.salesByDate?.length > 0 ? sumByRange(s.salesByDate, 'date', 'amount', today, today) : 0
        const gmvYesterday = s.salesByDate?.length > 0 ? sumByRange(s.salesByDate, 'date', 'amount', yesterday, yesterday) : 0
        const gmvLast6 = s.salesByDate?.length > 0 ? sumByRange(s.salesByDate, 'date', 'amount', last6Range.start, last6Range.end) : 0
        const gmvMTD = s.salesByDate?.length > 0 ? sumByRange(s.salesByDate, 'date', 'amount', mtdRange.start, mtdRange.end) : (s.gmv || 0)
        const gmvLast3M = s.salesByDate?.length > 0 ? sumByRange(s.salesByDate, 'date', 'amount', last3MonthsRange.start, last3MonthsRange.end) : 0

        return {
          user, email, avatar,
          windows: {
            today: {
              visits: { val: visitsToday, target: dayVisits * todayWD },
              calls: { val: callsToday, target: dayCalls * todayWD },
              quotes: { val: quotesToday, target: dayQuotations * todayWD },
              gmv: { val: gmvToday, target: dayGmv * todayWD }
            },
            yesterday: {
              visits: { val: visitsYesterday, target: dayVisits * yesterdayWD },
              calls: { val: callsYesterday, target: dayCalls * yesterdayWD },
              quotes: { val: quotesYesterday, target: dayQuotations * yesterdayWD },
              gmv: { val: gmvYesterday, target: dayGmv * yesterdayWD }
            },
            last6: {
              visits: { val: visitsLast6, target: dayVisits * last6WD },
              calls: { val: callsLast6, target: dayCalls * last6WD },
              quotes: { val: quotesLast6, target: dayQuotations * last6WD },
              gmv: { val: gmvLast6, target: dayGmv * last6WD }
            },
            last3m: {
              visits: { val: visitsLast3M, target: dayVisits * last3MonthsWD },
              calls: { val: callsLast3M, target: dayCalls * last3MonthsWD },
              quotes: { val: quotesLast3M, target: dayQuotations * last3MonthsWD },
              gmv: { val: gmvLast3M, target: dayGmv * last3MonthsWD }
            },
            mtd: {
              visits: { val: visitsMTD, target: dayVisits * mtdWD },
              calls: { val: callsMTD, target: dayCalls * mtdWD },
              quotes: { val: quotesMTD, target: dayQuotations * mtdWD },
              gmv: { val: gmvMTD, target: dayGmv * mtdWD }
            }
          },
          sortValue: visitsMTD
        }
      })

      processed.sort((a, b) => b.sortValue - a.sortValue)
      return processed
    } catch (error) {
      console.error('Error processing leaderboard:', error)
      return []
    }
  }, [stats, dateRange, selectedRangeWorkingDays, last6Range, mtdRange, last3MonthsRange, today, yesterday])

  // Loading state
  if (loading) {
    return (
      <div className="adv-lb">
        <div className="adv-lb-header">
          <h2>Team Performance</h2>
        </div>
        <div className="adv-lb-loading">
          <div className="adv-lb-spinner"></div>
          <span>Loading...</span>
        </div>
      </div>
    )
  }

  // Empty state
  if (!rows || rows.length === 0) {
    return (
      <div className="adv-lb">
        <div className="adv-lb-header">
          <h2>Team Performance</h2>
        </div>
        <div className="adv-lb-empty">
          <span className="adv-lb-empty-icon">📊</span>
          <h3>No Data Available</h3>
          <p>Performance metrics will appear here once data is loaded.</p>
        </div>
      </div>
    )
  }

  const windowKeys = ['today', 'yesterday', 'last6', 'mtd', 'last3m']
  const windowLabels = { today: 'Today', yesterday: 'Yesterday', last6: 'Last 6 WD', mtd: 'MTD', last3m: '3 Months' }
  const metricKeys = ['visits', 'calls', 'quotes', 'gmv']
  const metricLabels = { visits: 'Visits', calls: 'Calls', quotes: 'Quotes', gmv: 'GMV' }

  const formatValue = (key, val) => key === 'gmv' ? Number(val || 0).toLocaleString() : (val || 0)

  return (
    <div className="adv-lb">
      <div className="adv-lb-header">
        <h2>Team Performance</h2>
        <span className="adv-lb-count">{rows.length} members</span>
      </div>

      <div className="adv-lb-list">
        {rows.map((row, idx) => {
          const rankClass = idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : ''
          
          return (
            <div 
              className={`adv-lb-card ${rankClass ? `adv-lb-card-${rankClass}` : ''}`} 
              key={row.email || row.user || idx}
              onClick={() => onUserClick?.(row)}
              style={{ cursor: onUserClick ? 'pointer' : 'default' }}
            >
              {/* User Info */}
              <div className="adv-lb-user">
                <div className={`adv-lb-rank ${rankClass ? `adv-lb-rank-${rankClass}` : ''}`}>
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                </div>
                <div className="adv-lb-avatar">
                  {row.avatar && <img src={row.avatar} alt="" onError={(e) => e.target.style.display = 'none'} />}
                  <span>{getInitials(row.user)}</span>
                </div>
                <div className="adv-lb-info">
                  <div className="adv-lb-name">{row.user}</div>
                  {row.email && <div className="adv-lb-email">{row.email}</div>}
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="adv-lb-grid">
                {windowKeys.map((wk) => (
                  <div className={`adv-lb-window adv-lb-window-${wk}`} key={wk}>
                    <div className="adv-lb-window-title">{windowLabels[wk]}</div>
                    <div className="adv-lb-metrics">
                      {metricKeys.map((mk) => {
                        const { val, target } = row.windows[wk][mk]
                        const statusClass = getStatusClass(val, target)
                        const remaining = target > 0 ? Math.max(0, target - val) : 0
                        
                        return (
                          <div className="adv-lb-metric" key={mk}>
                            <span className="adv-lb-metric-label">{metricLabels[mk]}</span>
                            <span className="adv-lb-metric-data">
                              <span className={`adv-lb-val ${statusClass ? `adv-lb-val-${statusClass}` : ''}`}>
                                {formatValue(mk, val)}
                              </span>
                              {target > 0 && (
                                <>
                                  <span className="adv-lb-sep">/</span>
                                  <span className="adv-lb-target">{formatValue(mk, target)}</span>
                                  {remaining > 0 && (
                                    <span className="adv-lb-remaining">-{formatValue(mk, remaining)}</span>
                                  )}
                                </>
                              )}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AdvancedLeaderboard
