import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import CIcon from '@coreui/icons-react';
import {
  cilCalendar,
  cilChevronBottom,
  cilReload,
  cilPeople,
  cilLocationPin,
  cilWarning,
  cilMap,
  cilArrowRight,
  cilCheckAlt,
} from '@coreui/icons';

import { useSchedulerData } from '../../hooks/useSchedulerData';
import {
  performKMeansClustering,
  autoAssignCustomersToAgents,
  generateWeeklySchedule,
  exportScheduleToCSV,
  exportScheduleToGoogleSheets,
  calculateScheduleStats,
  calculateAssignmentStats,
  filterCustomersByAssignee,
  getUniqueAssignees,
  getGradeDistribution,
  optimizeScheduleByDistance,
  sortCustomersByDistance,
} from '../../utils/visitSchedulingUtils';
import { saveSchedules } from '../../services/scheduleService';
import { COMPANY_LOCATION } from '../../config/companyConfig';
import './VisitScheduler.scss';
import MiniRoutePopup from '../../components/MiniRoutePopup';

const VisitScheduler = () => {
  const navigate = useNavigate();
  const { customers, loading, error: dataError } = useSchedulerData();

  // UI States
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [districtFilters, setDistrictFilters] = useState(new Set());
  const [schedule, setSchedule] = useState(null);
  const [autoAssignments, setAutoAssignments] = useState(null);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [scheduleMode, setScheduleMode] = useState('original'); // 'original' or 'auto-assigned'
  const [preview, setPreview] = useState(null);
  const [activeTab, setActiveTab] = useState('schedule'); // 'schedule' or 'monitoring'

  // Get unique assignees from customers
  const assigneeList = useMemo(() => getUniqueAssignees(customers), [customers]);

  // Route popup states
  const [routePopupOpen, setRoutePopupOpen] = useState(false);
  const [routePopupPoints, setRoutePopupPoints] = useState([]);
  const [routePopupMeta, setRoutePopupMeta] = useState({});

  // Get customers for selected assignee(s) and district filters
  const districtList = useMemo(() => {
    const s = new Set();
    (customers || []).forEach((c) => {
      if (c.District) s.add(c.District);
    });
    return Array.from(s).sort();
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    let list = customers || [];

    // 🔴 FILTER: Only Riyadh customers
    list = list.filter((c) => {
      const lat = c.lat || c.Latitude;
      const lng = c.lng || c.Longitude;
      return lat && lng && lat >= 24.4 && lat <= 25.0 && lng >= 46.4 && lng <= 47.0;
    });

    // Filter by assignees (multi-select). If none selected, show all customers
    if (selectedAssignees && selectedAssignees.length > 0) {
      const sel = new Set(selectedAssignees);
      list = list.filter((c) => sel.has(c.Assignee));
    }

    // Filter by districts (if any are checked we include only checked ones)
    if (districtFilters && districtFilters.size > 0) {
      list = list.filter((c) => districtFilters.has(c.District));
    }

    return list;
  }, [customers, selectedAssignees, districtFilters]);

  // Grade distribution for selected customers
  const gradeDistribution = useMemo(() => getGradeDistribution(filteredCustomers), [
    filteredCustomers,
  ]);

  // Auto-assign customers to selected assignees (no sub-agents needed)
  const handleAutoAssign = useCallback(() => {
    if (filteredCustomers.length === 0) {
      setError('No customers selected');
      return;
    }

    if (selectedAssignees.length === 0) {
      setError('Please select at least one assignee');
      return;
    }

    try {
      // Just use the selected assignees - no sub-division needed
      const assigned = filteredCustomers.map(c => ({
        ...c,
        Assignee: c.Assignee, // keep original assignee
      }));
      setAutoAssignments(assigned);
      setError('');
    } catch (err) {
      setError('Error assigning customers: ' + err.message);
    }
  }, [filteredCustomers, selectedAssignees]);

  // Generate weekly schedule (now ASYNC with ORS/OSRM driving routes)
  const handleGenerateSchedule = useCallback(
    async (mode = 'original') => {
      if (filteredCustomers.length === 0) {
        setError('No customers to schedule');
        return;
      }

      try {
        setError(''); // Clear errors
        let dataToSchedule = filteredCustomers;

        if (mode === 'auto-assigned' && autoAssignments) {
          dataToSchedule = autoAssignments;
        }

        // Pass startDate so schedule contains actual dates (YYYY-MM-DD)
        // Enforce max 15 visits per date
        const generated = await generateWeeklySchedule(dataToSchedule, 'Assignee', startDate, 15);
        
        // 🗺️ Optimize each day's route by distance from HQ (closest first strategy)
        const optimized = optimizeScheduleByDistance(generated);
        
        setSchedule(optimized);
        setScheduleMode(mode);
        setPreview(null);

        // 💾 AUTO-SAVE: Convert schedule to flat array and save to Google Sheets
        try {
          console.log('Auto-saving schedules to Google Sheets...');
          const schedulesToSave = [];
          
          Object.keys(optimized).forEach(rep => {
            Object.keys(optimized[rep]).forEach(dateKey => {
              const dayVisits = optimized[rep][dateKey];
              dayVisits.forEach((visit, visitOrder) => {
                schedulesToSave.push({
                  scheduleDate: dateKey, // YYYY-MM-DD format
                  assignee: rep,
                  customerId: visit.CustomerID || visit.id || '',
                  customerName: visit.CustomerName || visit.name || '',
                  district: visit.District || visit.district || '',
                  grade: visit.Grade || visit.grade || '',
                  visitOrder: visitOrder + 1,
                  latitude: visit.Latitude || visit.lat || '',
                  longitude: visit.Longitude || visit.lng || ''
                });
              });
            });
          });

          if (schedulesToSave.length > 0) {
            console.log(`Saving ${schedulesToSave.length} schedules...`);
            const result = await saveSchedules(schedulesToSave);
            console.log('✅ Schedules saved successfully:', result);
            setError(`✅ Schedule generated and saved! (${result.addedCount} visits saved to Schedules sheet)`);
          }
        } catch (saveErr) {
          console.error('⚠️ Failed to auto-save schedules:', saveErr);
          setError(`⚠️ Schedule generated but failed to save: ${saveErr.message}`);
        }
      } catch (err) {
        setError('Error generating schedule: ' + err.message);
      }
    },
    [filteredCustomers, autoAssignments, startDate]
  );

  // Preview counts: total, days needed, avg per day (max 15/day)
  const handlePreview = useCallback(() => {
    const total = (filteredCustomers || []).length;
    if (total === 0) {
      setPreview(null);
      setError('No customers to preview');
      return;
    }
    const maxPerDay = 15;
    const daysNeeded = Math.max(1, Math.ceil(total / maxPerDay));
    const avg = (total / daysNeeded).toFixed(2);
    setPreview({ total, daysNeeded, avg, maxPerDay });
    setError('');
  }, [filteredCustomers]);

  // Statistics
  const stats = useMemo(() => {
    if (!schedule) return null;
    return calculateScheduleStats(schedule);
  }, [schedule]);

  const autoAssignStats = useMemo(() => {
    if (!autoAssignments) return null;
    return calculateAssignmentStats(autoAssignments);
  }, [autoAssignments]);

  // Handle export
  const handleExport = useCallback(() => {
    if (!schedule) return;
    exportScheduleToCSV(schedule, startDate);
  }, [schedule, startDate]);

  // Handle Google Sheets export
  const handleExportToGoogleSheets = useCallback(async () => {
    if (!schedule) return;
    try {
      setError('');
      const success = await exportScheduleToGoogleSheets(schedule, startDate);
      if (success) {
        setError('✅ Schedule exported to Google Sheets successfully!');
      }
    } catch (err) {
      setError('❌ Failed to export to Google Sheets: ' + err.message);
    }
  }, [schedule, startDate]);

  // Reset all
  const handleReset = useCallback(() => {
    setSchedule(null);
    setAutoAssignments(null);
    setError('');
    setScheduleMode('original');
  }, []);

  // 🎯 Google Maps Route Integration
  const startGoogleMapsRoute = useCallback((rep, day, dayVisits) => {
    if (!dayVisits || dayVisits.length === 0) {
      alert('No valid coordinates found for this route');
      return;
    }

    // Build the route points with coordinates
    const routePoints = dayVisits
      .map((c) => {
        const lat = c.Latitude || c.lat || (c.CustomerLocation && String(c.CustomerLocation).split(',')[0]);
        const lng = c.Longitude || c.lng || (c.CustomerLocation && String(c.CustomerLocation).split(',')[1]);
        return {
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          name: c.CustomerName || c.name || 'Unknown',
        };
      })
      .filter((p) => !isNaN(p.lat) && !isNaN(p.lng));

    if (routePoints.length === 0) {
      alert('No valid coordinates found for this route');
      return;
    }

    // Build Google Maps URL with waypoints
    const startPoint = COMPANY_LOCATION;
    let mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${startPoint.lat},${startPoint.lng}`;

    // Add waypoints (all but the last point)
    if (routePoints.length > 1) {
      const waypoints = routePoints.slice(0, -1).map((p) => `${p.lat},${p.lng}`).join('|');
      mapsUrl += `&waypoints=${waypoints}`;
    }

    // Add destination (last point)
    const destination = routePoints[routePoints.length - 1];
    mapsUrl += `&destination=${destination.lat},${destination.lng}`;
    mapsUrl += '&travelmode=driving';

    // Open Google Maps in a new tab
    window.open(mapsUrl, '_blank');
  }, []);



  if (loading) {
    return (
      <div className="visit-scheduler-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading customer data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="visit-scheduler-container">
      <div className="scheduler-card header-card">
        <div className="header-content">
          <h1 className="scheduler-title">
            <CIcon icon={cilCalendar} size="lg" className="title-icon" />
            Smart Visit Scheduler
          </h1>
          <p className="scheduler-subtitle">Optimize team assignments and create weekly schedules</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tabs-navigation">
        <button
          className={`tab-btn ${activeTab === 'schedule' ? 'active' : ''}`}
          onClick={() => setActiveTab('schedule')}
        >
          <CIcon icon={cilCalendar} size="sm" className="me-2" />
          Schedule
        </button>
        <button
          className={`tab-btn ${activeTab === 'monitoring' ? 'active' : ''}`}
          onClick={() => setActiveTab('monitoring')}
        >
          <CIcon icon={cilMap} size="sm" className="me-2" />
          Monitoring Dashboard
        </button>
      </div>

      {dataError && (
        <div className="alert alert-error">
          <CIcon icon={cilWarning} size="sm" />
          <span>{dataError}</span>
        </div>
      )}

      <div className="scheduler-grid">
        {/* Left Panel: Configuration */}
        <div className="config-panel">
          <div className="scheduler-card">
            <h2 className="card-title">Configuration</h2>

            {/* Assignee Selection - Multi-select */}
            <div className="form-group">
              <label className="form-label">Select Team Members</label>
              <div className="assignee-checkboxes">
                {assigneeList.map((assignee) => (
                  <div key={assignee} className="checkbox-item">
                    <input
                      type="checkbox"
                      id={`assignee-${assignee}`}
                      checked={selectedAssignees.includes(assignee)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAssignees([...selectedAssignees, assignee]);
                        } else {
                          setSelectedAssignees(selectedAssignees.filter((a) => a !== assignee));
                        }
                      }}
                      className="form-checkbox"
                    />
                    <label htmlFor={`assignee-${assignee}`} className="checkbox-label">
                      {assignee}
                    </label>
                  </div>
                ))}
              </div>
              <div className="form-hint">
                Selected: <strong>{selectedAssignees.length}</strong> member(s) | 
                Total: <strong>{filteredCustomers.length}</strong> customers
              </div>
            </div>

            {/* Grade Distribution */}
            {filteredCustomers.length > 0 && (
              <div className="grade-distribution">
                <h3 className="grade-title">Customer Grades</h3>
                <div className="grade-grid">
                  {Object.entries(gradeDistribution).map(([grade, count]) => (
                    <div key={grade} className={`grade-item grade-${grade}`}>
                      <span className="grade-label">{grade}</span>
                      <span className="grade-count">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Start Date */}
            <div className="form-group">
              <label className="form-label">Schedule Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="form-input"
              />
            </div>

            {/* Action Buttons */}
            {filteredCustomers.length > 0 && (
              <div className="button-group">
                <button
                  onClick={handleAutoAssign}
                  className="btn btn-auto-assign"
                  disabled={loading}
                >
                  <CIcon icon={cilReload} size="sm" />
                  Auto-Assign
                </button>
                <button
                  onClick={handlePreview}
                  className="btn btn-preview"
                  disabled={loading}
                >
                  🔍 Preview
                </button>
                <button
                  onClick={() => handleGenerateSchedule('original')}
                  className="btn btn-schedule"
                  disabled={loading}
                >
                  <CIcon icon={cilCalendar} size="sm" />
                  Schedule (Current)
                </button>
                <button
                  onClick={() => handleGenerateSchedule('auto-assigned')}
                  className="btn btn-schedule-auto"
                  disabled={loading || !autoAssignments}
                >
                  <CIcon icon={cilCalendar} size="sm" />
                  Schedule (Auto)
                </button>
              </div>
            )}

            {/* Preview Summary */}
            {preview && (
              <div className="preview-summary">
                <div>Total Visits: <strong>{preview.total}</strong></div>
                <div>Days Needed (max {preview.maxPerDay}/day): <strong>{preview.daysNeeded}</strong></div>
                <div>Avg per Day: <strong>{preview.avg}</strong></div>
                <div className="preview-actions">
                  <button className="btn btn-confirm" onClick={() => handleGenerateSchedule('original')}>
                    ✅ Confirm & Run
                  </button>
                  {autoAssignments && (
                    <button className="btn btn-confirm-auto" onClick={() => handleGenerateSchedule('auto-assigned')}>
                      ✅ Confirm (Auto Assigned)
                    </button>
                  )}
                </div>
              </div>
            )}

            {schedule && (
              <button onClick={handleReset} className="btn btn-reset">
                <CIcon icon={cilReload} size="sm" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Right Panel: Results */}
        <div className="results-panel">
          {error && (
            <div className="alert alert-error">
              <CIcon icon={cilWarning} size="sm" />
              <span>{error}</span>
            </div>
          )}

          {/* Auto-Assignment Stats */}
          {autoAssignStats && (
            <div className="scheduler-card stats-card">
              <h2 className="card-title">
                <CIcon icon={cilReload} size="lg" className="title-icon" />
                Auto-Assignment Distribution
              </h2>
              <div className="agent-grid">
                {Object.keys(autoAssignStats)
                  .sort()
                  .map((agent) => (
                    <div key={agent} className="agent-card">
                      <div className="agent-name">{agent}</div>
                      <div className="agent-count">{autoAssignStats[agent].count}</div>
                      <div className="grade-mini">
                        {['A', 'B', 'C', 'D'].map((grade) => (
                          <div key={grade} className={`mini-grade grade-${grade}`}>
                            <span>{grade}</span>: {autoAssignStats[agent].grades[grade]}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Schedule Statistics */}
          {stats && (
            <div className="stats-grid">
              <div className="stat-item">
                <CIcon icon={cilPeople} size="xl" className="stat-icon users-icon" />
                <div className="stat-content">
                  <div className="stat-value">{stats.totalReps}</div>
                  <div className="stat-label">Team Members</div>
                </div>
              </div>
              <div className="stat-item">
                <CIcon icon={cilLocationPin} size="xl" className="stat-icon visits-icon" />
                <div className="stat-content">
                  <div className="stat-value">{stats.totalVisits}</div>
                  <div className="stat-label">Total Visits</div>
                </div>
              </div>
              <div className="stat-item">
                <CIcon icon={cilCalendar} size="xl" className="stat-icon avg-icon" />
                <div className="stat-content">
                  <div className="stat-value">{stats.avgPerRep}</div>
                  <div className="stat-label">Avg per Rep</div>
                </div>
              </div>
            </div>
          )}

          {/* Export Buttons */}
          {schedule && (
            <div className="export-buttons">
              <button onClick={handleExport} className="btn btn-export btn-full">
                📥 Export Schedule to CSV
              </button>
              <button onClick={handleExportToGoogleSheets} className="btn btn-export-sheets btn-full">
                📊 Export to Google Sheets (Scheduler Tab)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Schedule Display */}
      {schedule && (
        <div className="schedule-display">
          <div className="scheduler-card">
            <h2 className="card-title">Weekly Schedule</h2>
            <div className="mode-indicator">
              Mode: <strong>{scheduleMode === 'auto-assigned' ? 'Auto-Assigned' : 'Original'}</strong>
            </div>
          </div>

          {Object.keys(schedule).map((rep) => (
            <div key={rep} className="rep-schedule">
              <div className="scheduler-card rep-card">
                <h3 className="rep-title">
                  <CIcon icon={cilPeople} size="lg" className="rep-icon" />
                  {rep}
                </h3>

                <div className="days-grid">
                  {Object.keys(schedule[rep]).map((day) => (
                    <div key={day} className="day-column">
                      <div className="day-header">
                        <div className="day-name">{day}</div>
                        <div className="visit-count">{schedule[rep][day].length} visits</div>
                        <div className="day-buttons">
                          <button
                            className="btn btn-view-route"
                            onClick={() => {
                              const list = schedule[rep][day].map((c) => {
                                // resolve lat/lng safely
                                const lat = c.Latitude || c.lat || (c.CustomerLocation && String(c.CustomerLocation).split(',')[0]);
                                const lng = c.Longitude || c.lng || (c.CustomerLocation && String(c.CustomerLocation).split(',')[1]);
                                return { lat, lng, name: c.CustomerName || c.name || '' };
                              }).filter(p => p.lat != null && p.lng != null);
                              setRoutePopupPoints(list);
                              setRoutePopupMeta({ rep, day });
                              setRoutePopupOpen(true);
                            }}
                          >
                            View Map
                          </button>
                          <button
                            className="btn btn-google-maps"
                            onClick={() => startGoogleMapsRoute(rep, day, schedule[rep][day])}
                            title="Start navigation in Google Maps"
                          >
                            <CIcon icon={cilArrowRight} size="sm" />
                            Navigate
                          </button>
                        </div>
                      </div>

                      <div className="visit-list">
                        {schedule[rep][day].map((customer, idx) => (
                          <div
                            key={customer.id}
                            className={`visit-item grade-${customer.grade || 'C'}`}
                          >
                            <div className="visit-number">#{idx + 1}</div>
                            <div className="visit-name">{customer.CustomerName || customer.name}</div>
                            <div className="visit-district">
                              <CIcon icon={cilLocationPin} size="sm" />
                              {customer.District || customer.district || 'N/A'}
                            </div>
                            <div className="grade-badge">{customer.grade || 'C'}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Route Popup */}
      {routePopupOpen && (
        <MiniRoutePopup
          points={routePopupPoints}
          meta={routePopupMeta}
          onClose={() => setRoutePopupOpen(false)}
        />
      )}

      {/* Empty State */}
      {!schedule && filteredCustomers.length === 0 && (
        <div className="scheduler-card empty-state">
          <div className="empty-icon">
            <CIcon icon={cilCalendar} size="xl" />
          </div>
          <h3>No Customers Selected</h3>
          <p>Select a team member from the configuration panel to get started</p>
        </div>
      )}

      {!schedule && filteredCustomers.length > 0 && !autoAssignments && (
        <div className="scheduler-card empty-state">
          <div className="empty-icon">
            <CIcon icon={cilReload} size="xl" />
          </div>
          <h3>Ready to Generate Schedule</h3>
          <p>Click "Auto-Assign" or "Schedule (Current)" to get started</p>
        </div>
      )}
    </div>
  );
};

export default VisitScheduler;
