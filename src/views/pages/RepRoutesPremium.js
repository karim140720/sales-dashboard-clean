// ============================================
// REP ROUTES PREMIUM - Ultra Enhanced Version
// All existing functionality + Premium Features
// Glassmorphism Purple Theme with Advanced Analytics
// ============================================
import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { startOfDay, endOfDay } from 'date-fns';
import { parseTimestamp, formatDate } from '../../utils/dateUtils';
import { matchRep, isDateRangeEmpty } from '../../utils/filterUtils';
import ErrorBoundary from '../../components/ErrorBoundary';

// Context
import { RepRoutesProvider, useRepRoutes } from '../../context/RepRoutesContext';

// Custom hooks
import { useRepData, useFraudDetection } from '../../hooks/useRepData';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { useMapData } from '../../hooks/useMapData';
import { useVisitsValidation } from '../../hooks/useVisitsValidation';

// Existing Components
import RepSelector from '../../components/RepRoutes/EnhancedRepSelector';
import DateRangePicker from '../../components/RepRoutes/EnhancedDateRangePicker';
import MapView from '../../components/RepRoutes/EnhancedMapView';
import StatsCards from '../../components/RepRoutes/StatsCards';
import VisitsTable from '../../components/RepRoutes/EnhancedVisitsTable';
import TopVisitedCustomers from '../../components/RepRoutes/TopVisitedCustomers';
import TopTrackingPoints from '../../components/RepRoutes/TopTrackingPoints';
import AgentInfoModal from '../../components/RepRoutes/AgentInfoModal';
import SimplePhotoViewer from '../../components/SimplePhotoViewer';
import LiveAgentLocationMap from '../../components/RepRoutes/LiveAgentLocationMap';
import VisitsInsightsPanel from '../../components/RepRoutes/VisitsInsightsPanel';

// Styles
import './RepRoutesPremium.css';
import '../../components/SimplePhotoViewer.css';
import '../../components/RepRoutes/LiveAgentLocationMap.css';

// Utils
import customerLocations from '../../context/CustomersLocations.json';

// Debug helper
const DEBUG = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debugRepRoutes') === '1';

// ============================================
// PREMIUM FEATURES COMPONENTS
// ============================================

