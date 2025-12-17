import { useState, useEffect, useMemo } from 'react'
import googleSheets from '../dashboard/googleSheets'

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

export function useOverviewData() {
  const [data, setData] = useState({
    forms: [],
    crm: [],
    visits: [],
    active: [],
    targets: [],
    quotations: [],
    loading: false, // Changed to false - show UI immediately, load data in background
    criticalLoaded: false,
    dataLoaded: false // Track when data has been fetched at least once
  })

  useEffect(() => {
    let mounted = true

    // Progressive loading: load critical data first, then non-critical
    async function fetchProgressively() {
      try {
        // Step 1: Load ONLY critical data first (Targets - smallest and most important)
        // Removed "Current Active Customers" from critical - it has 6000+ rows and blocks homepage
        console.log('Loading critical data...')
        const targets = await googleSheets.getSheetData(null, 'Targets').catch(() => [])

        if (!mounted) return

        // Update state with critical data first (just Targets)
        setData(prev => ({
          ...prev,
          targets: [...(targets || [])], // Force new array reference
          criticalLoaded: true
        }))

        // Step 2: Load large datasets in background (non-blocking)
        // Start loading "Current Active Customers" immediately in parallel with other data
        console.log('Loading additional data in background...')
        const [active, forms, crm, visits, quotations] = await Promise.all([
          googleSheets.getSheetData(null, 'Current Active Customers').catch(() => []),
          googleSheets.getSheetData(null, 'Forms').catch(() => []),
          googleSheets.getSheetData(null, 'CRM').catch(() => []),
          googleSheets.getSheetData(null, 'Visits').catch(() => []),
          googleSheets.getSheetData(null, 'QuotationsAudit').catch(() => [])
        ])

        if (!mounted) return

        // Update with all data - force re-render by creating new array references
        setData(prev => ({
          ...prev,
          active: [...(active || [])], // Force new array reference
          forms: [...(forms || [])], // Force new array reference
          crm: [...(crm || [])], // Force new array reference
          visits: [...(visits || [])], // Force new array reference
          quotations: [...(quotations || [])], // Force new array reference
          loading: false,
          dataLoaded: true, // Mark that data has been loaded
          lastUpdate: Date.now() // Timestamp to force re-render
        }))

        console.log('All data loaded successfully')
      } catch (error) {
        console.error('Error in progressive data loading:', error)
        if (mounted) {
          setData(prev => ({
            ...prev,
            loading: false,
            error: 'Failed to load some data',
            dataLoaded: true // Mark as loaded even on error (so UI can show error state)
          }))
        }
      }
    }

    fetchProgressively()
    return () => { mounted = false }
  }, [])

  return data
}

