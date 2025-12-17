import React, { useState, useEffect } from 'react';
import { CButton, CAlert, CSpinner, CModal, CModalHeader, CModalBody, CModalFooter } from '@coreui/react';
import permissionManager from '../utils/permissionManager';

const CameraPermissionPrompt = ({ onPermissionGranted, onPermissionDenied }) => {
  const [showModal, setShowModal] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState('unknown');
  const [isRequesting, setIsRequesting] = useState(false);

  // Listen for permission status changes
  useEffect(() => {
    const unsubscribe = permissionManager.onPermissionChange('camera', (status) => {
      setPermissionStatus(status);

      if (status === 'granted' && onPermissionGranted) {
        onPermissionGranted();
      } else if (status === 'denied' && onPermissionDenied) {
        onPermissionDenied();
      }
    });

    // Check initial status
    setPermissionStatus(permissionManager.getPermissionStatus('camera'));

    return unsubscribe;
  }, [onPermissionGranted, onPermissionDenied]);

  // Show modal when camera is needed but permission is unknown
  useEffect(() => {
    if (permissionStatus === 'unknown' || permissionStatus === 'default') {
      // Do not show modal immediately, wait for when camera is actually needed
      const timer = setTimeout(() => {
        setShowModal(true);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [permissionStatus]);

  // Do not show if permission is already granted or unsupported
  if (permissionStatus === 'granted' || permissionStatus === 'unsupported' || permissionStatus === 'no-camera') {
    return null;
  }

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    try {
      await permissionManager.requestCameraPermission();
      const newStatus = permissionManager.getPermissionStatus('camera');

      if (newStatus === 'granted') {
        setShowModal(false);
        if (onPermissionGranted) onPermissionGranted();
      } else {
        setShowModal(false);
        if (onPermissionDenied) onPermissionDenied();
      }
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      setShowModal(false);
      if (onPermissionDenied) onPermissionDenied();
    } finally {
      setIsRequesting(false);
    }
  };

  const handleSkip = () => {
    setShowModal(false);
    if (onPermissionDenied) onPermissionDenied();
  };

  return (
    <>
      {/* Modal for camera permission request */}
      <CModal visible={showModal} onClose={handleSkip} size="lg">
        <CModalHeader>
          <h5>📷 Camera Permission Required</h5>
        </CModalHeader>
        <CModalBody>
          <div className="text-center mb-4">
            <div className="mb-3" style={{ fontSize: '4rem' }}>📷</div>
            <h6>Enable Camera Access</h6>
            <p className="text-muted">
              Camera access is needed to capture visit photos and customer documentation.
            </p>
          </div>

          <div className="mb-3">
            <h6>Why do we need camera access?</h6>
            <ul className="text-muted small">
              <li>Capture visit photos for documentation</li>
              <li>Take customer photos for records</li>
              <li>Document product displays and conditions</li>
              <li>Enable visual check-in verification</li>
            </ul>
          </div>

          {permissionStatus === 'denied' && (
            <CAlert color="warning" className="small">
              Camera access was previously denied. Please enable camera access in your browser settings and refresh the page.
            </CAlert>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={handleSkip}>
            Cancel
          </CButton>
          <CButton
            color="primary"
            onClick={handleRequestPermission}
            disabled={isRequesting}
          >
            {isRequesting ? (
              <>
                <CSpinner size="sm" className="me-2" />
                Requesting...
              </>
            ) : (
              <>
                <span className="me-2">📷</span>
                Enable Camera
              </>
            )}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default CameraPermissionPrompt;
