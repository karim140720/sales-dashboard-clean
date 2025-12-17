// Agent Info Modal Component
import React from 'react';
import { formatDate, formatTimeForDisplay } from '../../utils/dateUtils';

const AgentInfoModal = ({ agent, isOpen, onClose, visits = [], trackingData = [] }) => {
  if (!isOpen || !agent) return null;

  // Get agent's last visit
  const agentVisits = visits.filter(v => {
    const rep = v.Assignee || v.assignee || '';
    return rep.toLowerCase().includes(agent.toLowerCase()) || agent.toLowerCase().includes(rep.toLowerCase());
  }).sort((a, b) => {
    const timeA = a._dt || a.timestamp || a.visit_date;
    const timeB = b._dt || b.timestamp || b.visit_date;
    return new Date(timeB) - new Date(timeA);
  });
  const lastVisit = agentVisits[0];

  // Get agent's last tracking point
  const agentTracking = trackingData
    .filter(t => {
      const rep = t.Rep || t.rep_email || '';
      return rep.toLowerCase().includes(agent.toLowerCase()) || agent.toLowerCase().includes(rep.toLowerCase());
    })
    .filter(t => t.hasValidCoords && t.lat && t.lng && t.timestamp)
    .sort((a, b) => {
      const timeA = a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp);
      const timeB = b.timestamp instanceof Date ? b.timestamp : new Date(b.timestamp);
      return timeB - timeA;
    });
  const lastTrackingPoint = agentTracking[0];
  const lastOnline = lastTrackingPoint?.timestamp;

  // Determine status (online if last tracking point is within last 5 minutes)
  const now = new Date();
  const lastOnlineTime = lastOnline instanceof Date ? lastOnline : new Date(lastOnline);
  const minutesSinceLastOnline = (now - lastOnlineTime) / 1000 / 60;
  const isOnline = minutesSinceLastOnline <= 5;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h3 className="modal-title">Agent Information</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#1a202c', fontSize: '1.25rem' }}>{agent}</h4>
            <div style={{
              display: 'inline-block',
              padding: '0.25rem 0.75rem',
              borderRadius: '12px',
              background: isOnline 
                ? 'linear-gradient(135deg, rgb(16, 185, 129) 0%, rgb(5, 150, 105) 100%)'
                : 'linear-gradient(135deg, rgb(107, 114, 128) 0%, rgb(75, 85, 99) 100%)',
              color: 'white',
              fontWeight: 600,
              fontSize: '0.875rem'
            }}>
              {isOnline ? '🟢 Online' : '⚫ Offline'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Last Visit */}
            <div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '0.25rem', textTransform: 'uppercase' }}>
                Last Visit
              </div>
              <div style={{ fontSize: '1rem', color: '#1a202c', fontWeight: 500 }}>
                {lastVisit 
                  ? formatTimeForDisplay(lastVisit._dt || lastVisit.timestamp || lastVisit.visit_date)
                  : 'No visits recorded'}
              </div>
              {lastVisit && (
                <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                  Customer: {lastVisit.Customer || lastVisit.customer_name || 'Unknown'}
                </div>
              )}
            </div>

            {/* Last Online */}
            <div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '0.25rem', textTransform: 'uppercase' }}>
                Last Online
              </div>
              <div style={{ fontSize: '1rem', color: '#1a202c', fontWeight: 500 }}>
                {lastOnline 
                  ? formatTimeForDisplay(lastOnline)
                  : 'Never'}
              </div>
              {lastOnline && (
                <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                  {Math.round(minutesSinceLastOnline)} minutes ago
                </div>
              )}
            </div>

            {/* Last Known Location */}
            {lastTrackingPoint && (
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '0.25rem', textTransform: 'uppercase' }}>
                  Last Known Location
                </div>
                <div style={{ fontSize: '1rem', color: '#1a202c', fontWeight: 500, fontFamily: 'monospace' }}>
                  {lastTrackingPoint.lat.toFixed(6)}, {lastTrackingPoint.lng.toFixed(6)}
                </div>
                <a
                  href={`https://www.google.com/maps?q=${lastTrackingPoint.lat},${lastTrackingPoint.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-block',
                    marginTop: '0.5rem',
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                    color: 'white',
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    fontWeight: 600
                  }}
                >
                  📍 View on Google Maps
                </a>
              </div>
            )}

            {/* Statistics */}
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              background: 'rgba(99, 78, 155, 0.05)', 
              borderRadius: '12px',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '1rem'
            }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Total Visits
                </div>
                <div style={{ fontSize: '1.5rem', color: '#634e9b', fontWeight: 700 }}>
                  {agentVisits.length}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Tracking Points
                </div>
                <div style={{ fontSize: '1.5rem', color: '#634e9b', fontWeight: 700 }}>
                  {agentTracking.length}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="modal-button secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgentInfoModal;