export function useFilteredData(rawData, dateRange) {
          return useMemo(() => {
            const parseNum = (v) => {
              if (v === null || v === undefined || v === '') return 0
              const n = parseFloat(v.toString().replace(/[,\s]/g, ''))
              return Number.isFinite(n) ? n : 0
            }
            const pickFirst = (...vals) => {
              for (let v of vals) {
                if (v !== null && v !== undefined && v !== '') return v
              }
              return ''
            }

            const isInRange = (dateStr) => {
              if (!dateStr) return false
              const d = typeof dateStr === 'string' && dateStr.includes('/') 
                ? parseCustomDate(dateStr) 
                : new Date(dateStr)

              if (!d || isNaN(d.getTime())) return false

              if (!dateRange?.start && !dateRange?.end) {
                const today = new Date()
                today.setHours(23, 59, 59, 999)
                return d <= today
              }

              if (dateRange?.start) {
                const start = new Date(dateRange.start)
                start.setHours(0, 0, 0, 0)
                if (d < start) return false
              }

              if (dateRange?.end) {
                const end = new Date(dateRange.end)
                end.setHours(23, 59, 59, 999)
                if (d > end) return false
              }

              return true
            }

            if (rawData.loading) return rawData

            // Determine working days default from targets sheet (fallback to 22)
            const rawTargets = Array.isArray(rawData.targets) ? rawData.targets : []
            const inferWorkingDays = () => {
              if (rawTargets.length === 0) return 22
              const first = rawTargets[0]
              const wd = pickFirst(first.working_days, first.Working_Days, first.workingDays, first.working_day, first.workingDaysCount)
              const n = parseInt(parseNum(wd), 10)
              return Number.isFinite(n) && n > 0 ? n : 22
            }
            const WORKING_DAYS_DEFAULT = inferWorkingDays()

            // Helper function to count working days between two dates
            // Working days: Sun (0), Mon (1), Tue (2), Wed (3), Thu (4)
            // Weekends: Fri (5), Sat (6)
            const countWorkingDays = (start, end) => {
              let count = 0
              const current = new Date(start)
              while (current <= end) {
                const day = current.getDay()
                // Count only working days (Sunday=0 through Thursday=4)
                // Exclude Friday=5 and Saturday=6
                if (day !== 5 && day !== 6) count++
                current.setDate(current.getDate() + 1)
              }
              return Math.max(1, count)
            }

            // Calculate target scaling factor based on date range and working days
            const calculateTargetScaling = () => {
              const MONTH_DAYS = WORKING_DAYS_DEFAULT // use per-sheet working days if present

              if (!dateRange?.start && !dateRange?.end) {
                const today = new Date()
                const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
                const workingDaysDiff = countWorkingDays(startOfMonth, today)
                return workingDaysDiff / MONTH_DAYS
              }

              if (dateRange?.start && dateRange?.end) {
                const start = new Date(dateRange.start)
                const end = new Date(dateRange.end)
                // Count working days instead of calendar days
                const workingDaysDiff = countWorkingDays(start, end)
                return workingDaysDiff / MONTH_DAYS // Use working days for accurate scaling
              }

              if (dateRange?.start) {
                const start = new Date(dateRange.start)
                const today = new Date()
                const workingDaysDiff = countWorkingDays(start, today)
                return workingDaysDiff / MONTH_DAYS
              }

              if (dateRange?.end) {
                const end = new Date(dateRange.end)
                const today = new Date()
                const workingDaysDiff = countWorkingDays(today, end)
                return workingDaysDiff / MONTH_DAYS
              }

              return 1
            }

            const targetScaling = calculateTargetScaling()
            
            // Count actual working days in selected range for debugging
            let actualWorkingDays = WORKING_DAYS_DEFAULT
            if (dateRange?.start && dateRange?.end) {
              actualWorkingDays = countWorkingDays(new Date(dateRange.start), new Date(dateRange.end))
            }
            
            // Debug: Log scaling information
            console.debug('[useOverviewData] Target scaling factor:', targetScaling);
            console.debug('[useOverviewData] Working days in range:', actualWorkingDays);
            console.debug('[useOverviewData] Default working days (base):', WORKING_DAYS_DEFAULT);
            console.debug('[useOverviewData] Date range:', dateRange);

            // Normalize and scale targets
            const scaledTargets = rawTargets.map(t => {
              const email = (pickFirst(t.email, t.Email) || '').toString().trim().toLowerCase()
              const user = (pickFirst(t.User, t.user, t.user_name, t.name) || '').toString().trim()
              const role = (pickFirst(t.user_role, t.User_Role, t.role) || '').toString().trim()
              const working_days = parseNum(pickFirst(t.working_days, t.Working_Days, t.workingDays)) || WORKING_DAYS_DEFAULT

              const original_visits = parseNum(pickFirst(t.target_visits, t.targetVisits, t.visits, t.target_visit))
              const original_calls = parseNum(pickFirst(t.target_calls, t.targetCalls, t.calls, t.target_call))
              const original_reachability = parseNum(pickFirst(t.target_reachability, t.targetReachability, t.reachability))
              const original_gmv = parseNum(pickFirst(t.target_gmv, t.targetGmv, t.target_GMV, t.target, t.GMV))
              const original_quotations = parseNum(pickFirst(t.target_quotations, t.targetQuotations, t.target_quot, t.quotations, t.Quotations))

              const scaled_visits = Math.round(original_visits * targetScaling)
              const scaled_calls = Math.round(original_calls * targetScaling)
              const scaled_reachability = Math.round(original_reachability * targetScaling)
              const scaled_gmv = Math.round(original_gmv * targetScaling)
              const scaled_quotations = Math.round(original_quotations * targetScaling)

              return {
                ...t,
                email,
                user,
                role,
                working_days,
                // scaled fields (safe to consume downstream)
                target_visits: scaled_visits,
                target_calls: scaled_calls,
                target_reachability: scaled_reachability,
                target_gmv: scaled_gmv,
                target_quotations: scaled_quotations,
                // preserve original values to avoid double-scaling later
                original_target_visits: original_visits,
                original_target_calls: original_calls,
                original_target_reachability: original_reachability,
                original_target_gmv: original_gmv,
                original_target_quotations: original_quotations
              }
            })

            // Debug logs removed for production

            const filteredVisits = Array.isArray(rawData.visits)
              ? rawData.visits.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'] || row['date']))
              : []

            return {
              forms: Array.isArray(rawData.forms) ? rawData.forms.filter(row => isInRange(row['Date'] || row['date'] || row['timestamp'])) : [],
              crm: Array.isArray(rawData.crm) ? rawData.crm.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'] || row['date'])) : [],
              visits: filteredVisits,
              active: Array.isArray(rawData.active) ? rawData.active.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'] || row['date'])) : [],
              quotations: Array.isArray(rawData.quotations) ? rawData.quotations.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'] || row['DateCreated'] || row['date'])) : [],
              targets: scaledTargets,
              loading: false
            }
          }, [rawData, dateRange])
}

