// Top 10 Tracking Points Component (grouped by 10-50 meter range)
import React, { useMemo } from 'react';
import { CCard, CCardBody, CCardHeader, CTable, CTableHead, CTableRow, CTableHeaderCell, CTableBody, CTableDataCell } from '@coreui/react';
import { formatDate } from '../../utils/dateUtils';

// Helper function to calculate distance in meters between two coordinates
function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in meters
}

// Helper function to group tracking points by proximity (10-50 meter range)
function groupTrackingPointsByProximity(trackingData, maxDistanceMeters = 50) {
  const groups = [];
  
  trackingData.forEach(point => {
    if (!point.hasValidCoords || !point.lat || !point.lng) return;
    
    let addedToGroup = false;
    for (let group of groups) {
      const distance = getDistanceMeters(
        group.center.lat, 
        group.center.lng, 
        point.lat, 
        point.lng
      );
      
      if (distance <= maxDistanceMeters) {
        group.points.push(point);
        // Update center as average of all points
        const totalLat = group.points.reduce((sum, p) => sum + p.lat, 0);
        const totalLng = group.points.reduce((sum, p) => sum + p.lng, 0);
        group.center = {
          lat: totalLat / group.points.length,
          lng: totalLng / group.points.length
        };
        addedToGroup = true;
        break;
      }
    }
    
    if (!addedToGroup) {
      groups.push({
        center: { lat: point.lat, lng: point.lng },
        points: [point]
      });
    }
  });
  
  return groups.sort((a, b) => b.points.length - a.points.length);
}

const TopTrackingPoints = ({ trackingData = [], selectedReps = [], dateRange = null, loading = false }) => {
  const topTrackingPoints = useMemo(() => {
    if (!trackingData || trackingData.length === 0) return [];

    // Filter by selected reps if any are selected
    let filteredData = trackingData;
    if (selectedReps.length > 0) {
      filteredData = trackingData.filter(track => {
        const rep = track.Rep || track.rep_email || 'Unknown';
        return selectedReps.some(selectedRep => 
          rep.toLowerCase().includes(selectedRep.toLowerCase()) || 
          selectedRep.toLowerCase().includes(rep.toLowerCase())
        );
      });
    }

    // Group tracking points by proximity
    const groups = groupTrackingPointsByProximity(filteredData, 50);

    // Process groups to get statistics
    return groups.slice(0, 10).map(group => {
      const sortedPoints = group.points.sort((a, b) => {
        const timeA = a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp);
        const timeB = b.timestamp instanceof Date ? b.timestamp : new Date(b.timestamp);
        return timeA - timeB;
      });

      const firstPoint = sortedPoints[0];
      const lastPoint = sortedPoints[sortedPoints.length - 1];
      const firstTime = firstPoint.timestamp instanceof Date ? firstPoint.timestamp : new Date(firstPoint.timestamp);
      const lastTime = lastPoint.timestamp instanceof Date ? lastPoint.timestamp : new Date(lastPoint.timestamp);
      const duration = (lastTime - firstTime) / 1000 / 60; // minutes

      // Get unique reps
      const reps = new Set();
      group.points.forEach(p => {
        const rep = p.Rep || p.rep_email || 'Unknown';
        reps.add(rep);
      });

      return {
        center: group.center,
        pointCount: group.points.length,
        firstTime,
        lastTime,
        duration,
        reps: Array.from(reps)
      };
    });
  }, [trackingData, selectedReps]);

  if (loading) {
    return (
      <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
        <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>📍 Top 10 Tracking Points</h3>
        </div>
        <div className="dashboard-card-body" style={{ padding: '1rem' }}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (topTrackingPoints.length === 0) {
    return (
      <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
        <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>📍 Top 10 Tracking Points</h3>
        </div>
        <div className="dashboard-card-body" style={{ padding: '1rem' }}>
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>No tracking point data available</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
      <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
        <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>📍 Top 10 Tracking Points (Grouped by 10-50m range)</h3>
      </div>
      <div className="dashboard-card-body" style={{ padding: '1rem' }}>
        <div style={{ overflowX: 'auto' }}>
          <CTable hover responsive>
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell style={{ width: '50px' }}>#</CTableHeaderCell>
                <CTableHeaderCell>Coordinates</CTableHeaderCell>
                <CTableHeaderCell style={{ textAlign: 'center' }}>Point Count</CTableHeaderCell>
                <CTableHeaderCell>Reps</CTableHeaderCell>
                <CTableHeaderCell>Duration</CTableHeaderCell>
                <CTableHeaderCell>First Seen</CTableHeaderCell>
                <CTableHeaderCell>Last Seen</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {topTrackingPoints.map((point, index) => (
                <CTableRow key={`${point.center.lat}-${point.center.lng}-${index}`}>
                  <CTableDataCell>
                    <span style={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: index < 3 
                        ? 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)'
                        : 'rgba(99, 78, 155, 0.1)',
                      color: index < 3 ? 'white' : '#634e9b',
                      fontWeight: 700,
                      fontSize: '0.875rem'
                    }}>
                      {index + 1}
                    </span>
                  </CTableDataCell>
                  <CTableDataCell style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {point.center.lat.toFixed(6)}, {point.center.lng.toFixed(6)}
                  </CTableDataCell>
                  <CTableDataCell style={{ textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)',
                      color: '#634e9b',
                      fontWeight: 700,
                      fontSize: '0.875rem'
                    }}>
                      {point.pointCount}
                    </span>
                  </CTableDataCell>
                  <CTableDataCell>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                      {point.reps.slice(0, 2).map((rep, idx) => (
                        <span key={idx} style={{
                          fontSize: '0.75rem',
                          padding: '0.125rem 0.5rem',
                          borderRadius: '8px',
                          background: 'rgba(99, 78, 155, 0.1)',
                          color: '#634e9b'
                        }}>
                          {rep}
                        </span>
                      ))}
                      {point.reps.length > 2 && (
                        <span style={{
                          fontSize: '0.75rem',
                          padding: '0.125rem 0.5rem',
                          borderRadius: '8px',
                          background: 'rgba(99, 78, 155, 0.1)',
                          color: '#634e9b'
                        }}>
                          +{point.reps.length - 2}
                        </span>
                      )}
                    </div>
                  </CTableDataCell>
                  <CTableDataCell style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    {point.duration > 60 
                      ? `${Math.floor(point.duration / 60)}h ${Math.round(point.duration % 60)}m`
                      : `${Math.round(point.duration)}m`}
                  </CTableDataCell>
                  <CTableDataCell style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    {formatDate(point.firstTime)}
                  </CTableDataCell>
                  <CTableDataCell style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    {formatDate(point.lastTime)}
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        </div>
      </div>
    </div>
  );
};

export default TopTrackingPoints;

