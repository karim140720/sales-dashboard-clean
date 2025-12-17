// Enhanced Rep Selector with custom styling and no CoreUI dependencies
import React from 'react';
import './EnhancedRepSelector.css';
import { useAuth } from '../../context/AuthContext';
import { useOverviewData } from '../../views/overview/useOverviewData';

const RepSelector = ({ 
  selectedReps = [],
  selectedAssignee, 
  onToggleRep, 
  locationError, 
  criticalError,
  isTracking 
}) => {
  // Dynamic rep list - will be populated from Performance data or User management
  const REP_LIST = [
    { email: 'd.saud@dhyafatech.com', name: 'Donia', color: '#e74c3c', avatar: 'D' },
    { email: 's.mursi@dhyafatech.com', name: 'Sara', color: '#3498db', avatar: 'S' },
    { email: 's.abdelhamid@dhyafatech.com', name: 'Sara Abdelhamid', color: '#9b59b6', avatar: 'SA' },
    { email: 'm.shaaban@dhyafatech.com', name: 'Shaaban', color: '#2ecc71', avatar: 'Sh' },
    { email: 'm.abdallah@dhyafatech.com', name: 'Moamen', color: '#f39c12', avatar: 'M' }
  ];

  const { usersList = [] } = useAuth();

  // Only allow these roles to appear in the selector
  const ALLOWED_ROLES = ['sales_agent', 'supervisor'];

  // Map usersList to rep objects used by the UI and filter by role
  const authReps = (Array.isArray(usersList) ? usersList : [])
    .filter(u => ALLOWED_ROLES.includes((u.role || '').toLowerCase()))
    .map(u => ({
      email: (u.username || u.email || '').toLowerCase(),
      name: u.name || u.displayName || u.fullName || (u.username || u.email || '').split('@')[0],
      color: '#6c5ce7',
      avatar: (u.name || u.displayName || u.fullName || (u.username || u.email || '')).split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()
    }));

  // Use Targets sheet via useOverviewData when available (preferred source)
  const overview = useOverviewData();
  const targets = Array.isArray(overview.targets) ? overview.targets : [];

  const targetReps = (targets || [])
    .map(t => {
      const email = (t.email || t.Email || '').toString().trim().toLowerCase();
      const name = (t.user || t.User || t.name || t.UserName || '').toString().trim() || (email ? email.split('@')[0] : '');
      return email ? {
        email,
        name,
        color: '#5b21b6',
        avatar: name.split(' ').map(n => n[0] || '').slice(0,2).join('').toUpperCase()
      } : null;
    })
    .filter(Boolean);

  // Deduplicate target reps by email (keep first occurrence)
  const dedupedTargetReps = [];
  const seen = new Set();
  for (const r of targetReps) {
    if (!seen.has(r.email)) {
      seen.add(r.email);
      dedupedTargetReps.push(r);
    }
  }

  // Choose source for the rep list: prefer targets from sheet, then auth users, then hard-coded list
  const visibleReps = dedupedTargetReps.length > 0 ? dedupedTargetReps : (authReps.length > 0 ? authReps : REP_LIST);

  return (
    <div className="enhanced-rep-selector">
      <div className="rep-selector-header">
        <h3 className="rep-selector-title">Select Sales Representatives</h3>
        <p className="rep-selector-subtitle">
          Click to select/deselect reps. You can select multiple reps to view combined data.
          {selectedReps.length > 0 && (
            <span className="selected-count"> ({selectedReps.length} selected)</span>
          )}
        </p>
      </div>
      
      <div className="rep-cards-grid">
        {visibleReps.map(rep => {
          const isSelected = selectedReps.includes(rep.email);
          return (
            <div
              key={rep.email}
              className={`rep-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onToggleRep(rep.email)}
              role="button"
              tabIndex={0}
              aria-label={`${isSelected ? 'Deselect' : 'Select'} ${rep.name} for tracking`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleRep(rep.email);
                }
              }}
            >
            <div className="rep-card-content">
              <div className="rep-avatar-container">
                <div 
                  className="rep-avatar"
                  style={{
                    background: isSelected 
                      ? `linear-gradient(135deg, ${rep.color} 0%, ${rep.color}dd 100%)`
                      : `${rep.color}22`,
                    color: isSelected ? 'white' : rep.color,
                    borderColor: rep.color
                  }}
                >
                  {rep.avatar}
                </div>
                {isSelected && (
                  <div 
                    className="rep-status-indicator"
                    style={{ backgroundColor: rep.color }}
                  />
                )}
              </div>
              
              <div className="rep-info">
                <div className="rep-name">{rep.name}</div>
                <div className="rep-email">{rep.email.split('@')[0]}</div>
              </div>
              
              {isSelected && (
                <div className="rep-status">
                  <div 
                    className={`status-badge ${locationError ? 'error' : 'success'}`}
                  >
                    <div className="status-dot" />
                    {locationError ? 'Location Error' : 'Selected'}
                  </div>
                  
                  {locationError && !criticalError && (
                    <div className="error-message">
                      {locationError}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
};

export default RepSelector;
