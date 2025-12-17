import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CCard, CCardBody, CCardHeader, CBadge, CRow, CCol, CSpinner, CButton } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import {
  cilSearch,
  cilLocationPin,
  cilMap,
  cilCalendar,
  cilFilter,
  cilX,
  cilCheckAlt,
  cilWarning,
  cilChartLine,
  cilPeople,
  cilDirections,
} from '@coreui/icons';
import { COMPANY_LOCATION } from '../../config/companyConfig';
import { formatDateForDisplay } from '../../utils/dateUtils';
import './VisitsMonitoringDashboard.scss';

/**
 * VisitsMonitoringDashboard
 * Comprehensive monitoring dashboard for all visits with Google Maps integration
 */
const VisitsMonitoringDashboard = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, today, week, pending, completed
  const [selectedRep, setSelectedRep] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRoutePopup, setShowRoutePopup] = useState(false);
  const [selectedDayRoute, setSelectedDayRoute] = useState(null);

  // Fetch visits data
  useEffect(() => {
    fetchVisits();
    const interval = setInterval(fetchVisits, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchVisits = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch from your API
      const response = await fetch('/api/visits');
      if (!response.ok) throw new Error('Failed to fetch visits');
      const data = await response.json();
      setVisits(data || []);
    } catch (error) {
      console.error('Error fetching visits:', error);
      setVisits([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Get unique representatives
  const reps = useMemo(() => {
    const uniqueReps = [...new Set(visits.map((v) => v.Assignee || v.assignee).filter(Boolean))];
    return uniqueReps.sort();
  }, [visits]);

  // Filter visits
  const filteredVisits = useMemo(() => {
    let result = [...visits];

    // Filter by rep
    if (selectedRep) {
      result = result.filter((v) => (v.Assignee || v.assignee) === selectedRep);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (v) =>
          (v.Customer || v.CustomerName || '').toLowerCase().includes(q) ||
          (v.District || v.district || '').toLowerCase().includes(q) ||
          (v.Assignee || v.assignee || '').toLowerCase().includes(q)
      );
    }

    // Filter by date/status
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());

    if (filter === 'today') {
      result = result.filter((v) => {
        const visitDate = new Date(v._dt || v.timestamp || v.visit_date);
        const vDay = new Date(visitDate.getFullYear(), visitDate.getMonth(), visitDate.getDate());
        return vDay.getTime() === today.getTime();
      });
    } else if (filter === 'week') {
      result = result.filter((v) => {
        const visitDate = new Date(v._dt || v.timestamp || v.visit_date);
        const vDay = new Date(visitDate.getFullYear(), visitDate.getMonth(), visitDate.getDate());
        return vDay >= weekStart && vDay <= today;
      });
    } else if (filter === 'pending') {
      result = result.filter((v) => !v.completed && !v.fraudReason);
    } else if (filter === 'completed') {
      result = result.filter((v) => v.completed);
    }

    return result.sort(
      (a, b) => new Date(b._dt || b.timestamp || 0) - new Date(a._dt || a.timestamp || 0)
    );
  }, [visits, selectedRep, searchQuery, filter]);

  // Get stats
  const stats = useMemo(() => {
    return {
      total: visits.length,
      completed: visits.filter((v) => v.completed).length,
      pending: visits.filter((v) => !v.completed && !v.fraudReason).length,
      issues: visits.filter((v) => v.fraudReason).length,
      reps: new Set(visits.map((v) => v.Assignee || v.assignee).filter(Boolean)).size,
    };
  }, [visits]);

  // Get visits by rep and date for route mapping
  const getRepDayRoute = useCallback((rep, dateStr) => {
    const routeVisits = filteredVisits.filter((v) => {
      const vRep = v.Assignee || v.assignee;
      const vDate = new Date(v._dt || v.timestamp || v.visit_date);
      const visitDateStr = vDate.toISOString().split('T')[0];
      return vRep === rep && visitDateStr === dateStr;
    });

    return routeVisits
      .map((v) => {
        const lat = v.Latitude || v.lat || (v.CustomerLocation && String(v.CustomerLocation).split(',')[0]);
        const lng = v.Longitude || v.lng || (v.CustomerLocation && String(v.CustomerLocation).split(',')[1]);
        return {
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          name: v.Customer || v.CustomerName || 'Unknown',
          id: v.id,
        };
      })
      .filter((p) => !isNaN(p.lat) && !isNaN(p.lng));
  }, [filteredVisits]);

  // Open Google Maps with route
  const startGoogleMapsRoute = useCallback(
    (rep, dateStr) => {
      const routePoints = getRepDayRoute(rep, dateStr);
      if (routePoints.length === 0) {
        alert('No valid coordinates found for this route');
        return;
      }

      // Build Google Maps URL with waypoints
      const startPoint = COMPANY_LOCATION;
      let mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${startPoint.lat},${startPoint.lng}`;

      // Add waypoints (all but last point)
      if (routePoints.length > 1) {
        const waypoints = routePoints.slice(0, -1).map((p) => `${p.lat},${p.lng}`).join('|');
        mapsUrl += `&waypoints=${waypoints}`;
      }

      // Add destination (last point or only point)
      const destination = routePoints[routePoints.length - 1];
      mapsUrl += `&destination=${destination.lat},${destination.lng}`;

      window.open(mapsUrl, '_blank');
    },
    [getRepDayRoute]
  );

  return (
    <div className="visits-monitoring-dashboard">
      {/* Header Stats */}
      <CRow className="mb-4">
        <CCol xs={6} sm={6} md={3} className="mb-3">
          <CCard className="stat-card stat-total">
            <CCardBody className="p-3">
              <div className="stat-number">{stats.total}</div>
              <div className="stat-label">Total Visits</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol xs={6} sm={6} md={3} className="mb-3">
          <CCard className="stat-card stat-completed">
            <CCardBody className="p-3">
              <div className="stat-number">{stats.completed}</div>
              <div className="stat-label">Completed</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol xs={6} sm={6} md={3} className="mb-3">
          <CCard className="stat-card stat-pending">
            <CCardBody className="p-3">
              <div className="stat-number">{stats.pending}</div>
              <div className="stat-label">Pending</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol xs={6} sm={6} md={3} className="mb-3">
          <CCard className="stat-card stat-issues">
            <CCardBody className="p-3">
              <div className="stat-number">{stats.issues}</div>
              <div className="stat-label">Issues</div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* Controls */}
      <CCard className="mb-4">
        <CCardBody className="p-4">
          <CRow className="align-items-end">
            {/* Search */}
            <CCol md={6} className="mb-3 mb-md-0">
              <label className="form-label">
                <CIcon icon={cilSearch} className="me-2" />
                Search
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Search by customer, district, or rep..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </CCol>

            {/* Filter Buttons */}
            <CCol md={6}>
              <label className="form-label d-block mb-2">
                <CIcon icon={cilFilter} className="me-2" />
                Filter
              </label>
              <div className="filter-buttons">
                {['all', 'today', 'week', 'pending', 'completed'].map((f) => (
                  <button
                    key={f}
                    className={`filter-btn ${filter === f ? 'active' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </CCol>
          </CRow>

          {/* Rep Selector */}
          <CRow className="mt-3">
            <CCol md={12}>
              <label className="form-label">
                <CIcon icon={cilPeople} className="me-2" />
                Filter by Representative
              </label>
              <div className="rep-selector">
                <button
                  className={`rep-btn ${!selectedRep ? 'active' : ''}`}
                  onClick={() => setSelectedRep(null)}
                >
                  All
                </button>
                {reps.map((rep) => (
                  <button
                    key={rep}
                    className={`rep-btn ${selectedRep === rep ? 'active' : ''}`}
                    onClick={() => setSelectedRep(rep)}
                  >
                    {rep}
                  </button>
                ))}
              </div>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* Visits Table */}
      <CCard>
        <CCardHeader className="visits-table-header">
          <span className="font-weight-bold">
            Monitoring Visits ({filteredVisits.length})
          </span>
          {loading && <CSpinner size="sm" color="primary" className="ms-2" />}
        </CCardHeader>
        <CCardBody className="p-0">
          {loading && filteredVisits.length === 0 ? (
            <div className="text-center py-5">
              <CSpinner color="primary" />
              <p className="mt-3">Loading visits...</p>
            </div>
          ) : filteredVisits.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <CIcon icon={cilLocationPin} size="xl" />
              <p className="mt-2">No visits found</p>
            </div>
          ) : (
            <div className="visits-list">
              {filteredVisits.map((visit, index) => (
                <div key={`${visit.id}-${index}`} className="visit-item">
                  <div className="visit-item-header">
                    <div className="visit-main-info">
                      <h5 className="visit-customer">
                        {visit.Customer || visit.CustomerName || 'Unknown'}
                      </h5>
                      <div className="visit-meta">
                        <span className="visit-date">
                          <CIcon icon={cilCalendar} size="sm" className="me-1" />
                          {formatDateForDisplay(visit._dt || visit.timestamp || visit.visit_date)}
                        </span>
                        <span className="visit-rep">
                          <CIcon icon={cilPeople} size="sm" className="me-1" />
                          {visit.Assignee || visit.assignee || 'N/A'}
                        </span>
                        <span className="visit-district">
                          <CIcon icon={cilLocationPin} size="sm" className="me-1" />
                          {visit.District || visit.district || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <div className="visit-actions">
                      <div className="visit-status">
                        {visit.completed ? (
                          <CBadge color="success">
                            <CIcon icon={cilCheckAlt} size="sm" className="me-1" />
                            Completed
                          </CBadge>
                        ) : visit.fraudReason ? (
                          <CBadge color="danger">
                            <CIcon icon={cilWarning} size="sm" className="me-1" />
                            Issue
                          </CBadge>
                        ) : (
                          <CBadge color="info">Pending</CBadge>
                        )}
                      </div>
                      {!visit.completed && (
                        <button
                          className="btn-route-map"
                          onClick={() => {
                            const dateStr = new Date(visit._dt || visit.timestamp || visit.visit_date)
                              .toISOString()
                              .split('T')[0];
                            startGoogleMapsRoute(visit.Assignee || visit.assignee, dateStr);
                          }}
                          title="Open route in Google Maps"
                        >
                          <CIcon icon={cilDirections} size="lg" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="visit-item-details">
                    <div className="detail-row">
                      <span className="detail-label">Location:</span>
                      <span className="detail-value">
                        {visit.Latitude && visit.Longitude
                          ? `${visit.Latitude.toFixed(4)}, ${visit.Longitude.toFixed(4)}`
                          : 'N/A'}
                      </span>
                    </div>
                    {visit.Notes && (
                      <div className="detail-row">
                        <span className="detail-label">Notes:</span>
                        <span className="detail-value">{visit.Notes}</span>
                      </div>
                    )}
                    {visit.fraudReason && (
                      <div className="detail-row detail-issue">
                        <span className="detail-label">Issue:</span>
                        <span className="detail-value">{visit.fraudReason}</span>
                      </div>
                    )}
                    {visit['Call Outcome'] && (
                      <div className="detail-row">
                        <span className="detail-label">Outcome:</span>
                        <span className="detail-value">{visit['Call Outcome']}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CCardBody>
      </CCard>
    </div>
  );
};

export default VisitsMonitoringDashboard;