export function useMetrics(data) {
          return useMemo(() => {
            if (data.loading) return null

            // Parse amounts once
            const formAmounts = data.forms.map(r => ({
              amount: parseFloat((r['Total Amount'] || '0').toString().replace(/,/g, '')),
              isOrganic: (r['Order Type'] || '').toLowerCase() === 'organic'
            }))

            // Calculate basic metrics
            const totalOrders = data.forms.length
            const totalSales = formAmounts.reduce((s, r) => s + (isNaN(r.amount) ? 0 : r.amount), 0)
            const organicOrders = formAmounts.filter(r => r.isOrganic).length

            // Calculate CRM metrics
            const crmMetrics = data.crm.reduce((acc, r) => {
              const outcome = (r['Call Outcome'] || '').toLowerCase()
              const response = (r['Customer Response'] || '').toLowerCase()
      
              if (outcome === 'reached') acc.reachedCalls++
              if (outcome === 'no answer') acc.noAnswerCount++
              if (response.includes('requested the price list') || response.includes('quote requested')) {
                acc.responses++
              }
              if (r['CustomerID']) acc.customerIds.add(r['CustomerID'])
      
              return acc
            }, {
              reachedCalls: 0,
              noAnswerCount: 0,
              responses: 0,
              customerIds: new Set()
            })

            const uniqueCustomers = crmMetrics.customerIds.size
            const totalTickets = data.crm.length
            const bounceRate = Number(((crmMetrics.noAnswerCount / (totalTickets || 1)) * 100).toFixed(2))
            const reachability = Number((((totalTickets - crmMetrics.noAnswerCount) / (totalTickets || 1)) * 100).toFixed(2))

            // Parse targets if provided by data.targets (from Targets sheet)
            let parsedTargets = []
            let totalTargetsGMV = 0
            if (Array.isArray(data.targets) && data.targets.length > 0) {
              parsedTargets = data.targets.map(t => {
                const email = (t.email || t.Email || '').toString().toLowerCase()
                const user = (t.user || t.User || t.name || '').toString().trim()
                // parse numeric fields defensively
                const parseNum = (v) => {
                  if (v === null || v === undefined || v === '') return 0
                  const n = parseFloat(v.toString().replace(/[,\s]/g, ''))
                  return Number.isFinite(n) ? n : 0
                }
                const pickFirst = (...vals) => {
                  for (let v of vals) {
                    if (v !== null && v !== undefined && v !== '') return v
                  }
                  return 0
                }
                const target_gmv = parseNum(pickFirst(t.target_gmv, t.targetGmv, t.target_GMV, t.target, t.GMV))
                totalTargetsGMV += target_gmv
                return { ...t, email, user, target_gmv }
              })
            }

            return {
              totalOrders,
              totalSales,
              organicOrders,
              totalTickets,
              reachedCalls: crmMetrics.reachedCalls,
              uniqueCustomers,
              responses: crmMetrics.responses,
              bounceRate,
              reachability,
              targets: parsedTargets,
              totalTargetsGMV
            }
          }, [data])
}
