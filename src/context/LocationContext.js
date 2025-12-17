import React, { createContext, useContext, useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { CButton } from '@coreui/react';

const LocationContext = createContext();

export function useLocation() {
  return useContext(LocationContext);
}

export function LocationProvider({ children }) {
  const [criticalError, setCriticalError] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState('prompt');

  useEffect(() => {
    checkLocationPermission();

    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' })
        .then(permissionStatus => {
          permissionStatus.addEventListener('change', checkLocationPermission);
        });
    }
  }, []);

  const userRole = 'telesales'; // Replace with dynamic role fetching logic

  const checkLocationPermission = async () => {
    if (userRole === 'telesales') {
      setPermissionStatus('granted');
      return;
    }

    if (navigator.permissions) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' });
        setPermissionStatus(result.state);

        if (result.state === 'denied') {
          setCriticalError({
            title: 'مخالفة سياسة العمل ⚠️',
            message: 'تم رفض إذن الموقع. هذا يُعد مخالفة لسياسة العمل ولن يعمل التطبيق إلا بعد تفعيل خدمة الموقع من المتصفح.'
              });
        }
      } catch (error) {
        console.error('Error checking location permission:', error);
      }
    }
  };

  return (
    <LocationContext.Provider value={{ permissionStatus, criticalError }}>
      {children}

      <Modal
        show={!!criticalError}
        onHide={() => {}}
        backdrop="static"
        keyboard={false}
        centered
      >
        <Modal.Header style={{ direction: 'rtl', textAlign: 'right' }} className="bg-danger text-white">
<Modal.Title style={{ direction: 'rtl', textAlign: 'right' }}>
  {criticalError?.title}
</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ direction: 'rtl', textAlign: 'right' }}>
          <p className="mb-3">{criticalError?.message}</p>
          <ol className="mt-2">
          </ol>
        </Modal.Body>
        <Modal.Footer>
          <CButton color="danger" onClick={() => {
            if (window.safeReload) window.safeReload(true)
            else console.warn('safeReload not available — manual refresh required')
          }}>
            Refresh Page
          </CButton>
        </Modal.Footer>
      </Modal>
    </LocationContext.Provider>
  );
}
