// Clean RepRoutesPage with modern architecture and optimized performance
import React, { useMemo, useCallback } from 'react';
import { startOfDay, endOfDay } from 'date-fns';
import { parseTimestamp } from '../../utils/dateUtils';
import { matchRep, isDateRangeEmpty } from '../../utils/filterUtils';
import ErrorBoundary from '../../components/ErrorBoundary';
import { formatDate } from '../../utils/dateUtils';

// Context
import { RepRoutesProvider, useRepRoutes } from '../../context/RepRoutesContext';

// Custom hooks
import { useRepData, useFraudDetection } from '../../hooks/useRepData';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { useMapData } from '../../hooks/useMapData';

// Components
import RepSelector from '../../components/RepRoutes/EnhancedRepSelector';
import DateRangePicker from '../../components/RepRoutes/EnhancedDateRangePicker';
import MapView from '../../components/RepRoutes/EnhancedMapView';
import StatsCards from '../../components/RepRoutes/StatsCards';
import VisitsTable from '../../components/RepRoutes/EnhancedVisitsTable';
import TopVisitedCustomers from '../../components/RepRoutes/TopVisitedCustomers';
import TopTrackingPoints from '../../components/RepRoutes/TopTrackingPoints';
import AgentInfoModal from '../../components/RepRoutes/AgentInfoModal';
import SimplePhotoViewer from '../../components/SimplePhotoViewer';
import '../../components/SimplePhotoViewer.css';

// Utils
import customerLocations from '../../context/CustomersLocations.json';

// Styles
import './RepRoutesPageClean.css';
import '../../styles/modern-page.css'; // Modern styling

// Debug helper: enable by adding ?debugRepRoutes=1 to the URL
const DEBUG = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debugRepRoutes') === '1';

