import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CCard, CCardHeader, CCardBody, CButton, CFormSelect, CCol, CRow, CBadge, CAlert, CProgress } from '@coreui/react';
import './AnimatedKPITrendChart.css';
import { cilMediaPlay, cilMediaPause, cilReload, cilChartLine, cilArrowTop, cilArrowBottom, cilPeople, cilGroup } from '@coreui/icons';
import CIcon from '@coreui/icons-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Main primary color (same as Overview)
const PRIMARY_COLOR = '#321fdb';
const PRIMARY_COLOR_SOFT = '#e4e9fb';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);
  
const AnimatedKPITrendChart = ({
  leaderboardStats = [],
  dateRange = {},
  workingDays = 22,
  filteredVisitsData = [],
  filteredFormsData = [],
  filteredCrmData = [],
  assigneeEmailToName = {},
  assigneeNameToEmail = {}
}) => {
  const [selectedUsers, setSelectedUsers] = useState([
    { value: 'Mohamed Shaaban', label: 'Mohamed Shaaban', color: PRIMARY_COLOR },
    { value: 'Moamen', label: 'Moamen', color: PRIMARY_COLOR }
  ]);
  const [selectedKPIs, setSelectedKPIs] = useState(['visits']); // Default to visits
  const [isPlaying, setIsPlaying] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [showAnimation, setShowAnimation] = useState(false);
  const animationRef = useRef(null);
  const canvasRef = useRef(null);

  // Available KPIs
  const kpiOptions = [
    { value: 'gmv', label: 'GMV (Sales)', key: 'totalSales', axis: 'left' },
    { value: 'visits', label: 'Visits', key: 'totalVisits', axis: 'left' },
    { value: 'quotations', label: 'Quotations', key: 'quotationsCount', axis: 'right' },
    { value: 'calls', label: 'Calls', key: 'totalTickets', axis: 'right' },
    { value: 'reachability', label: 'Reachability %', key: 'reachability', axis: 'right' }
  ];

  // Available users from leaderboard stats
  const availableUsers = useMemo(() => {
    const kpiKey = kpiOptions.find(kpi => kpi.value === selectedKPIs[0])?.key;

    // Debug logging
    console.debug('[AnimatedKPITrendChart] Debug info:', {
      leaderboardStats: leaderboardStats.length,
      selectedKPIs,
      kpiKey,
      sampleStats: leaderboardStats.slice(0, 2).map(stat => ({
        user: stat.user,
        [kpiKey]: stat[kpiKey],
        totalSales: stat.totalSales,
        totalVisits: stat.totalVisits
      }))
    });

    const filteredStats = leaderboardStats.filter(stat => {
      if (!stat.user) return false;
      if (kpiKey && stat[kpiKey] !== undefined && stat[kpiKey] > 0) return true;
      return true;
    });

    // All users, always use the primary color
    return filteredStats.map(stat => ({
      value: stat.user,
      label: stat.user,
      email: stat.email,
      color: PRIMARY_COLOR
    }));
  }, [leaderboardStats, selectedKPIs]);

  // Always use the main primary color for all users
  function getRandomColor() {
    return PRIMARY_COLOR;
  }

  // Get actual daily data for a user and KPI using the same logic as other components
  function getActualDailyData(userName, selectedKPI, days) {
    const dailyData = new Array(days.length).fill(0);

    // Use the EXACT same normalizeAssignee logic as Overview component
    const normalizeAssignee = (val) => {
      if (!val) return '';
      const v = val.trim();
      if (assigneeEmailToName && assigneeEmailToName[v.toLowerCase()]) return assigneeEmailToName[v.toLowerCase()];
      if (assigneeNameToEmail && assigneeNameToEmail[v]) return v;
      if (assigneeNameToEmail) {
        const found = Object.keys(assigneeNameToEmail).find(k => k.toLowerCase() === v.toLowerCase());
        if (found) return found;
      }
      return v;
    };

    // Helper function to parse dates (same as Overview component)
    const parseDate = (dateStr) => {
      if (!dateStr) return null;
      let dateObj = null;
      if (typeof dateStr === 'string' && dateStr.includes('/')) {
        dateObj = parseCustomDate(dateStr);
      }
      if (!dateObj || isNaN(dateObj.getTime())) {
        dateObj = new Date(dateStr);
      }
      return dateObj && !isNaN(dateObj.getTime()) ? dateObj : null;
    };

    // Custom date parser (same as Overview component)
    const parseCustomDate = (str) => {
      if (!str) return null;
      const parts = str.split(/[/\s:]+/);
      if (parts.length < 3) return null;
      const [d, m, y, h = 0, min = 0, s = 0] = parts;
      return new Date(y, m - 1, d, h, min, s);
    };

    // Helper function to check if date matches a day
    const isDateInDay = (date, targetDay) => {
      if (!date || isNaN(date.getTime())) return false;
      return date.toISOString().slice(0, 10) === targetDay.toISOString().slice(0, 10);
    };

    // Data collection logic as fetchDataFromSheets
    if (selectedKPI === 'visits') {
      filteredVisitsData.forEach(visit => {
        const assignee = normalizeAssignee(visit['Assignee']);
        if (assignee === userName) {
          const visitDate = parseDate(visit['timestamp'] || visit['Timestamp'] || visit['Date']);
          if (visitDate) {
            const dayIndex = days.findIndex(day => isDateInDay(visitDate, day));
            if (dayIndex !== -1) {
              dailyData[dayIndex]++;
            }
          }
        }
      });
    } else if (selectedKPI === 'gmv') {
      filteredFormsData.forEach(form => {
        const assignee = normalizeAssignee(form['Issuer']);
        if (assignee === userName) {
          const formDate = parseDate(form['Date']);
          if (formDate) {
            const dayIndex = days.findIndex(day => isDateInDay(formDate, day));
            if (dayIndex !== -1) {
              const amount = parseFloat((form['Total Amount'] || 0).toString().replace(/,/g, '')) || 0;
              dailyData[dayIndex] += amount;
            }
          }
        }
      });
    } else if (selectedKPI === 'calls') {
      filteredCrmData.forEach(call => {
        const assignee = normalizeAssignee(call['Admin User']);
        if (assignee === userName) {
          const callDate = parseDate(call['timestamp'] || call['Timestamp'] || call['Date']);
          if (callDate) {
            const dayIndex = days.findIndex(day => isDateInDay(callDate, day));
            if (dayIndex !== -1) {
              dailyData[dayIndex]++;
            }
          }
        }
      });
    } else if (selectedKPI === 'quotations') {
      filteredCrmData.forEach(quotation => {
        const assignee = normalizeAssignee(quotation['Admin User']);
        if (assignee === userName) {
          const quotationType = quotation['Call Reason'] || quotation['Call Outcome'] || '';
          if (quotationType.toString().toLowerCase().includes('quotation')) {
            const quotationDate = parseDate(quotation['timestamp'] || quotation['Timestamp'] || quotation['Date']);
            if (quotationDate) {
              const dayIndex = days.findIndex(day => isDateInDay(quotationDate, day));
              if (dayIndex !== -1) {
                dailyData[dayIndex]++;
              }
            }
          }
        }
      });
    }

    return dailyData;
  }

  // Generate realistic time series data based on actual performance patterns
  const timeSeriesData = useMemo(() => {
    if (!dateRange.start || !dateRange.end || selectedUsers.length === 0) {
      return { chartData: null, labels: [], datasets: [] };
    }

    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);

    const days = [];
    const current = new Date(start);
    while (current <= end) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    const allDatasets = [];

    selectedKPIs.forEach((selectedKPI, kpiIndex) => {
      const kpiKey = kpiOptions.find(kpi => kpi.value === selectedKPI)?.key;
      const kpiConfig = kpiOptions.find(kpi => kpi.value === selectedKPI);

      if (!kpiKey || !kpiConfig) return;

      selectedUsers.forEach((user, userIndex) => {
        const userDailyData = getActualDailyData(user.value, selectedKPI, days);

        let cumulativeValue = 0;
        const dataPoints = days.map((date, index) => {
          const dailyValue = userDailyData[index] || 0;
          cumulativeValue += dailyValue;

          return {
            x: index,
            y: Math.round(cumulativeValue)
          };
        });

        // Force all series to use the main color and soft variant for background
        allDatasets.push({
          label: `${user.value} - ${kpiConfig.label}`,
          data: dataPoints,
          borderColor: PRIMARY_COLOR,
          backgroundColor: PRIMARY_COLOR_SOFT,
          borderWidth: 3,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: PRIMARY_COLOR,
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          fill: false,
          tension: 0.4,
          spanGaps: false,
          yAxisID: kpiConfig.axis
        });
      });
    });

    const datasets = allDatasets;

    const labels = days.map(date => {
      const day = date.getDate();
      const month = date.getMonth() + 1;
      return `${day}/${month}`;
    });

    return {
      chartData: {
        labels,
        datasets
      },
      labels,
      datasets
    };
  }, [
    selectedUsers,
    selectedKPIs,
    dateRange,
    leaderboardStats,
    workingDays,
    filteredVisitsData,
    filteredFormsData,
    filteredCrmData,
    assigneeEmailToName,
    assigneeNameToEmail
  ]);

  // Animation controls
  const startAnimation = () => {
    setIsPlaying(true);
    setShowAnimation(true);
    setAnimationProgress(0);
  };

  const pauseAnimation = () => {
    setIsPlaying(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };

  const resetAnimation = () => {
    setIsPlaying(false);
    setShowAnimation(false);
    setAnimationProgress(0);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };

  // Animation loop
  useEffect(() => {
    if (isPlaying && animationProgress < 1) {
      animationRef.current = requestAnimationFrame(() => {
        setAnimationProgress(prev => {
          const newProgress = prev + 0.0016; // 80% slower (0.008 * 0.2)
          if (newProgress >= 1) {
            setIsPlaying(false);
            return 1;
          }
          return newProgress;
        });
      });
    }
  }, [isPlaying, animationProgress]);

  // Chart configuration
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false // We'll use our custom legend
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#fff',
        borderWidth: 1,
        callbacks: {
          title: function (context) {
            return `Date: ${context[0].label}`;
          },
          label: function (context) {
            const user = context.dataset.label;
            const value = context.parsed.y;
            return `${user}: ${value.toLocaleString()}`;
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        offset: true,
        title: {
          display: true,
          text: 'Date',
          font: {
            size: 14,
            weight: 'bold'
          }
        },
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        type: 'category',
        ticks: {
          callback: function (value, index, values) {
            const labels = timeSeriesData.labels;
            if (labels && index >= 0 && index < labels.length) {
              return labels[index];
            }
            return '';
          },
          maxTicksLimit: timeSeriesData.labels ? timeSeriesData.labels.length : 10,
          stepSize: 1,
          autoSkip: false,
          maxRotation: 45
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        title: {
          display: true,
          text: selectedKPIs.length > 0
            ? kpiOptions.find(kpi => kpi.value === selectedKPIs[0])?.label || 'Value'
            : 'Value',
          font: {
            size: 14,
            weight: 'bold'
          }
        },
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        ticks: {
          callback: function (value) {
            return value.toLocaleString();
          }
        }
      },
      y1: {
        type: 'linear',
        display: selectedKPIs.length > 1,
        position: 'right',
        beginAtZero: true,
        title: {
          display: selectedKPIs.length > 1,
          text: selectedKPIs.length > 1
            ? kpiOptions.find(kpi => kpi.value === selectedKPIs[1])?.label || 'Value'
            : '',
          font: {
            size: 14,
            weight: 'bold'
          }
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          callback: function (value) {
            return value.toLocaleString();
          }
        }
      }
    },
    animation: {
      duration: showAnimation ? 0 : 1000,
      easing: 'easeInOutQuart'
    },
    elements: {
      point: {
        radius: showAnimation ? 0 : 6,
        hoverRadius: 8
      },
      line: {
        tension: 0.4
      }
    }
  };

  // Animated chart data
  const animatedChartData = useMemo(() => {
    if (!timeSeriesData.chartData) return null;

    const animatedData = { ...timeSeriesData.chartData };

    if (showAnimation && timeSeriesData.datasets.length > 0) {
      const maxPoints = Math.max(...timeSeriesData.datasets.map(ds => ds.data.length));
      const animatedPointCount = Math.floor(animationProgress * maxPoints);

      animatedData.datasets = timeSeriesData.datasets.map(dataset => ({
        ...dataset,
        data: dataset.data.slice(0, animatedPointCount),
        pointRadius: 8,
        pointHoverRadius: 10,
        pointBackgroundColor: PRIMARY_COLOR,
        pointBorderColor: '#ffffff',
        pointBorderWidth: 3,
        borderColor: PRIMARY_COLOR,
        backgroundColor: PRIMARY_COLOR_SOFT
      }));
    }

    // Always use main color in legend (not per-user)
    if (!showAnimation && animatedData && animatedData.datasets) {
      animatedData.datasets = animatedData.datasets.map(dataset => ({
        ...dataset,
        borderColor: PRIMARY_COLOR,
        backgroundColor: PRIMARY_COLOR_SOFT,
        pointBackgroundColor: PRIMARY_COLOR
      }));
    }

    return animatedData;
  }, [timeSeriesData, animationProgress, showAnimation]);

  // Handle user selection
  const toggleUser = (user) => {
    setSelectedUsers(prev => {
      const exists = prev.find(u => u.value === user.value);
      if (exists) {
        return prev.filter(u => u.value !== user.value);
      } else {
        return [...prev, user];
      }
    });
  };

  return (
    <CCard className="mb-4 shadow-sm">
      <CCardHeader className="bg-primary text-white">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            <CIcon icon={cilChartLine} className="me-2" />
            <strong>Animated KPI Trend Chart</strong>
          </div>
          <div className="d-flex gap-2">
            <CButton
              color={isPlaying ? "danger" : "success"}
              size="sm"
              onClick={isPlaying ? pauseAnimation : startAnimation}
              disabled={selectedUsers.length === 0}
            >
              <CIcon icon={isPlaying ? cilMediaPause : cilMediaPlay} className="me-1" />
              {isPlaying ? 'Pause' : 'Play'}
            </CButton>
            <CButton
              color="secondary"
              size="sm"
              onClick={resetAnimation}
            >
              <CIcon icon={cilReload} className="me-1" />
              Reset
            </CButton>
          </div>
        </div>
      </CCardHeader>
      <CCardBody>
        {/* Controls */}
        <CRow className="mb-4">
          <CCol md={6}>
            <label className="form-label fw-bold">📊 Select KPIs to Track (Max 2):</label>
            <div className="d-flex flex-wrap gap-2">
              {kpiOptions.map(option => {
                const isSelected = selectedKPIs.includes(option.value);
                const canSelect = selectedKPIs.length < 2 || isSelected;
                // Always use PRIMARY_COLOR for selected background/border; gray for outline
                return (
                  <CButton
                    key={option.value}
                    color={isSelected ? "primary" : "outline-secondary"}
                    size="sm"
                    onClick={() => {
                      if (isSelected) {
                        setSelectedKPIs(prev => prev.filter(kpi => kpi !== option.value));
                      } else if (canSelect) {
                        setSelectedKPIs(prev => [...prev, option.value]);
                      }
                    }}
                    disabled={!canSelect && !isSelected}
                    className="d-flex align-items-center gap-1"
                    style={{
                      backgroundColor: isSelected ? PRIMARY_COLOR : undefined,
                      borderColor: isSelected ? PRIMARY_COLOR : undefined,
                      color: isSelected ? "#fff" : undefined
                    }}
                  >
                    {isSelected && '✓ '}
                    {option.label}
                    {isSelected && (
                      <small className="ms-1">
                        ({option.axis === 'left' ? 'Left' : 'Right'} Axis)
                      </small>
                    )}
                  </CButton>
                );
              })}
            </div>
            {selectedKPIs.length === 0 && (
              <CAlert color="warning" className="py-2 px-3 mb-0 mt-2">
                <small>Please select at least one KPI to track.</small>
              </CAlert>
            )}
          </CCol>
          <CCol md={6}>
            <label className="form-label fw-bold">👥 Selected Users ({selectedUsers.length}):</label>
            <div className="d-flex flex-wrap gap-2">
              {selectedUsers.length === 0 ? (
                <CAlert color="info" className="py-2 px-3 mb-0">
                  <small>No users selected. Choose users below to start tracking.</small>
                </CAlert>
              ) : (
                selectedUsers.map(user => (
                  <CBadge
                    key={user.value}
                    color="primary"
                    className="px-3 py-2"
                    style={{
                      backgroundColor: PRIMARY_COLOR,
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '500',
                      border: '2px solid white',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                    onClick={() => toggleUser(user)}
                  >
                    {user.label} ×
                  </CBadge>
                ))
              )}
            </div>
          </CCol>
        </CRow>

        {/* User Selection */}
        <div className="mb-4">
          <label className="form-label fw-bold">👤 Available Users ({availableUsers.length}):</label>
          {availableUsers.length === 0 ? (
            <CAlert color="warning" className="py-3">
              <strong>No users available!</strong> Make sure you have selected a date range and that users have data for the selected KPI.
            </CAlert>
          ) : (
            <div className="d-flex flex-wrap gap-2">
              {availableUsers.map(user => {
                const isSelected = selectedUsers.find(u => u.value === user.value);
                return (
                  <CButton
                    key={user.value}
                    color={isSelected ? "primary" : "outline-primary"}
                    size="sm"
                    className="px-3 py-2"
                    onClick={() => toggleUser(user)}
                    style={{
                      backgroundColor: isSelected ? PRIMARY_COLOR : 'white',
                      borderColor: PRIMARY_COLOR,
                      color: isSelected ? 'white' : PRIMARY_COLOR,
                      fontWeight: '500',
                      boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.15)' : '0 1px 3px rgba(0,0,0,0.1)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {isSelected && '✓ '}{user.label}
                  </CButton>
                );
              })}
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="chart-container" style={{
          position: 'relative',
          height: '500px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e9ecef',
          padding: '20px'
        }}>
          {selectedUsers.length === 0 ? (
            <div className="d-flex align-items-center justify-content-center h-100">
              <div className="text-center text-muted">
                <CIcon icon={cilChartLine} size="3xl" className="mb-3" />
                <h5>No Users Selected</h5>
                <p>Please select users from the list above to view the animated trend chart.</p>
              </div>
            </div>
          ) : !timeSeriesData.chartData ? (
            <div className="d-flex align-items-center justify-content-center h-100">
              <div className="text-center text-muted">
                <CIcon icon={cilChartLine} size="3xl" className="mb-3" />
                <h5>No Data Available</h5>
                <p>Please select a date range to view performance trends.</p>
              </div>
            </div>
          ) : (
            <div style={{ position: 'relative', height: '100%' }}>
              <Line
                data={animatedChartData}
                options={chartOptions}
              />

              {/* Performance Insights */}
              {timeSeriesData.datasets.length > 0 && (
                <div className="position-absolute" style={{
                  top: '10px',
                  right: '10px',
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  padding: '10px',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                  <div className="d-flex flex-column gap-2">
                    {timeSeriesData.datasets.map((dataset, index) => {
                      const firstValue = dataset.data[0]?.y || 0;
                      const lastValue = dataset.data[dataset.data.length - 1]?.y || 0;
                      const growth = lastValue - firstValue;
                      const growthPercent = firstValue > 0 ? ((growth / firstValue) * 100) : 0;

                      return (
                        <div key={dataset.label} className="d-flex align-items-center gap-2">
                          <div
                            style={{
                              width: '12px',
                              height: '12px',
                              backgroundColor: PRIMARY_COLOR,
                              borderRadius: '50%'
                            }}
                          />
                          <span className="fw-medium" style={{ fontSize: '12px' }}>{dataset.label}</span>
                          <div className="d-flex align-items-center">
                            {growth >= 0 ? (
                              <CIcon icon={cilArrowTop} className="text-success" size="sm" />
                            ) : (
                              <CIcon icon={cilArrowBottom} className="text-danger" size="sm" />
                            )}
                            <span className={`fw-bold ${growth >= 0 ? 'text-success' : 'text-danger'}`} style={{ fontSize: '11px' }}>
                              {growthPercent > 0 ? '+' : ''}{growthPercent.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Enhanced Performance Summary & Insights */}
        {timeSeriesData.datasets && timeSeriesData.datasets.length > 0 && (
          <div className="mt-4">
            <CRow>
              <CCol md={6}>
                <div className="p-4" style={{
                  backgroundColor: '#f8f9fa',
                  borderRadius: '12px',
                  border: '1px solid #e9ecef',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}>
                  <h6 className="mb-4 fw-bold d-flex align-items-center gap-2">
                    <CIcon icon={cilChartLine} className="text-primary" />
                    📊 Performance Summary
                  </h6>
                  <div className="d-flex flex-column gap-3">
                    {timeSeriesData.datasets.map((dataset, index) => {
                      // Calculate daily averages correctly - get actual daily values, not cumulative
                      const dailyValues = [];
                      for (let i = 0; i < dataset.data.length; i++) {
                        if (i === 0) {
                          dailyValues.push(dataset.data[i].y);
                        } else {
                          dailyValues.push(dataset.data[i].y - dataset.data[i - 1].y);
                        }
                      }
                      const dailyAvg = dailyValues.reduce((sum, val) => sum + val, 0) / dailyValues.length;

                      // Calculate growth based on daily performance trend, not cumulative values
                      const firstHalf = dailyValues.slice(0, Math.ceil(dailyValues.length / 2));
                      const secondHalf = dailyValues.slice(Math.floor(dailyValues.length / 2));
                      const firstHalfAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
                      const secondHalfAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
                      const growthPercent = firstHalfAvg > 0 ? ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100 : 0;

                      const maxValue = Math.max(...dataset.data.map(d => d.y));
                      const minValue = Math.min(...dataset.data.map(d => d.y));

                      // Consistency: how consistent are the daily values (lower standard deviation = more consistent)
                      const dailyVariance = dailyValues.reduce((sum, val) => sum + Math.pow(val - dailyAvg, 2), 0) / dailyValues.length;
                      const dailyStdDev = Math.sqrt(dailyVariance);
                      const consistency = dailyAvg > 0 ? Math.max(0, 100 - (dailyStdDev / dailyAvg) * 100) : 0;

                      return (
                        <div key={dataset.label} className="p-3" style={{
                          backgroundColor: 'white',
                          borderRadius: '8px',
                          border: '1px solid #e9ecef'
                        }}>
                          <div className="d-flex align-items-center gap-2 mb-3">
                            <div
                              style={{
                                width: '20px',
                                height: '20px',
                                backgroundColor: PRIMARY_COLOR,
                                borderRadius: '50%',
                                border: '2px solid white',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                              }}
                            />
                            <span className="fw-bold text-dark" style={{ fontSize: '16px' }}>{dataset.label}</span>
                          </div>

                          <div className="row g-3">
                            <div className="col-6">
                              <div className="text-center p-2" style={{ backgroundColor: PRIMARY_COLOR_SOFT, borderRadius: '6px' }}>
                                <div className="fw-bold text-primary" style={{ fontSize: '18px' }}>{dataset.data[dataset.data.length - 1]?.y || 0}</div>
                                <div className="text-muted" style={{ fontSize: '12px' }}>Current Total</div>
                              </div>
                            </div>
                            <div className="col-6">
                              <div className="text-center p-2" style={{ backgroundColor: '#f3e5f5', borderRadius: '6px' }}>
                                <div className="fw-bold text-info" style={{ fontSize: '18px' }}>{dailyAvg.toFixed(1)}</div>
                                <div className="text-muted" style={{ fontSize: '12px' }}>Daily Average</div>
                              </div>
                            </div>
                            <div className="col-6">
                              <div className="text-center p-2"
                                style={{
                                  backgroundColor: growthPercent >= 0 ? '#e8f5e8' : '#ffebee',
                                  borderRadius: '6px'
                                }}>
                                <div className={`fw-bold ${growthPercent >= 0 ? 'text-success' : 'text-danger'}`} style={{ fontSize: '18px' }}>
                                  {growthPercent >= 0 ? '+' : ''}{growthPercent.toFixed(1)}%
                                </div>
                                <div className="text-muted" style={{ fontSize: '12px' }}>Growth Rate</div>
                              </div>
                            </div>
                            <div className="col-6">
                              <div className="text-center p-2" style={{ backgroundColor: '#fff3e0', borderRadius: '6px' }}>
                                <div className="fw-bold text-warning" style={{ fontSize: '18px' }}>{consistency.toFixed(0)}%</div>
                                <div className="text-muted" style={{ fontSize: '12px' }}>Consistency</div>
                                <div className="text-muted" style={{ fontSize: '10px' }}>(Daily variation)</div>
                              </div>
                            </div>
                          </div>

                          <div className="mt-3">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <small className="text-muted">Performance Range</small>
                              <small className="text-muted">{minValue.toLocaleString()} - {maxValue.toLocaleString()}</small>
                            </div>
                            <div className="progress" style={{ height: '6px' }}>
                              <div
                                className="progress-bar"
                                style={{
                                  width: `${consistency}%`,
                                  backgroundColor: PRIMARY_COLOR,
                                  borderRadius: '3px'
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CCol>
              <CCol md={6}>
                <div className="p-4" style={{
                  backgroundColor: '#f8f9fa',
                  borderRadius: '12px',
                  border: '1px solid #e9ecef',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}>
                  <h6 className="mb-4 fw-bold d-flex align-items-center gap-2">
                    <CIcon icon={cilPeople} className="text-danger" />
                    🎯 Sales Insights & Recommendations
                  </h6>
                  <div className="d-flex flex-column gap-3">
                    {(() => {
                      const insights = [];
                      const datasets = timeSeriesData.datasets;

                      if (datasets.length > 1) {
                        // Find best and worst performers
                        const performers = datasets.map(dataset => {
                          // Calculate daily averages correctly - get actual daily values, not cumulative
                          const dailyValues = [];
                          for (let i = 0; i < dataset.data.length; i++) {
                            if (i === 0) {
                              dailyValues.push(dataset.data[i].y);
                            } else {
                              dailyValues.push(dataset.data[i].y - dataset.data[i - 1].y);
                            }
                          }
                          const dailyAvg = dailyValues.reduce((sum, val) => sum + val, 0) / dailyValues.length;

                          // Calculate growth based on daily performance trend, not cumulative values
                          const firstHalf = dailyValues.slice(0, Math.ceil(dailyValues.length / 2));
                          const secondHalf = dailyValues.slice(Math.floor(dailyValues.length / 2));
                          const firstHalfAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
                          const secondHalfAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
                          const growthPercent = firstHalfAvg > 0 ? ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100 : 0;

                          const maxValue = Math.max(...dataset.data.map(d => d.y));

                          // Consistency: how consistent are the daily values (lower standard deviation = more consistent)
                          const dailyVariance = dailyValues.reduce((sum, val) => sum + Math.pow(val - dailyAvg, 2), 0) / dailyValues.length;
                          const dailyStdDev = Math.sqrt(dailyVariance);
                          const consistency = dailyAvg > 0 ? Math.max(0, 100 - (dailyStdDev / dailyAvg) * 100) : 0;

                          return { ...dataset, growthPercent, dailyAvg, consistency };
                        }).sort((a, b) => b.growthPercent - a.growthPercent);

                        const best = performers[0];
                        const worst = performers[performers.length - 1];

                        // Best Performer Insight
                        insights.push(
                          <div key="best" className="p-3" style={{
                            backgroundColor: 'white',
                            borderRadius: '8px',
                            border: '1px solid #e8f5e8'
                          }}>
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <CIcon icon={cilArrowTop} className="text-success" size="lg" />
                              <span className="fw-bold text-success">🏆 Top Performer</span>
                            </div>
                            <div className="mb-2">
                              <strong>{best.label}</strong> - {best.growthPercent.toFixed(1)}% growth
                            </div>
                            <div className="text-muted" style={{ fontSize: '13px' }}>
                              • Daily average: {best.dailyAvg.toFixed(1)} visits<br />
                              • Consistency: {best.consistency.toFixed(0)}% (lower = more consistent)<br />
                              • <strong>Recommendation:</strong> Share best practices with team
                            </div>
                          </div>
                        );

                        // Needs Improvement Insight
                        if (performers.length > 1) {
                          insights.push(
                            <div key="worst" className="p-3" style={{
                              backgroundColor: 'white',
                              borderRadius: '8px',
                              border: '1px solid #ffebee'
                            }}>
                              <div className="d-flex align-items-center gap-2 mb-2">
                                <CIcon icon={cilArrowBottom} className="text-danger" size="lg" />
                                <span className="fw-bold text-danger">📈 Needs Focus</span>
                              </div>
                              <div className="mb-2">
                                <strong>{worst.label}</strong> - {worst.growthPercent.toFixed(1)}% growth
                              </div>
                              <div className="text-muted" style={{ fontSize: '13px' }}>
                                • Daily average: {worst.dailyAvg.toFixed(1)} visits<br />
                                • Consistency: {worst.consistency.toFixed(0)}% (lower = more consistent)<br />
                                • <strong>Action Plan:</strong> {worst.consistency < 50 ? 'Focus on consistency' : 'Increase daily activity'}
                              </div>
                            </div>
                          );
                        }

                        // Team Performance Insight
                        const teamAvg = performers.reduce((sum, p) => sum + p.dailyAvg, 0) / performers.length;
                        const teamGrowth = performers.reduce((sum, p) => sum + p.growthPercent, 0) / performers.length;

                        insights.push(
                          <div key="team" className="p-3" style={{
                            backgroundColor: 'white',
                            borderRadius: '8px',
                            border: '1px solid #e3f2fd'
                          }}>
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <CIcon icon={cilGroup} className="text-info" size="lg" />
                              <span className="fw-bold text-info">👥 Team Overview</span>
                            </div>
                            <div className="text-muted" style={{ fontSize: '13px' }}>
                              • Team average: {teamAvg.toFixed(1)} visits/day<br />
                              • Team growth: {teamGrowth.toFixed(1)}%<br />
                              • <strong>Goal:</strong> {teamGrowth > 0 ? 'Maintain momentum' : 'Focus on growth strategies'}
                            </div>
                          </div>
                        );
                      }

                      return insights;
                    })()}
                  </div>
                </div>
              </CCol>
            </CRow>
          </div>
        )}

      </CCardBody>
    </CCard>
  );
};

export default AnimatedKPITrendChart;
