import React, { useState, useEffect } from 'react';
import { CButton, CAlert, CSpinner, CModal, CModalHeader, CModalBody, CModalFooter } from '@coreui/react';
import { useGlobalLocation } from '../context/GlobalLocationContext';
import permissionManager from '../utils/permissionManager';

const LocationPermissionPrompt = () => {
  const { startTracking, locationError, isTracking } = useGlobalLocation();
  const [showModal, setShowModal] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState('unknown');

  // Listen for permission status changes
  useEffect(() => {
    const unsubscribe = permissionManager.onPermissionChange('location', (status) => {
      setPermissionStatus(status);
    });

    // Check initial status
    setPermissionStatus(permissionManager.getPermissionStatus('location'));

    return unsubscribe;
  }, []);

  // Show modal for first-time users or when permission is needed
  useEffect(() => {
    if (permissionStatus === 'unknown' || permissionStatus === 'default') {
      // Show modal after a short delay for better UX
      const timer = setTimeout(() => {
        setShowModal(true);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [permissionStatus]);

  // Do not show if user has already granted permission or is already tracking
  if (permissionStatus === 'granted' || isTracking) {
    return null;
  }

  const handleEnableLocation = async () => {
    try {
      await startTracking();
      setShowModal(false);
    } catch (error) {
      console.error('Error enabling location:', error);
    }
  };

  const handleSkip = () => {
    setShowModal(false);
    // Show again after some time if still needed
    setTimeout(() => {
      if (permissionManager.getPermissionStatus('location') !== 'granted') {
        setShowModal(true);
      }
    }, 300000); // 5 minutes
  };

  return (
    <>
      {/* Floating notification for denied permissions */}
      {permissionStatus === 'denied' && (
        <div className="position-fixed" style={{
          top: '20px',
          right: '20px',
          zIndex: 9999,
          maxWidth: '400px'
        }}>
          <CAlert color="warning" className="d-flex align-items-center">
            <div className="flex-grow-1">
              <h6 className="mb-1">⚠️ Location Access Required</h6>
              <p className="mb-2 small">
                Location access is required for route optimization and visit tracking. Please enable location access in your browser settings and refresh the page.
              </p>
                <CButton
                color="warning"
                size="sm"
                onClick={() => {
                  if (window.safeReload) window.safeReload(true)
                  else console.warn('safeReload not available — manual refresh required')
                }}
              >
                Refresh Page
              </CButton>
            </div>
          </CAlert>
        </div>
      )}

      {/* Modal for first-time permission request */}
      <CModal visible={showModal} onClose={handleSkip} size="lg">
        <CModalHeader>
          <h5>📍 Location Permission Required</h5>
        </CModalHeader>
        <CModalBody>
          <div className="text-center mb-4">
            <div className="mb-3" style={{ fontSize: '4rem' }}>📍</div>
            <h6>Enable Location Tracking</h6>
            <p className="text-muted">
              This application requires location access to provide accurate route optimization, visit tracking, and location-based features.
            </p>
          </div>

          <div className="mb-3">
            <h6>Why do we need location access?</h6>
            <ul className="text-muted small">
              <li>Track your location for visit logging</li>
              <li>Optimize routes for better efficiency</li>
              <li>Provide location-based customer recommendations</li>
              <li>Enable real-time location sharing with supervisors</li>
            </ul>
          </div>

          {locationError && (
            <CAlert color="danger" className="small">
              {locationError}
            </CAlert>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={handleSkip}>
            Maybe Later
          </CButton>
          <CButton
            color="primary"
            onClick={handleEnableLocation}
            disabled={isTracking}
          >
            {isTracking ? (
              <>
                <CSpinner size="sm" className="me-2" />
                Enabling...
              </>
            ) : (
              <>
                <span className="me-2">📍</span>
                Enable Location
              </>
            )}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default LocationPermissionPrompt;
