import React, { useEffect, useState, useMemo } from 'react';
import { getAuditLogs } from '../../utils/audit';
import { useOverviewData, useFilteredData } from './useOverviewData';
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
import AdvancedLeaderboard from '../../components/AdvancedLeaderboard';
import AnimatedKPITrendChart from '../../components/AnimatedKPITrendChart';
import StatsCard from '../../components/StatsCard';
import CRMInsights from '../../components/CRMInsights';
import TeamView from '../../features/tasks/components/TeamView';
import { getTeamMembers } from '../../features/tasks/utils/teamApi';
import { DateRange } from 'react-date-range';
import { formatDate } from '../../utils/dateUtils';
import 'react-date-range/dist/styles.css'; // main style
import 'react-date-range/dist/theme/default.css'; // theme css
import '../../styles/modern-page.css'; // Modern styling
import '../../styles/mobile-first-overview.css'; // Mobile-first responsive styles
import '../../features/tasks/components/TaskDashboard.css'; // Task dashboard styles
import '../../features/tasks/components/TeamView.css'; // Team view styles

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
  const filteredData = useFilteredData(overviewData, dateRange);
  const targets = Array.isArray(filteredData?.targets) ? filteredData.targets : [];
  const activeCustomers = Array.isArray(filteredData?.active) ? filteredData.active : [];
  const crmData = Array.isArray(filteredData?.crm) ? filteredData.crm : [];
  const visitsData = Array.isArray(filteredData?.visits) ? filteredData.visits : [];
  const formsData = Array.isArray(filteredData?.forms) ? filteredData.forms : [];
  const loading = filteredData?.loading || false;

  // Tasks data state
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  
  // Team members state
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamMembersLoading, setTeamMembersLoading] = useState(false);
  
  // Team member tasks modal state
  const [selectedTeamMember, setSelectedTeamMember] = useState(null);
  const [showTeamMemberTasks, setShowTeamMemberTasks] = useState(false);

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

  // Fetch team members data
  useEffect(() => {
    const loadTeamMembers = async () => {
      setTeamMembersLoading(true);
      try {
        const members = await getTeamMembers();
        setTeamMembers(members || []);
      } catch (error) {
        console.error('Error loading team members:', error);
        setTeamMembers([]);
      } finally {
        setTeamMembersLoading(false);
      }
    };
    loadTeamMembers();
  }, []);

  // Handle team member card click
  const handleTeamMemberClick = (member) => {
    setSelectedTeamMember(member);
    setShowTeamMemberTasks(true);
  };

  // Get tasks for selected team member
  const getTeamMemberTasks = useMemo(() => {
    if (!selectedTeamMember || !Array.isArray(tasks)) return [];
    const email = selectedTeamMember.email || selectedTeamMember.id || '';
    return tasks.filter(task => {
      const assigneeId = task.assignee_id ? String(task.assignee_id).toLowerCase() : null;
      const assigneeName = task.assignee_name ? String(task.assignee_name).toLowerCase() : null;
      const emailLower = email.toLowerCase();
      return (assigneeId === emailLower) || (assigneeName === emailLower);
    });
  }, [selectedTeamMember, tasks]);

  // Format date helper
  const formatTaskDate = (dateStr) => {
    if (!dateStr) return 'No due date';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Check if task is overdue
  const isTaskOverdue = (dueDate, status) => {
    if (!dueDate || status === 'completed') return false;
    try {
      const due = new Date(dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      due.setHours(0, 0, 0, 0);
      return due < today;
    } catch {
      return false;
    }
  };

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
  // Helper to parse any date format
  function parseAnyDate(str) {
    if (!str) return null;
    
    // Try ISO format first (2025-08-28T07:49:27.686Z)
    if (typeof str === 'string' && (str.includes('T') || str.includes('Z'))) {
      const d = new Date(str);
      if (!isNaN(d.getTime())) return d;
    }
    
    // Try DD/MM/YYYY format (custom format)
    if (typeof str === 'string' && str.includes('/')) {
      return parseCustomDate(str);
    }
    
    // Try standard Date constructor
    const d = new Date(str);
    if (!isNaN(d.getTime())) return d;
    
    return null;
  }

  if (!dateStr) return false;
  
  const d = parseAnyDate(dateStr);
  if (!d || isNaN(d.getTime())) return false;
  
  // Normalize to start of day for comparison
  const visitDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());

  // If no range selected, include all up to today
  if (!dateRange.start && !dateRange.end) {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return visitDate <= today;
  }

  let start = null, end = null;
  
  if (dateRange.start) {
    const startDate = dateRange.start instanceof Date ? dateRange.start : new Date(dateRange.start);
    start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  }
  
  if (dateRange.end) {
    const endDate = dateRange.end instanceof Date ? dateRange.end : new Date(dateRange.end);
    end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 23, 59, 59, 999);
  }
  
  if (start && visitDate < start) return false;
  if (end && visitDate > end) return false;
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
    ...targets.map(t => (t.email || t.Email || '').toString().toLowerCase()).filter(Boolean),
  ];
  
  // Group by user and filter by date range
  const filteredQuotationLogs = useMemo(() =>
    quotationLogs.filter(row => {
      const dateStr = row.timestamp || row.Timestamp || row.Date || row.DateCreated || row.date;
      return isInRange(dateStr);
    }),
    [quotationLogs, dateRange]
  );

  const quotationsByUser = useMemo(() => {
    const map = {};
    filteredQuotationLogs.forEach(row => {
      // Try multiple field names for user email
      const email = (row.User || row.user || row.Email || row.email || row['User Email'] || row['user_email'] || '').toString().toLowerCase().trim();
      // Try multiple field names for action
      const action = (row.Action || row.action || row['action'] || '').toString().trim();
      
      if (email && allowedEmails.includes(email) && action === 'Generated Quotation') {
        map[email] = (map[email] || 0) + 1;
      }
    });
    return map;
  }, [filteredQuotationLogs, allowedEmails]);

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

    // Helper to convert date string to YYYY-MM-DD format
    const toDateString = (dateVal) => {
      let dt = null;
      if (dateVal && typeof dateVal === 'string' && dateVal.includes('/')) {
        dt = parseCustomDate(dateVal);
      }
      if (!dt || isNaN(dt.getTime())) {
        dt = new Date(dateVal);
      }
      if (dt && !isNaN(dt.getTime())) {
        const pad = n => n.toString().padStart(2, '0');
        return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
      }
      return null;
    };

    const leaderboardStats = allUsers.map(user => {
      const email = assigneeNameToEmail[user];
      const quotationsCount = quotationsByUser[email] || 0;
      const sales = issuerStats.find(i => i.issuer === user) || {};
      const visits = visitsByAssignee[user] || 0;

      // 🔹 ADDED: Get scaled targets for this user
      const userTargetRow = targets.find(t => {
        const tUser = (t.user || t.User || t.name || t.displayName || '').toString().trim();
        if (tUser && normalizeAssignee(tUser) === user) return true;
        const tEmail = (t.email || t.Email || '').toString().toLowerCase();
        if (tEmail && assigneeNameToEmail[user] === tEmail) return true;
        return false;
      });

      const visitsTarget = userTargetRow ? (userTargetRow.target_visits || 0) : 0;
      const callsTarget = userTargetRow ? (userTargetRow.target_calls || 0) : 0;
      const quotationsTarget = userTargetRow ? (userTargetRow.target_quotations || 0) : 0;
      const gmvTarget = userTargetRow ? (userTargetRow.target_gmv || 0) : 0;

      // 🔹 ADDED: Build date-bucketed arrays for metrics
      const userVisits = filteredVisitsData.filter(row => normalizeAssignee(row['Assignee']) === user);
      const userCalls = filteredCrmData.filter(row => {
        // CRM data uses 'Admin User' field which contains email; match by normalized email
        if (!email) return false; // Skip if no email found for user
        const crmAdminEmail = normalizeEmail(row['Admin User']);
        return crmAdminEmail === normalizeEmail(email);
      });
      const userQuotations = filteredQuotationLogs.filter(row => {
        const qEmail = (row.User || row.user || row.Email || row.email || row['User Email'] || row['user_email'] || '').toString().toLowerCase().trim();
        const action = (row.Action || row.action || row['action'] || '').toString().trim();
        return qEmail === email && action === 'Generated Quotation';
      });
      const userForms = filteredFormsData.filter(row => normalizeAssignee(row['Issuer']) === user);

      // Build visitsByDate array
      const visitsByDate = userVisits.map(row => ({
        date: toDateString(row['timestamp'] || row['Timestamp'] || row['Date']),
        count: 1
      })).filter(v => v.date);

      // Build callsByDate array
      const callsByDate = userCalls.map(row => ({
        date: toDateString(row['timestamp'] || row['Timestamp'] || row['Date']),
        count: 1
      })).filter(c => c.date);

      // Build quotationsByDate array
      const quotationsByDate = userQuotations.map(row => ({
        date: toDateString(row.timestamp || row.Timestamp || row.Date || row.DateCreated || row.date),
        count: 1
      })).filter(q => q.date);

      // Build salesByDate array (GMV aggregation)
      const salesByDate = userForms.map(row => ({
        date: toDateString(row['Date']),
        amount: parseAmount(row['Total Amount'])
      })).filter(s => s.date);
    
      // --- Avg Visits Per Day ---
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
        // 🔹 ADDED: Targets for AdvancedLeaderboard
        visitsTarget,
        callsTarget,
        quotationsTarget,
        gmvTarget,
        // 🔹 ADDED: Date-bucketed arrays for AdvancedLeaderboard
        visitsByDate,
        callsByDate,
        quotationsByDate,
        salesByDate,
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
        quotations: quotationsCount,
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
    <div className="overview-container container mt-4">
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

        {/* ADVANCED LEADERBOARD - Full Width */}
        {leaderboardStats && leaderboardStats.length > 0 && (
          <div className="mb-3">
            <AdvancedLeaderboard stats={leaderboardStats} dateRange={dateRange} workingDays={22} />
          </div>
        )}

        {/* CRM & Communication - Full Width */}
        <CRow className="g-2 mb-3">
          <CCol xs={12}>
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
        </CRow>

        {/* TEAM TASKS - Full Width */}
        <CRow className="g-2 mb-3">
          <CCol xs={12}>
            <div className="dashboard-card" style={{ height: '100%' }}>
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilPeople} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Team Tasks</h3>
              </div>
              <div className="dashboard-card-body" style={{ padding: '1rem', height: '100%', overflowY: 'hidden', maxHeight: '700px' }}>
                <div style={{ padding: 0 }}>
                  <style>{`
                    .dashboard-card-body .team-view .team-header {
                      display: none;
                    }
                    .dashboard-card-body .team-view .row.g-4 {
                      --bs-gutter-y: 0.75rem;
                      --bs-gutter-x: 0.75rem;
                    }
                    .dashboard-card-body .team-view .team-member-card {
                      padding: 0.75rem;
                      border-radius: 12px;
                      min-height: auto;
                    }
                    .dashboard-card-body .team-view .team-member-avatar {
                      width: 36px;
                      height: 36px;
                      font-size: 0.9rem;
                      border-radius: 8px;
                    }
                    .dashboard-card-body .team-view .team-member-name {
                      font-size: 0.8rem;
                      line-height: 1.2;
                    }
                    .dashboard-card-body .team-view .team-member-position {
                      font-size: 0.7rem;
                      line-height: 1.2;
                    }
                    .dashboard-card-body .team-view .team-stat-value {
                      font-size: 1rem;
                    }
                    .dashboard-card-body .team-view .team-member-header {
                      margin-bottom: 0.5rem;
                      padding-bottom: 0.5rem;
                      gap: 0.5rem;
                    }
                    .dashboard-card-body .team-view .team-member-stats {
                      gap: 0.4rem;
                      margin-bottom: 0.5rem;
                    }
                    .dashboard-card-body .team-view .team-stat-item {
                      gap: 0.25rem;
                    }
                    .dashboard-card-body .team-view .team-stat-label {
                      font-size: 0.6rem;
                    }
                    .dashboard-card-body .team-view .team-stat-label svg {
                      width: 12px;
                      height: 12px;
                    }
                    .dashboard-card-body .team-view .team-progress-text {
                      font-size: 0.65rem;
                    }
                    .dashboard-card-body .team-view .team-progress-bar {
                      height: 6px;
                      margin-bottom: 0.35rem;
                    }
                    .dashboard-card-body .team-view .team-member-progress {
                      padding-top: 0.5rem;
                    }
                  `}</style>
                  <TeamView 
                    users={teamMembers}
                    tasks={tasks}
                    loading={teamMembersLoading || tasksLoading}
                    onUserClick={handleTeamMemberClick}
                    compact={true}
                  />
                </div>
              </div>
            </div>
          </CCol>
        </CRow>

        {/* REP ROUTES & PERFORMANCE - Full Width Under Team Tasks */}
        <CRow className="g-2 mb-3">
          <CCol xs={12}>
            <div className="dashboard-card" style={{ height: '100%' }}>
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilMap} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Rep Routes & Performance</h3>
              </div>
              <div className="dashboard-card-body" style={{ padding: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
                <CRow className="g-2 mb-3">
                  <CCol xs={6} md={4} lg={3}>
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
                  <CCol xs={6} md={4} lg={3}>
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
                        <div key={performer.rep} className="user-performance-item" style={{ padding: '0.75rem', gap: '0.75rem', borderRadius: '10px', background: 'rgba(99, 78, 155, 0.09)' }}>
                          <div className="user-performance-rank" style={{ fontSize: '1rem', minWidth: '32px', color: 'rgb(99, 78, 155)', fontWeight: 600 }}>#{index + 1}</div>
                          <div className="user-performance-avatar" style={{ width: '36px', height: '36px', fontSize: '0.9rem', background: 'linear-gradient(135deg, rgb(139,123,184) 0%, rgb(99,78,155) 100%)', color: '#fff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {performer.rep?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <div className="user-performance-info" style={{ flex: 1 }}>
                            <div className="user-performance-name" style={{ fontSize: '0.875rem', marginBottom: '0.15rem', fontWeight: 500 }}>{performer.rep}</div>
                            <div className="user-performance-stats" style={{ fontSize: '0.75rem', color: '#6B7280' }}>
                              {performer.count} visit{performer.count !== 1 ? 's' : ''}
                            </div>
                          </div>
                          <div className="user-performance-rate" style={{ minWidth: '80px', gap: '0.35rem', textAlign: 'right' }}>
                            <div className="user-performance-rate-value" style={{ fontSize: '1rem', color: 'rgb(99, 78, 155)', fontWeight: 600 }}>
                              {repRoutesStats.totalVisits > 0 
                                ? Math.round((performer.count / repRoutesStats.totalVisits) * 100) 
                                : 0}%
                            </div>
                            <div className="user-performance-rate-bar" style={{ width: '80px', height: '6px', background: '#eae6f7', borderRadius: '3px', marginTop: 3 }}>
                              <div 
                                className="user-performance-rate-fill"
                                style={{ 
                                  width: `${repRoutesStats.totalVisits > 0 
                                    ? (performer.count / repRoutesStats.totalVisits) * 100 
                                    : 0}%`,
                                  height: '100%',
                                  background: 'linear-gradient(90deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                                  borderRadius: '3px',
                                  transition: 'width 0.3s'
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
        </CRow>

        {/* KPIs Leaderboard - Modern Look Full Width */}
        <CRow className="g-2 mb-3">
          <CCol xs={12}>
            <div className="dashboard-card" style={{ height: '100%' }}>
              <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
                <CIcon icon={cilStar} style={{ width: '20px', height: '20px', color: 'rgb(99, 78, 155)' }} />
                <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>KPIs Leaderboard</h3>
              </div>
              <div className="dashboard-card-body" style={{ padding: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
                <style>
                  {`
                  .modern-leaderboard-table {
                    width: 100%;
                    height: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                    overflow-y: hidden;
                  }
                  .modern-leaderboard-table th {
                    background: linear-gradient(360deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%);
                    color: #fff;
                    font-weight: 600;
                    font-size: 0.95rem;
                    border: none;
                    padding: 0.75rem 1rem;
                  }
                  .modern-leaderboard-table tr {
                    background: rgba(99, 78, 155, 0.07);
                  }
                  .modern-leaderboard-table td {
                    padding: 0.75rem 1rem;
                    border-bottom: 1px solid #ece9f5;
                    font-size: 0.95rem;
                    color: #22223B;
                    overflow-x: auto;
                    text-align: center;
                  }
                  .modern-leaderboard-table tr:last-child td {
                    border-bottom: none;
                    text-align: center;
                  }
                  .modern-leaderboard-table .rank {
                    font-weight: bold;
                    color: rgb(99, 78, 155);
                    text-align: center;
                  }
                  .modern-leaderboard-table .leader-avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    background: linear-gradient(135deg, rgb(139,123,184) 0%, rgb(99,78,155) 100%);
                    color: #fff;
                    display: flex;
                    text-align: center;
                    vertical-align: middle;
                    align-items: center;
                    justify-content: center;
                    font-size: 1rem;
                    font-weight: 600;
                    margin-right: 10px;
                  }
                  `}
                </style>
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
                  return <LeaderboardKPIs stats={leaderboardStats} tasks={tasks} workingDays={workingDays} dateRange={dateRange} listView={true} />;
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
              <div className="dashboard-card-body" style={{ padding: '1rem', height: '100%', overflowY : 'hidden', maxHeight: '800px' }}>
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

        {/* Team Member Tasks Modal */}
        {showTeamMemberTasks && selectedTeamMember && (
          <CModal
            visible={showTeamMemberTasks}
            onClose={() => {
              setShowTeamMemberTasks(false);
              setSelectedTeamMember(null);
            }}
            size="xl"
            backdrop={true}
          >
            <CModalHeader>
              <div className="d-flex align-items-center gap-2">
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '1rem',
                  }}
                >
                  {selectedTeamMember.name
                    ?.split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                    .substring(0, 2) || '?'}
                </div>
                <div>
                  <h5 style={{ margin: 0 }}>{selectedTeamMember.name || 'Unknown'}</h5>
                  <small className="text-muted">{selectedTeamMember.position || selectedTeamMember.role || 'User'}</small>
                </div>
              </div>
            </CModalHeader>
            <CModalBody style={{ height: '100%', overflowY: 'hidden' }}>
              <div className="mb-3">
                <div className="d-flex gap-3 mb-3">
                  <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem', flex: 1 }}>
                    <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                      <CIcon icon={cilTask} />
                    </div>
                    <div className="stat-card-content">
                      <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Total Tasks</div>
                      <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>{getTeamMemberTasks.length}</div>
                    </div>
                  </div>
                  <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem', flex: 1 }}>
                    <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(59, 130, 246) 0%, rgb(37, 99, 235) 100%)' }}>
                      <CIcon icon={cilClock} />
                    </div>
                    <div className="stat-card-content">
                      <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Open</div>
                      <div className="stat-card-value" style={{ fontSize: '1.25rem', color: '#3b82f6' }}>
                        {getTeamMemberTasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length}
                      </div>
                    </div>
                  </div>
                  <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem', flex: 1 }}>
                    <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)' }}>
                      <CIcon icon={cilCheckCircle} />
                    </div>
                    <div className="stat-card-content">
                      <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Completed</div>
                      <div className="stat-card-value" style={{ fontSize: '1.25rem', color: '#10b981' }}>
                        {getTeamMemberTasks.filter(t => t.status === 'completed').length}
                      </div>
                    </div>
                  </div>
                  <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem', flex: 1 }}>
                    <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(239, 68, 68) 0%, rgb(220, 38, 38) 100%)' }}>
                      <CIcon icon={cilWarning} />
                    </div>
                    <div className="stat-card-content">
                      <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Overdue</div>
                      <div className="stat-card-value" style={{ fontSize: '1.25rem', color: '#ef4444' }}>
                        {getTeamMemberTasks.filter(t => isTaskOverdue(t.due_date, t.status)).length}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {getTeamMemberTasks.length === 0 ? (
                <div className="text-center py-5">
                  <CIcon icon={cilTask} size="xl" style={{ color: '#94a3b8', marginBottom: '1rem' }} />
                  <p className="text-muted">No tasks assigned to this team member</p>
                </div>
              ) : (
                <div>
                  <h6 className="mb-3" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1a202c' }}>Assigned Tasks</h6>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {getTeamMemberTasks.map((task) => (
                      <div
                        key={task.id}
                        className="task-card"
                        style={{
                          padding: '1rem',
                          borderRadius: '12px',
                          border: `2px solid ${
                            task.status === 'completed' ? 'rgba(16, 185, 129, 0.2)' :
                            isTaskOverdue(task.due_date, task.status) ? 'rgba(239, 68, 68, 0.2)' :
                            task.status === 'in-progress' ? 'rgba(59, 130, 246, 0.2)' :
                            'rgba(99, 78, 155, 0.1)'
                          }`,
                          background: 'rgba(255, 255, 255, 0.95)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div style={{ flex: 1 }}>
                            <h6 style={{ fontSize: '0.95rem', fontWeight: 600, margin: 0, marginBottom: '0.5rem', color: '#1a202c' }}>
                              {task.title || 'Untitled Task'}
                            </h6>
                            {task.description && (
                              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0, marginBottom: '0.5rem' }}>
                                {task.description.length > 150 ? task.description.substring(0, 150) + '...' : task.description}
                              </p>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <CBadge
                              color={
                                task.priority === 'high' ? 'danger' :
                                task.priority === 'medium' ? 'warning' : 'success'
                              }
                              style={{ fontSize: '0.7rem' }}
                            >
                              {task.priority || 'low'}
                            </CBadge>
                            <CBadge
                              color={
                                task.status === 'completed' ? 'success' :
                                task.status === 'in-progress' ? 'info' :
                                task.status === 'blocked' ? 'danger' : 'secondary'
                              }
                              style={{ fontSize: '0.7rem' }}
                            >
                              {task.status || 'pending'}
                            </CBadge>
                          </div>
                        </div>
                        <div className="d-flex justify-content-between align-items-center" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          <div className="d-flex align-items-center gap-2">
                            <CIcon icon={cilCalendar} size="sm" />
                            <span className={isTaskOverdue(task.due_date, task.status) ? 'text-danger' : ''}>
                              {formatTaskDate(task.due_date)}
                            </span>
                          </div>
                          {task.tags && task.tags.length > 0 && (
                            <div className="d-flex gap-1">
                              {task.tags.slice(0, 3).map((tag, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    padding: '0.15rem 0.5rem',
                                    borderRadius: '4px',
                                    background: 'rgba(99, 78, 155, 0.1)',
                                    color: 'rgb(99, 78, 155)',
                                    fontSize: '0.7rem',
                                  }}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CModalBody>
            <CModalFooter>
              <CButton color="secondary" onClick={() => {
                setShowTeamMemberTasks(false);
                setSelectedTeamMember(null);
              }}>
                Close
              </CButton>
            </CModalFooter>
          </CModal>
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
  // assigneeNameToEmail: maps name -> email
  const assigneeNameToEmail = (reportingTargets || []).reduce((acc, t) => {
    const email = (t.email || t.Email || '').toString().toLowerCase();
    const user = (t.user || t.User || t.name || '').toString().trim();
    if (email && user) {
      acc[user] = email;
      acc[user.toLowerCase()] = email;
    }
    return acc;
  }, {});
  
  // assigneeEmailToName: maps email -> name (reverse of assigneeNameToEmail)
  const assigneeEmailToName = (reportingTargets || []).reduce((acc, t) => {
    const email = (t.email || t.Email || '').toString().toLowerCase();
    const user = (t.user || t.User || t.name || '').toString().trim();
    if (email && user) {
      acc[email] = user;
      acc[email.toLowerCase()] = user;
    }
    return acc;
  }, {});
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

    // Returns { visits: number, crm: number } counts for a given user and date
    const getVisitAndCrmCounts = (user, date) => {
      const visits = filteredVisitsData.filter(row =>
        normalizeAssignee(row['Assignee']) === user &&
        parseDate(row['timestamp'])?.toLocaleDateString('en-CA') === date
      ).length;
      const crm = filteredCrmData.filter(row =>
        normalizeAssignee(row['Admin User']) === user &&
        parseDate(row['timestamp'])?.toLocaleDateString('en-CA') === date
      ).length;
      return { visits, crm };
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
        <style>
          {`
            .modern-reporting-table {
              width: 100%;
              border-collapse: separate;
              border-spacing: 0;
              background: #fff;
              border-radius: 0;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
            }
            .modern-reporting-table thead {
              background: none !important;
            }
            .modern-reporting-table th {
              color: #fff;
              font-weight: 600;
              background: linear-gradient(360deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%) !important;
              font-size: 0.875rem;
              padding: 0.75rem 0.5rem !important;
              border-radius: 0 
              text-align: center;
              border: none;
              letter-spacing: 0.3px;
              white-space: nowrap;
            }
            .modern-reporting-table tbody tr {
              background: #fff;
              transition: all 0.2s ease;
              border-bottom: 1px solid #f0f0f0;
            }
            .modern-reporting-table tbody tr:hover {
              background: #f8f9ff;
              transform: translateY(-1px);
              box-shadow: 0 2px 8px rgba(99, 78, 155, 0.1);
            }
            .modern-reporting-table tbody tr:last-child {
              border-bottom: none;
            }
            .modern-reporting-table td {
              padding: 1rem 0.5rem;
              text-align: center;
              font-size: 0.875rem;
              color: #1a202c;
              border: none;
              vertical-align: middle;
            }
            .modern-reporting-table .user-cell {
              text-align: left;
              min-width: 180px;
            }
          `}
        </style>
        <div style={{ overflowX: 'auto', overflowY: 'hidden', width: '100%', height: '100%' }}>
          <table className="modern-reporting-table" style={{ minWidth: '800px' }}>
            <thead>
              <tr>
                <th rowSpan={2} style={{ minWidth: '180px', textAlign: 'center', verticalAlign: 'middle' }}>User/Assignee</th>
                {allDates.map(date => (
                  <th colSpan={2} key={date} style={{ minWidth: '120px', textAlign: 'center' }}>
                    {(() => {
                      const d = new Date(date);
                      const day = d.getDate();
                      const month = d.toLocaleString('en-US', { month: 'short' });
                      return `${month}, ${day}`;
                    })()}
                  </th>
                ))}
              </tr>
              <tr>
                {allDates.map(date => (
                  <React.Fragment key={date}>
                    <th style={{ minWidth: '60px', textAlign: 'center', background: '#efeef7', color: '#fff', fontWeight: 600 }}>Visits</th>
                    <th style={{ minWidth: '60px', textAlign: 'center', background: '#efeef7', color: '#fff', fontWeight: 600 }}>Calls</th>
                  </React.Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {allUsers.map(user => {
                // Determine if user is an email or a name
                const isEmail = user && user.includes('@');
                
                // Get display name - if user is an email, map it to name; otherwise use as-is
                let userDisplayName = user;
                let userEmail = user;
                
                if (isEmail) {
                  // User is an email, try to get the name from assigneeEmailToName
                  userEmail = user.toLowerCase();
                  if (assigneeEmailToName && assigneeEmailToName[userEmail]) {
                    userDisplayName = assigneeEmailToName[userEmail];
                  } else if (assigneeEmailToName && assigneeEmailToName[user]) {
                    userDisplayName = assigneeEmailToName[user];
                  }
                } else {
                  // User is a name, try to get email from assigneeNameToEmail for reference
                  if (assigneeNameToEmail && assigneeNameToEmail[user]) {
                    userEmail = assigneeNameToEmail[user];
                  } else if (assigneeNameToEmail && assigneeNameToEmail[user.toLowerCase()]) {
                    userEmail = assigneeNameToEmail[user.toLowerCase()];
                  }
                  // Display name is already the user (name)
                  userDisplayName = user;
                }

                return (
                  <tr key={user}>
                    <td className="user-cell" style={{ paddingLeft: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            background: 'linear-gradient(135deg, rgb(139,123,184) 0%, rgb(99,78,155) 100%)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '15px',
                            fontWeight: 600,
                            boxShadow: '0 2px 4px rgba(99, 78, 155, 0.2)',
                            flexShrink: 0,
                          }}
                        >
                          {(userDisplayName || '?').charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500, color: '#1a202c', whiteSpace: 'nowrap' }}>{userDisplayName || '-'}</span>
                      </div>
                    </td>
                    {allDates.map(date => {
                      const { visits, crm } = getVisitAndCrmCounts(user, date);
                      return (
                        <React.Fragment key={date}>
                          <td style={{ textAlign: 'center', padding: '0.75rem 0.5rem' }}>
                            {visits > 0 ? (
                              <span style={{
                                display: 'inline-block',
                                minWidth: 36,
                                padding: '6px 10px',
                                background: 'linear-gradient(360deg, rgb(59, 130, 246) 0%, rgb(37, 99, 235) 100%)',
                                color: '#fff',
                                borderRadius: '8px',
                                fontWeight: 700,
                                fontSize: '0.95rem',
                                boxShadow: '0 2px 4px rgba(59,130,246,0.18)'
                              }}>
                                {visits}
                              </span>
                            ) : (
                              <span style={{
                                color: '#d1d5db',
                                fontSize: '0.95rem',
                                display: 'inline-block',
                                minWidth: 36
                              }}>-</span>
                            )}
                          </td>
                          <td style={{ textAlign: 'center', padding: '0.75rem 0.5rem' }}>
                            {crm > 0 ? (
                              <span style={{
                                display: 'inline-block',
                                minWidth: 36,
                                padding: '6px 10px',
                                background: 'linear-gradient(360deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)',
                                color: '#fff',
                                borderRadius: '8px',
                                fontWeight: 700,
                                fontSize: '0.95rem',
                                boxShadow: '0 2px 4px rgba(16, 185, 129, 0.14)'
                              }}>
                                {crm}
                              </span>
                            ) : (
                              <span style={{
                                color: '#d1d5db',
                                fontSize: '0.95rem',
                                display: 'inline-block',
                                minWidth: 36
                              }}>-</span>
                            )}
                          </td>
                        </React.Fragment>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
