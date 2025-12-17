// Enhanced Visits Table Component
import React from 'react';
import { CCard, CCardBody, CBadge } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilLocationPin } from '@coreui/icons';
import { parseLatLng, getDistance, getGoogleMapsUrl } from '../../utils/mapUtils';
import { formatDateForDisplay } from '../../utils/dateUtils';
import { FRAUD_REASONS } from '../../config/constants';
import './VisitsTable.css';

const VisitsTable = ({ 
  timeline, 
  loading = false 
}) => {
  if (loading) {
    return (
      <CCard className="visits-table-card loading">
        <CCardBody className="pt-2">
          <div className="table-loading">
            <div className="loading-skeleton" />
            <div className="loading-skeleton" />
            <div className="loading-skeleton" />
          </div>
        </CCardBody>
      </CCard>
    );
  }

  if (!timeline || timeline.length === 0) {
    return (
      <CCard className="visits-table-card">
        <CCardBody className="pt-2">
          <div className="no-data">
            <div className="no-data-icon">📊</div>
            <div className="no-data-text">No visits data available</div>
          </div>
        </CCardBody>
      </CCard>
    );
  }

  return (
    <CCard className="visits-table-card">
      <CCardBody className="pt-2">
        <div className="table-header">
          <h5 className="table-title">Visits Timeline</h5>
          <div className="table-subtitle">
            {timeline.length} visits recorded
          </div>
        </div>
        
        <div className="table-container">
          <table className="visits-table">
            <thead>
              <tr>
                <th className="text-center">#</th>
                <th className="text-center">Visit Time</th>
                <th className="text-center">Customer</th>
                <th className="text-center">Rep Location</th>
                <th className="text-center">Distance to Customer (km)</th>
                <th className="text-center">Time Gap (min)</th>
                <th className="text-center">Distance from Last (km)</th>
                <th className="text-center">Notes</th>
                <th className="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {timeline.map((visit, index) => {
                const distToCustomer = calculateDistanceToCustomer(visit);
                
                return (
                  <tr key={index} className="visit-row">
                    <td className="text-center visit-number">{index + 1}</td>
                    <td className="text-center visit-time">
                      {formatDateForDisplay(visit._dt)}
                    </td>
                    <td className="text-center customer-name">
                      {visit.Customer}
                    </td>
                    <td className="text-center rep-location">
                      <RepLocationCell visit={visit} />
                    </td>
                    <td className="text-center distance">
                      {distToCustomer}
                    </td>
                    <td className="text-center time-gap">
                      {visit.idleMins !== null ? Math.round(visit.idleMins) : '-'}
                    </td>
                    <td className="text-center distance-last">
                      {visit.distKm !== null ? visit.distKm.toFixed(2) : '-'}
                    </td>
                    <td className="text-center notes">
                      {visit.Notes || '-'}
                    </td>
                    <td className="text-center status">
                      <StatusBadge fraudReason={visit.fraudReason} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CCardBody>
    </CCard>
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
        <CBadge color="primary" className="location-badge">
          <CIcon icon={cilLocationPin} />
          <span>View Location</span>
        </CBadge>
      </a>
    );
  }
  
  return (
    <CBadge color="secondary" className="location-badge">
      <CIcon icon={cilLocationPin} />
      <span>Not Available</span>
    </CBadge>
  );
};

// Helper component for status badge
const StatusBadge = ({ fraudReason }) => {
  if (fraudReason) {
    return (
      <CBadge 
        color="danger" 
        className="status-badge fraud"
      >
        {fraudReason}
      </CBadge>
    );
  }
  
  return (
    <CBadge 
      color="success" 
      className="status-badge success"
    >
      {FRAUD_REASONS.NO_ISSUES}
    </CBadge>
  );
};

// Helper function to calculate distance to customer
const calculateDistanceToCustomer = (visit) => {
  if (!visit.locationstamp || !visit['Customer Location']) return '-';
  
  const repLocation = parseLatLng(visit.locationstamp);
  const customerLocation = parseLatLng(visit['Customer Location']);
  
  if (!repLocation || !customerLocation) return '-';
  
  const distance = getDistance(
    repLocation.lat, 
    repLocation.lng, 
    customerLocation.lat, 
    customerLocation.lng
  );
  
  return distance.toFixed(2);
};

export default VisitsTable;
