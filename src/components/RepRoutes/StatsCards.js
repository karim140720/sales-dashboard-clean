// Enhanced Stats Cards Component
import React, { useMemo } from 'react';
import { CCard, CCardBody, CRow, CCol } from '@coreui/react';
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
import { formatTimeForDisplay, formatDate } from '../../utils/dateUtils';
import { getDistance } from '../../utils/mapUtils';
import { parseLatLng } from '../../utils/mapUtils';
import './StatsCards.css';

// Register Chart.js components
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

const StatsCards = ({ 
  visitStats, 
  chartData, 
  fraudStats,
  trackingData = [],
  dateRange = null,
  loading = false 
}) => {
  if (loading) {
    return (
      <CRow className="g-3 mb-4">
        {[...Array(5)].map((_, i) => (
          <CCol key={i} xs={12} sm={6} md={4} lg={2} className="d-flex">
            <CCard className="w-100 stats-card loading">
              <CCardBody className="d-flex flex-column align-items-center justify-content-center py-3 text-center">
                <div className="skeleton-loader" />
              </CCardBody>
            </CCard>
          </CCol>
        ))}
      </CRow>
    );
  }

  if (!visitStats) {
    return null;
  }

  const { firstVisit, lastVisit, timeline, totalDistance } = visitStats;
  const fraudCount = fraudStats?.fraudVisits || 0;

  // Calculate enhanced metrics from tracking data
  const enhancedMetrics = useMemo(() => {
    if (!trackingData || trackingData.length === 0) {
      return {
        firstLocation: null,
        lastLocation: null,
        avgIdleTime: 0,
        totalDistanceKm: totalDistance || 0,
        avgDistancePerDay: 0,
        daysInRange: 0
      };
    }

    // Filter valid tracking points
    const validPoints = trackingData
      .filter(t => t && t.hasValidCoords && t.lat && t.lng && t.timestamp)
      .sort((a, b) => {
        const timeA = a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp);
        const timeB = b.timestamp instanceof Date ? b.timestamp : new Date(b.timestamp);
        return timeA - timeB;
      });

    if (validPoints.length === 0) {
      return {
        firstLocation: null,
        lastLocation: null,
        avgIdleTime: 0,
        totalDistanceKm: totalDistance || 0,
        avgDistancePerDay: 0,
        daysInRange: 0
      };
    }

    // First and last location tracking points
    const firstLocation = validPoints[0];
    const lastLocation = validPoints[validPoints.length - 1];

    // Calculate total distance from tracking points
    let totalDistanceFromTracking = 0;
    let idleTimes = [];
    
    for (let i = 1; i < validPoints.length; i++) {
      const prev = validPoints[i - 1];
      const curr = validPoints[i];
      
      const distance = getDistance(prev.lat, prev.lng, curr.lat, curr.lng);
      totalDistanceFromTracking += distance;
      
      // Calculate idle time (time spent in same location)
      const timeA = prev.timestamp instanceof Date ? prev.timestamp : new Date(prev.timestamp);
      const timeB = curr.timestamp instanceof Date ? curr.timestamp : new Date(curr.timestamp);
      const timeDiff = (timeB - timeA) / 1000 / 60; // minutes
      
      // If distance is less than 50 meters, consider it idle time
      if (distance * 1000 < 50) {
        idleTimes.push(timeDiff);
      }
    }

    // Calculate average idle time
    const avgIdleTime = idleTimes.length > 0 
      ? idleTimes.reduce((sum, t) => sum + t, 0) / idleTimes.length 
      : 0;

    // Calculate days in date range
    let daysInRange = 1;
    if (dateRange && dateRange.start && dateRange.end) {
      const start = dateRange.start instanceof Date ? dateRange.start : new Date(dateRange.start);
      const end = dateRange.end instanceof Date ? dateRange.end : new Date(dateRange.end);
      daysInRange = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    }

    // Use tracking distance if available, otherwise use visit distance
    const finalTotalDistance = totalDistanceFromTracking > 0 
      ? totalDistanceFromTracking 
      : (totalDistance || 0);
    
    const avgDistancePerDay = daysInRange > 0 ? finalTotalDistance / daysInRange : 0;

    return {
      firstLocation,
      lastLocation,
      avgIdleTime,
      totalDistanceKm: finalTotalDistance,
      avgDistancePerDay,
      daysInRange
    };
  }, [trackingData, totalDistance, dateRange]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
        rtl: true,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#321fdb',
        borderWidth: 1,
        callbacks: {
          label: (ctx) => `عدد الزيارات: ${ctx.parsed.y}`,
        },
      },
    },
    layout: {
      padding: { left: 0, right: 0, top: 8, bottom: 8 },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { 
          font: { family: 'Cairo, sans-serif' }, 
          color: '#666', 
          align: 'end' 
        },
        reverse: true,
      },
      y: {
        grid: { color: '#eee' },
        ticks: { 
          font: { family: 'Cairo, sans-serif' }, 
          color: '#666', 
          align: 'end' 
        },
      },
    },
    locale: 'ar',
    direction: 'rtl',
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
    return formatTimeForDisplay(date);
  };

  const formatLocation = (point) => {
    if (!point) return 'N/A';
    return `${point.lat?.toFixed(6)}, ${point.lng?.toFixed(6)}`;
  };

  return (
    <div className="dashboard-card" style={{ marginBottom: '1rem' }}>
      <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
        <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>📊 Route Analytics & Insights</h3>
      </div>
      <div className="dashboard-card-body" style={{ padding: '1rem' }}>
        <CRow className="g-2 mb-3">
          {/* First Location Tracking Point (First Login) */}
          <CCol xs={6} sm={4} md={3} lg={2}>
            <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
              <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)' }}>
                🟢
              </div>
              <div className="stat-card-content">
                <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>First Login</div>
                <div className="stat-card-value" style={{ fontSize: '1rem' }}>
                  {enhancedMetrics.firstLocation ? formatTime(enhancedMetrics.firstLocation.timestamp) : 'N/A'}
                </div>
              </div>
            </div>
          </CCol>

          {/* Last Known Location (Last Seen) */}
          <CCol xs={6} sm={4} md={3} lg={2}>
            <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
              <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(239, 68, 68) 0%, rgb(220, 38, 38) 100%)' }}>
                🔴
              </div>
              <div className="stat-card-content">
                <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Last Seen</div>
                <div className="stat-card-value" style={{ fontSize: '1rem' }}>
                  {enhancedMetrics.lastLocation ? formatTime(enhancedMetrics.lastLocation.timestamp) : 'N/A'}
                </div>
              </div>
            </div>
          </CCol>

          {/* Average Idle Time */}
          <CCol xs={6} sm={4} md={3} lg={2}>
            <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
              <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(245, 158, 11) 0%, rgb(217, 119, 6) 100%)' }}>
                ⏱️
              </div>
              <div className="stat-card-content">
                <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Avg Idle Time</div>
                <div className="stat-card-value" style={{ fontSize: '1rem' }}>
                  {enhancedMetrics.avgIdleTime > 0 
                    ? `${Math.round(enhancedMetrics.avgIdleTime)} min`
                    : '0 min'}
                </div>
              </div>
            </div>
          </CCol>

          {/* Total Distance */}
          <CCol xs={6} sm={4} md={3} lg={2}>
            <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
              <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                📍
              </div>
              <div className="stat-card-content">
                <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Total Distance</div>
                <div className="stat-card-value" style={{ fontSize: '1rem' }}>
                  {enhancedMetrics.totalDistanceKm.toFixed(2)} km
                </div>
              </div>
            </div>
          </CCol>

          {/* Average Distance Per Day */}
          {enhancedMetrics.daysInRange > 1 && (
            <CCol xs={6} sm={4} md={3} lg={2}>
              <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(59, 130, 246) 0%, rgb(37, 99, 235) 100%)' }}>
                  📊
                </div>
                <div className="stat-card-content">
                  <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Avg Distance/Day</div>
                  <div className="stat-card-value" style={{ fontSize: '1rem' }}>
                    {enhancedMetrics.avgDistancePerDay.toFixed(2)} km
                  </div>
                </div>
              </div>
            </CCol>
          )}

          {/* Total Visits */}
          <CCol xs={6} sm={4} md={3} lg={2}>
            <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
              <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)' }}>
                📋
              </div>
              <div className="stat-card-content">
                <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Total Visits</div>
                <div className="stat-card-value" style={{ fontSize: '1rem' }}>{timeline.length}</div>
              </div>
            </div>
          </CCol>

          {/* First Visit */}
          <CCol xs={6} sm={4} md={3} lg={2}>
            <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
              <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)' }}>
                🕑
              </div>
              <div className="stat-card-content">
                <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>First Visit</div>
                <div className="stat-card-value" style={{ fontSize: '1rem' }}>
                  {formatTimeForDisplay(firstVisit?._dt)}
                </div>
              </div>
            </div>
          </CCol>

          {/* Last Visit */}
          <CCol xs={6} sm={4} md={3} lg={2}>
            <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
              <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(239, 68, 68) 0%, rgb(220, 38, 38) 100%)' }}>
                🕔
              </div>
              <div className="stat-card-content">
                <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Last Visit</div>
                <div className="stat-card-value" style={{ fontSize: '1rem' }}>
                  {formatTimeForDisplay(lastVisit?._dt)}
                </div>
              </div>
            </div>
          </CCol>

          {/* Fraud Visits */}
          {fraudCount > 0 && (
            <CCol xs={6} sm={4} md={3} lg={2}>
              <div className="dashboard-stat-card" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                <div className="stat-card-icon" style={{ width: '40px', height: '40px', fontSize: '1.25rem', borderRadius: '10px', background: 'linear-gradient(135deg, rgb(245, 158, 11) 0%, rgb(217, 119, 6) 100%)' }}>
                  ⚠️
                </div>
                <div className="stat-card-content">
                  <div className="stat-card-label" style={{ fontSize: '0.7rem', marginBottom: '0.15rem' }}>Needs Review</div>
                  <div className="stat-card-value" style={{ fontSize: '1rem' }}>{fraudCount}</div>
                </div>
              </div>
            </CCol>
          )}
        </CRow>

        {/* Visits Per Hour Chart */}
        {chartData && (
          <div className="dashboard-card" style={{ marginTop: '1rem' }}>
            <div className="dashboard-card-header" style={{ padding: '0.75rem 1rem', background: 'linear-gradient(135deg, rgba(99, 78, 155, 0.1) 0%, rgba(139, 123, 184, 0.1) 100%)' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0, color: '#1a202c' }}>Visits Per Hour</h3>
            </div>
            <div className="dashboard-card-body" style={{ padding: '1rem' }}>
              <div style={{ height: '300px' }}>
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCards;
