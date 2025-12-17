// Enhanced Visits Table with custom styling and no CoreUI dependencies
import React from 'react';
import { parseLatLng, getDistance, getGoogleMapsUrl } from '../../utils/mapUtils';
import { parseTimestamp, formatDateForDisplay } from '../../utils/dateUtils';
import { FRAUD_REASONS } from '../../config/constants';
import './EnhancedVisitsTable.css';

const VisitsTable = ({ 
  timeline, 
  loading = false,
  onViewPhoto = null // Callback function to view photo
}) => {
  if (loading) {
    return (
      <div className="enhanced-visits-table loading">
        <div className="table-header">
          <h3 className="table-title">Visits Timeline</h3>
          <div className="table-subtitle">Loading visits data...</div>
        </div>
        <div className="table-loading">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="loading-row" />
          ))}
        </div>
      </div>
    );
  }

  if (!timeline || timeline.length === 0) {
    return (
      <div className="enhanced-visits-table">
        <div className="table-header">
          <h3 className="table-title">Visits Timeline</h3>
          <div className="table-subtitle">No visits data available</div>
        </div>
        <div className="no-data">
          <div className="no-data-icon">📊</div>
          <div className="no-data-text">No visits recorded for the selected period</div>
          <div className="no-data-hint">Select a date range to view visits data</div>
        </div>
      </div>
    );
  }

  const fraudCount = timeline.filter(v => v.fraudReason).length;
  const totalVisits = timeline.length;

  return (
    <div className="enhanced-visits-table">
      <div className="table-header">
        <div className="table-title-section">
          <h3 className="table-title">Visits Timeline</h3>
          <div className="table-subtitle">
            {totalVisits} visits recorded • {fraudCount} suspicious visits
          </div>
        </div>
        <div className="table-stats">
          <div className="stat-item">
            <div className="stat-value">{totalVisits}</div>
            <div className="stat-label">Total</div>
          </div>
          <div className="stat-item fraud">
            <div className="stat-value">{fraudCount}</div>
            <div className="stat-label">Suspicious</div>
          </div>
          <div className="stat-item success">
            <div className="stat-value">{totalVisits - fraudCount}</div>
            <div className="stat-label">Verified</div>
          </div>
        </div>
      </div>
      
      <div className="table-container">
        <div className="table-wrapper">
          <table className="visits-table">
            <thead>
              <tr>
                <th className="col-number">#</th>
                <th className="col-time">Visit Time</th>
                <th className="col-customer">Customer</th>
                <th className="col-location">Rep Location</th>
                <th className="col-distance">Distance to Customer</th>
                <th className="col-gap">Time Gap (min)</th>
                <th className="col-travel">Distance from Last (km)</th>
                <th className="col-notes">Notes</th>
                <th className="col-photo">Photo</th>
                <th className="col-status">Status</th>
              </tr>
            </thead>
            <tbody>
              {timeline.map((visit, index) => {
                const distToCustomer = calculateDistanceToCustomer(visit);
                
                return (
                  <tr key={index} className={`visit-row ${visit.fraudReason ? 'fraud' : 'verified'}`}>
                    <td className="col-number">
                      <div className="visit-number">{index + 1}</div>
                    </td>
                    <td className="col-time">
                      <div className="visit-time">
                        {formatDateForDisplay(visit._dt)}
                      </div>
                    </td>
                    <td className="col-customer">
                      <div className="customer-name">{visit.Customer}</div>
                    </td>
                    <td className="col-location">
                      <RepLocationCell visit={visit} />
                    </td>
                    <td className="col-distance">
                      <div className="distance-value">
                        {distToCustomer === 'N/A' ? (
                          <span className="no-data-text" title="Customer location not available">N/A</span>
                        ) : distToCustomer === '-' ? (
                          <span className="no-data-text" title="Rep location not available">-</span>
                        ) : (
                          `${distToCustomer} km`
                        )}
                      </div>
                    </td>
                    <td className="col-gap">
                      <div className="time-gap-value">
                        {visit.idleMins !== null ? Math.round(visit.idleMins) : '-'}
                      </div>
                    </td>
                    <td className="col-travel">
                      <div className="travel-distance">
                        {visit.distKm !== null ? visit.distKm.toFixed(2) : '-'}
                      </div>
                    </td>
                    <td className="col-notes">
                      <div className="notes-content">
                        {visit.Notes || '-'}
                      </div>
                    </td>
                    <td className="col-photo">
                      <PhotoButton 
                        visit={visit} 
                        visitTime={visit._dt}
                        onViewPhoto={onViewPhoto}
                      />
                    </td>
                    <td className="col-status">
                      <StatusBadge fraudReason={visit.fraudReason} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Helper component for rep location cell
const RepLocationCell = ({ visit }) => {
  const location = visit.locationstamp;
  const coords = location && location.split(',').map(Number);
  const hasValidCoords = coords && coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1]);
  
  if (hasValidCoords) {
    const [lat, lng] = coords;
    return (
      <a
        href={getGoogleMapsUrl(lat, lng)}
        target="_blank"
        rel="noopener noreferrer"
        className="location-link"
        title="View rep location on Google Maps"
      >
        <div className="location-badge">
          <div className="location-icon">📍</div>
          <span>View Location</span>
        </div>
      </a>
    );
  }
  
  return (
    <div className="location-badge unavailable">
      <div className="location-icon">❌</div>
      <span>Not Available</span>
    </div>
  );
};

// Helper component for photo button
const PhotoButton = ({ visit, visitTime, onViewPhoto }) => {
  const handleViewPhoto = () => {
    if (onViewPhoto) {
      onViewPhoto(visit, visitTime);
    }
  };

  return (
    <button 
      className="photo-button"
      onClick={handleViewPhoto}
      title="View visit photo"
    >
      <span className="photo-icon">📷</span>
      <span className="photo-text">View</span>
    </button>
  );
};

// Helper component for status badge
const StatusBadge = ({ fraudReason }) => {
  if (fraudReason) {
    return (
      <div className="status-badge fraud">
        <div className="status-icon">⚠️</div>
        <span>{fraudReason}</span>
      </div>
    );
  }
  
  return (
    <div className="status-badge success">
      <div className="status-icon">✅</div>
      <span>{FRAUD_REASONS.NO_ISSUES}</span>
    </div>
  );
};

// Helper function to calculate distance to customer
const calculateDistanceToCustomer = (visit) => {
  // Check if rep location exists
  if (!visit.locationstamp) {
    return '-';
  }

  // Check if customer location exists and is not empty
  if (!visit['Customer Location'] || visit['Customer Location'].trim() === '') {
    return 'N/A';
  }

  const repLocation = parseLatLng(visit.locationstamp);
  const customerLocation = parseLatLng(visit['Customer Location']);

  if (!repLocation || !customerLocation) {
    return 'N/A';
  }

  const distance = getDistance(
    repLocation.lat, 
    repLocation.lng, 
    customerLocation.lat, 
    customerLocation.lng
  );

  return distance.toFixed(2);
};

export default VisitsTable;
