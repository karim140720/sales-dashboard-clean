import React, { useEffect, useState, useMemo } from 'react';
import { getAuditLogs } from '../../utils/audit';
import { useOverviewData } from './useOverviewData';
import { getTasks } from '../../features/tasks/utils/tasksApi';
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CCard,
  CCardHeader,
  CCardBody,
  CRow,
  CCol,
  CProgress,
  CBadge,
  CSpinner,
  CButtonGroup,
  CButton,
  CTooltip,
  CInputGroup,
  CInputGroupText,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell
} from '@coreui/react';
import {
  cilArrowBottom,
  cilCalendar,
  cilX,
  cilMoney,
  cilBasket,
  cilChartLine,
  cilPeople,
  cilTask,
  cilCheckCircle,
  cilClock,
  cilWarning,
  cilMap,
  cilSpeedometer,
  cilChart,
  cilList,
  cilStar
} from '@coreui/icons';
import { CChartLine, CChartPie } from '@coreui/react-chartjs';
import CIcon from '@coreui/icons-react';
import googleSheets from '../dashboard/googleSheets';
import Leaderboard from '../../components/Leaderboard';
import LeaderboardKPIs from '../../components/LeaderboardKPIs';
import AnimatedKPITrendChart from '../../components/AnimatedKPITrendChart';
import StatsCard from '../../components/StatsCard';
import CRMInsights from '../../components/CRMInsights';
import { DateRange } from 'react-date-range';
import { formatDate } from '../../utils/dateUtils';
import 'react-date-range/dist/styles.css'; // main style
import 'react-date-range/dist/theme/default.css'; // theme css
import '../../styles/modern-page.css'; // Modern styling
import '../../features/tasks/components/TaskDashboard.css'; // Task dashboard styles

// Helper to filter out phone numbers from CRM data for export
function filterOutPhones(data) {
  // Remove columns that look like phone numbers (e.g., fields named 'Phone', 'Mobile', or values that are all digits and >7 chars)
  if (!Array.isArray(data) || data.length === 0) return data;
  const phoneFields = ['phone', 'mobile', 'contact', 'number'];
  const header = Object.keys(data[0]);
  const filteredHeader = header.filter(
    h => !phoneFields.some(f => h.toLowerCase().includes(f))
  );
  return data.map(row => {
    const filtered = {};
    filteredHeader.forEach(h => {
      // Remove values that are just phone numbers
      const val = row[h];
      if (typeof val === 'string' && val.replace(/\D/g, '').length > 7 && /^\d+$/.test(val.replace(/\D/g, ''))) {
        filtered[h] = '';
      } else {
        filtered[h] = val;
      }
    });
    return filtered;
  });
}

// Helper to filter visits data for export (remove sensitive columns if needed)
function filterVisitsReport(data) {
  if (!Array.isArray(data) || data.length === 0) return data;
  // Example: remove columns named 'Phone', 'Mobile', 'Contact', or similar
  const phoneFields = ['phone', 'mobile', 'contact', 'number'];
  const header = Object.keys(data[0]);
  const filteredHeader = header.filter(
    h => !phoneFields.some(f => h.toLowerCase().includes(f))
  );
  return data.map(row => {
    const filtered = {};
    filteredHeader.forEach(h => {
      filtered[h] = row[h];
    });
    return filtered;
  });
}
const FORMS_HEADERS = [
  'Date', 'Order ID', 'Order Type', 'Total Amount', 'Order Status', 'Issuer'
];
const CRM_HEADERS = [
  'timestamp', 'TicketID', 'CustomerID', 'Admin User', 'Call Reason', 'Customer Response', 'Call Outcome', 'Next Action'
];


function parseAmount(val) {
  if (!val) return 0;
  const num = parseFloat((val || '0').toString().replace(/,/g, ''));
  return isNaN(num) ? 0 : num;
}

// Helper function to parse DD/MM/YYYY HH:mm:ss format dates
function parseCustomDate(str) {
  if (!str) return null;
  const [datePart, timePart] = str.split(' ');
  if (!datePart) return null;
  const [d, m, y] = datePart.split('/').map(Number);
  if (!d || !m || !y) return null;
  let h = 0, min = 0, s = 0;
  if (timePart) {
    [h, min, s] = timePart.split(':').map(Number);
  }
  return new Date(y, m - 1, d, h, min, s);
}

// NOTE: targets and any hooks are initialized inside the Overview() component
// to avoid calling hooks at module scope and to prevent temporal-dead-zone
// issues where a const is referenced before  it is initialized.

function normalizeEmail(email) {
  return (email || '').toLowerCase();
}

function getDelta(current, previous) {
  if (previous === 0) return 0;
  return (((current - previous) / previous) * 100).toFixed(1);
}


