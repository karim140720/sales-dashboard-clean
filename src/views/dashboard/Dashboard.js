import { hasPermission, PERMISSIONS } from '../../context/permissions'
import React, { useEffect, useState } from 'react'
import classNames from 'classnames'
import {
  CButton,
  CButtonGroup,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCol,
  CProgress,
  CRow,
  CWidgetStatsA,
  CAvatar,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CFormSelect,
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
} from '@coreui/react'
import { getStyle } from '@coreui/utils'
import { CChartBar, CChartLine } from '@coreui/react-chartjs'
import CIcon from '@coreui/icons-react'
import { cilArrowBottom, cilArrowTop, cilCloudDownload, cilPeople } from '@coreui/icons'
import WidgetsBrand from '../widgets/WidgetsBrand'
import WidgetsDropdown from '../widgets/WidgetsDropdown'
import MainChart from './MainChart'
import OpenStreetMapView from './OpenStreetMapView'
import { useAuth } from '../../context/AuthContext'
import googleSheets from './googleSheets'
import {
  cibCcMastercard,
  cibCcVisa,
  cibCcStripe,
  cibCcPaypal,
  cibCcApplePay,
  cibCcAmex,
  cifUs,
  cifBr,
  cifIn,
  cifFr,
  cifEs,
  cifPl,
} from '@coreui/icons'
import { add } from 'google-fonts'
import './Dashboard.css'

const GOOGLE_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwVanQdARtV_X5GvSiaFTGH5oWXmBOtZG0zlB3yWtzEeiiZs6dxPLSXP4ifSzrSg8sR/exec'

// Handles ISO strings, Google Sheets serials, and Date objects
function parseDate(dateVal) {
  if (!dateVal) return null
  if (typeof dateVal === 'number') {
    // Google Sheets serial date (days since 1899-12-30)
    const ms = (dateVal - 25569) * 86400 * 1000
    return new Date(ms)
  }
  if (dateVal instanceof Date) return dateVal
  let d = String(dateVal)
    .replace(/\u200f/g, '')
    .replace(/،/g, ',')
    .replace(/‏/g, '')
    .replace(/م/g, 'PM')
    .replace(/ص/g, 'AM')
  // Custom DD/MM/YYYY HH:mm:ss parser
  const match = d.match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})$/)
  if (match) {
    const [_, dd, mm, yyyy, hh, min, ss] = match
    return new Date(
      Number(yyyy),
      Number(mm) - 1,
      Number(dd),
      Number(hh),
      Number(min),
      Number(ss),
    )
  }
  let parsed = Date.parse(d)
  if (!isNaN(parsed)) return new Date(parsed)
  return null
}

