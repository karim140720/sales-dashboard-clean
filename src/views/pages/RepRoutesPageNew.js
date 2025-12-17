// Enhanced RepRoutesPage with modern architecture and UI/UX
import React, { useMemo } from 'react';
import ErrorBoundary from '../../components/ErrorBoundary';

// Context
import { RepRoutesProvider, useRepRoutes } from '../../context/RepRoutesContext';

// Custom hooks
import { useRepData } from '../../hooks/useRepData';
import { useLocationTracking } from '../../hooks/useLocationTracking';
import { useGlobalLocation } from '../../context/GlobalLocationContext';
import { useMapData } from '../../hooks/useMapData';

// Components
import RepSelector from '../../components/RepRoutes/EnhancedRepSelector';
import DateRangePicker from '../../components/RepRoutes/EnhancedDateRangePicker';
import MapView from '../../components/RepRoutes/EnhancedMapView';
import StatsCards from '../../components/RepRoutes/StatsCards';
import VisitsTable from '../../components/RepRoutes/EnhancedVisitsTable';

// Utils
import { parseTimestamp } from '../../utils/dateUtils';
import customerLocations from '../../context/CustomersLocations.json';

// Styles
import './RepRoutesPageNew.css';

const RepRoutesContent = () => {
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


  // Custom hooks
  const { visits, trackingData, loading: dataLoading, error: dataError } = useRepData();
  const { liveTrackingPoints, locationError, criticalError } = useLocationTracking(selectedAssignee);
  const { isTracking: globalTracking, locationError: globalLocationError } = useGlobalLocation();
  
  // Only show visits when date range is selected, filter by selected reps
  const filteredVisits = useMemo(() => {
    // If no date range is selected, show no visits
    if (!dateRange.start || !dateRange.end) {
      return [];
    }
    
    // Filter visits by selected date range and selected reps
    const filteredData = visits.filter(visit => {
      if (!visit._dt) return false;
      
        // Date range filter - dateRange.start/end are Date objects
        const start = new Date(dateRange.start);
        start.setHours(0,0,0,0);
        const end = new Date(dateRange.end);
        end.setHours(23,59,59,999);
      const inDateRange = visit._dt >= start && visit._dt <= end;
      
      // Rep filter - if no reps selected, show all; if reps selected, filter by them
      // Handle case-insensitive matching and partial matching
      const inRepFilter = selectedReps.length === 0 || selectedReps.some(selectedRep => 
        visit.Assignee === selectedRep || 
        visit.Assignee?.toLowerCase() === selectedRep.toLowerCase() ||
        visit.Assignee?.includes(selectedRep.split('@')[0]) ||
        selectedRep.includes(visit.Assignee?.split('@')[0])
      );
      
      return inDateRange && inRepFilter;
    });
    
  // Debug: visits filtering summary removed
    return filteredData;
  }, [visits, dateRange, selectedReps]);
  
  // Map and route data
  const { routePoints, routeLine, visitStats, chartData, loading: mapLoading } = useMapData(
    filteredVisits, 
    
    selectedAssignee, 
    dateRange
  );

  // Only show tracking data when date range is selected, filter by selected reps
  const allTrackingData = useMemo(() => {
    // If no date range is selected, show no tracking data
    if (!dateRange.start || !dateRange.end) {
      return [];
    }
    
    // Filter tracking data by selected date range and selected reps
    const filteredData = trackingData.filter(track => {
      if (!track.timestamp) return false;
      
  // Date range filter - dateRange.start/end are Date objects
  const start = new Date(dateRange.start);
  start.setHours(0,0,0,0);
  const end = new Date(dateRange.end);
  end.setHours(23,59,59,999);
      const inDateRange = track.timestamp >= start && track.timestamp <= end;
      
      // Rep filter - if no reps selected, show all; if reps selected, filter by them
      // Handle case-insensitive matching and partial matching
      const inRepFilter = selectedReps.length === 0 || selectedReps.some(selectedRep => 
        track.Rep === selectedRep || 
        track.Rep?.toLowerCase() === selectedRep.toLowerCase() ||
        track.Rep?.includes(selectedRep.split('@')[0]) ||
        selectedRep.includes(track.Rep?.split('@')[0])
      );
      
      // Shaaban debug removed
      
      return inDateRange && inRepFilter;
    });
    
  // Debug: tracking filtering summary removed
    
    return filteredData;
  }, [trackingData, dateRange, selectedReps]);

  // Event handlers
  const handleToggleRep = (repEmail) => {
    toggleRep(repEmail);
  };

  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
  };

  const handleClearDateRange = () => {
    setDateRange({ start: null, end: null });
  };

  const handleShowFraudDetails = () => {
    setShowFraudModal(true);
  };

  // Loading state
  const isLoading = dataLoading || mapLoading;

  // Error state
  if (dataError) {
    return (
      <div className="enhanced-rep-routes-page">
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
      <div className="enhanced-rep-routes-page">

        {/* Controls Section */}
        <div className="controls-section">
          <div className="controls-grid">
            <div className="control-item">
              <RepSelector
                selectedReps={selectedReps}
                selectedAssignee={selectedAssignee}
                onToggleRep={handleToggleRep}
                locationError={locationError}
                criticalError={criticalError}
                isTracking={selectedReps.length > 0}
              />
            </div>
            <div className="control-item">
              <DateRangePicker
                dateRange={dateRange}
                onDateRangeChange={handleDateRangeChange}
                onClear={handleClearDateRange}
              />
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="map-section">
          <MapView
            visits={filteredVisits}
            trackingData={allTrackingData}
            selectedAssignee={selectedAssignee}
            selectedReps={selectedReps}
            customerLocations={customerLocations}
            dateRange={dateRange}
            loading={isLoading}
          />
        </div>

        {/* Stats Section */}
        <div className="stats-section">
          <StatsCards
            visitStats={visitStats}
            chartData={chartData}
            loading={isLoading}
          />
        </div>

        {/* Table Section */}
        <div className="table-section">
          <VisitsTable
            timeline={visitStats?.timeline || []}
            loading={isLoading}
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
                      <div className="stat-value">{0}</div>
                      <div className="stat-label">Total Visits</div>
                    </div>
                    <div className="stat-item fraud">
                      <div className="stat-value">{0}</div>
                      <div className="stat-label">Suspicious Visits</div>
                    </div>
                  </div>
                  <div className="fraud-rate">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${0}%` }}
                      >
                        {0}%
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
      </div>
    </ErrorBoundary>
  );
};

const RepRoutesPageNew = () => {
  return (
    <RepRoutesProvider>
      <RepRoutesContent />
    </RepRoutesProvider>
  );
};

export default RepRoutesPageNew;