function Overview() {
  // Declare all useState hooks first
  const [chartRange, setChartRange] = useState('Month');
  // Placeholder for previous period data for trend arrows (could be fetched/calculated)
  const [prevStats, setPrevStats] = useState({});
  // SLA Breach Alert Section states
  const [showSLADetails, setShowSLADetails] = useState(false);
  const [callbackModalOpen, setCallbackModalOpen] = useState(false);
  // 1. Add date range state
  // Default: first day of current month to today
  const todayDate = new Date();
  const firstDayOfMonth = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);
  const [dateRange, setDateRange] = useState({
    start: firstDayOfMonth, // First day of current month
    end: todayDate,         // Today
  });
  const [showRange, setShowRange] = useState(false);
  const [range, setRange] = useState([
    {
      startDate: firstDayOfMonth,
      endDate: todayDate,
      key: 'selection'
    }
  ]);

  // Pull shared overview data (targets, sheets) via hook with progressive loading
  const overviewData = useOverviewData();
  const targets = Array.isArray(overviewData?.targets) ? overviewData.targets : [];
  const activeCustomers = Array.isArray(overviewData?.active) ? overviewData.active : [];
  const crmData = Array.isArray(overviewData?.crm) ? overviewData.crm : [];
  const visitsData = Array.isArray(overviewData?.visits) ? overviewData.visits : [];
  const formsData = Array.isArray(overviewData?.forms) ? overviewData.forms : [];
  const loading = overviewData?.loading || false;

  // Tasks data state
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);

  // Build mappings from targets (safe to compute here)
  const crmAdminEmailToName = targets.reduce((acc, t) => {
    const email = (t.email || t.Email || '').toString().toLowerCase();
    const user = (t.user || t.User || t.name || '').toString().trim();
    if (email) acc[email] = user || email;
    return acc;
  }, {});

  const crmReachabilityEmails = targets.map(t => (t.email || t.Email || '').toString().toLowerCase()).filter(Boolean);

  const issuerTargets = targets.reduce((acc, t) => {
    const user = (t.user || t.User || t.name || '').toString().trim();
    const email = (t.email || t.Email || '').toString().toLowerCase();
    const gmv = Number(t.target_gmv || t.targetGmv || t.GMV || t.target || 0) || 0;
    if (user) {
      acc[user] = gmv;
      acc[user.toLowerCase()] = gmv;
    }
    if (email) acc[email] = gmv;
    return acc;
  }, {});

  function getAdminDisplayName(email) {
    if (!email) return '';
    return crmAdminEmailToName[email.toLowerCase()] || email;
  }

  // Normalize assignee for mapping and leaderboard
  // (Declare only once, above all uses)
  const assigneeNameToEmail = {
    // Map displayName -> email
    ...Object.fromEntries(Object.entries(crmAdminEmailToName).map(([email, name]) => [name, email])),
  };
  const assigneeEmailToName = Object.fromEntries(Object.entries(assigneeNameToEmail).map(([k, v]) => [v.toLowerCase(), k]));
  const normalizeAssignee = (val) => {
    if (!val) return '';
    const v = val.trim();
    if (assigneeEmailToName[v.toLowerCase()]) return assigneeEmailToName[v.toLowerCase()];
    if (assigneeNameToEmail[v]) return v;
    const found = Object.keys(assigneeNameToEmail).find(k => k.toLowerCase() === v.toLowerCase());
    if (found) return found;
    return v;
  };

  // Build a mapping: { normalizedAssignee: { type1: count, ... } }
  const customerTypeCountsByAssignee = useMemo(() => {
    const map = {};
    if (!Array.isArray(activeCustomers)) return map;
    activeCustomers.forEach(row => {
      const assignee = normalizeAssignee(row['Assignee']);
      const type = row['Customer Type'] || 'Unknown';
      if (!assignee) return;
      if (!map[assignee]) map[assignee] = {};
      map[assignee][type] = (map[assignee][type] || 0) + 1;
    });
    return map;
  }, [activeCustomers]);

  // Sync with your dateRange state
  useEffect(() => {
    setRange([{
      startDate: dateRange.start ? new Date(dateRange.start) : new Date(),
      endDate: dateRange.end ? new Date(dateRange.end) : new Date(),
      key: 'selection'
    }]);
  }, [dateRange]);

  // Fetch tasks data
  useEffect(() => {
    const loadTasks = async () => {
      setTasksLoading(true);
      try {
        const fetchedTasks = await getTasks();
        if (fetchedTasks && Array.isArray(fetchedTasks)) {
          // Parse JSON strings in tasks
          const parsedTasks = fetchedTasks
            .filter(task => task && task.id)
            .map((task) => ({
              ...task,
              comments: task.comments ? (typeof task.comments === 'string' ? JSON.parse(task.comments || '[]') : task.comments) : [],
              activity_log: task.activity_log ? (typeof task.activity_log === 'string' ? JSON.parse(task.activity_log || '[]') : task.activity_log) : [],
              subtasks: task.subtasks ? (typeof task.subtasks === 'string' ? JSON.parse(task.subtasks || '[]') : task.subtasks) : [],
              dependencies: task.dependencies ? (typeof task.dependencies === 'string' ? JSON.parse(task.dependencies || '[]') : task.dependencies) : [],
              tags: task.tags ? (typeof task.tags === 'string' ? task.tags.split(',').filter(Boolean) : task.tags) : [],
            }));
          setTasks(parsedTasks);
        }
      } catch (error) {
        console.error('Error loading tasks:', error);
        setTasks([]);
      } finally {
        setTasksLoading(false);
      }
    };
    loadTasks();
  }, []);

  // Helper: get customer name from ID (stub, can be replaced with real mapping)
  const customerIdToName = useMemo(() => {
    // Build a mapping from CustomerID to Customer Name using Current Active Customers sheet
    const map = {};
    activeCustomers.forEach(row => {
      // Match CustomerID from Current Active Customers to CustomerID in CRM
      if (row['CustomerID'] && row['Customer Name']) {
        map[row['CustomerID']] = row['Customer Name'];
      }
    });
    return map;
  }, [activeCustomers]);

  // Today's date (yyyy-mm-dd) already declared above
  // Helper: Find breached SLA callbacks from CRM data (today and yesterday only)
  const today = safeDateToISOString();
  const yesterday = safeDateToISOString(Date.now() - 86400000);
  const breachedSLACallbacks = useMemo(() => {
    if (!Array.isArray(crmData)) return [];
    // Only tickets with Visit / Callback Date = today or yesterday
    return crmData.filter(row => {
      const cbDate = row['Visit / Callback Date'];
      if (!cbDate) return false;
      let dateObj = new Date(cbDate);
      if (isNaN(dateObj.getTime()) && typeof parseCustomDate === 'function') {
        dateObj = parseCustomDate(cbDate);
      }
      const dateStr = dateObj && dateObj.toISOString().slice(0, 10);
      return dateStr === today || dateStr === yesterday;
    });
  }, [crmData, today, yesterday]);

  // --- Traffic & Sales Template Demo Data ---
  // 'today' is already declared above, do not redeclare
  // New Clients: manual check in today
  const newClientsToday = visitsData.filter(row => {
    const note = (row['Notes'] || '').toLowerCase();
    let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
    let dateObj = dateVal ? parseCustomDate(dateVal) : null;
    if (!dateObj || isNaN(dateObj.getTime())) dateObj = new Date(dateVal);
    if (!dateObj || isNaN(dateObj.getTime())) return false;
    return note.includes('manual check in') && dateObj.toISOString().slice(0, 10) === today;
  }).length;
  // Recurring Clients: check in today
  const recurringClientsToday = visitsData.filter(row => {
    const note = (row['Notes'] || '').toLowerCase();
    let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
    let dateObj = dateVal ? parseCustomDate(dateVal) : null;
    if (!dateObj || isNaN(dateObj.getTime())) dateObj = new Date(dateVal);
    if (!dateObj || isNaN(dateObj.getTime())) return false;
    return note.includes('check in') && dateObj.toISOString().slice(0, 10) === today;
  }).length;
  // Pageviews: unique assignees today
  const pageviewsToday = new Set(
    visitsData
      .filter(row => {
        let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
        let dateObj = dateVal ? parseCustomDate(dateVal) : null;
        if (!dateObj || isNaN(dateObj.getTime())) dateObj = new Date(dateVal);
        if (!dateObj || isNaN(dateObj.getTime())) return false;
        return dateObj.toISOString().slice(0, 10) === today;
      })
      .map(row => row['Assignee'])
      .filter(Boolean)
  ).size;
  // Organic: total visits today / 80
  const totalVisitsToday = visitsData.filter(row => {
    let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
    let dateObj = dateVal ? parseCustomDate(dateVal) : null;
    if (!dateObj || isNaN(dateObj.getTime())) dateObj = new Date(dateVal);
    if (!dateObj || isNaN(dateObj.getTime())) return false;
    return dateObj.toISOString().slice(0, 10) === today;
  }).length;
  const organicProgressToday = Math.round((totalVisitsToday / 80) * 100);

  // Weekday progress bars: last 7 days
  const visitsPerDay = {};
  visitsData.forEach(row => {
    let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
    let dateObj = dateVal ? parseCustomDate(dateVal) : null;
    if (!dateObj || isNaN(dateObj.getTime())) dateObj = new Date(dateVal);
    if (dateObj && !isNaN(dateObj.getTime())) {
      const dateStr = dateObj.toISOString().slice(0, 10);
      if (!visitsPerDay[dateStr]) visitsPerDay[dateStr] = { count: 0, dateObj };
      visitsPerDay[dateStr].count += 1;
    }
  });
  const weekdayProgressData = Object.entries(visitsPerDay)
    .sort((a, b) => new Date(b[0]) - new Date(a[0]))
    .slice(0, 7)
    .map(([dateStr, { count, dateObj }]) => {
      const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
      const dd = dateObj.getDate();
      const month = dateObj.toLocaleString('en-US', { month: 'long' });
      const progress = Math.round((count / 80) * 100);
      return { day: weekday, date: `${dd}, ${month}`, value: progress, count };
    });

  // Data is now loaded progressively via useOverviewData hook

  // Parse DD/MM/YYYY HH:mm:ss to Date
  
function safeDateToISOString(val) {
  const dt = typeof val === 'string' && val.includes('/') ? parseCustomDate(val) : new Date(val);
  return dt instanceof Date && !isNaN(dt.getTime()) ? dt.toISOString().slice(0, 10) : null;
}

  // User roles mapping
  const userEmailToRole = {
    ...targets.reduce((acc, t) => {
      acc[t.email] = t.role;
      return acc;
    }, {}),
  };

  // Memoized data processing
  // 2. Helper: filter by date range (inclusive)