const RepRoutesContent = () => {
  // Normalization: rely on the shared parseTimestamp utility which already
  // implements the project's canonical parsing rules (ISO, DD/MM/YYYY, MM/DD/YYYY)
  // Avoid aggressive ad-hoc swapping here which was causing day<->month mixups.
  const {
    selectedReps,
    selectedAssignee,
    dateRange,
    showFraudModal,
    toggleRep,
    setSelectedAssignee,
    setDateRange,
    setShowFraudModal
  } = useRepRoutes();

  // Photo viewer state
  const [showPhotoModal, setShowPhotoModal] = React.useState(false);
  const [selectedVisit, setSelectedVisit] = React.useState(null);
  const [selectedVisitTime, setSelectedVisitTime] = React.useState(null);
  
  // Agent info modal state
  const [showAgentModal, setShowAgentModal] = React.useState(false);
  const [selectedAgent, setSelectedAgent] = React.useState(null);
  
  // Custom hooks
  const { visits, trackingData, loading: dataLoading, error: dataError } = useRepData();
  const { isTracking: globalTracking, locationError: globalLocationError, currentUser, liveTrackingPoints, criticalError } = useGlobalLocation();
  
  // Optimized filtering with memoization
  const filteredVisits = useMemo(() => {
    // If no explicit date range set, show all visits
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

      // Debugging: log raw timestamp and parsed date when debugging
      // Debug logs removed in production; use ?debugRepRoutes=1 panel for debugging

      // parseTimestamp now returns a local Date; use it directly
      const visitDate = rawDate;

      const inDateRange = (!start || visitDate >= start) && (!end || visitDate <= end);

      const inRepFilter = selectedReps.length === 0 || selectedReps.some(selectedRep => matchRep(visit.Assignee || '', selectedRep));

      return inDateRange && inRepFilter;
    });
  }, [visits, dateRange, selectedReps]);
  
  // Optimized tracking data filtering
  const filteredTrackingData = useMemo(() => {
    // If no explicit date range set, show all tracking data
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

      const keep = inDateRange && inRepFilter && track.hasValidCoords;
      // Debug logs removed in production
      return keep;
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

  // Event handlers with useCallback for performance
  const handleToggleRep = useCallback((repEmail) => {
    toggleRep(repEmail);
  }, [toggleRep]);

  const handleDateRangeChange = useCallback((newDateRange) => {
    setDateRange(newDateRange);
  }, [setDateRange]);

  const handleClearDateRange = useCallback(() => {
    setDateRange({ start: null, end: null });
  }, [setDateRange]);

  const handleShowFraudDetails = useCallback(() => {
    setShowFraudModal(true);
  }, [setShowFraudModal]);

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
      <div className="rep-routes-page">
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <div className="error-title">Error Loading Data</div>
          <div className="error-message">{dataError}</div>
          <button 
            className="retry-button"
            onClick={() => {
              if (window.safeReload) window.safeReload(true)
              else console.warn('safeReload not available — manual refresh required')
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
      <div className="rep-routes-page task-management-container" style={{ background: 'transparent', minHeight: 'auto', padding: 0 }}>
        {/* Header Section - Matching Overview Page */}
        <div className="task-header" style={{ marginBottom: '1rem', padding: '1rem 1.5rem' }}>
          <h1 className="task-header-title" style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Rep Routes Dashboard</h1>
          <p className="task-header-subtitle" style={{ fontSize: '0.875rem', margin: 0 }}>
            Track and analyze representative routes, visits, and location data
          </p>
        </div>

        {/* Controls Section */}
        <div className="controls-section">
          <div className="controls-container">
            {/* Rep Selector */}
            <div className="rep-selector-section">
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
                <div className="rep-routes-debug-panel" style={{ marginTop: 12, padding: 12, background: '#fff7e6', border: '1px solid #ffd79b', borderRadius: 6 }}>
                  <strong>DEBUG</strong>
                  <div>dateRange.start: {dateRange && dateRange.start ? formatDate(dateRange.start) : 'null'}</div>
                  <div>dateRange.end: {dateRange && dateRange.end ? formatDate(dateRange.end) : 'null'}</div>
                  <div>Total visits (raw): {visits.length}</div>
                  <div>Filtered visits: {filteredVisits.length}</div>
                  <div>Total tracking points (raw): {trackingData.length}</div>
                  <div>Filtered tracking points: {filteredTrackingData.length}</div>
                  <div style={{ marginTop: 8 }}>
                    <em>Sample parsed visit dates (first 6)</em>
                    <ul style={{ margin: '6px 0 0 16px' }}>
                      {visits.slice(0,6).map((v, i) => (
                        <li key={i}>{v.timestamp || v._dt ? (v._dt ? formatDate(v._dt) : String(v.timestamp)) : 'no-timestamp'}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="map-section">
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

        {/* Stats Section */}
        <div className="stats-section">
          <StatsCards
            visitStats={visitStats}
            chartData={chartData}
            trackingData={filteredTrackingData}
            dateRange={dateRange}
            fraudStats={{ fraudVisits: visitsWithFraud.filter(v => v.fraudReason).length }}
            loading={isLoading}
          />
        </div>

        {/* Top 10 Sections */}
        <div className="stats-section">
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 500px), 1fr))', 
            gap: '1.5rem' 
          }}>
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
        <div className="table-section">
          <VisitsTable
            timeline={visitStats?.timeline || []}
            loading={isLoading}
            onViewPhoto={handleViewPhoto}
          />
        </div>

        {/* Critical Error Modal */}
        {criticalError && (
          <div className="modal-overlay">
            <div className="modal-container critical-error-modal">
              <div className="modal-header critical">
                <h3 className="modal-title">
                  ⚠️ {criticalError?.title}
                </h3>
              </div>
              <div className="modal-body">
                <p>{criticalError?.message}</p>
                <div className="info-box">
                  <h6>To enable location access:</h6>
                  <ol>
                    <li>Click the lock/info icon in your browser's address bar</li>
                    <li>Select "Site settings" or "Permissions"</li>
                    <li>Find "Location" and change it to "Allow"</li>
                    <li>Refresh this page</li>
                  </ol>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="modal-button primary"
                  onClick={() => {
                    if (window.safeReload) window.safeReload(true)
                    else console.warn('safeReload not available — manual refresh required')
                  }}
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Fraud Details Modal */}
        {showFraudModal && (
          <div className="modal-overlay" onClick={() => setShowFraudModal(false)}>
            <div className="modal-container fraud-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">Fraud Detection Details</h3>
                <button 
                  className="modal-close"
                  onClick={() => setShowFraudModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div className="fraud-stats">
                  <div className="stats-grid">
                    <div className="stat-item">
                      <div className="stat-value">{visitsWithFraud.length}</div>
                      <div className="stat-label">Total Visits</div>
                    </div>
                    <div className="stat-item fraud">
                      <div className="stat-value">
                        {visitsWithFraud.filter(v => v.fraudReason).length}
                      </div>
                      <div className="stat-label">Suspicious Visits</div>
                    </div>
                  </div>
                  <div className="fraud-rate">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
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
              <div className="modal-footer">
                <button 
                  className="modal-button secondary"
                  onClick={() => setShowFraudModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Simple Photo Viewer Modal */}
        <SimplePhotoViewer
          isOpen={showPhotoModal}
          onClose={handleClosePhotoModal}
          visit={selectedVisit}
          visitTime={selectedVisitTime}
        />

        {/* Agent Info Modal */}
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

const RepRoutesPageClean = () => {
  return (
    <RepRoutesProvider>
      <RepRoutesContent />
    </RepRoutesProvider>
  );
};

export default RepRoutesPageClean;
