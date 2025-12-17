// Enhanced Rep Selector Component
import React from 'react';
import { CCard, CCardBody, CAvatar, CBadge } from '@coreui/react';
import { CONFIG } from '../../config/constants';
import './RepSelector.css';

const RepSelector = ({ 
  selectedAssignee, 
  onSelectRep, 
  locationError, 
  criticalError,
  isTracking 
}) => {
  return (
    <div className="rep-selector-container">
      <div className="rep-cards-grid">
        {CONFIG.REP_LIST.map(rep => (
          <CCard
            key={rep.email}
            className={`rep-card ${selectedAssignee === rep.email ? 'selected' : ''}`}
            onClick={() => onSelectRep(rep.email)}
            role="button"
            tabIndex={0}
            aria-label={`Select ${rep.name} for tracking`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectRep(rep.email);
              }
            }}
          >
            <CCardBody className="rep-card-body">
              <div className="rep-avatar-container">
                <CAvatar
                  className="rep-avatar"
                  style={{
                    background: selectedAssignee === rep.email ? rep.color : `${rep.color}22`,
                    color: selectedAssignee === rep.email ? 'white' : rep.color,
                  }}
                >
                  {rep.name[0]}
                </CAvatar>
                {selectedAssignee === rep.email && (
                  <div className="rep-status-indicator" style={{ backgroundColor: rep.color }} />
                )}
              </div>
              
              <div className="rep-name">{rep.name}</div>
              
              {selectedAssignee === rep.email && (
                <div className="rep-status">
                  <CBadge 
                    color={locationError ? 'danger' : 'success'} 
                    className="status-badge"
                  >
                    {locationError ? 'Location Error' : 'Live Tracking Active'}
                  </CBadge>
                  
                  {locationError && !criticalError && (
                    <div className="error-message">
                      {locationError}
                    </div>
                  )}
                </div>
              )}
            </CCardBody>
          </CCard>
        ))}
      </div>
    </div>
  );
};

export default RepSelector;