// Real-time Activity Feed Component
const ActivityFeed = ({ visits, trackingData, selectedReps }) => {
  const activities = useMemo(() => {
    const all = [];
    
    // Add recent visits
    visits.slice(0, 10).forEach(visit => {
      all.push({
        type: 'visit',
        rep: visit.Assignee,
        customer: visit.Customer || visit['Customer Name'],
        time: visit._dt || visit.timestamp,
        icon: (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="#8b5cf6" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ),
        color: '#8b5cf6'
      });
    });
    
    // Add recent tracking points
    trackingData.slice(0, 5).forEach(track => {
      all.push({
        type: 'tracking',
        rep: track.Rep,
        time: track.timestamp,
        icon: (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="#06b6d4" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#06b6d4" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ),
        color: '#06b6d4'
      });
    });
    
    return all.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 15);
  }, [visits, trackingData]);
  
  return (
    <div className="premium-activity-feed">
      <div className="premium-section-header">
        <h3>📡 Real-time Activity</h3>
        <span className="premium-badge">{activities.length}</span>
      </div>
      <div className="premium-activity-list">
        {activities.map((activity, idx) => (
          <div key={idx} className="premium-activity-item">
            <div className="premium-activity-icon" style={{ background: `${activity.color}20`, color: activity.color }}>
              {activity.icon}
            </div>
            <div className="premium-activity-content">
              <div className="premium-activity-title">
                {activity.type === 'visit' ? `Visit to ${activity.customer}` : 'Location Update'}
              </div>
              <div className="premium-activity-meta">
                <span>{activity.rep}</span>
                <span>•</span>
                <span>{formatDate(activity.time)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Performance Analytics Dashboard
const PerformanceAnalytics = ({ visits, trackingData, visitStats, selectedReps }) => {
  const analytics = useMemo(() => {
    const repStats = {};
    
    selectedReps.forEach(rep => {
      const repVisits = visits.filter(v => matchRep(v.Assignee || '', rep));
      const repTracking = trackingData.filter(t => matchRep(t.Rep || '', rep));
      
      repStats[rep] = {
        visits: repVisits.length,
        avgVisitDuration: repVisits.length > 0 ? 15 : 0, // Placeholder
        distance: repTracking.length * 0.5, // Placeholder
        efficiency: repVisits.length > 0 ? Math.min(100, (repVisits.length / repTracking.length) * 100) : 0
      };
    });
    
    return repStats;
  }, [visits, trackingData, selectedReps]);
  
  return (
    <div className="premium-analytics">
      <div className="premium-section-header">
        <h3>Performance Analytics</h3>
      </div>
      <div className="premium-analytics-grid">
        {Object.entries(analytics).map(([rep, stats]) => (
          <div key={rep} className="premium-analytics-card">
            <div className="premium-analytics-rep">{rep}</div>
            <div className="premium-analytics-metrics">
              <div className="premium-metric">
                <span className="premium-metric-label">Visits</span>
                <span className="premium-metric-value">{stats.visits}</span>
              </div>
              <div className="premium-metric">
                <span className="premium-metric-label">Efficiency</span>
                <span className="premium-metric-value">{stats.efficiency.toFixed(0)}%</span>
              </div>
              <div className="premium-metric">
                <span className="premium-metric-label">Distance</span>
                <span className="premium-metric-value">{stats.distance.toFixed(1)} km</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Route Optimization Suggestions
const RouteOptimizer = ({ visits, trackingData, selectedReps }) => {
  const suggestions = useMemo(() => {
    const suggestions = [];
    
    if (visits.length > 10) {
      suggestions.push({
        type: 'optimization',
        title: 'Route Optimization Available',
        description: `${visits.length} visits can be optimized for better efficiency`,
        impact: 'High',
        icon: (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="#06b6d4" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#06b6d4" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ),
      });
    }
    
    if (trackingData.length > 100) {
      suggestions.push({
        type: 'efficiency',
        title: 'Reduce Idle Time',
        description: 'Consider optimizing routes to reduce waiting periods',
        impact: 'Medium',
        icon: '⏱️'
      });
    }
    
    return suggestions;
  }, [visits, trackingData]);
  
  return (
    <div className="premium-optimizer">
      <div className="premium-section-header">
        <h3>💡 Route Optimization</h3>
      </div>
      <div className="premium-suggestions">
        {suggestions.map((suggestion, idx) => (
          <div key={idx} className="premium-suggestion-card">
            <div className="premium-suggestion-icon">{suggestion.icon}</div>
            <div className="premium-suggestion-content">
              <div className="premium-suggestion-title">{suggestion.title}</div>
              <div className="premium-suggestion-desc">{suggestion.description}</div>
              <div className="premium-suggestion-impact">
                Impact: <span className={`impact-${suggestion.impact.toLowerCase()}`}>{suggestion.impact}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Quick Stats Summary
const QuickStats = ({ visits, trackingData, visitStats, fraudStats }) => {
  return (
    <div className="premium-quick-stats">
      <div className="premium-stat-card">
        <div className="premium-stat-icon"> <svg width="20" height="20" viewBox="0 0 20 20" fill="#8b5cf6" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg></div>
        <div className="premium-stat-content">
          <div className="premium-stat-value">{visits.length}</div>
          <div className="premium-stat-label">Total Visits</div>
        </div>
      </div>
      <div className="premium-stat-card">
        <div className="premium-stat-icon"> <svg width="20" height="20" viewBox="0 0 20 20" fill="#06b6d4" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#06b6d4" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg></div>
        <div className="premium-stat-content">
          <div className="premium-stat-value">{trackingData.length}</div>
          <div className="premium-stat-label">Tracking Points</div>
        </div>
      </div>
      <div className="premium-stat-card">
        <div className="premium-stat-icon"> <svg width="20" height="20" viewBox="0 0 20 20" fill="#8b5cf6" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg></div>
        <div className="premium-stat-content">
          <div className="premium-stat-value">{fraudStats?.fraudVisits || 0}</div>
          <div className="premium-stat-label">Suspicious</div>
        </div>
      </div>
      <div className="premium-stat-card">
        <div className="premium-stat-icon"> <svg width="20" height="20" viewBox="0 0 20 20" fill="#06b6d4" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#06b6d4" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg></div>
        <div className="premium-stat-content">
          <div className="premium-stat-value">{visitStats?.totalDistance?.toFixed(1) || '0.0'}</div>
          <div className="premium-stat-label">Distance (km)</div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// MAIN CONTENT COMPONENT
// ============================================
const RepRoutesPremiumContent = () => {
  const {
    selectedReps,
    selectedAssignee,
    dateRange,
    showFraudModal,
    toggleRep,
    setSelectedAssignee,
    setDateRange,
    setShowFraudModal,
    analysisResult
  } = useRepRoutes();

  // Photo viewer state
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [selectedVisitTime, setSelectedVisitTime] = useState(null);
  
  // Agent info modal state
  const [showAgentModal, setShowAgentModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  
  // Premium features state
  const [activeTab, setActiveTab] = useState('overview');
  const [viewMode, setViewMode] = useState('grid'); // grid, list, timeline
  
  // Custom hooks
  const { visits, trackingData, loading: dataLoading, error: dataError } = useRepData();
  const { isTracking: globalTracking, locationError: globalLocationError, currentUser, liveTrackingPoints, criticalError } = useGlobalLocation();
  const visitsValidator = useVisitsValidation();
  
  // Optimized filtering with memoization
  const filteredVisits = useMemo(() => {
    if (isDateRangeEmpty(dateRange)) return visits;

    const start = dateRange.start ? startOfDay(dateRange.start) : null;
    const end = dateRange.end ? endOfDay(dateRange.end) : null;

    return visits.filter(visit => {
      if (!visit._dt) return false;
      const rawInput = visit._dt;
      let rawDate;
      if (rawInput instanceof Date) {
        rawDate = rawInput;
      } else if (typeof rawInput === 'string') {
        rawDate = parseTimestamp(rawInput);
      } else {
        rawDate = new Date(rawInput);
      }
      if (!rawDate || isNaN(rawDate)) return false;

      const visitDate = rawDate;
      const inDateRange = (!start || visitDate >= start) && (!end || visitDate <= end);
      const inRepFilter = selectedReps.length === 0 || selectedReps.some(selectedRep => matchRep(visit.Assignee || '', selectedRep));

      return inDateRange && inRepFilter;
    });
  }, [visits, dateRange, selectedReps]);
  
  // Optimized tracking data filtering
  const filteredTrackingData = useMemo(() => {
    if (isDateRangeEmpty(dateRange)) return trackingData.filter(t => t && t.hasValidCoords);

    const start = dateRange.start ? startOfDay(dateRange.start) : null;
    const end = dateRange.end ? endOfDay(dateRange.end) : null;

    return trackingData.filter(track => {
      if (!track || !track.timestamp) return false;
      const rawTrackInput = track.timestamp;
      let trackDate;
      if (rawTrackInput instanceof Date) {
        trackDate = rawTrackInput;
      } else if (typeof rawTrackInput === 'string') {
        trackDate = parseTimestamp(rawTrackInput);
      } else {
        trackDate = new Date(rawTrackInput);
      }
      if (!trackDate || isNaN(trackDate)) return false;

      const inDateRange = (!start || trackDate >= start) && (!end || trackDate <= end);
      const inRepFilter = selectedReps.length === 0 || selectedReps.some(selectedRep => matchRep(track.Rep || '', selectedRep));

      return inDateRange && inRepFilter && track.hasValidCoords;
    });
  }, [trackingData, dateRange, selectedReps]);

  // Annotate visits with fraud detection
  const visitsWithFraud = useFraudDetection(filteredVisits);

  // Map and route data
  const { routePoints, routeLine, visitStats, chartData, loading: mapLoading } = useMapData(
    visitsWithFraud, 
    selectedAssignee, 
    dateRange
  );

  // Event handlers
  const handleToggleRep = useCallback((repEmail) => {
    toggleRep(repEmail);
  }, [toggleRep]);

  const handleDateRangeChange = useCallback((newDateRange) => {
    setDateRange(newDateRange);
  }, [setDateRange]);

  const handleClearDateRange = useCallback(() => {
    setDateRange({ start: null, end: null });
  }, [setDateRange]);

  const handleViewPhoto = useCallback((visit, visitTime) => {
    setSelectedVisit(visit);
    setSelectedVisitTime(visitTime);
    setShowPhotoModal(true);
  }, []);

  const handleClosePhotoModal = useCallback(() => {
    setShowPhotoModal(false);
    setSelectedVisit(null);
    setSelectedVisitTime(null);
  }, []);

  const handleAgentClick = useCallback((agent) => {
    setSelectedAgent(agent);
    setShowAgentModal(true);
  }, []);

  const handleCloseAgentModal = useCallback(() => {
    setShowAgentModal(false);
    setSelectedAgent(null);
  }, []);

  // Loading state
  const isLoading = dataLoading || mapLoading;

  // Error state
  if (dataError) {
    return (
      <div className="rep-routes-premium">
        <div className="premium-error-state">
          <div className="premium-error-icon">⚠️</div>
          <div className="premium-error-title">Error Loading Data</div>
          <div className="premium-error-message">{dataError}</div>
          <button 
            className="premium-retry-button"
            onClick={() => {
              if (window.safeReload) window.safeReload(true);
              else window.location.reload();
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="rep-routes-premium">
        {/* Premium Header */}
        <div className="premium-header">
          <div className="premium-header-content">
            <div className="premium-header-badge"> <svg width="20" height="20" viewBox="0 0 20 20" fill="#8b5cf6" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg> Real-time Tracking</div>
            <h1 className="premium-header-title">Rep Routes Premium Dashboard</h1>
            <p className="premium-header-subtitle">
              Advanced analytics, route optimization, and real-time insights for your sales team
            </p>
          </div>
          <div className="premium-header-actions">
            <button 
              className="premium-action-btn"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="#8b5cf6" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
            <path d="M10 5V10L13 12" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
            </button>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="premium-quick-stats-wrapper">
          <QuickStats 
            visits={filteredVisits}
            trackingData={filteredTrackingData}
            visitStats={visitStats}
            fraudStats={{ fraudVisits: visitsWithFraud.filter(v => v.fraudReason).length }}
          />
        </div>

        {/* Controls Section */}
        <div className="premium-controls-section">
          <div className="premium-controls-container">
            <div className="premium-rep-selector-section">
              <DateRangePicker
                dateRange={dateRange}
                onDateRangeChange={handleDateRangeChange}
                onClear={handleClearDateRange}
              />
              <RepSelector
                selectedReps={selectedReps}
                selectedAssignee={selectedAssignee}
                onToggleRep={handleToggleRep}
                locationError={globalLocationError}
                criticalError={criticalError}
                isTracking={selectedReps.length > 0}
              />
              {DEBUG && (
                <div className="premium-debug-panel">
                  <strong>DEBUG</strong>
                  <div>dateRange.start: {dateRange?.start ? formatDate(dateRange.start) : 'null'}</div>
                  <div>dateRange.end: {dateRange?.end ? formatDate(dateRange.end) : 'null'}</div>
                  <div>Total visits: {visits.length} → Filtered: {filteredVisits.length}</div>
                  <div>Total tracking: {trackingData.length} → Filtered: {filteredTrackingData.length}</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="premium-content-grid">
          {/* Left Column - Map & Analytics */}
          <div className="premium-left-column">
            {/* Map Section */}
            <div className="premium-map-section">
              <MapView
                visits={visitsWithFraud}
                trackingData={filteredTrackingData}
                liveTrackingPoints={liveTrackingPoints}
                selectedAssignee={selectedAssignee}
                selectedReps={selectedReps}
                customerLocations={customerLocations}
                loading={isLoading}
                onAgentClick={handleAgentClick}
              />
            </div>

            {/* Live Agent Location Map */}
            <div className="premium-live-location-section">
              <LiveAgentLocationMap
                liveTrackingPoints={liveTrackingPoints}
                selectedReps={selectedReps}
                currentUser={currentUser}
              />
            </div>

            {/* Insights Panel */}
            <div className="premium-insights-section">
              <VisitsInsightsPanel
                visits={filteredVisits}
                selectedReps={selectedReps}
                dateRange={dateRange}
                visitsValidator={visitsValidator}
                liveTrackingPoints={liveTrackingPoints}
                analysisResult={analysisResult}
              />
            </div>
          </div>

          {/* Right Column - Premium Features */}
          <div className="premium-right-column">
            {/* Activity Feed */}
            <ActivityFeed 
              visits={filteredVisits}
              trackingData={filteredTrackingData}
              selectedReps={selectedReps}
            />

            {/* Performance Analytics */}
            <PerformanceAnalytics
              visits={filteredVisits}
              trackingData={filteredTrackingData}
              visitStats={visitStats}
              selectedReps={selectedReps}
            />

            {/* Route Optimizer */}
            <RouteOptimizer
              visits={filteredVisits}
              trackingData={filteredTrackingData}
              selectedReps={selectedReps}
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="premium-stats-section">
          <StatsCards
            visitStats={visitStats}
            chartData={chartData}
            trackingData={filteredTrackingData}
            dateRange={dateRange}
            fraudStats={{ fraudVisits: visitsWithFraud.filter(v => v.fraudReason).length }}
            loading={isLoading}
          />
        </div>

        {/* Top Sections */}
        <div className="premium-top-sections">
          <div className="premium-top-grid">
            <TopVisitedCustomers
              visits={filteredVisits}
              selectedReps={selectedReps}
              dateRange={dateRange}
              loading={isLoading}
            />
            <TopTrackingPoints
              trackingData={filteredTrackingData}
              selectedReps={selectedReps}
              dateRange={dateRange}
              loading={isLoading}
            />
          </div>
        </div>

        {/* Table Section */}
        <div className="premium-table-section">
          <VisitsTable
            timeline={visitStats?.timeline || []}
            loading={isLoading}
            onViewPhoto={handleViewPhoto}
          />
        </div>

        {/* Modals */}
        {criticalError && (
          <div className="premium-modal-overlay">
            <div className="premium-modal-container premium-critical-modal">
              <div className="premium-modal-header premium-critical">
                <h3 className="premium-modal-title">⚠️ {criticalError?.title}</h3>
              </div>
              <div className="premium-modal-body">
                <p>{criticalError?.message}</p>
                <div className="premium-info-box">
                  <h6>To enable location access:</h6>
                  <ol>
                    <li>Click the lock/info icon in your browser's address bar</li>
                    <li>Select "Site settings" or "Permissions"</li>
                    <li>Find "Location" and change it to "Allow"</li>
                    <li>Refresh this page</li>
                  </ol>
                </div>
              </div>
              <div className="premium-modal-footer">
                <button
                  className="premium-modal-button premium-primary"
                  onClick={() => window.location.reload()}
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </div>
        )}

        {showFraudModal && (
          <div className="premium-modal-overlay" onClick={() => setShowFraudModal(false)}>
            <div className="premium-modal-container premium-fraud-modal" onClick={(e) => e.stopPropagation()}>
              <div className="premium-modal-header">
                <h3 className="premium-modal-title">🔍 Fraud Detection Analysis</h3>
                <button 
                  className="premium-modal-close"
                  onClick={() => setShowFraudModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="premium-modal-body">
                <div className="premium-fraud-stats">
                  <div className="premium-stats-grid">
                    <div className="premium-stat-item">
                      <div className="premium-stat-value">{visitsWithFraud.length}</div>
                      <div className="premium-stat-label">Total Visits</div>
                    </div>
                    <div className="premium-stat-item premium-fraud">
                      <div className="premium-stat-value">
                        {visitsWithFraud.filter(v => v.fraudReason).length}
                      </div>
                      <div className="premium-stat-label">Suspicious Visits</div>
                    </div>
                  </div>
                  <div className="premium-fraud-rate">
                    <div className="premium-progress-bar">
                      <div 
                        className="premium-progress-fill" 
                        style={{ 
                          width: `${visitsWithFraud.length > 0 ? 
                            (visitsWithFraud.filter(v => v.fraudReason).length / visitsWithFraud.length) * 100 : 0}%` 
                        }}
                      >
                        {visitsWithFraud.length > 0 ? 
                          Math.round((visitsWithFraud.filter(v => v.fraudReason).length / visitsWithFraud.length) * 100) : 0}%
                      </div>
                    </div>
                    <small>Fraud Rate</small>
                  </div>
                </div>
              </div>
              <div className="premium-modal-footer">
                <button 
                  className="premium-modal-button premium-secondary"
                  onClick={() => setShowFraudModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <SimplePhotoViewer
          isOpen={showPhotoModal}
          onClose={handleClosePhotoModal}
          visit={selectedVisit}
          visitTime={selectedVisitTime}
        />

        <AgentInfoModal
          agent={selectedAgent}
          isOpen={showAgentModal}
          onClose={handleCloseAgentModal}
          visits={filteredVisits}
          trackingData={filteredTrackingData}
        />
      </div>
    </ErrorBoundary>
  );
};

// Main Export
const RepRoutesPremium = () => {
  return (
    <RepRoutesProvider>
      <RepRoutesPremiumContent />
    </RepRoutesProvider>
  );
};

export default RepRoutesPremium;

