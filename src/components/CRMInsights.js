import React, { useMemo, useState } from 'react';
import {
  CCard,
  CCardHeader,
  CCardBody,
  CRow,
  CCol,
  CBadge,
  CProgress,
  CSpinner,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CTooltip,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CFormInput,
} from '@coreui/react';
import './CRMInsights.css';
import CIcon from '@coreui/icons-react';
import {
  cilPhone,
  cilUser,
  cilCheckCircle,
  cilXCircle,
  cilWarning,
  cilChartPie,
  cilChartLine,
  cilPeople,
  cilClock,
  cilArrowRight,
  cilStar,
} from '@coreui/icons';
import { format, startOfDay, endOfDay, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subMonths, parseISO } from 'date-fns';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Filler,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Filler
);

// Helper function to parse dates
function parseCustomDate(str) {
  if (!str) return null;
  if (typeof str === 'string' && str.includes('/')) {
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
  return new Date(str);
}

// Modern gradient card component
const InsightCard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  color = 'primary', 
  trend, 
  progress,
  children 
}) => {
  // Always use 'primary' color
  const colorMap = {    
    primary: { bg: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)', text: '#fff' },
  };

  const colors = colorMap.primary;

  return (
    <CCard 
      className="mb-4 shadow-sm border-0" 
      style={{ 
        background: colors.bg,
        color: colors.text,
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
      }}
    >
      <CCardBody className="p-4">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <div className="text-white-50 small mb-1" style={{ opacity: 0.9 }}>
              {title}
            </div>
            <div className="h3 mb-0 fw-bold">{value}</div>
            {subtitle && (
              <div className="small mt-1" style={{ opacity: 0.8 }}>
                {subtitle}
              </div>
            )}
          </div>
          {icon && (
            <div 
              style={{ 
                width: 56, 
                height: 56, 
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CIcon icon={icon} size="xl" style={{ color: '#fff' }} />
            </div>
          )}
        </div>
        {trend && (
          <div className="d-flex align-items-center mt-2">
            <CIcon 
              icon={trend > 0 ? cilChartLine : cilArrowRight} 
              className="me-1" 
              style={{ fontSize: '14px' }}
            />
            <span className="small">
              {trend > 0 ? '+' : ''}{trend}% vs previous period
            </span>
          </div>
        )}
        {progress !== undefined && (
          <CProgress 
            className="mt-3" 
            value={progress} 
            color="light"
            style={{ height: '6px', borderRadius: '3px' }}
          />
        )}
        {children}
      </CCardBody>
    </CCard>
  );
};

// Metric card with icon
const MetricCard = ({ title, value, icon, color, subtitle }) => (
  <CCard className="mb-3 border-0 shadow-sm">
    <CCardBody className="p-3">
      <div className="d-flex align-items-center">
        <div 
          className="rounded-circle d-flex align-items-center justify-content-center me-3"
          style={{ 
            width: 48, 
            height: 48, 
            background: `linear-gradient(135deg, #634e9b26 0%, #634e9b4d 100%)`,
          }}
        >
          <CIcon icon={icon} size="lg" style={{ color: '#634e9b' }} />
        </div>
        <div className="flex-grow-1">
          <div className="text-muted small mb-1">{title}</div>
          <div className="h5 mb-0 fw-bold">{value}</div>
          {subtitle && <div className="text-muted small">{subtitle}</div>}
        </div>
      </div>
    </CCardBody>
  </CCard>
);

const CRMInsights = ({ crmData = [], dateRange: parentDateRange = {}, loading = false }) => {
  // Helper function to get progress bar color based on percentage
  const getProgressColor = (percentage) => {
    // Always return 'primary'
    return 'primary';
  };

  // Local date range state for time management (separate from parent dateRange)
  const [timeManagementDateRange, setTimeManagementDateRange] = useState({
    start: startOfMonth(new Date()),
    end: endOfDay(new Date())
  });
  const [selectedPreset, setSelectedPreset] = useState('thisMonth');

  // Date range presets
  const datePresets = {
    all: { label: 'All Time', range: () => ({ start: null, end: null }) },
    custom: { label: 'Custom Range', range: () => timeManagementDateRange },
    today: { 
      label: 'Today',
      range: () => ({
        start: startOfDay(new Date()),
        end: endOfDay(new Date())
      })
    },
    yesterday: {
      label: 'Yesterday',
      range: () => ({
        start: startOfDay(subDays(new Date(), 1)),
        end: endOfDay(subDays(new Date(), 1))
      })
    },
    thisWeek: {
      label: 'This Week',
      range: () => ({
        start: startOfWeek(new Date(), { weekStartsOn: 1 }),
        end: endOfWeek(new Date(), { weekStartsOn: 1 })
      })
    },
    lastWeek: {
      label: 'Last Week',
      range: () => ({
        start: startOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 }),
        end: endOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 })
      })
    },
    thisMonth: {
      label: 'This Month',
      range: () => ({
        start: startOfMonth(new Date()),
        end: endOfMonth(new Date())
      })
    },
    lastMonth: {
      label: 'Last Month',
      range: () => ({
        start: startOfMonth(subMonths(new Date(), 1)),
        end: endOfMonth(subMonths(new Date(), 1))
      })
    }
  };

  // Handle preset selection
  const handlePresetSelect = (presetKey) => {
    setSelectedPreset(presetKey);
    setTimeManagementDateRange(datePresets[presetKey].range());
  };

  // Process CRM data
  const insights = useMemo(() => {
    if (!Array.isArray(crmData) || crmData.length === 0) {
      return {
        totalTickets: 0,
        reachedCalls: 0,
        noAnswerCalls: 0,
        busyCalls: 0,
        interestedCustomers: 0,
        uniqueCustomers: 0,
        conversionRate: 0,
        reachability: 0,
        bounceRate: 0,
        avgCallsPerCustomer: 0,
        callOutcomes: {},
        callReasons: {},
        customerResponses: {},
        topAgents: [],
        dailyTrend: {},
        responseTimeAnalysis: {},
      };
    }

    const outcomes = {};
    const reasons = {};
    const responses = {};
    const nextActions = {};
    const agentStats = {};
    const agentResponseBreakdown = {};
    const agentNextActionBreakdown = {};
    const dailyStats = {};
    const customerCallCounts = {};
    const timeData = {};
    const interestedKeywords = ['requested the price list', 'quote requested', 'interested', 'wants to order'];

    crmData.forEach(row => {
      // Call outcomes
      const outcome = (row['Call Outcome'] || '').toLowerCase().trim();
      outcomes[outcome] = (outcomes[outcome] || 0) + 1;

      // Call reasons
      const reason = row['Call Reason'] || 'Unknown';
      reasons[reason] = (reasons[reason] || 0) + 1;

      // Customer responses
      const response = row['Customer Response'] || 'No Response';
      responses[response] = (responses[response] || 0) + 1;

      // Next actions
      const nextAction = row['Next Action'] || 'No Action';
      nextActions[nextAction] = (nextActions[nextAction] || 0) + 1;

      // Agent stats
      const agent = row['Admin User'] || 'Unknown';
      if (!agentStats[agent]) {
        agentStats[agent] = {
          total: 0,
          reached: 0,
          interested: 0,
          customers: new Set(),
          timestamps: [],
        };
        agentResponseBreakdown[agent] = {};
        agentNextActionBreakdown[agent] = {};
      }
      agentStats[agent].total++;
      if (outcome === 'reached') agentStats[agent].reached++;
      
      const responseText = (row['Customer Response'] || '').toLowerCase();
      if (interestedKeywords.some(keyword => responseText.includes(keyword))) {
        agentStats[agent].interested++;
      }
      
      // Track responses and next actions per agent
      if (!agentResponseBreakdown[agent][response]) {
        agentResponseBreakdown[agent][response] = 0;
      }
      agentResponseBreakdown[agent][response]++;

      if (!agentNextActionBreakdown[agent][nextAction]) {
        agentNextActionBreakdown[agent][nextAction] = 0;
      }
      agentNextActionBreakdown[agent][nextAction]++;

      const customerId = row['CustomerID'];
      if (customerId) {
        agentStats[agent].customers.add(customerId);
        customerCallCounts[customerId] = (customerCallCounts[customerId] || 0) + 1;
      }

      // Time tracking and daily trend (reuse dateStr)
      const dateStr = row['timestamp'] || row['Timestamp'] || row['Date'];
      if (dateStr) {
        let dateObj = parseCustomDate(dateStr);
        if (!dateObj || isNaN(dateObj.getTime())) {
          dateObj = new Date(dateStr);
        }
        if (dateObj && !isNaN(dateObj.getTime())) {
          // Add to agent timestamps
          agentStats[agent].timestamps.push(dateObj);
          
          // Daily trend
          const dayKey = dateObj.toISOString().slice(0, 10);
          if (!dailyStats[dayKey]) {
            dailyStats[dayKey] = { total: 0, reached: 0, interested: 0 };
          }
          dailyStats[dayKey].total++;
          if (outcome === 'reached') dailyStats[dayKey].reached++;
          if (interestedKeywords.some(keyword => responseText.includes(keyword))) {
            dailyStats[dayKey].interested++;
          }
        }
      }
    });

    // Calculate metrics
    const totalTickets = crmData.length;
    const reachedCalls = outcomes['reached'] || 0;
    const noAnswerCalls = outcomes['no answer'] || 0;
    const busyCalls = outcomes['busy'] || 0;
    const uniqueCustomers = new Set(crmData.map(r => r['CustomerID']).filter(Boolean)).size;
    
    const interestedCount = crmData.filter(row => {
      const resp = (row['Customer Response'] || '').toLowerCase();
      return interestedKeywords.some(keyword => resp.includes(keyword));
    }).length;

    const conversionRate = totalTickets > 0 ? ((interestedCount / totalTickets) * 100).toFixed(1) : 0;
    const reachability = totalTickets > 0 ? ((reachedCalls / totalTickets) * 100).toFixed(1) : 0;
    const bounceRate = totalTickets > 0 ? ((noAnswerCalls / totalTickets) * 100).toFixed(1) : 0;
    const avgCallsPerCustomer = uniqueCustomers > 0 ? (totalTickets / uniqueCustomers).toFixed(1) : 0;

    // Calculate time management per agent for selected date range
    // Top agents with time management
    const topAgents = Object.entries(agentStats)
      .map(([agent, stats]) => {
        // Filter timestamps for this agent within the selected date range
        const rangeTimestamps = stats.timestamps
          .filter(ts => {
            if (!timeManagementDateRange.start && !timeManagementDateRange.end) return true;
            const tsDate = new Date(ts);
            if (timeManagementDateRange.start && tsDate < timeManagementDateRange.start) return false;
            if (timeManagementDateRange.end && tsDate > timeManagementDateRange.end) return false;
            return true;
          })
          .sort((a, b) => a - b);

        const firstSubmit = rangeTimestamps.length > 0 ? rangeTimestamps[0] : null;
        const lastSubmit = rangeTimestamps.length > 0 ? rangeTimestamps[rangeTimestamps.length - 1] : null;
        
        let workingHours = 0;
        if (firstSubmit && lastSubmit) {
          const diffMs = lastSubmit - firstSubmit;
          workingHours = diffMs / (1000 * 60 * 60); // Convert to hours
        }

        const totalTicketsInRange = rangeTimestamps.length;
        const avgTicketsPerHour = workingHours > 0 && totalTicketsInRange > 0 
          ? (totalTicketsInRange / workingHours).toFixed(2)
          : '0';

        return {
          agent,
          total: stats.total,
          reached: stats.reached,
          interested: stats.interested,
          uniqueCustomers: stats.customers.size,
          reachability: stats.total > 0 ? parseFloat(((stats.reached / stats.total) * 100).toFixed(1)) : 0,
          conversionRate: stats.total > 0 ? parseFloat(((stats.interested / stats.total) * 100).toFixed(1)) : 0,
          timeManagement: {
            currentDayWorkingHours: workingHours.toFixed(2),
            firstSubmit,
            lastSubmit,
            totalTicketsToday: totalTicketsInRange,
            avgTicketsPerHour,
          },
        };
      })
      .sort((a, b) => b.reached - a.reached);

    // Sort daily stats
    const sortedDaily = Object.entries(dailyStats)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .slice(-14); // Last 14 days

    // Calculate overall time management data for selected date range (aggregated)
    const rangeTickets = crmData.filter(row => {
      const dateStr = row['timestamp'] || row['Timestamp'] || row['Date'];
      if (!dateStr) return false;
      let dateObj = parseCustomDate(dateStr);
      if (!dateObj || isNaN(dateObj.getTime())) {
        dateObj = new Date(dateStr);
      }
      if (!dateObj || isNaN(dateObj.getTime())) return false;
      
      if (!timeManagementDateRange.start && !timeManagementDateRange.end) return true;
      if (timeManagementDateRange.start && dateObj < timeManagementDateRange.start) return false;
      if (timeManagementDateRange.end && dateObj > timeManagementDateRange.end) return false;
      return true;
    });

    const rangeTimestamps = rangeTickets
      .map(row => {
        const dateStr = row['timestamp'] || row['Timestamp'] || row['Date'];
        if (!dateStr) return null;
        let dateObj = parseCustomDate(dateStr);
        if (!dateObj || isNaN(dateObj.getTime())) {
          dateObj = new Date(dateStr);
        }
        return dateObj && !isNaN(dateObj.getTime()) ? dateObj : null;
      })
      .filter(Boolean)
      .sort((a, b) => a - b);

    const firstSubmit = rangeTimestamps.length > 0 ? rangeTimestamps[0] : null;
    const lastSubmit = rangeTimestamps.length > 0 ? rangeTimestamps[rangeTimestamps.length - 1] : null;
    
    let workingHours = 0;
    if (firstSubmit && lastSubmit) {
      const diffMs = lastSubmit - firstSubmit;
      workingHours = diffMs / (1000 * 60 * 60); // Convert to hours
    }

    // Calculate avg tickets per hour (call duration + 1 minute)
    // Assuming each call takes 1 minute + processing time
    const avgTicketsPerHour = workingHours > 0 && rangeTimestamps.length > 0 
      ? (rangeTimestamps.length / workingHours).toFixed(2)
      : '0';

    return {
      totalTickets,
      reachedCalls,
      noAnswerCalls,
      busyCalls,
      interestedCustomers: interestedCount,
      uniqueCustomers,
      conversionRate: parseFloat(conversionRate),
      reachability: parseFloat(reachability),
      bounceRate: parseFloat(bounceRate),
      avgCallsPerCustomer: parseFloat(avgCallsPerCustomer),
      callOutcomes: outcomes,
      callReasons: reasons,
      customerResponses: responses,
      nextActions: nextActions,
      topAgents,
      dailyTrend: sortedDaily,
      agentResponseBreakdown,
      agentNextActionBreakdown,
      timeManagement: {
        currentDayWorkingHours: workingHours.toFixed(2),
        firstSubmit,
        lastSubmit,
        totalTicketsToday: rangeTimestamps.length,
        avgTicketsPerHour: avgTicketsPerHour,
      },
    };
  }, [crmData, timeManagementDateRange]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <CSpinner color="primary" />
        <div className="mt-3 text-muted">Loading CRM insights...</div>
      </div>
    );
  }

  if (insights.totalTickets === 0) {
    return (
      <div className="text-center py-5">
        <CIcon icon={cilPhone} size="3xl" className="text-muted mb-3" />
        <div className="text-muted">No CRM data available for the selected date range</div>
      </div>
    );
  }

  // Chart data for call outcomes
  const outcomeLabels = Object.keys(insights.callOutcomes);
  const outcomeChartData = {
    labels: outcomeLabels.length > 0 ? outcomeLabels.map(k => {
      // Format labels nicely
      if (k === 'reached') return 'Reached';
      if (k === 'no answer') return 'No Answer';
      if (k === 'busy') return 'Busy';
      return k.charAt(0).toUpperCase() + k.slice(1);
    }) : ['No Data'],
    datasets: [{
      data: outcomeLabels.length > 0 ? Object.values(insights.callOutcomes) : [1],
      backgroundColor: [
        'rgba(99, 78, 155, 0.8)', // 'primary'
        'rgba(99, 78, 155, 0.6)',
        'rgba(99, 78, 155, 0.4)',
        'rgba(99, 78, 155, 0.2)',
        'rgba(99, 78, 155, 0.1)',
        'rgba(99, 78, 155, 0.05)',
      ],
      borderWidth: 2,
      borderColor: '#fff',
    }],
  };


  // Daily trend chart
  const dailyChartData = {
    labels: insights.dailyTrend.map(([date]) => {
      const d = new Date(date);
      return `${d.getDate()}/${d.getMonth() + 1}`;
    }),
    datasets: [
      {
        label: 'Total Calls',
        data: insights.dailyTrend.map(([, stats]) => stats.total),
        borderColor: 'rgba(99, 78, 155, 1)',
        backgroundColor: 'rgba(99, 78, 155, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Reached',
        data: insights.dailyTrend.map(([, stats]) => stats.reached),
        borderColor: 'rgba(99, 78, 155, 0.7)',
        backgroundColor: 'rgba(99, 78, 155, 0.05)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Interested',
        data: insights.dailyTrend.map(([, stats]) => stats.interested),
        borderColor: 'rgba(99, 78, 155, 0.4)',
        backgroundColor: 'rgba(99, 78, 155, 0.03)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
  };

  return (
    <div className="crm-insights">
      {/* Main KPI Cards */}
      <CRow className="mb-4">
        <CCol xs={12} md={6} lg={3}>
          <InsightCard
            title="Total CRM Activities"
            value={insights.totalTickets.toLocaleString()}
            subtitle={`${insights.uniqueCustomers} unique customers`}
            icon={cilPhone}
            color="primary"
            progress={100}
          />
        </CCol>
        <CCol xs={12} md={6} lg={3}>
          <InsightCard
            title="Reachability Rate"
            value={`${insights.reachability}%`}
            subtitle={`${insights.reachedCalls} reached calls`}
            icon={cilCheckCircle}
            color="primary"
            progress={insights.reachability}
          />
        </CCol>
        <CCol xs={12} md={6} lg={3}>
          <InsightCard
            title="Conversion Rate"
            value={`${insights.conversionRate}%`}
            subtitle={`${insights.interestedCustomers} interested customers`}
            icon={cilChartLine}
            color="primary"
            progress={insights.conversionRate}
          />
        </CCol>
        <CCol xs={12} md={6} lg={3}>
          <InsightCard
            title="No Answer Rate"
            value={`${insights.bounceRate}%`}
            subtitle={`${insights.noAnswerCalls} no answer calls`}
            icon={cilXCircle}
            color="primary"
            progress={insights.bounceRate}
          />
        </CCol>
      </CRow>

      {/* Secondary Metrics */}
      <CRow className="mb-4">
        <CCol xs={12} md={4}>
          <MetricCard
            title="Unique Customers"
            value={insights.uniqueCustomers}
            icon={cilPeople}
            color="primary"
            subtitle={`Avg ${insights.avgCallsPerCustomer} calls per customer`}
          />
        </CCol>
        <CCol xs={12} md={4}>
          <MetricCard
            title="Reached Calls"
            value={insights.reachedCalls}
            icon={cilCheckCircle}
            color="primary"
            subtitle={`${insights.reachability}% of total`}
          />
        </CCol>
        <CCol xs={12} md={4}>
          <MetricCard
            title="Interested Customers"
            value={insights.interestedCustomers}
            icon={cilStar}
            color="primary"
            subtitle={`${insights.conversionRate}% conversion rate`}
          />
        </CCol>
      </CRow>

      {/* Charts Row */}
      <CRow className="mb-4">
        <CCol xs={12} lg={4}>
          <CCard className="border-0 shadow-sm">
            <CCardHeader className="bg-white">
              <div className="d-flex align-items-center">
                <CIcon icon={cilChartPie} className="me-2" />
                <strong>Call Outcomes</strong>
              </div>
            </CCardHeader>
            <CCardBody>
              <div style={{ height: '300px' }}>
                <Doughnut data={outcomeChartData} options={doughnutOptions} />
              </div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol xs={12} lg={8}>
          <CCard className="border-0 shadow-sm">
            <CCardHeader className="bg-white">
              <div className="d-flex align-items-center">
                <CIcon icon={cilChartLine} className="me-2" />
                <strong>Daily Call Trends (Last 14 Days)</strong>
              </div>
            </CCardHeader>
            <CCardBody>
              <div style={{ height: '300px' }}>
                <Line data={dailyChartData} options={chartOptions} />
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* Time Management Component */}
      <CRow className="mb-4">
        <CCol xs={12}>
          <CCard className="border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)' }}>
            <CCardHeader style={{ background: 'linear-gradient(135deg, #634e9b 0%, #634e9b 100%)', color: '#fff' }}>
              <div className="d-flex align-items-center">
                <CIcon icon={cilClock} className="me-2" />
                <strong>Time Management - Today</strong>
              </div>
            </CCardHeader>
            <CCardBody>
              <CRow>
                <CCol xs={12} md={3}>
                  <div className="text-center p-3" style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(99, 78, 155, 0.1)' }}>
                    <div className="text-muted small mb-2">Working Hours</div>
                    <div className="h4 mb-0 fw-bold" style={{ color: '#634e9b' }}>
                      {insights.timeManagement.currentDayWorkingHours}h
                    </div>
                  </div>
                </CCol>
                <CCol xs={12} md={3}>
                  <div className="text-center p-3" style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(99, 78, 155, 0.1)' }}>
                    <div className="text-muted small mb-2">First Submit</div>
                    <div className="h5 mb-0 fw-bold" style={{ color: '#634e9b' }}>
                      {insights.timeManagement.firstSubmit 
                        ? insights.timeManagement.firstSubmit.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                        : 'N/A'}
                    </div>
                  </div>
                </CCol>
                <CCol xs={12} md={3}>
                  <div className="text-center p-3" style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(99, 78, 155, 0.1)' }}>
                    <div className="text-muted small mb-2">Last Submit</div>
                    <div className="h5 mb-0 fw-bold" style={{ color: '#634e9b' }}>
                      {insights.timeManagement.lastSubmit 
                        ? insights.timeManagement.lastSubmit.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                        : 'N/A'}
                    </div>
                  </div>
                </CCol>
                <CCol xs={12} md={3}>
                  <div className="text-center p-3" style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(99, 78, 155, 0.1)' }}>
                    <div className="text-muted small mb-2">Total Tickets</div>
                    <div className="h4 mb-0 fw-bold" style={{ color: '#634e9b' }}>
                      {insights.timeManagement.totalTicketsToday}
                    </div>
                  </div>
                </CCol>
              </CRow>
              <CRow className="mt-3">
                <CCol xs={12}>
                  <div className="text-center p-4" style={{ background: 'linear-gradient(135deg, #634e9b 0%, #634e9b 100%)', borderRadius: '12px', color: '#fff' }}>
                    <div className="mb-2">
                      <CIcon icon={cilChartLine} size="lg" className="me-2" />
                      <strong>Average Tickets Per Hour</strong>
                    </div>
                    <div className="h2 mb-0 fw-bold">
                      {insights.timeManagement.avgTicketsPerHour}
                    </div>
                    <div className="small mt-2" style={{ opacity: 0.9 }}>
                      (Call Duration + 1 minute per ticket)
                    </div>
                  </div>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* Agent Insights Breakdown - Modern Table View */}
      <CRow className="mb-4">
        <CCol xs={12}>
          <CCard className="border-0 shadow-sm">
            <CCardHeader style={{ background: 'linear-gradient(135deg, #634e9b 0%, #634e9b 100%)', color: '#fff' }}>
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <CIcon icon={cilUser} className="me-2" />
                  <strong>Agent Insights Breakdown - All Agents</strong>
                </div>
              </div>
            </CCardHeader>
            <CCardBody style={{ padding: '20px' }}>
              {/* Date Range Selector for Time Management */}
              <div className="d-flex align-items-center mb-4 gap-3 flex-wrap" style={{ 
                background: 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)',
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid #e9d5ff'
              }}>
                <div className="d-flex align-items-center">
                  <CIcon icon={cilClock} className="me-2" style={{ color: '#634e9b' }} />
                  <strong>Time Management Date Range:</strong>
                </div>
                <CDropdown>
                  <CDropdownToggle >
                    {datePresets[selectedPreset].label}
                  </CDropdownToggle>
                  <CDropdownMenu>
                    {Object.entries(datePresets).map(([key, preset]) => (
                      <CDropdownItem 
                        key={key}
                        onClick={() => handlePresetSelect(key)}
                        active={selectedPreset === key}
                      >
                        {preset.label}
                      </CDropdownItem>
                    ))}
                  </CDropdownMenu>
                </CDropdown>
                
                <div className="align-items-center gap-2">
                  <CFormInput
                    type="date"
                    value={timeManagementDateRange.start ? format(timeManagementDateRange.start, 'yyyy-MM-dd') : ''}
                    onChange={(e) => {
                      setSelectedPreset('custom');
                      setTimeManagementDateRange(prev => ({
                        ...prev,
                        start: e.target.value ? startOfDay(parseISO(e.target.value)) : null
                      }));
                    }}
                  />
                  <span>to</span>
                  <CFormInput
                    type="date"
                    value={timeManagementDateRange.end ? format(timeManagementDateRange.end, 'yyyy-MM-dd') : ''}
                    onChange={(e) => {
                      setSelectedPreset('custom');
                      setTimeManagementDateRange(prev => ({
                        ...prev,
                        end: e.target.value ? endOfDay(parseISO(e.target.value)) : null
                      }));
                    }}
                  />
                </div>
              </div>
            </CCardBody>
            <CCardBody style={{ padding: 0 }}>
              {insights.topAgents.length === 0 ? (
                <div className="text-center text-muted py-5">No agent data available</div>
              ) : (
                <div className="table-responsive">
                  <CTable 
                    hover 
                    responsive 
                    align="middle"
                    style={{ 
                      marginBottom: 0,
                      borderCollapse: 'separate',
                      borderSpacing: 0,
                    }}
                  >
                    <CTableHead style={{ 
                      background: 'linear-gradient(135deg, #634e9b 0%, #634e9b 100%)',
                      color: '#fff',
                      position: 'sticky',
                      top: 0,
                      zIndex: 10,
                    }}>
                      <CTableRow>
                        <CTableHeaderCell style={{ color: '#fff', border: 'none', padding: '16px', fontWeight: 600 }}>
                          Rank
                        </CTableHeaderCell>
                        <CTableHeaderCell style={{ color: '#fff', border: 'none', padding: '16px', fontWeight: 600 }}>
                          Agent
                        </CTableHeaderCell>
                        <CTableHeaderCell style={{ color: '#fff', border: 'none', padding: '16px', fontWeight: 600 }}>
                          Time Management
                        </CTableHeaderCell>
                        <CTableHeaderCell style={{ color: '#fff', border: 'none', padding: '16px', fontWeight: 600 }}>
                          Performance
                        </CTableHeaderCell>
                        <CTableHeaderCell style={{ color: '#fff', border: 'none', padding: '16px', fontWeight: 600 }}>
                          Top Responses
                        </CTableHeaderCell>
                        <CTableHeaderCell style={{ color: '#fff', border: 'none', padding: '16px', fontWeight: 600 }}>
                          Top Actions
                        </CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {insights.topAgents.map((agent, idx) => {
                        const topResponses = Object.entries(insights.agentResponseBreakdown[agent.agent] || {})
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 3);
                        const topActions = Object.entries(insights.agentNextActionBreakdown[agent.agent] || {})
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 3);
                        
                        return (
                          <CTableRow 
                            key={agent.agent}
                            style={{
                              background: idx % 2 === 0 ? '#fff' : '#f8f9fa',
                              borderLeft: '4px solid #634e9b',
                              transition: 'all 0.2s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = '#f3e8ff';
                              e.currentTarget.style.transform = 'scale(1.01)';
                              e.currentTarget.style.boxShadow = '0 4px 12px rgba(99, 78, 155, 0.15)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#f8f9fa';
                              e.currentTarget.style.transform = 'scale(1)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                          >
                            <CTableDataCell style={{ padding: '20px 16px', verticalAlign: 'middle' }}>
                              <CBadge 
                                color={'primary'}
                                style={{ 
                                  fontSize: '14px', 
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  fontWeight: 600,
                                }}
                              >
                                #{idx + 1}
                              </CBadge>
                            </CTableDataCell>
                            <CTableDataCell style={{ padding: '20px 16px', verticalAlign: 'middle' }}>
                              <div>
                                <div className="fw-bold mb-1" style={{ color: '#634e9b', fontSize: '16px' }}>
                                  {agent.agent}
                                </div>
                                <div className="small text-muted">
                                  {agent.uniqueCustomers} unique customers
                                </div>
                              </div>
                            </CTableDataCell>
                            <CTableDataCell style={{ padding: '20px 16px', verticalAlign: 'middle' }}>
                              <div style={{ minWidth: '200px' }}>
                                <div className="mb-2">
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="small text-muted">Working Hours</span>
                                    <CBadge color="primary">
                                      {agent.timeManagement.currentDayWorkingHours}h
                                    </CBadge>
                                  </div>
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="small text-muted">Tickets in Range</span>
                                    <CBadge color="primary">
                                      {agent.timeManagement.totalTicketsToday}
                                    </CBadge>
                                  </div>
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="small text-muted">First Submit</span>
                                    <span className="small fw-bold">
                                      {agent.timeManagement.firstSubmit 
                                        ? agent.timeManagement.firstSubmit.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                        : 'N/A'}
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="small text-muted">Last Submit</span>
                                    <span className="small fw-bold">
                                      {agent.timeManagement.lastSubmit 
                                        ? agent.timeManagement.lastSubmit.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                        : 'N/A'}
                                    </span>
                                  </div>
                                  <div className="mt-2 p-2" style={{ 
                                    background: 'linear-gradient(135deg, #634e9b 0%, #634e9b 100%)',
                                    borderRadius: '8px',
                                    color: '#fff',
                                  }}>
                                    <div className="small mb-1">Avg Tickets/Hour</div>
                                    <div className="h5 mb-0 fw-bold">{agent.timeManagement.avgTicketsPerHour}</div>
                                  </div>
                                </div>
                              </div>
                            </CTableDataCell>
                            <CTableDataCell style={{ padding: '20px 16px', verticalAlign: 'middle' }}>
                              <div style={{ minWidth: '150px' }}>
                                <div className="mb-3">
                                  <div className="justify-content-between align-items-center mb-1">
                                    <span className="small text-muted">Total Calls</span>
                                    <CBadge color="primary">
                                      {agent.total}
                                    </CBadge>
                                  </div>
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="small text-muted">Reached</span>
                                    <CBadge color="primary">
                                      {agent.reached}
                                    </CBadge>
                                  </div>
                                  <div className="mb-2">
                                    <div className="justify-content-between align-items-center mb-1">
                                      <span className="small text-muted">Reachability</span>
                                      <span className="small fw-bold">
                                        {agent.reachability}%
                                      </span>
                                    </div>
                                    <CProgress 
                                      value={parseFloat(agent.reachability) || 0} 
                                      color={getProgressColor(agent.reachability)}
                                      style={{ height: '8px', borderRadius: '4px' }}
                                    />
                                  </div>
                                  <div className="mb-2">
                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                      <span className="small text-muted">Conversion</span>
                                      <span className="small fw-bold">
                                        {agent.conversionRate}%
                                      </span>
                                    </div>
                                    <CProgress 
                                      value={parseFloat(agent.conversionRate) || 0} 
                                      color={getProgressColor(agent.conversionRate)}
                                      style={{ height: '8px', borderRadius: '4px' }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </CTableDataCell>
                            <CTableDataCell style={{ padding: '20px 16px', verticalAlign: 'middle' }}>
                              <div style={{ minWidth: '200px' }}>
                                {topResponses.length === 0 ? (
                                  <div className="text-muted small">No data</div>
                                ) : (
                                  topResponses.map(([response, count]) => (
                                    <div key={response} className="mb-2">
                                      <div className="d-flex justify-content-between align-items-center mb-1">
                                        <CTooltip content={response}>
                                          <span className="small fw-bold" style={{ 
                                            color: '#634e9b',
                                            fontSize: '12px',
                                            maxWidth: '150px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            display: 'inline-block',
                                          }}>
                                            {response.length > 20 ? response.substring(0, 20) + '...' : response}
                                          </span>
                                        </CTooltip>
                                        <CBadge color="primary" style={{ fontSize: '10px' }}>
                                          {count}
                                        </CBadge>
                                      </div>
                                      <CProgress 
                                        value={(count / agent.total) * 100} 
                                        color={getProgressColor((count / agent.total) * 100)}
                                        style={{ height: '6px', borderRadius: '4px' }}
                                      />
                                      <small className="text-muted" style={{ fontSize: '10px' }}>
                                        {((count / agent.total) * 100).toFixed(1)}%
                                      </small>
                                    </div>
                                  ))
                                )}
                              </div>
                            </CTableDataCell>
                            <CTableDataCell style={{ padding: '20px 16px', verticalAlign: 'middle' }}>
                              <div style={{ minWidth: '200px' }}>
                                {topActions.length === 0 ? (
                                  <div className="text-muted small">No data</div>
                                ) : (
                                  topActions.map(([action, count]) => (
                                    <div key={action} className="mb-2">
                                      <div className="d-flex justify-content-between align-items-center mb-1">
                                        <CTooltip content={action}>
                                          <span className="small fw-bold" style={{ 
                                            color: '#634e9b',
                                            fontSize: '12px',
                                            maxWidth: '150px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            display: 'inline-block',
                                          }}>
                                            {action.length > 20 ? action.substring(0, 20) + '...' : action}
                                          </span>
                                        </CTooltip>
                                        <CBadge color="primary" style={{ fontSize: '10px' }}>
                                          {count}
                                        </CBadge>
                                      </div>
                                      <CProgress 
                                        value={(count / agent.total) * 100} 
                                        color={getProgressColor((count / agent.total) * 100)}
                                        style={{ height: '6px', borderRadius: '4px' }}
                                      />
                                      <small className="text-muted" style={{ fontSize: '10px' }}>
                                        {((count / agent.total) * 100).toFixed(1)}%
                                      </small>
                                    </div>
                                  ))
                                )}
                              </div>
                            </CTableDataCell>
                          </CTableRow>
                        );
                      })}
                    </CTableBody>
                  </CTable>
                </div>
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* Top Agents Leaderboard */}
      <CRow>
        <CCol xs={12}>
          <CCard className="border-0 shadow-sm">
            <CCardHeader className="bg-white">
              <div className="align-items-center">
                <CIcon icon={cilUser} />
                <strong>Top Performing Agents</strong>
              </div>
            </CCardHeader>
            <CCardBody>
              {insights.topAgents.length === 0 ? (
                <div className="text-center text-muted py-4">No agent data available</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Agent</th>
                        <th>Total Calls</th>
                        <th>Reached</th>
                        <th>Reachability</th>
                        <th>Interested</th>
                        <th>Conversion</th>
                        <th>Unique Customers</th>
                      </tr>
                    </thead>
                    <tbody>
                      {insights.topAgents.map((agent, idx) => (
                        <tr key={agent.agent}>
                          <td>
                            <CBadge 
                              color={'primary'}
                              style={{ fontSize: '14px', padding: '6px 12px' }}
                            >
                              #{idx + 1}
                            </CBadge>
                          </td>
                          <td className="fw-bold">{agent.agent}</td>
                          <td>{agent.total}</td>
                          <td>
                            <CBadge color="primary">{agent.reached}</CBadge>
                          </td>
                          <td>
                            <div className="align-items-center">
                              <CProgress 
                                className="me-2" 
                                value={parseFloat(agent.reachability) || 0} 
                                color={getProgressColor(agent.reachability)}
                                style={{ width: '80px', height: '8px' }}
                              />
                              <span className="small">{agent.reachability}%</span>
                            </div>
                          </td>
                          <td>
                            <CBadge color="primary">{agent.interested}</CBadge>
                          </td>
                          <td>
                            <div className="align-items-center">
                              <CProgress 
                                className="me-2" 
                                value={parseFloat(agent.conversionRate) || 0} 
                                color={getProgressColor(agent.conversionRate)}
                                style={{ width: '80px', height: '8px' }}
                              />
                              <span className="small">{agent.conversionRate}%</span>
                            </div>
                          </td>
                          <td>{agent.uniqueCustomers}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  );
};

export default CRMInsights;