const Dashboard = () => {
  const { user } = useAuth()
  const [forms, setForms] = useState([])
  const [visitsSheet, setVisitsSheet] = useState([])
  const [loading, setLoading] = useState(false) // Changed to false - show UI immediately, load data in background
  const [stats, setStats] = useState({
    dailyOrderAmount: 0,
    orderAmountChange: 0,
    dailyOrders: 0,
    ordersChange: 0,
    avgOrderValue: 0,
    avgOrderValueChange: 0,
    conversionRate: 0,
    conversionChange: 0,
    monthlyOrderAmount: 0,
    monthlyOrders: 0,
    monthlyVisits: 0,
    monthlyCustomers: 0,
    dailyData: [],
    avgVisitsPerDay: 0,
    activityTypeCount: [],
    visitsPerHour: Array(24).fill(0),
  })
  const [customersData, setCustomersData] = useState([])
  const [crmActivities, setCrmActivities] = useState([])
  const [breachedSLACallbacks, setBreachedSLACallbacks] = useState([])
  // Optional modal states
  const [callbackModalOpen, setCallbackModalOpen] = useState(false)
  const [callbackStep, setCallbackStep] = useState(1)
  const [selectedAdmin, setSelectedAdmin] = useState('')
  const [selectedDate, setSelectedDate] = useState('')

  // Unique assignees from Customers.js logic
  const [uniqueAssignees, setUniqueAssignees] = useState([])

  // --- FILTER STATES ---
  const [selectedAssignee, setSelectedAssignee] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')

  // New state to control visibility of SLA details
  const [showSLADetails, setShowSLADetails] = useState(false)

  useEffect(() => {
    // Extract unique assignees from customersData (mimics Customers.js logic)
    if (customersData && customersData.length > 0) {
      const assignees = customersData
        .map((row) => row['Assignee'] || row['اسم المسؤول'] || '')
        .filter((a) => a && a.trim() !== '')
        .map((a) => a.trim())
      setUniqueAssignees([...new Set(assignees)])
    } else {
      setUniqueAssignees([])
    }
  }, [customersData])

  useEffect(() => {
    // NON-BLOCKING: Load data in background - don't set loading to true
    // Homepage shows immediately, data populates as it loads
    const fetchAllData = async () => {
      // Don't block UI - loading stays false, data loads in background
      try {
        // جلب بيانات Forms
        const res = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?action=getForms&t=${Date.now()}`, {
          method: 'GET',
          mode: 'cors',
          headers: {
            'Accept': 'application/json',
          }
        })
        const formsData = await res.json()
        let formsArr = Array.isArray(formsData) ? formsData : formsData.forms || []
        // Force new array reference to ensure React detects the change
        setForms([...formsArr])

        // جلب بيانات العملاء من الشيتات
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk'
        const activeCustomers = await googleSheets.getSheetData(
          spreadsheetId,
          'Current Active Customers',
        ).catch(() => [])
        const newCustomers = await googleSheets.getSheetData(spreadsheetId, 'New Customers').catch(() => [])
        const allCustomers = [...(activeCustomers || []), ...(newCustomers || [])]
        // Force new array reference
        setCustomersData([...allCustomers])

        // جلب بيانات الزيارات من صفحة Visits
        const visitsData = await googleSheets.getSheetData(spreadsheetId, 'Visits').catch(() => [])
        // Force new array reference
        setVisitsSheet([...(visitsData || [])])

        // جلب بيانات CRM
        const crmData = await googleSheets.getSheetData(spreadsheetId, 'CRM').catch(() => [])
        // Force new array reference
        setCrmActivities([...(crmData || [])])

        console.log('✅ Dashboard data loaded successfully')
      } catch (e) {
        console.error('Error fetching data:', e)
        // Ensure empty arrays are set to trigger re-render
        setForms([])
        setCustomersData([])
        setVisitsSheet([])
        setCrmActivities([])
      }
      // Removed setLoading(false) - homepage shows immediately, data loads in background
    }
    fetchAllData()
  }, [user])

  useEffect(() => {
    if (!forms.length || !customersData.length) {
      setStats({
        dailyOrderAmount: 0,
        orderAmountChange: 0,
        dailyOrders: 0,
        ordersChange: 0,
        avgOrderValue: 0,
        avgOrderValueChange: 0,
        conversionRate: 0,
        conversionChange: 0,
        monthlyOrderAmount: 0,
        monthlyOrders: 0,
        monthlyVisits: 0,
        monthlyCustomers: 0,
        dailyData: [],
        avgVisitsPerDay: 0,
        activityTypeCount: [],
        visitsPerHour: Array(24).fill(0),
      })
      return
    }
    // Try to be robust with column names (Arabic/English, spaces)
    function getCol(row, keys) {
      for (let k of keys) if (row[k] !== undefined) return row[k]
      return ''
    }
    const totalVisits = forms.length
    const totalOrderValue = forms.reduce(
      (sum, row) => sum + (parseFloat(getCol(row, ['Order GMV', 'OrderGMV', 'قيمة الطلب'])) || 0),
      0,
    )
    const totalOrders = forms.filter((row) => getCol(row, ['Order ID', 'OrderID'])).length
    const allProducts = forms.flatMap((row) =>
      getCol(row, ['Preferred Products', 'المنتجات المفضلة'])
        ? getCol(row, ['Preferred Products', 'المنتجات المفضلة']).split(',')
        : [],
    )
    const uniqueCustomers = new Set(forms.map((row) => getCol(row, ['CustomerID'])))
    const activityTypeCount = Object.entries(
      forms.reduce((acc, row) => {
        const type = getCol(row, ['نوع النشاط', 'Activity Type']) || 'غير محدد'
        acc[type] = (acc[type] || 0) + 1
        return acc
      }, {}),
    ).map(([type, count]) => ({ type, count }))
    const todayStr = new Date().toISOString().slice(0, 10)
    const visitsPerHour = Array(24).fill(0)
    forms.forEach((row) => {
      const date = parseDate(getCol(row, ['Timestamp', 'التاريخ', 'وقت التسجيل']))
      if (date && date.toISOString().slice(0, 10) === todayStr) {
        visitsPerHour[date.getHours()]++
      }
    })
    const dailyMap = {}
    forms.forEach((row) => {
      const customerID = getCol(row, ['CustomerID'])
      if (!customerID) return // Skip rows without CustomerID
      const date = parseDate(getCol(row, ['Timestamp']))
      if (!date) return
      const dayKey = date.toISOString().slice(0, 10)
      if (!dailyMap[dayKey]) {
        dailyMap[dayKey] = { date: dayKey, visits: 0, orders: 0, orderAmount: 0 }
      }
      dailyMap[dayKey].visits++
      if (
        getCol(row, ['Order ID', 'OrderID']) ||
        getCol(row, ['قيمة الطلب', 'Order GMV', 'OrderGMV'])
      ) {
        dailyMap[dayKey].orders++
        dailyMap[dayKey].orderAmount += parseFloat(
          getCol(row, ['Order GMV', 'OrderGMV', 'قيمة الطلب']),
        )
      }
    })

    const dailyData = Object.values(dailyMap)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        date: new Date(d.date).toLocaleDateString({ day: 'numeric', month: 'short' }),
        rawDate: d.date,
        visits: d.visits,
        orders: d.orders,
        orderAmount: d.orderAmount, // FIXED: use correct property for GMV
        orderAmountFormatted: d.orderAmount.toLocaleString({
          style: 'currency',
          currency: 'SAR',
        }),
        conversionRate: d.visits > 0 ? Number(((d.orders / d.visits) * 100).toFixed(1)) : 0, // ensure number
      }))
    const currentDate = new Date()
    const todayKey = currentDate.toISOString().slice(0, 10)
    const yesterday = new Date(currentDate)
    yesterday.setDate(currentDate.getDate() - 1)
    const yesterdayKey = yesterday.toISOString().slice(0, 10)
    const todayStats = dailyMap[todayKey] || { visits: 0, orders: 0, orderAmount: 0 }
    const yesterdayStats = dailyMap[yesterdayKey] || { visits: 0, orders: 0, orderAmount: 0 }
    const getChange = (curr, prev) =>
      prev === 0 ? (curr > 0 ? 100 : 0) : (((curr - prev) / prev) * 100).toFixed(1)
    const avgVisitsPerDay = (totalVisits / (Object.keys(dailyMap).length || 1)).toFixed(1)
    setStats({
      dailyOrderAmount: todayStats.orderAmount,
      orderAmountChange: Number(getChange(todayStats.orderAmount, yesterdayStats.orderAmount)),
      dailyOrders: todayStats.orders,
      ordersChange: Number(getChange(todayStats.orders, yesterdayStats.orders)),
      avgOrderValue: totalOrders > 0 ? Number((totalOrderValue / totalOrders).toFixed(2)) : 0,
      avgOrderValueChange: Number(
        getChange(
          todayStats.orders > 0 ? todayStats.orderAmount / todayStats.orders : 0,
          yesterdayStats.orders > 0 ? yesterdayStats.orderAmount / yesterdayStats.orders : 0,
        ),
      ),
      conversionRate:
        todayStats.visits > 0
          ? Number(((todayStats.orders / todayStats.visits) * 100).toFixed(1))
          : 0,
      conversionChange: Number(
        getChange(
          todayStats.visits > 0 ? todayStats.orders / todayStats.visits : 0,
          yesterdayStats.visits > 0 ? yesterdayStats.orders / yesterdayStats.visits : 0,
        ),
      ),
      monthlyOrderAmount: Number(totalOrderValue),
      monthlyOrders: totalOrders,
      monthlyVisits: totalVisits,
      monthlyCustomers: uniqueCustomers.size,
      dailyData,
      avgVisitsPerDay: Number(avgVisitsPerDay),
      activityTypeCount,
      visitsPerHour,
    })

    // حساب progress بناءً على بيانات العملاء وforms
    // 1. Customers Progress
    const assigneeName = user?.displayName || user?.name || ''
    const assignedCustomers = customersData.filter((row) => row['اسم المسؤول'] === assigneeName)
    const assignedCount = assignedCustomers.length
    const achievedCount = forms.filter((row) => row.user === assigneeName).length
    const customersProgress =
      assignedCount > 0 ? Math.round((achievedCount / assignedCount) * 100) : 0

    // 2. GMV Progress
    const totalTargetGMV = assignedCustomers.reduce(
      (sum, row) => sum + (parseFloat(row['Target']) || 0),
      0,
    )
    const achievedGMV = forms
      .filter((row) => row.user === assigneeName)
      .reduce((sum, row) => sum + (parseFloat(row['Order GMV']) || 0), 0)
    const gmvProgress = totalTargetGMV > 0 ? Math.round((achievedGMV / totalTargetGMV) * 100) : 0

    // 3. Visits Progress
    const visitsTotal = forms.filter((row) => row.user === assigneeName).length
    const visitsTarget = Math.ceil(assignedCount / 24)
    const visitsProgress = visitsTarget > 0 ? Math.round((visitsTotal / visitsTarget) * 100) : 0

    // 4. New Leads
    const newCustomersIDs = new Set(
      customersData.filter((row) => row.PageName === 'New Customers').map((row) => row.CustomerID),
    )
    const newLeads = forms.filter((row) => newCustomersIDs.has(row.customerID)).length

    setStats((prev) => ({
      ...prev,
      customersProgress,
      gmvProgress,
      visitsProgress,
      newLeads,
    }))
  }, [forms, customersData, user?.displayName, user?.name])

  useEffect(() => {
    const element = document.querySelector('.fs-4.fw-semibold')
    if (element) {
      const numberText = element.textContent.trim()
      try {
        const number = parseFloat(numberText.replace(/,/g, ''))
        if (!isNaN(number)) {
          const formattedNumber = number.toLocaleString('en-US')
          element.textContent = formattedNumber
        }
      } catch (e) {
        console.error('Error formatting number:', e)
      }
    }
  }, [])

  // --- ADVANCED DASHBOARD FEATURES ---
  // Helper: normalize string for robust comparison
  const normalize = (str) => (str || '').toString().trim().toLowerCase()

  // Helper for SAR currency formatting
  const formatSAR = (num) => Number(num || 0).toLocaleString({ style: 'currency', currency: 'SAR' })

  // KPI Cards (WidgetsDropdown)
  const kpiStats = {
    monthlyOrderAmount: stats.monthlyOrderAmount,
    monthlyOrders: stats.monthlyOrders,
    avgVisitsPerDay: stats.avgVisitsPerDay,
    monthlyCustomers: stats.monthlyCustomers,
  }

  // Assignee Leaderboard
  const assigneeLeaderboard = uniqueAssignees
    .map((assignee) => {
      // Assigned customers for this assignee
      const assignedCustomers = customersData.filter(
        (row) => normalize(row['Assignee']) === normalize(assignee),
      )
      // Visits for this assignee
      const assigneeVisits = visitsSheet.filter(
        (row) => normalize(row['Assignee']) === normalize(assignee),
      )
      // GMV for this assignee (sum of order values for assigned customers)
      const assignedCustomerNames = assignedCustomers.map((c) => normalize(c['Customer Name']))
      const assigneeOrders = assigneeVisits.filter((v) =>
        assignedCustomerNames.includes(normalize(v['Customer'])),
      )
      const totalGMV = assigneeOrders.reduce((sum, v) => sum + Number(v['orderGMV'] || 0), 0)
      // Orders: count only visits with Made Order === 'yes'
      const orders = assigneeOrders.filter(
        (v) => String(v['Made Order']).toLowerCase() === 'yes',
      ).length
      return {
        assignee,
        assignedCount: assignedCustomers.length,
        visits: assigneeVisits.length,
        totalGMV,
        orders,
      }
    })
    .sort((a, b) => b.totalGMV - a.totalGMV)

  // --- PAGINATION LOGIC (like Customers.js) ---
  const PAGE_SIZE = 20
  // Customer Achievement Table (rows)
  const [currentPage, setCurrentPage] = useState(1)
  // Add a separate page state for missed customers
  const [missedPage, setMissedPage] = useState(1)
  useEffect(() => {
    setCurrentPage(1)
    setMissedPage(1)
  }, [])

  // Customer Achievement Table (rows)
  // Only show customers related to logged-in user (unless admin)
  const filteredCustomersData =
    user && user.role !== 'admin'
      ? customersData.filter(
          (c) =>
            c['Assignee'] &&
            c['Assignee'].trim().toLowerCase() === user.username.trim().toLowerCase(),
        )
      : customersData
  const customerAchievementRows = filteredCustomersData.map((customer) => {
    const customerName = normalize(customer['Customer Name'])
    const assignee = customer['Assignee']
    const target = Number(customer['Target'] || 0)
    // All visits for this customer
    const visits = visitsSheet.filter((v) => normalize(v['Customer']) === customerName)
    const totalVisits = visits.length
    const totalGMV = visits.reduce((sum, v) => sum + Number(v['orderGMV'] || 0), 0)
    // Orders: count only visits with Made Order === 'yes'
    const madeOrder = visits.filter((v) => String(v['Made Order']).toLowerCase() === 'yes').length
    return {
      customer: customer['Customer Name'],
      assignee,
      target,
      totalVisits,
      totalGMV,
      madeOrder,
      segment: customer['District'] || '',
    }
  })
  // Only show customers with visits > 0
  const filteredCustomers = customerAchievementRows.filter((row) => {
    let match = true
    if (row.totalVisits <= 0) match = false
    if (selectedAssignee && normalize(row.assignee) !== normalize(selectedAssignee)) match = false
    if (selectedDistrict && normalize(row.segment) !== normalize(selectedDistrict)) match = false
    return match
  })
  const totalPages = Math.ceil(filteredCustomers.length / PAGE_SIZE) || 1
  const pagedCustomers = filteredCustomers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  // Pagination items logic (like Customers.js)
  const getPaginationItems = (currentPage, totalPages) => {
    const items = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) items.push(i)
    } else {
      items.push(1)
      if (currentPage > 4) items.push('ellipsis-prev')
      let start = Math.max(2, currentPage - 2)
      let end = Math.min(totalPages - 1, currentPage + 2)
      for (let i = start; i <= end; i++) items.push(i)
      if (currentPage < totalPages - 3) items.push('ellipsis-next')
      items.push(totalPages)
    }
    return items
  }

  // District Segmentation
  const districts = Array.from(
    new Set(filteredCustomersData.map((c) => c['District'] || 'Undistricted')),
  )

  // Missed/Unvisited Customers
  const missedCustomers = filteredCustomersData.filter((customer) => {
    const customerName = normalize(customer['Customer Name'])
    const visits = visitsSheet.filter((v) => normalize(v['Customer']) === customerName)
    return visits.length === 0
  })

  // Pagination for missed customers
  const missedTotalPages = Math.ceil(missedCustomers.length / PAGE_SIZE) || 1
  const pagedMissedCustomers = missedCustomers.slice(
    (missedPage - 1) * PAGE_SIZE,
    missedPage * PAGE_SIZE,
  )

  // Conversion Funnel Data
  const funnelData = (() => {
    const totalVisits = visitsSheet.length
    const totalOrders = visitsSheet.filter(
      (v) => String(v['Made Order']).toLowerCase() === 'yes',
    ).length
    return {
      totalVisits,
      totalOrders,
      conversionRate: totalVisits > 0 ? (totalOrders / totalVisits) * 100 : 0,
    }
  })()

  // Time-based Trends (for MainChart)
  const timeTrendData = (() => {
    // DEBUG: Log first 5 rows of visitsSheet and their Timestamp
    // Use correct keys: 'timestamp' and 'madeOrder'
    // (debug logs can now be removed)
    // Group by day, robust to serials/Date/strings
    const byDay = {}
    visitsSheet.forEach((v) => {
      const dt = parseDate(v['timestamp'])
      let dateKey = 'Unknown'
      if (dt instanceof Date && !isNaN(dt)) {
        dateKey = dt.toISOString().slice(0, 10)
      }
      if (!byDay[dateKey]) byDay[dateKey] = { visits: 0, orders: 0, gmv: 0 }
      byDay[dateKey].visits += 1
      if (String(v['madeOrder']).toLowerCase() === 'yes') {
        byDay[dateKey].orders += 1
        byDay[dateKey].gmv += Number(v['orderGMV'] || 0)
      }
    })
    const labels = Object.keys(byDay).sort()
    const visits = labels.map((d) => byDay[d].visits)
    const orders = labels.map((d) => byDay[d].orders)
    const gmv = labels.map((d) => byDay[d].gmv)
    return { labels, visits, orders, gmv }
  })()

  // filteredCustomers: always safe, always after state (now handled by useMemo above)

  useEffect(() => {
    if (!crmActivities.length) {
      setBreachedSLACallbacks([])
      return
    }
    const breached = crmActivities.filter((row) => {
      const status = (row['Follow-up SLA Status'] || '').toLowerCase().trim()
      return status === 'breached'
    })
    setBreachedSLACallbacks(breached)
  }, [crmActivities])

  // Helper: Map CustomerID to Customer Name for quick lookup
  const customerIdToName = React.useMemo(() => {
    const map = {}
    customersData.forEach((row) => {
      if (row['CustomerID'] && row['Customer Name']) {
        map[row['CustomerID']] = row['Customer Name']
      }
    })
    return map
  }, [customersData])

  // NON-BLOCKING: Show UI immediately, data loads in background
  // No loading spinner blocking - homepage appears right away
  return (
    <div className="dashboard-container">
      {/* KPI Cards */}
      <WidgetsDropdown stats={kpiStats} />

      {/* SLA Breach Alert Section */}
      <div className="mb-3">
        <CCard
          className="mb-2 sla-breach-card"
          style={{ border: 'none' }}
        >
          <CCardBody className="d-flex align-items-center justify-content-between">
            <div>
              <strong style={{ fontSize: '1.2rem' }}>
                <CIcon icon={cilArrowBottom} style={{ marginRight: 8 }} />
                SLA Breached Callbacks
              </strong>
              <span style={{ marginLeft: 12, fontWeight: 'bold', fontSize: '1.5rem' }}>
                {breachedSLACallbacks.length}
              </span>
            </div>
            {breachedSLACallbacks.length > 0 && (
              <span style={{ fontSize: '1rem' }}>
                <CButton
                  color={showSLADetails ? 'secondary' : 'light'}
                  size="sm"
                  onClick={() => setShowSLADetails((v) => !v)}
                  className="dashboard-button-primary"
                  style={{ minWidth: '120px' }}
                >
                  {showSLADetails ? 'Hide Details' : 'View Details'}
                </CButton>
              </span>
            )}
          </CCardBody>
          {/* Modern SLA Details Section */}
          {showSLADetails && (
            <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '0 0 16px 16px' }}>
              <div className="mb-3">
                <div className="row g-3">
                  {breachedSLACallbacks.length === 0 && (
                    <div className="col-12 text-center text-muted">No breached callbacks.</div>
                  )}
                  {breachedSLACallbacks.map((row, idx) => (
                    <div
                      key={row['TicketID'] + '-' + idx}
                      className="col-12 col-md-6 col-lg-4"
                    >
                      <CCard className="sla-details-card mb-3">
                        <CCardBody>
                          <div className="d-flex align-items-center mb-2">
                            <span
                              className="badge bg-danger"
                              style={{ fontSize: '1rem', marginRight: 8 }}
                            >
                              Breached
                            </span>
                            <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                              {row['TicketID']}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Customer:</b>{' '}
                            {customerIdToName[row['CustomerID']] || row['CustomerID'] || <span className="text-muted">-</span>}
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Admin:</b> {row['Admin User']}
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Reason:</b> {row['Call Reason'] || <span className="text-muted">-</span>}
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Response:</b> {row['Customer Response'] || <span className="text-muted">-</span>}
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Outcome:</b> {row['Call Outcome'] || <span className="text-muted">-</span>}
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Next Action:</b> {row['Next Action'] || <span className="text-muted">-</span>}
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Visit/Callback Date:</b> {row['Visit / Callback Date'] || <span className="text-muted">-</span>}
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Timestamp:</b> {row['timestamp'] || row['Timestamp'] || <span className="text-muted">-</span>}
                          </div>
                          <div style={{ fontSize: '0.95rem', marginBottom: 8 }}>
                            <b>Comment:</b>{' '}
                            {(() => {
                              try {
                                const val = row['Comment']
                                if (typeof val === 'string' && val.startsWith('{')) {
                                  const parsed = JSON.parse(val)
                                  return parsed.comment || JSON.stringify(parsed)
                                }
                                return val || <span className="text-muted">-</span>
                              } catch {
                                return row['Comment'] || <span className="text-muted">-</span>
                              }
                            })()}
                          </div>
                        </CCardBody>
                      </CCard>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CCard>
      </div>

      {/* SLA Breached Details Modal */}
      <CModal
        visible={callbackModalOpen}
        onClose={() => setCallbackModalOpen(false)}
        size="xl"
        scrollable
      >
        <CModalHeader>
          <strong>SLA Breached Callbacks Details</strong>
        </CModalHeader>
        <CModalBody>
          <CTable
            hover
            responsive
            bordered
            align="middle"
            className="table-custom table-striped table-hover text-center"
          >
            <CTableHead color="danger" className="align-middle text-center">
              <CTableRow>
                <CTableHeaderCell>Timestamp</CTableHeaderCell>
                <CTableHeaderCell>TicketID</CTableHeaderCell>
                <CTableHeaderCell>CustomerID</CTableHeaderCell>
                <CTableHeaderCell>Admin User</CTableHeaderCell>
                <CTableHeaderCell>Call Reason</CTableHeaderCell>
                <CTableHeaderCell>Customer Response</CTableHeaderCell>
                <CTableHeaderCell>Call Outcome</CTableHeaderCell>
                <CTableHeaderCell>Next Action</CTableHeaderCell>
                <CTableHeaderCell>Comment</CTableHeaderCell>
                <CTableHeaderCell>Visit / Callback Date</CTableHeaderCell>
                <CTableHeaderCell>SLA Status</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {breachedSLACallbacks.map((row, idx) => (
                <CTableRow key={row['TicketID'] + '-' + idx} className="align-middle text-center">
                  <CTableDataCell>{row['timestamp'] || row['Timestamp']}</CTableDataCell>
                  <CTableDataCell>{row['TicketID']}</CTableDataCell>
                  <CTableDataCell>{row['CustomerID']}</CTableDataCell>
                  <CTableDataCell>{row['Admin User']}</CTableDataCell>
                  <CTableDataCell>{row['Call Reason']}</CTableDataCell>
                  <CTableDataCell>{row['Customer Response']}</CTableDataCell>
                  <CTableDataCell>{row['Call Outcome']}</CTableDataCell>
                  <CTableDataCell>{row['Next Action']}</CTableDataCell>
                  <CTableDataCell>
                    {/* Try to parse comment if  it is a JSON string */}
                    {(() => {
                      try {
                        const val = row['Comment']
                        if (typeof val === 'string' && val.startsWith('{')) {
                          const parsed = JSON.parse(val)
                          return parsed.comment || JSON.stringify(parsed)
                        }
                        return val
                      } catch {
                        return row['Comment']
                      }
                    })()}
                  </CTableDataCell>
                  <CTableDataCell>{row['Visit / Callback Date']}</CTableDataCell>
                  <CTableDataCell>{row['Follow-up SLA Status']}</CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setCallbackModalOpen(false)}>
            Close
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Only show filters and leaderboard for admin/manager */}
      {user && hasPermission(user.role, PERMISSIONS.EDIT_SALES) && (
        <>
          {/* Custom Filters */}
          <CCard className="mb-4 dashboard-card dashboard-filters-card">
            <CCardHeader className="dashboard-card-header">Filters</CCardHeader>
            <CCardBody className="dashboard-card-body">
              <CRow className="g-3 align-items-end">
                <CCol xs={12} sm={6} md={4}>
                  <CFormSelect
                    label="Filter by Assignee"
                    value={selectedAssignee}
                    onChange={(e) => setSelectedAssignee(e.target.value)}
                    className="form-control"
                  >
                    <option value="">All Assignees</option>
                    {uniqueAssignees.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
                <CCol xs={12} sm={6} md={4}>
                  <CFormSelect
                    label="Filter by District"
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="form-control"
                  >
                    <option value="">All Districts</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
                <CCol xs={12} sm={12} md={4}>
                  <CButton
                    color="primary"
                    onClick={() => {
                      setSelectedAssignee('')
                      setSelectedDistrict('')
                    }}
                    className="dashboard-button-primary w-100"
                  >
                    Reset Filters
                  </CButton>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          {/* Assignee Leaderboard with Pagination */}
          <CCard className="mb-4 dashboard-card">
            <CCardHeader className="dashboard-card-header">Assignee Leaderboard</CCardHeader>
            <CCardBody className="dashboard-card-body">
              <div className="dashboard-table-wrapper">
                <CTable
                  hover
                  responsive
                  bordered
                  align="middle"
                  className="table-custom table-striped table-hover text-center dashboard-table"
                >
                  <CTableHead className="align-middle text-center">
                  <CTableRow>
                    <CTableHeaderCell className="align-middle text-center">
                      Assignee
                    </CTableHeaderCell>
                    <CTableHeaderCell className="align-middle text-center">
                      Assigned Customers
                    </CTableHeaderCell>
                    <CTableHeaderCell className="align-middle text-center">Visits</CTableHeaderCell>
                    <CTableHeaderCell className="align-middle text-center">
                      Total GMV
                    </CTableHeaderCell>
                    <CTableHeaderCell className="align-middle text-center">
                      GMV Progress
                    </CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {assigneeLeaderboard
                    .slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
                    .map((row, idx) => {
                      // Calculate progress: visited unique customers / total assigned unique customers
                      const assignedCustomers = customersData.filter(
                        (c) => normalize(c['Assignee']) === normalize(row.assignee),
                      )
                      const assignedCustomerNames = assignedCustomers.map((c) =>
                        normalize(c['Customer Name']),
                      )
                      // Find unique visited customers for this assignee
                      const visitedCustomerNames = new Set(
                        visitsSheet
                          .filter(
                            (v) =>
                              normalize(v['Assignee']) === normalize(row.assignee) &&
                              assignedCustomerNames.includes(normalize(v['Customer'])),
                          )
                          .map((v) => normalize(v['Customer'])),
                      )
                      const totalAssigned = assignedCustomerNames.length
                      const totalVisited = visitedCustomerNames.size
                      const visitProgress =
                        totalAssigned > 0 ? Math.round((totalVisited / totalAssigned) * 100) : 0

                      return (
                        <CTableRow
                          key={row.assignee + '-' + idx}
                          className="align-middle text-center"
                        >
                          <CTableDataCell className="align-middle text-center">
                            <div className="d-flex align-items-center gap-2 justify-content-center">
                              <span>{row.assignee}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="align-middle text-center">
                            {row.assignedCount}
                          </CTableDataCell>
                          <CTableDataCell className="align-middle text-center">
                            {row.visits}
                          </CTableDataCell>
                          <CTableDataCell className="align-middle text-center">
                            {formatSAR(row.totalGMV)}
                          </CTableDataCell>
                          <CTableDataCell className="align-middle text-center">
                            <div className="d-flex align-items-center gap-2 justify-content-center">
                              <CProgress
                                value={visitProgress}
                                color={
                                  visitProgress >= 100
                                    ? 'success'
                                    : visitProgress >= 50
                                      ? 'warning'
                                      : 'danger'
                                }
                                style={{ width: 100, height: 10 }}
                              />
                              <span style={{ minWidth: 48 }}>
                                {totalVisited} / {totalAssigned} ({visitProgress}%)
                              </span>
                            </div>
                          </CTableDataCell>
                        </CTableRow>
                      )
                    })}
                </CTableBody>
              </CTable>
              </div>
              {/* Pagination Controls for Assignee Leaderboard */}
              {assigneeLeaderboard.length > PAGE_SIZE && (
                <div className="d-flex align-items-center justify-content-between mt-3">
                  <nav aria-label="Assignee Leaderboard pagination">
                    <ul className="pagination mb-0">
                      <li className={`page-item${currentPage === 1 ? ' disabled' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => setCurrentPage(currentPage - 1)}
                          disabled={currentPage === 1}
                        >
                          &lt;
                        </button>
                      </li>
                      {getPaginationItems(
                        currentPage,
                        Math.ceil(assigneeLeaderboard.length / PAGE_SIZE),
                      ).map((item, idx) => {
                        if (item === 'ellipsis-prev' || item === 'ellipsis-next') {
                          return (
                            <li key={item + idx} className="page-item disabled">
                              <span className="page-link">...</span>
                            </li>
                          )
                        }
                        return (
                          <li
                            key={item}
                            className={`page-item${currentPage === item ? ' active' : ''}`}
                          >
                            <button className="page-link" onClick={() => setCurrentPage(item)}>
                              {item}
                            </button>
                          </li>
                        )
                      })}
                      <li
                        className={`page-item${
                          currentPage === Math.ceil(assigneeLeaderboard.length / PAGE_SIZE)
                            ? ' disabled'
                            : ''
                        }`}
                      >
                        <button
                          className="page-link"
                          onClick={() => setCurrentPage(currentPage + 1)}
                          disabled={
                            currentPage === Math.ceil(assigneeLeaderboard.length / PAGE_SIZE)
                          }
                        >
                          &gt;
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </CCardBody>
          </CCard>
        </>
      )}

      {/* Customer Achievement Table */}
      <CCard className="mb-4 dashboard-card">
        <CCardHeader className="dashboard-card-header">Customer Achievement</CCardHeader>
        <CCardBody className="dashboard-card-body">
          <div className="dashboard-table-wrapper">
            <CTable
              hover
              responsive
              bordered
              align="middle"
              className="table-custom table-striped table-hover text-center dashboard-table"
            >
              <CTableHead className="align-middle text-center">
              <CTableRow>
                <CTableHeaderCell className="align-middle text-center">Customer</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Assignee</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Segment</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Target</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Visits</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Total GMV</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Made Order</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {pagedCustomers.map((row, idx) => (
                <CTableRow key={row.customer + '-' + idx} className="align-middle text-center">
                  <CTableDataCell className="align-middle text-center">
                    {row.customer}
                  </CTableDataCell>
                  <CTableDataCell className="align-middle text-center">
                    {row.assignee}
                  </CTableDataCell>
                  <CTableDataCell className="align-middle text-center">
                    {row.segment}
                  </CTableDataCell>
                  <CTableDataCell className="align-middle text-center">{row.target}</CTableDataCell>
                  <CTableDataCell className="align-middle text-center">
                    {row.totalVisits}
                  </CTableDataCell>
                  <CTableDataCell className="align-middle text-center">
                    {formatSAR(row.totalGMV)}
                  </CTableDataCell>
                  <CTableDataCell className="align-middle text-center">
                    {row.madeOrder}
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
          </div>
          {/* Pagination Controls */}
          <div className="d-flex align-items-center justify-content-between mt-3">
            <nav aria-label="Customer table pagination">
              <ul className="pagination mb-0">
                <li className={`page-item${currentPage === 1 ? ' disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    &lt;
                  </button>
                </li>
                {getPaginationItems(currentPage, totalPages).map((item, idx) => {
                  if (item === 'ellipsis-prev' || item === 'ellipsis-next') {
                    return (
                      <li key={item + idx} className="page-item disabled">
                        <span className="page-link">...</span>
                      </li>
                    )
                  }
                  return (
                    <li key={item} className={`page-item${currentPage === item ? ' active' : ''}`}>
                      <button className="page-link" onClick={() => setCurrentPage(item)}>
                        {item}
                      </button>
                    </li>
                  )
                })}
                <li className={`page-item${currentPage === totalPages ? ' disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    &gt;
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </CCardBody>
      </CCard>

      {/* Time-based Trends */}
      <CCard className="mb-4 dashboard-card">
        <CCardHeader className="dashboard-card-header">Daily Trends Summary</CCardHeader>
        <CCardBody className="dashboard-card-body">
          <div className="dashboard-table-wrapper">
            <CTable
              hover
              responsive
              bordered
              align="middle"
              className="table-custom table-striped table-hover text-center dashboard-table"
            >
              <CTableHead className="align-middle text-center">
              <CTableRow>
                <CTableHeaderCell className="align-middle text-center">Date</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Visits</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Orders</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Total GMV</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {Object.keys(timeTrendData.labels).length > 0 &&
                timeTrendData.labels.map((date, idx) => (
                  <CTableRow key={date + '-' + idx} className="align-middle text-center">
                    <CTableDataCell className="align-middle text-center">{date}</CTableDataCell>
                    <CTableDataCell className="align-middle text-center">
                      {timeTrendData.visits[idx]}
                    </CTableDataCell>
                    <CTableDataCell className="align-middle text-center">
                      {timeTrendData.orders[idx]}
                    </CTableDataCell>
                    <CTableDataCell className="align-middle text-center">
                      {formatSAR(timeTrendData.gmv[idx])}
                    </CTableDataCell>
                  </CTableRow>
                ))}
            </CTableBody>
          </CTable>
          </div>
        </CCardBody>
      </CCard>

      {/* District Segmentation with Pagination */}
      <CCard className="mb-4 dashboard-card">
        <CCardHeader className="dashboard-card-header">District</CCardHeader>
        <CCardBody className="dashboard-card-body">
          <div className="dashboard-table-wrapper">
            <CTable
              hover
              responsive
              bordered
              align="middle"
              className="table-custom table-striped table-hover text-center dashboard-table"
            >
              <CTableHead className="align-middle text-center">
              <CTableRow>
                <CTableHeaderCell className="align-middle text-center">District</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Customers</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Total GMV</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {districts
                .slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
                .map((district, idx) => {
                  const distCustomers = customersData.filter(
                    (c) => (c['District'] || 'Undistricted') === district,
                  )
                  const distGMV = distCustomers.reduce((sum, c) => {
                    const name = normalize(c['Customer Name'])
                    const visits = visitsSheet.filter((v) => normalize(v['Customer']) === name)
                    return sum + visits.reduce((s, v) => s + Number(v['orderGMV'] || 0), 0)
                  }, 0)
                  return (
                    <CTableRow key={district + '-' + idx} className="align-middle text-center">
                      <CTableDataCell className="align-middle text-center">
                        {district}
                      </CTableDataCell>
                      <CTableDataCell className="align-middle text-center">
                        {distCustomers.length}
                      </CTableDataCell>
                      <CTableDataCell className="align-middle text-center">
                        {formatSAR(distGMV)}
                      </CTableDataCell>
                    </CTableRow>
                  )
                })}
            </CTableBody>
          </CTable>
          </div>
          {/* Pagination Controls for District Segmentation */}
          {districts.length > PAGE_SIZE && (
            <div className="d-flex align-items-center justify-content-between mt-3">
              <nav aria-label="District Segmentation pagination">
                <ul className="pagination mb-0">
                  <li className={`page-item${currentPage === 1 ? ' disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      &lt;
                    </button>
                  </li>
                  {getPaginationItems(currentPage, Math.ceil(districts.length / PAGE_SIZE)).map(
                    (item, idx) => {
                      if (item === 'ellipsis-prev' || item === 'ellipsis-next') {
                        return (
                          <li key={item + idx} className="page-item disabled">
                            <span className="page-link">...</span>
                          </li>
                        )
                      }
                      return (
                        <li
                          key={item}
                          className={`page-item${currentPage === item ? ' active' : ''}`}
                        >
                          <button className="page-link" onClick={() => setCurrentPage(item)}>
                            {item}
                          </button>
                        </li>
                      )
                    },
                  )}
                  <li
                    className={`page-item${currentPage === Math.ceil(districts.length / PAGE_SIZE) ? ' disabled' : ''}`}
                  >
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === Math.ceil(districts.length / PAGE_SIZE)}
                    >
                      &gt;
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </CCardBody>
      </CCard>

      {/* Missed/Unvisited Customers */}
      <CCard className="mb-4 dashboard-card">
        <CCardHeader className="dashboard-card-header">Missed/Unvisited Customers</CCardHeader>
        <CCardBody className="dashboard-card-body">
          <div className="dashboard-table-wrapper">
            <CTable
              hover
              responsive
              bordered
              align="middle"
              className="table-custom table-striped table-hover text-center dashboard-table"
            >
              <CTableHead className="align-middle text-center">
              <CTableRow>
                <CTableHeaderCell className="align-middle text-center">Customer</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">Assignee</CTableHeaderCell>
                <CTableHeaderCell className="align-middle text-center">District</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {pagedMissedCustomers.map((c, idx) => (
                <CTableRow
                  key={
                    c['Customer Name'] +
                    '-' +
                    c['Assignee'] +
                    '-' +
                    (c['District'] || '') +
                    '-' +
                    idx
                  }
                  className="align-middle text-center"
                >
                  <CTableDataCell className="align-middle text-center">
                    {c['Customer Name']}
                  </CTableDataCell>
                  <CTableDataCell className="align-middle text-center">
                    {c['Assignee']}
                  </CTableDataCell>
                  <CTableDataCell className="align-middle text-center">
                    {c['District']}
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
          </div>
          {/* Pagination Controls for Missed/Unvisited Customers */}
          {missedCustomers.length > PAGE_SIZE && (
            <div className="d-flex align-items-center justify-content-between mt-3">
              <nav aria-label="Missed Customers pagination">
                <ul className="pagination mb-0">
                  <li className={`page-item${missedPage === 1 ? ' disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setMissedPage(missedPage - 1)}
                      disabled={missedPage === 1}
                    >
                      &lt;
                    </button>
                  </li>
                  {getPaginationItems(missedPage, missedTotalPages).map((item, idx) => {
                    if (item === 'ellipsis-prev' || item === 'ellipsis-next') {
                      return (
                        <li key={item + idx} className="page-item disabled">
                          <span className="page-link">...</span>
                        </li>
                      )
                    }
                    return (
                      <li key={item} className={`page-item${missedPage === item ? ' active' : ''}`}>
                        <button className="page-link" onClick={() => setMissedPage(item)}>
                          {item}
                        </button>
                      </li>
                    )
                  })}
                  <li className={`page-item${missedPage === missedTotalPages ? ' disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setMissedPage(missedPage + 1)}
                      disabled={missedPage === missedTotalPages}
                    >
                      &gt;
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </CCardBody>
      </CCard>

      {/* Order Conversion Funnel */}
      <CCard className="mb-4 dashboard-card">
        <CCardHeader className="dashboard-card-header">Order Conversion Funnel</CCardHeader>
        <CCardBody className="dashboard-card-body">
          <div className="text-center">
            <div className="mb-2"><b>Total Visits:</b> {funnelData.totalVisits}</div>
            <div className="mb-2"><b>Total Orders:</b> {funnelData.totalOrders}</div>
            <div><b>Conversion Rate:</b> {funnelData.conversionRate.toFixed(2)}%</div>
          </div>
        </CCardBody>
      </CCard>
    </div>
  )
}

export default Dashboard