function isInRange(dateStr) {
  // Helper to parse any date string (DD/MM/YYYY or YYYY-MM-DD)
  function parseAnyDate(str) {
    if (!str) return null;
    if (typeof str === 'string' && str.includes('/')) {
      return parseCustomDate(str);
    }
    // Try YYYY-MM-DD or standard Date
    return new Date(str);
  }

  // If no range selected, include all up to today
  if (!dateRange.start && !dateRange.end) {
    if (!dateStr) return false;
    const d = parseAnyDate(dateStr);
    if (!d || isNaN(d.getTime())) return false;
    d.setHours(12, 0, 0, 0); // Normalize to midday for fairness
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return d <= today;
  }

  if (!dateStr) return false;
  const d = parseAnyDate(dateStr);
  if (!d || isNaN(d.getTime())) return false;
  d.setHours(12, 0, 0, 0); // Normalize to midday

  if (dateRange.start) {
    const start = parseAnyDate(dateRange.start);
    if (!start || isNaN(start.getTime())) return false;
    start.setHours(0, 0, 0, 0);
    if (d < start) return false;
  }

  if (dateRange.end) {
    const end = parseAnyDate(dateRange.end);
    if (!end || isNaN(end.getTime())) return false;
    end.setHours(23, 59, 59, 999);
    if (d > end) return false;
  }

  return true;
}


  // 3. Filter all data by date range before useMemo
  const filteredFormsData = useMemo(() => {
    const filtered = formsData.filter(row => isInRange(row['Date']));
    // Debug: log the dates being checked and the result
    if (formsData.length && filtered.length === 0) {
      ('No Forms data matched date range:', dateRange, formsData.map(f => f['Date']));
    }
    return filtered;
  }, [formsData, dateRange]);
  const filteredCrmData = useMemo(() =>
    crmData.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'])), [crmData, dateRange]);
  const filteredVisitsData = useMemo(() =>
    visitsData.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'])), [visitsData, dateRange]);
  const filteredActiveCustomers = useMemo(() =>
    activeCustomers.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'])), [activeCustomers, dateRange]);

  // --- Quotation Audit Overview ---
  // Remove the Quotation Audit Overview section from the top UI (delete the CCard for quotations at the top)

  // 1. Move quotationsByUser logic above leaderboardStats calculation
  // REMOVED: Duplicate quotation fetching - use overviewData.quotations from useOverviewData hook instead
  // This was causing duplicate fetches and AbortErrors
  const quotationLogs = overviewData.quotations || [];
const allowedEmails = [
  ...targets.map(t => t.email),
];
  // Group by user and filter by date range
  const filteredQuotationLogs = useMemo(() =>
    quotationLogs.filter(row => isInRange(row.timestamp || row.Timestamp || row.Date)), 
    [quotationLogs, dateRange]
  );

  const quotationsByUser = useMemo(() => {
    const map = {};
    filteredQuotationLogs.forEach(row => {
      const email = (row.User || '').toLowerCase();
      if (
        allowedEmails.includes(email) &&
        (row.Action === 'Generated Quotation')
      ) {
        map[email] = (map[email] || 0) + 1;
      }
    });
    return map;
  }, [filteredQuotationLogs]);

// 4. In your leaderboardStats mapping, use the email to get the count
  const {
    totalOrders,
    totalSales,
    totalTickets,
    reachedCalls,
    uniqueCustomers,
    responses,
    organicOrders,
    bounceRate,
    reachability,
    orderTypeLabels,
    orderTypeData,
    chartLabels,
    chartData,
    gmvChartData,
    leaderboardStats,
    visitsPerWeekday,
    newCustomerCount,
    currentCustomerCount,
    topAgentsToday,
    fulfillmentStats
  } = useMemo(() => {
    // KPIs
    const totalOrders = filteredFormsData.length;
    const totalSales = filteredFormsData.reduce((sum, row) => sum + parseAmount(row['Total Amount']), 0);
    const totalTickets = filteredCrmData.length;
    const reachedCalls = filteredCrmData.filter(row => (row['Call Outcome'] || '').toLowerCase() === 'reached').length;
    const uniqueCustomers = filteredCrmData
      .map(row => row['CustomerID'])
      .filter((v, i, a) => v && a.indexOf(v) === i).length;
    const responses = filteredCrmData.filter(row => {
      const resp = (row['Customer Response'] || '').toLowerCase();
      return resp.includes('requested the price list') || resp.includes('quote requested');
    }).length;
    const organicOrders = filteredFormsData.filter(row => (row['Order Type'] || '').toLowerCase() === 'organic').length;
    const noAnswerCount = filteredCrmData.filter(row => (row['Call Outcome'] || '').toLowerCase() === 'no answer').length;
    const bounceRate = ((noAnswerCount / (filteredCrmData.length || 1)) * 100).toFixed(2);
    const reachability = (((filteredCrmData.length - noAnswerCount) / (filteredCrmData.length || 1)) * 100).toFixed(2);

    // Orders per day for chart
    const ordersPerDay = {};
    filteredFormsData.forEach(row => {
      if (row['Date']) {
        ordersPerDay[row['Date']] = (ordersPerDay[row['Date']] || 0) + 1;
      }
    });
    const allDates = Object.keys(ordersPerDay).sort((a, b) => new Date(a) - new Date(b));
    const chartLabels = allDates.slice(-30);
    const chartData = chartLabels.map(date => ordersPerDay[date]);

    // GMV per day
    const gmvPerDay = {};
    filteredFormsData.forEach(row => {
      if (row['Date']) {
        const val = parseAmount(row['Total Amount']);
        gmvPerDay[row['Date']] = (gmvPerDay[row['Date']] || 0) + val;
      }
    });
    const gmvChartData = chartLabels.map(date => gmvPerDay[date] || 0);

    // Order Type % for donut chart, filter out 'unknown'
    const orderTypeCounts = filteredFormsData.reduce((acc, row) => {
      const type = (row['Order Type'] || 'Unknown').toLowerCase();
      if (type !== 'unknown') acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});
    const orderTypeLabels = Object.keys(orderTypeCounts).map(
      k => k.charAt(0).toUpperCase() + k.slice(1)
    );
    const orderTypeData = Object.values(orderTypeCounts);

    // --- Leaderboard Data Preparation ---
    // Build phone-to-customer-type and name-to-customer-type maps from Current Active Customers
    const phoneToCustomerType = {};
    const nameToCustomerType = {};
    filteredActiveCustomers.forEach(row => {
      const phone = (row['Phone Number'] || '').replace(/\D/g, '');
      const name = (row['Customer Name'] || '').trim().toLowerCase();
      const type = row['Customer Type'] || 'Unknown';
      if (phone) phoneToCustomerType[phone] = type;
      if (name) nameToCustomerType[name] = type;
    });

    const issuers = Array.from(new Set(filteredFormsData.map(row => row['Issuer']).filter(Boolean)));
    let issuerStats = issuers.map(issuer => {
      const userForms = filteredFormsData.filter(row => row['Issuer'] === issuer);
      const totalAmount = userForms.reduce((sum, row) => sum + parseAmount(row['Total Amount']), 0);
      const totalOrders = userForms.length;
      const organicOrders = userForms.filter(row => (row['Order Type'] || '').toLowerCase() === 'organic').length;
      const target = issuerTargets[issuer] || 0;
      const progress = target ? Math.min((totalAmount / target) * 100, 100) : 0;
      return { issuer, totalOrders, totalAmount, organicOrders, target, progress };
    });
    issuerStats = issuerStats.sort((a, b) => b.totalAmount - a.totalAmount);

    // CRM Admin User leaderboard, sort by reachability desc, normalize emails
    const crmAdmins = Array.from(new Set(filteredCrmData.map(row => normalizeEmail(row['Admin User'])).filter(Boolean)));
    let adminStats = crmAdmins.map(admin => {
      const userTickets = filteredCrmData.filter(row => normalizeEmail(row['Admin User']) === admin);
      const totalTickets = userTickets.length;
      const noAnswer = userTickets.filter(row => {
        const outcome = (row['Call Outcome'] || '').toLowerCase();
        return outcome === 'no answer' || outcome === 'busy';
      }).length;
      const reachability = totalTickets ? (((totalTickets - noAnswer) / totalTickets) * 100).toFixed(2) : '0.00';
      // Conversion rate: interested customers / total tickets
      const interested = userTickets.filter(row => {
        const resp = (row['Customer Response'] || '').toLowerCase();
        return resp.includes('requested the price list') || resp.includes('quote requested');
      }).length;
      const conversionRate = totalTickets ? ((interested / totalTickets) * 100).toFixed(2) : undefined;
      return {
        admin,
        displayName: getAdminDisplayName(admin),
        totalTickets,
        reachability,
        conversionRate,
        showProgress: crmReachabilityEmails.map(normalizeEmail).includes(admin),
      };
    });
    adminStats = adminStats.sort((a, b) => b.reachability - a.reachability);

    // --- Visits Leaderboard Data ---
    // Normalize assignee for visits and active customers
    const normalizeAssignee = (val) => {
      if (!val) return '';
      const v = val.trim();
      // If  it is an email, map to name if possible
      if (assigneeEmailToName[v.toLowerCase()]) return assigneeEmailToName[v.toLowerCase()];
      // If  it is a name, map to name
      if (assigneeNameToEmail[v]) return v;
      // Try to match ignoring case
      const found = Object.keys(assigneeNameToEmail).find(k => k.toLowerCase() === v.toLowerCase());
      if (found) return found;
      return v;
    };

    // Visits per assignee: only use 'Assignee' field in both sheets
    const visitsByAssignee = {};
    const visitsDatesByAssignee = {};
    const visitsPerDayByAssignee = {};
    filteredVisitsData.forEach(row => {
      const assignee = normalizeAssignee(row['Assignee']);
      if (!assignee) return;
      visitsByAssignee[assignee] = (visitsByAssignee[assignee] || 0) + 1;
      // Parse date (try timestamp, fallback to Date)
      let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
      let dateObj = dateVal ? new Date(dateVal) : null;
      if (dateObj && !isNaN(dateObj.getTime())) {
        const dateStr = dateObj.toISOString().slice(0, 10);
        if (!visitsDatesByAssignee[assignee]) visitsDatesByAssignee[assignee] = new Set();
        visitsDatesByAssignee[assignee].add(dateStr);
        if (!visitsPerDayByAssignee[assignee]) visitsPerDayByAssignee[assignee] = {};
        visitsPerDayByAssignee[assignee][dateStr] = (visitsPerDayByAssignee[assignee][dateStr] || 0) + 1;
      }
    });

    // Active customers per assignee (Current Active Customers sheet: use only 'Assignee' field)
    const activeCustomersByAssignee = {};
    filteredActiveCustomers.forEach(row => {
      const assignee = normalizeAssignee(row['Assignee']);
      if (!assignee) return;
      activeCustomersByAssignee[assignee] = (activeCustomersByAssignee[assignee] || 0) + 1;
    });

    // Build unified leaderboard data per user
    // Only include users present in the Targets sheet (use display name if available, otherwise fall back to email)
    const targetUsers = (targets || []).map(t => {
      const u = (t.user || t.User || t.name || t.displayName || '').toString().trim();
      if (u) return u;
      const e = (t.email || t.Email || '').toString().toLowerCase();
      return e || null;
    }).filter(Boolean);

    const allUsers = Array.from(new Set(targetUsers));

    const leaderboardStats = allUsers.map(user => {
      const email = assigneeNameToEmail[user];
      const quotationsCount = quotationsByUser[email] || 0;
      const sales = issuerStats.find(i => i.issuer === user) || {};
      const visits = visitsByAssignee[user] || 0;
    
      // --- Avg Visits Per Day ---
      const userVisits = filteredVisitsData.filter(row => normalizeAssignee(row['Assignee']) === user);
      const uniqueVisitDays = new Set(userVisits.map(row => {
        let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
        let dateObj = null;
        if (dateVal && typeof dateVal === 'string' && dateVal.includes('/')) {
          dateObj = parseCustomDate(dateVal);
        }
        if (!dateObj || isNaN(dateObj.getTime())) {
          dateObj = new Date(dateVal);
        }
        return dateObj && !isNaN(dateObj.getTime()) ? dateObj.toISOString().slice(0, 10) : null;
      }).filter(Boolean));
      const avgVisitsPerDay = uniqueVisitDays.size ? (userVisits.length / uniqueVisitDays.size).toFixed(2) : 'N/A';
    
      const uniqueDays = uniqueVisitDays.size;
      const assignedCustomers = activeCustomersByAssignee[user] || 0;
      let visitsProgress = 0;
      if (assignedCustomers > 0) {
        visitsProgress = assignedCustomers > 0 ? Math.round((visits / assignedCustomers) * 100) : 0;
      }
      const visitsPerDay = visitsPerDayByAssignee[user] || {};
      const crm = adminStats.find(a => a.displayName === user) || {};
      let role = '';
      if (email && userEmailToRole[email.toLowerCase()]) {
        role = userEmailToRole[email.toLowerCase()];
      } else if (userEmailToRole[user.toLowerCase()]) {
        role = userEmailToRole[user.toLowerCase()];
      }
    
      // 🔹 FIXED: Correct order + GMV aggregation by Parent_Order_id
      const userOrders = filteredFormsData.filter(row => normalizeAssignee(row['Issuer']) === user);
    
      const parentGroups = {};
      userOrders.forEach(order => {
        const parentId = parseInt(order['Parent_Order_id'], 10) || 0;
        const gmv = parseFloat(order['Total Amount'] || 0);
        if (parentId > 0) {
          if (!parentGroups[parentId]) parentGroups[parentId] = { gmv: 0, orders: [] };
          parentGroups[parentId].gmv += gmv;
          parentGroups[parentId].orders.push(order);
        } else {
          // Standalone order
          const oid = `single-${order['Order ID'] || Math.random()}`;
          parentGroups[oid] = { gmv, orders: [order] };
        }
      });
    
      const totalOrders = Object.keys(parentGroups).length;
      const totalSalesValue = Object.values(parentGroups).reduce((sum, g) => sum + g.gmv, 0);
      const targetValue = sales.target || 0;
    
      let gmvAchievement = '';
      if (targetValue > 0) {
        gmvAchievement = Math.round((totalSalesValue / targetValue) * 100);
      } else {
        gmvAchievement = '';
      }
    
      // --- rest of your existing visit duration / CRM logic unchanged ---
      let maxVisitDate = null;
      let firstVisitTime = null;
      let lastVisitTime = null;
      let visitDuration = null;
      let visitsOnLastDate = [];
    
      if (filteredVisitsData && filteredVisitsData.length > 0) {
        const userVisits = filteredVisitsData.filter(row => {
          const assignee = row['Assignee'] ? normalizeAssignee(row['Assignee']) : '';
          return assignee === user;
        });
    
        const parseDate = (val) => {
          let dt = parseCustomDate(val);
          if (!dt || isNaN(dt.getTime())) dt = new Date(val);
          return dt && !isNaN(dt.getTime()) ? dt : null;
        };
    
        const isSameLocalDate = (d1, d2) =>
          d1.getFullYear() === d2.getFullYear() &&
          d1.getMonth() === d2.getMonth() &&
          d1.getDate() === d2.getDate();
    
        const pad = n => n.toString().padStart(2, '0');
    
        const dateObjs = userVisits
          .map(row => parseDate(row['timestamp'] || row['Timestamp'] || row['Date']))
          .filter(Boolean);
    
        if (dateObjs.length > 0) {
          const lastDateObj = new Date(Math.max(...dateObjs.map(d => {
            const dt = new Date(d);
            dt.setHours(0, 0, 0, 0);
            return dt.getTime();
          })));
    
          maxVisitDate = `${lastDateObj.getFullYear()}-${pad(lastDateObj.getMonth() + 1)}-${pad(lastDateObj.getDate())}`;
    
          visitsOnLastDate = userVisits.map(row => {
            let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
            let dt = parseDate(dateVal);
            if (!dt) return null;
            return { dt, row };
          }).filter(item => item && isSameLocalDate(item.dt, lastDateObj))
            .map(item => {
              const { dt } = item;
              return {
                dt,
                time: `${pad(dt.getHours())}:${pad(dt.getMinutes())}`
              };
            });
    
          if (visitsOnLastDate.length > 0) {
            visitsOnLastDate.sort((a, b) => a.dt - b.dt);
            firstVisitTime = visitsOnLastDate[0].time;
            lastVisitTime = visitsOnLastDate[visitsOnLastDate.length - 1].time;
    
            const firstDt = visitsOnLastDate[0].dt;
            const lastDt = visitsOnLastDate[visitsOnLastDate.length - 1].dt;
            const diffMin = Math.floor((lastDt - firstDt) / (1000 * 60));
            const hours = Math.floor(diffMin / 60);
            const mins = diffMin % 60;
    
            visitDuration = (hours > 0 ? `${hours}h ` : '') + `${mins}m`;
          }
        }
      }
    
      // Customer type counts + visits by type
      const customerTypeCounts = customerTypeCountsByAssignee[user] || {};
      const customerTypeVisits = {};
      userVisits.forEach(row => {
        let type = (row['Type'] || '').trim();
        if (type !== 'Nazeel Customer') {
          type = 'Unknown';
        }
        customerTypeVisits[type] = (customerTypeVisits[type] || 0) + 1;
      });
    
      // Unique Customers
      const uniqueOrderCustomers = new Set(
        filteredFormsData
          .filter(row => normalizeAssignee(row['Issuer']) === user)
          .map(row => row['Customer Name'])
          .filter(Boolean)
      ).size;
    
      return {
        user,
        email,
        role,
        totalOrders,
        totalSales: totalSalesValue,
        target: targetValue,
        totalVisits: visits,
        avgVisitsPerDay,
        assignedCustomers,
        visitsProgress,
        visitsPerDay,
        totalTickets: crm.totalTickets || 0,
        reachability: crm.reachability || '0.00',
        gmvAchievement,
        maxVisitDate,
        maxCrmDate: null,
        customerTypeCounts,
        customerTypeVisits,
        uniqueOrderCustomers,
        firstVisitTime,
        lastVisitTime,
        visitDuration,
        visitsOnLastDate,
        quotationsCount,
      };
    }).filter(u => u.user).sort((a, b) => b.totalSales - a.totalSales || b.totalVisits - a.totalVisits);
    
    // --- Traffic & Sales Widget Data ---
    // 1. Visits per weekday (Monday-Sunday)
    const visitsPerWeekday = { Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0, Sunday: 0 };
    filteredVisitsData.forEach(row => {
      const assignee = normalizeAssignee(row['Assignee']);
      if (!assignee) return;
      let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
      let dateObj = null;
      if (dateVal) {
        // Try custom parser first
        dateObj = parseCustomDate(dateVal);
        if (!dateObj || isNaN(dateObj.getTime())) {
          // fallback to Date constructor
          dateObj = new Date(dateVal);
        }
      }
      if (dateObj && !isNaN(dateObj.getTime())) {
        const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
        if (visitsPerWeekday[weekday] !== undefined) visitsPerWeekday[weekday]++;
      }
    });

    // 2. New/Current customer counts from Visits.Notes
    let newCustomerCount = 0;
    let currentCustomerCount = 0;
    filteredVisitsData.forEach(row => {
      const note = (row['Notes'] || '').toLowerCase();
      if (note.includes('manual check in')) newCustomerCount++;
      if (note.includes('check in')) currentCustomerCount++;
    });

    // 3. Today's visits per agent (top 4)
    const today = safeDateToISOString();
    const visitsTodayByAgent = {};
    filteredVisitsData.forEach(row => {
      const assignee = normalizeAssignee(row['Assignee']);
      if (!assignee) return;
      let dateVal = row['timestamp'] || row['Timestamp'] || row['Date'];
      let dateObj = dateVal ? new Date(dateVal) : null;
      if (dateObj && !isNaN(dateObj.getTime())) {
        const dateStr = dateObj.toISOString().slice(0, 10);
        if (dateStr === today) {
          visitsTodayByAgent[assignee] = (visitsTodayByAgent[assignee] || 0) + 1;
        }
      }
    });
    const topAgentsToday = Object.entries(visitsTodayByAgent)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([agent, count]) => ({ agent, count }));

    // Fulfillment statistics
    const statusCounts = filteredFormsData.reduce((acc, f) => {
      const status = (f && (f['Order Status'] || f.order_status || f.status) || 'unknown').toString();
      const s = status.trim() || 'unknown';
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});
    const totalOrdersFromForms = Object.values(statusCounts).reduce((s, v) => s + v, 0);
    const delivered = Object.keys(statusCounts).filter(k => {
      const kLower = k.toLowerCase();
      return kLower.includes('deliv') || kLower === 'c' || kLower === 'complete' || kLower === 'completed';
    }).reduce((s, k) => s + statusCounts[k], 0);
    const open = Object.keys(statusCounts).filter(k => {
      const kLower = k.toLowerCase();
      return ['o', 'p', 'e', 'y', 'open', 'pending', 'processing'].includes(kLower);
    }).reduce((s, k) => s + statusCounts[k], 0);
    const cancelled = Object.keys(statusCounts).filter(k => {
      const kLower = k.toLowerCase();
      return ['f', 'i', 'cancelled', 'cancel', 'cancelled'].includes(kLower);
    }).reduce((s, k) => s + statusCounts[k], 0);
    const fulfillmentRate = totalOrdersFromForms > 0 ? (delivered / totalOrdersFromForms) * 100 : null;

    const fulfillmentStats = {
      totalOrders: totalOrdersFromForms,
      delivered,
      open,
      cancelled,
      fulfillmentRate: fulfillmentRate !== null ? parseFloat(fulfillmentRate.toFixed(1)) : null,
      statusCounts
    };

    return {
      totalOrders,
      totalSales,
      totalTickets,
      reachedCalls,
      uniqueCustomers,
      responses,
      organicOrders,
      bounceRate,
      reachability,
      orderTypeLabels,
      orderTypeData,
      chartLabels,
      chartData,
      gmvChartData,
      leaderboardStats,
      visitsPerWeekday,
      newCustomerCount,
      currentCustomerCount,
      topAgentsToday,
      fulfillmentStats
    };
  }, [filteredFormsData, filteredCrmData, filteredVisitsData, filteredActiveCustomers, quotationsByUser]);

  // Tasks statistics
  const tasksStats = useMemo(() => {
    if (!Array.isArray(tasks) || tasks.length === 0) {
      return {
        total: 0,
        byStatus: { pending: 0, 'in-progress': 0, completed: 0, blocked: 0 },
        byPriority: { high: 0, medium: 0, low: 0 },
        overdue: 0,
        completionRate: 0,
        assigned: 0,
        unassigned: 0
      };
    }

    const isOverdue = (dueDate, status) => {
      if (!dueDate || status === 'completed') return false;
      const due = new Date(dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      due.setHours(0, 0, 0, 0);
      return due < today;
    };

    const total = tasks.length;
    const byStatus = {
      pending: tasks.filter(t => t.status === 'pending').length,
      'in-progress': tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      blocked: tasks.filter(t => t.status === 'blocked').length,
    };
    const byPriority = {
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      low: tasks.filter(t => t.priority === 'low').length,
    };
    const overdue = tasks.filter(t => isOverdue(t.due_date || t.dueDate, t.status)).length;
    const assigned = tasks.filter(t => t.assignee_name || t.assigneeName).length;
    const unassigned = total - assigned;
    const completionRate = total > 0 ? Math.round((byStatus.completed / total) * 100) : 0;

    return {
      total,
      byStatus,
      byPriority,
      overdue,
      completionRate,
      assigned,
      unassigned
    };
  }, [tasks]);

  // Rep Routes/Visits Performance Statistics
  const repRoutesStats = useMemo(() => {
    if (!Array.isArray(filteredVisitsData) || filteredVisitsData.length === 0) {
      return {
        totalVisits: 0,
        uniqueReps: 0,
        avgVisitsPerRep: 0,
        visitsWithPhotos: 0,
        visitsWithoutPhotos: 0,
        topPerformers: []
      };
    }

    const visitsByRep = {};
    const visitsWithPhotos = filteredVisitsData.filter(v => v.photo_id || v.PhotoURL || v['photo_id']).length;
    const visitsWithoutPhotos = filteredVisitsData.length - visitsWithPhotos;

    filteredVisitsData.forEach(visit => {
      const rep = normalizeAssignee(visit['Assignee']);
      if (rep) {
        visitsByRep[rep] = (visitsByRep[rep] || 0) + 1;
      }
    });

    const uniqueReps = Object.keys(visitsByRep).length;
    const avgVisitsPerRep = uniqueReps > 0 ? (filteredVisitsData.length / uniqueReps).toFixed(1) : 0;

    const topPerformers = Object.entries(visitsByRep)
      .map(([rep, count]) => ({ rep, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalVisits: filteredVisitsData.length,
      uniqueReps,
      avgVisitsPerRep,
      visitsWithPhotos,
      visitsWithoutPhotos,
      topPerformers
    };
  }, [filteredVisitsData]);

  return (
    <div className="container mt-4">
      {/* --- Date Range Picker UI --- */}
      <div className="mb-4" style={{ position: 'relative' }}>
        <div
          className="date-range-box d-flex align-items-center gap-2 p-3 rounded shadow-sm"
          style={{ background: '#f8f9fa', border: '1px solid #e3e6f0', cursor: 'pointer' }}
          onClick={() => setShowRange(v => !v)}
        >
          <CIcon icon={cilCalendar} className="me-2" />
          <span>
            {dateRange.start && dateRange.end
              ? `${formatDate(dateRange.start)} to ${formatDate(dateRange.end)}`
              : 'Select date range'}
          </span>
          {(dateRange.start || dateRange.end) && (
              <button className="modern-btn ms-auto" color="light"
                size="sm"
                style={{ border: '1px solid #ced4da' }}
                onClick={e => {
                  e.stopPropagation();
                  setDateRange({ start: null, end: null });
                }}
              >
              <CIcon icon={cilX} />
            </button>
          )}
        </div>
        {showRange && (
          <div style={{ position: 'absolute', zIndex: 10, top: '110%', left: 0 }}>
            <DateRange
              editableDateInputs={true}
              onChange={item => {
                const sel = item.selection;
                setRange([sel]);
                // Helper to get yyyy-mm-dd in local time
                if (sel.startDate && sel.endDate && sel.startDate !== sel.endDate) {
                  // Store Date objects (local dates with cleared time)
                  const start = new Date(sel.startDate.getFullYear(), sel.startDate.getMonth(), sel.startDate.getDate());
                  const end = new Date(sel.endDate.getFullYear(), sel.endDate.getMonth(), sel.endDate.getDate());
                  setDateRange({ start, end });
                  setShowRange(false);
                }
              }}
              moveRangeOnFirstSelection={false}
              ranges={range}
              rangeColors={['#321fdb']}
              showPreview={false}
              retainEndDateOnFirstSelection={false}
            />
            <div style={{ textAlign: 'right', marginTop: 8 }}>
              <button className="modern-btn modern-btn-primary" 
                size="sm"
                onClick={() => setShowRange(false)}
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>
      {/* NON-BLOCKING: Always show content, data loads in background */}
      {loading && (
        <div className="text-center my-3" style={{ opacity: 0.6 }}>
          <small className="text-muted">Loading data...</small>
        </div>
      )}
      {/* Modern Overview Dashboard - Comprehensive Insights */}
      <div className="task-management-container" style={{ background: 'transparent', minHeight: 'auto', padding: 0 }}>
        {/* Compact Header Section */}
        <div className="task-header" style={{ marginBottom: '1rem', padding: '1rem 1.5rem' }}>
          <h1 className="task-header-title" style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Overview Dashboard</h1>
          <p className="task-header-subtitle" style={{ fontSize: '0.875rem', margin: 0 }}>
            Unified insights from Sales, CRM, Tasks, and Rep Routes
          </p>
        </div>

        {/* QUARTER 1: SALES & ORDERS */}
        <div className="mb-3">
          <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
            <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
              <CIcon icon={cilBasket} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
              <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Sales & Orders</h3>
            </div>
            <div className="dashboard-card-body" style={{ padding: '1rem' }}>
              <CRow className="g-2">
                <CCol xs={6} sm={4} md={3}>
                  <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                    <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilBasket} />
                    </div>
                    <div className="stat-card-content">
                      <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Total Orders</div>
                      <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{totalOrders.toLocaleString()}</div>
                    </div>
                  </div>
            </CCol>
                <CCol xs={6} sm={4} md={3}>
                  <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                    <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilMoney} />
                    </div>
                    <div className="stat-card-content">
                      <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Total Sales</div>
                      <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{(totalSales / 1000).toFixed(0)}K</div>
                    </div>
                  </div>
            </CCol>
                <CCol xs={6} sm={4} md={3}>
                  <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                    <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilChartLine} />
                    </div>
                    <div className="stat-card-content">
                      <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Organic Orders</div>
                      <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{organicOrders.toLocaleString()}</div>
                    </div>
                  </div>
                </CCol>
                <CCol xs={6} sm={4} md={3}>
                  <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                    <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilPeople} />
                    </div>
                    <div className="stat-card-content">
                      <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Unique Customers</div>
                      <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{uniqueCustomers.toLocaleString()}</div>
                    </div>
                  </div>
            </CCol>
          </CRow>
            </div>
          </div>
        </div>

        {/* FULFILLMENT INSIGHTS */}
        {fulfillmentStats && fulfillmentStats.totalOrders > 0 && (
          <div className="mb-3">
            <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilCheckCircle} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Order Fulfillment Insights</h3>
              </div>
              <div className="dashboard-card-body" style={{ padding: '1rem' }}>
                <CRow className="g-2 mb-3">
                  <CCol xs={6} sm={4} md={3}>
                    <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                      <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                        <CIcon icon={cilBasket} />
                      </div>
                      <div className="stat-card-content">
                        <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Total Orders</div>
                        <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{fulfillmentStats.totalOrders}</div>
                      </div>
                    </div>
                  </CCol>
                  <CCol xs={6} sm={4} md={3}>
                    <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                      <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)' }}>
                        <CIcon icon={cilCheckCircle} />
                      </div>
                      <div className="stat-card-content">
                        <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Delivered</div>
                        <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{fulfillmentStats.delivered}</div>
                      </div>
                    </div>
                  </CCol>
                  <CCol xs={6} sm={4} md={3}>
                    <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                      <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                        <CIcon icon={cilClock} />
                      </div>
                      <div className="stat-card-content">
                        <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Open</div>
                        <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{fulfillmentStats.open}</div>
                      </div>
                    </div>
                  </CCol>
                  <CCol xs={6} sm={4} md={3}>
                    <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                      <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(239, 68, 68) 0%, rgb(220, 38, 38) 100%)' }}>
                        <CIcon icon={cilWarning} />
                      </div>
                      <div className="stat-card-content">
                        <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Cancelled</div>
                        <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{fulfillmentStats.cancelled}</div>
                      </div>
                    </div>
                  </CCol>
                </CRow>
                {fulfillmentStats.fulfillmentRate !== null && (
                  <div className="mt-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1a202c' }}>Fulfillment Rate</span>
                      <span style={{ fontSize: '1.25rem', fontWeight: 700, color: fulfillmentStats.fulfillmentRate >= 80 ? 'rgb(16, 185, 129)' : fulfillmentStats.fulfillmentRate >= 60 ? 'rgb(99, 78, 155)' : 'rgb(239, 68, 68)' }}>
                        {fulfillmentStats.fulfillmentRate.toFixed(1)}%
                      </span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(99, 78, 155, 0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div 
                        style={{ 
                          height: '100%',
                          width: `${fulfillmentStats.fulfillmentRate}%`,
                          background: fulfillmentStats.fulfillmentRate >= 80 
                            ? 'linear-gradient(90deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)'
                            : fulfillmentStats.fulfillmentRate >= 60
                            ? 'linear-gradient(90deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)'
                            : 'linear-gradient(90deg, rgb(239, 68, 68) 0%, rgb(220, 38, 38) 100%)',
                          transition: 'width 0.6s ease'
                        }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MAIN QUARTERS LAYOUT - 2x2 Grid */}
        <CRow className="g-2 mb-3">
          {/* QUARTER 2: CRM & COMMUNICATION (Top Left) */}
          <CCol lg={6}>
            <div className="dashboard-card" style={{ height: '100%' }}>
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilList} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>CRM & Communication</h3>
              </div>
              <div className="dashboard-card-body" style={{ padding: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
                <CRow className="g-2 mb-3">
                  <CCol xs={6}>
                    <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                      <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                        <CIcon icon={cilList} />
                      </div>
                      <div className="stat-card-content">
                        <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Tickets</div>
                        <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{totalTickets.toLocaleString()}</div>
                      </div>
                    </div>
            </CCol>
                  <CCol xs={6}>
                    <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                      <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                        <CIcon icon={cilSpeedometer} />
                      </div>
                      <div className="stat-card-content">
                        <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Reachability</div>
                        <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{reachability}%</div>
                      </div>
                    </div>
            </CCol>
          </CRow>
                <CRMInsights 
                  crmData={filteredCrmData}
                  dateRange={dateRange}
                  loading={loading}
                />
              </div>
            </div>
            </CCol>

          {/* QUARTER 3: TASKS & PRODUCTIVITY (Top Right) */}
          <CCol lg={6}>
            <div className="dashboard-card" style={{ height: '100%' }}>
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilTask} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Tasks & Productivity</h3>
              </div>
              <div className="dashboard-card-body" style={{ padding: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
                {tasksLoading ? (
                  <div className="text-center py-4">
                    <CSpinner size="sm" color="primary" />
                    <div className="mt-2 text-muted" style={{ fontSize: '0.875rem' }}>Loading tasks...</div>
                  </div>
                ) : (
                  <>
                    <CRow className="g-2 mb-3">
                      <CCol xs={4}>
                        <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                          <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                            <CIcon icon={cilTask} />
                          </div>
                          <div className="stat-card-content">
                            <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Total</div>
                            <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{tasksStats.total}</div>
                          </div>
                        </div>
            </CCol>
                      <CCol xs={4}>
                        <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                          <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                            <CIcon icon={cilCheckCircle} />
                          </div>
                          <div className="stat-card-content">
                            <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Completed</div>
                            <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{tasksStats.byStatus.completed}</div>
                          </div>
                        </div>
            </CCol>
                      <CCol xs={4}>
                        <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                          <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                            <CIcon icon={cilWarning} />
            </div>
                          <div className="stat-card-content">
                            <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Overdue</div>
                            <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{tasksStats.overdue}</div>
                          </div>
                        </div>
                      </CCol>
                    </CRow>
                    {tasksStats.total > 0 && (
                      <CRow className="g-2">
                <CCol xs={12}>
                          <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem', color: '#1a202c' }}>Status Distribution</h4>
                          {Object.entries(tasksStats.byStatus).map(([status, count]) => {
                            const percentage = tasksStats.total > 0 ? Math.round((count / tasksStats.total) * 100) : 0;
                            const color = 'rgb(99, 78, 155)';
                            return (
                              <div key={status} className="distribution-item" style={{ marginBottom: '0.75rem' }}>
                                <div className="distribution-header" style={{ marginBottom: '0.35rem' }}>
                                  <div className="distribution-label" style={{ fontSize: '0.8rem' }}>
                                    <div className="distribution-color" style={{ width: '10px', height: '10px', backgroundColor: color }}></div>
                                    <span style={{ textTransform: 'capitalize' }}>{status.replace('-', ' ')}</span>
                                  </div>
                                  <div className="distribution-value" style={{ fontSize: '0.8rem' }}>
                                    <span className="count">{count}</span>
                                    <span className="percentage">({percentage}%)</span>
                                  </div>
                                </div>
                                <div className="distribution-bar" style={{ height: '6px' }}>
                                  <div 
                                    className="distribution-bar-fill" 
                                    style={{ 
                                      width: `${percentage}%`,
                                      backgroundColor: color,
                                    }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                </CCol>
              </CRow>
                    )}
                  </>
                )}
            </div>
          </div>
          </CCol>
        </CRow>

        <CRow className="g-2 mb-3">
          {/* QUARTER 4: REP ROUTES & PERFORMANCE (Bottom Left) */}
          <CCol lg={6}>
            <div className="dashboard-card" style={{ height: '100%' }}>
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilMap} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Rep Routes & Performance</h3>
            </div>
              <div className="dashboard-card-body" style={{ padding: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
                <CRow className="g-2 mb-3">
                  <CCol xs={6}>
                    <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                      <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                        <CIcon icon={cilMap} />
                      </div>
                      <div className="stat-card-content">
                        <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Total Visits</div>
                        <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{repRoutesStats.totalVisits}</div>
                      </div>
                    </div>
                  </CCol>
                  <CCol xs={6}>
                    <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                      <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                        <CIcon icon={cilPeople} />
                      </div>
                      <div className="stat-card-content">
                        <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Active Reps</div>
                        <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{repRoutesStats.uniqueReps}</div>
                      </div>
                    </div>
                </CCol>
              </CRow>
                {repRoutesStats.topPerformers.length > 0 && (
                  <>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem', color: '#1a202c' }}>Top Performing Reps</h4>
                    <div className="user-performance-list" style={{ gap: '0.75rem' }}>
                      {repRoutesStats.topPerformers.map((performer, index) => (
                        <div key={performer.rep} className="user-performance-item" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                          <div className="user-performance-rank" style={{ fontSize: '1rem', minWidth: '32px' }}>#{index + 1}</div>
                          <div className="user-performance-avatar" style={{ width: '36px', height: '36px', fontSize: '0.9rem' }}>
                            {performer.rep?.charAt(0)?.toUpperCase() || '?'}
            </div>
                          <div className="user-performance-info" style={{ flex: 1 }}>
                            <div className="user-performance-name" style={{ fontSize: '0.875rem', marginBottom: '0.15rem' }}>{performer.rep}</div>
                            <div className="user-performance-stats" style={{ fontSize: '0.75rem' }}>
                              {performer.count} visit{performer.count !== 1 ? 's' : ''}
            </div>
            </div>
                          <div className="user-performance-rate" style={{ minWidth: '80px', gap: '0.35rem' }}>
                            <div className="user-performance-rate-value" style={{ fontSize: '1rem' }}>
                              {repRoutesStats.totalVisits > 0 
                                ? Math.round((performer.count / repRoutesStats.totalVisits) * 100) 
                                : 0}%
          </div>
                            <div className="user-performance-rate-bar" style={{ width: '80px', height: '6px' }}>
                              <div 
                                className="user-performance-rate-fill"
                                style={{ 
                                  width: `${repRoutesStats.totalVisits > 0 
                                    ? (performer.count / repRoutesStats.totalVisits) * 100 
                                    : 0}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </CCol>

          {/* QUARTER 5: ANALYTICS & REPORTING (Bottom Right) */}
          <CCol lg={6}>
            <div className="dashboard-card" style={{ height: '100%' }}>
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilChart} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Analytics & Reporting</h3>
              </div>
              <div className="dashboard-card-body" style={{ padding: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
          {(() => {
            let workingDays = 1;
            if (dateRange.start && dateRange.end) {
              const start = new Date(dateRange.start);
              const end = new Date(dateRange.end);
              workingDays = 0;
              let current = new Date(start);
              while (current <= end) {
                const day = current.getDay();
                if (day !== 5 && day !== 6) workingDays++;
                current.setDate(current.getDate() + 1);
              }
                    if (typeof window !== 'undefined') {
                      window.dateRangeStart = dateRange.start;
                      window.dateRangeEnd = dateRange.end;
              }
            }
            return (
              <AnimatedKPITrendChart 
                leaderboardStats={leaderboardStats}
                dateRange={dateRange}
                workingDays={workingDays}
                filteredVisitsData={filteredVisitsData}
                filteredFormsData={filteredFormsData}
                filteredCrmData={filteredCrmData}
                assigneeEmailToName={assigneeEmailToName}
                assigneeNameToEmail={assigneeNameToEmail}
              />
            );
          })()}
              </div>
            </div>
          </CCol>
        </CRow>

        {/* FULL WIDTH SECTIONS BELOW QUARTERS */}
        <CRow className="g-2 mb-3">
          {/* KPIs Leaderboard - Full Width */}
          <CCol xs={12}>
            <div className="dashboard-card">
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilStar} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>KPIs Leaderboard</h3>
              </div>
              <div className="dashboard-card-body" style={{ padding: '1rem' }}>
                {(() => {
                  let workingDays = 1;
                  if (dateRange.start && dateRange.end) {
                    const start = new Date(dateRange.start);
                    const end = new Date(dateRange.end);
                    workingDays = 0;
                    let current = new Date(start);
                    while (current <= end) {
                      const day = current.getDay();
                      if (day !== 5 && day !== 6) workingDays++;
                      current.setDate(current.getDate() + 1);
                    }
                  }
                  return <LeaderboardKPIs stats={leaderboardStats} tasks={tasks} workingDays={workingDays} />;
                })()}
              </div>
            </div>
          </CCol>
        </CRow>

        <CRow className="g-2 mb-3">
          {/* Reporting Table - Full Width */}
          <CCol xs={12}>
            <div className="dashboard-card">
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilList} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Reporting Table</h3>
            </div>
              <div className="dashboard-card-body" style={{ padding: '1rem' }}>
              <Reporting dateRange={dateRange} overviewData={overviewData} targets={targets} />
            </div>
          </div>
          </CCol>
        </CRow>

        {/* SLA Breach Alert - Full Width */}
        {breachedSLACallbacks.length > 0 && (
          <CRow className="g-2 mb-3">
            <CCol xs={12}>
              <div className="dashboard-card mb-2" style={{ background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)', border: '2px solid rgb(99, 78, 155)' }}>
                <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'transparent' }}>
                  <CIcon icon={cilWarning} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                  <h3 style={{ fontSize: '1.1rem', margin: 0, color: 'rgb(99, 78, 155)' }}>SLA Breached Callbacks</h3>
                  <span className="dashboard-card-badge" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)', fontSize: '0.875rem', padding: '0.25rem 0.75rem' }}>
                    {breachedSLACallbacks.length}
                  </span>
                </div>
                <div className="dashboard-card-body" style={{ padding: '1rem' }}>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div>
                      <strong style={{ fontSize: '1.5rem', color: 'rgb(99, 78, 155)' }}>
                        {breachedSLACallbacks.length} Breached Callback{breachedSLACallbacks.length !== 1 ? 's' : ''}
                      </strong>
                    </div>
                    <button 
                      className="modern-btn" 
                      style={{ 
                        background: showSLADetails ? 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' : 'transparent',
                        color: showSLADetails ? 'white' : 'rgb(99, 78, 155)',
                        border: '1px solid rgb(99, 78, 155)',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px'
                      }}
                      onClick={() => setShowSLADetails((v) => !v)}
                    >
                      {showSLADetails ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>
                  {showSLADetails && (
                    <div className="row g-3">
                      {breachedSLACallbacks.map((row, idx) => (
                        <div key={row['TicketID'] + '-' + idx} className="col-md-6 col-lg-4">
                          <div className="dashboard-card" style={{ border: '2px solid rgb(99, 78, 155)', padding: '0.75rem' }}>
                            <div className="d-flex align-items-center mb-2">
                              <span className="badge" style={{ background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)', fontSize: '0.875rem', marginRight: 8 }}>
                                Breached
                              </span>
                              <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>
                                {row['Customer Name'] || customerIdToName[row['CustomerID']] || row['CustomerID'] || 'Unknown'}
                                </span>
                              </div>
                            <div style={{ fontSize: '0.8rem', marginBottom: 4 }}>
                              <b>Admin:</b> {row['Admin User'] || '-'}
                              </div>
                            <div style={{ fontSize: '0.8rem', marginBottom: 4 }}>
                              <b>Reason:</b> {row['Call Reason'] || '-'}
                              </div>
                            <div style={{ fontSize: '0.8rem', marginBottom: 4 }}>
                              <b>Outcome:</b> {row['Call Outcome'] || '-'}
                              </div>
                            <div style={{ fontSize: '0.8rem', marginBottom: 4 }}>
                              <b>Date:</b> {row['Visit / Callback Date'] || row['timestamp'] || '-'}
                              </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  </div>
                </div>
            </CCol>
          </CRow>
              )}
          </div>  
    </div>
  );
}
function exportToCsv(filename, rows) {
  if (!rows.length) return;
  const replacer = (key, value) => value === null || value === undefined ? '' : value;
  const header = Object.keys(rows[0]);
  const csv = [
    header.join(','),
    ...rows.map(row => header.map(fieldName => JSON.stringify(row[fieldName], replacer)).join(','))
  ].join('\r\n');
  // Add UTF-8 BOM for Excel compatibility with Arabic
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Only one tab now: merged activities


// Helper: get all weekdays (Sun-Thu) between two dates
function getWeekdays(start, end) {
  const days = [];
  let current = new Date(start);
  while (current <= end) {
    const day = current.getDay();
    if (day !== 5 && day !== 6) days.push(current.toISOString().slice(0, 10));
    current.setDate(current.getDate() + 1);
  }
  return days;
}

// Helper: parse date from various formats
function parseDate(val) {
  if (!val) return null;
  if (typeof val === 'string' && val.includes('/')) {
    // Try DD/MM/YYYY or DD/MM/YYYY HH:mm:ss
    const [datePart] = val.split(' ');
    const [d, m, y] = datePart.split('/').map(Number);
    if (d && m && y) return new Date(y, m - 1, d);
  }
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

const Reporting = ({ dateRange, overviewData: reportingOverviewData, targets: reportingTargets }) => {
  // Use data passed from parent component to avoid duplicate fetches
  const reportingCrmData = Array.isArray(reportingOverviewData?.crm) ? reportingOverviewData.crm : [];
  const reportingVisitsData = Array.isArray(reportingOverviewData?.visits) ? reportingOverviewData.visits : [];
  const reportingLoading = reportingOverviewData?.loading || false;
  
  // Build assignee mappings from the targets passed as prop
  const assigneeNameToEmail = (reportingTargets || []).reduce((acc, t) => {
    const email = (t.email || t.Email || '').toString().toLowerCase();
    const user = (t.user || t.User || t.name || '').toString().trim();
    if (email) acc[email] = user || email;
    return acc;
  }, {});
  const assigneeEmailToName = Object.fromEntries(Object.entries(assigneeNameToEmail).map(([k, v]) => [v.toLowerCase(), k]));
  const normalizeAssignee = (val) => {
    if (!val) return '';
    const v = val.trim();
    if (assigneeEmailToName[v.toLowerCase()]) return assigneeEmailToName[v.toLowerCase()];
    if (assigneeNameToEmail[v]) return v;
    const found = Object.keys(assigneeNameToEmail).find(k => k.toLowerCase() === v.toLowerCase());
    if (found) return found;
    return v;
  };

  // Date range filtering helper function (same as in Overview)
  const isInRange = (dateStr) => {
    // Helper to parse any date string (DD/MM/YYYY or YYYY-MM-DD)
    function parseAnyDate(str) {
      if (!str) return null;
      if (typeof str === 'string' && str.includes('/')) {
        return parseCustomDate(str);
      }
      // Try YYYY-MM-DD or standard Date
      return new Date(str);
    }

    // If no range selected, include all up to today
    if (!dateRange.start && !dateRange.end) {
      if (!dateStr) return false;
      const d = parseAnyDate(dateStr);
      if (!d || isNaN(d.getTime())) return false;
      d.setHours(12, 0, 0, 0); // Normalize to midday for fairness
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      return d <= today;
    }

    if (!dateStr) return false;
    const d = parseAnyDate(dateStr);
    if (!d || isNaN(d.getTime())) return false;
    d.setHours(12, 0, 0, 0); // Normalize to midday

    if (dateRange.start) {
      const start = parseAnyDate(dateRange.start);
      if (!start || isNaN(start.getTime())) return false;
      start.setHours(0, 0, 0, 0);
      if (d < start) return false;
    }

    if (dateRange.end) {
      const end = parseAnyDate(dateRange.end);
      if (!end || isNaN(end.getTime())) return false;
      end.setHours(23, 59, 59, 999);
      if (d > end) return false;
    }

    return true;
  };

  // Filter data by date range
  const filteredCrmData = useMemo(() =>
    reportingCrmData.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'])), [reportingCrmData, dateRange]);
  const filteredVisitsData = useMemo(() =>
    reportingVisitsData.filter(row => isInRange(row['timestamp'] || row['Timestamp'] || row['Date'])), [reportingVisitsData, dateRange]);

  const renderTable = () => {
    if (reportingLoading) return <div className="text-center my-5"><CSpinner color="primary" /></div>;
    const crmUsers = filteredCrmData.map(row => normalizeAssignee(row['Admin User'])).filter(Boolean);
    const visitUsers = filteredVisitsData.map(row => normalizeAssignee(row['Assignee'])).filter(Boolean);
    const allUsersSet = new Set([
      ...crmUsers,
      ...visitUsers
    ]);
    const fixedOrder = [
      ...Object.keys(assigneeNameToEmail),
    ];
    // All users in fixed order first, then the rest (alphabetically, but not duplicating)
    const allUsers = [
      ...fixedOrder.filter(u => allUsersSet.has(u)),
      ...Array.from(allUsersSet).filter(u => !fixedOrder.includes(u)).sort()
    ];
    const crmDates = filteredCrmData.map(row => parseDate(row['timestamp'])).filter(Boolean);
    const visitDates = filteredVisitsData.map(row => parseDate(row['timestamp'])).filter(Boolean);
    // Sort dates descending (latest first)
    const allDates = Array.from(new Set([...crmDates, ...visitDates].map(d => d.toLocaleDateString('en-CA'))))
      .sort((a, b) => new Date(b) - new Date(a));

    const getCrmStatus = (user, date) => {
      return filteredCrmData.some(row =>
        normalizeAssignee(row['Admin User']) === user &&
        parseDate(row['timestamp'])?.toLocaleDateString('en-CA') === date
      )
        ? 'Active' : 'No Active Record';
    };
    const getVisitCount = (user, date) => {
      return filteredVisitsData.filter(row =>
        normalizeAssignee(row['Assignee']) === user &&
        parseDate(row['timestamp'])?.toLocaleDateString('en-CA') === date
      ).length;
    };

    // Helper to get the leaderboard badge style for a user
    const getLeaderboardBadge = (user) => (
      <span className="modern-badge modern-badge-info"
        style={{
          marginRight: 6,
          maxWidth: 220,
          minWidth: 100,
          fontSize: 18,
          fontWeight: 600,
          padding: '8px 18px',
          borderRadius: 12,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          display: 'inline-block',
          verticalAlign: 'middle',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          letterSpacing: 0.2,
        }}
        title={user}
      >
        {user}
      </span>
    );

    return (
      <>
        <div className="mb-2 text-end">
          <button className="modern-btn modern-btn-primary me-2" size="sm" onClick={() => exportToCsv('CRM_Report.csv', filterOutPhones(filteredCrmData))}>
            Download CRM Report
          </button>
          <button className="modern-btn modern-btn-primary"  size="sm" onClick={() => exportToCsv('Visits_Report.csv', filterVisitsReport(filteredVisitsData))}>
            Download Visits Report
          </button>
        </div>
        <CTable bordered hover responsive className="reporting-table">
          <CTableHead>
            <CTableRow>
              <CTableHeaderCell style={{ minWidth: 140, maxWidth: 180, overflow:'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>User/Assignee</CTableHeaderCell>
              {allDates.map(date => (
                <CTableHeaderCell key={date}>{date}</CTableHeaderCell>
              ))}
            </CTableRow>
          </CTableHead>
          <CTableBody>
            {allUsers.map(user => (
              <CTableRow key={user}>
                <CTableDataCell
                  style={{
                    fontWeight: 'bold',
                    textAlign: 'left',
                    minWidth: 140,
                    maxWidth: 180,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',}}
                >
                  <span className="modern-badge modern-badge-primary"
                    style={{
                      fontSize: 12,
                      padding: '5px 12px',
                      borderRadius: 8,
                    }}
                    title={user}
                  >
                    {user}
                  </span>
                </CTableDataCell>
                {allDates.map(date => {
                  const crmStatus = getCrmStatus(user, date);
                  const visitCount = getVisitCount(user, date);
                  if (visitCount > 0) {
                    // Show only the visit count badge (info color)
                    return (
                      <CTableDataCell key={date}>
                        <span className="modern-badge modern-badge-info">{visitCount} visit{visitCount > 1 ? 's' : ''}</span>
                      </CTableDataCell>
                    );
                  } else if (crmStatus === 'Active') {
                    // Show only the Active badge (success color)
                    return (
                      <CTableDataCell key={date}>
                        <span className="modern-badge modern-badge-success">Active</span>
                      </CTableDataCell>
                    );
                  } else {
                    // Show only the No Active Record badge (danger color)
                    return (
                      <CTableDataCell key={date}>
                        <span className="modern-badge modern-badge-danger">No Active Record</span>
                      </CTableDataCell>
                    );
                  }
                })}
              </CTableRow>
            ))}
          </CTableBody>
        </CTable>
      </>
    );
  };
  return (
    <div className="reporting-page">
      <div className="modern-card">
        <div className="modern-card-body">
          {renderTable()}
        </div>
      </div>
    </div>
  );
};
export default Overview;