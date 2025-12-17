// Custom hook for location tracking
import { useState, useEffect, useRef, useCallback } from 'react';
import LocationTracker from '../utils/locationTracking';

export function useLocationTracking(selectedAssignee) {
  const [liveTrackingPoints, setLiveTrackingPoints] = useState([]);
  const [isTracking, setIsTracking] = useState(false); // Changed to false - tracking controlled by global context
  const [locationError, setLocationError] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState('prompt');
  const locationTrackerRef = useRef(null);

  const debouncedUpdateTrackingPoints = useCallback((points) => {
    requestAnimationFrame(() => {
      setLiveTrackingPoints(points);
    });
  }, []);

  // Check geolocation permissions
  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' })
        .then(result => {
          setPermissionStatus(result.state);
          result.addEventListener('change', () => {
            setPermissionStatus(result.state);
            if (result.state === 'denied') {
              setIsTracking(false);
              setLocationError('Location permission denied. Please enable location access.');
            }
          });
        });
    }
  }, []);

  // This hook is now only for displaying tracking points, not for actual tracking
  // Actual location tracking is handled by GlobalLocationContext
  // The selectedAssignee parameter is only used for filtering/displaying data

  const criticalError = permissionStatus === 'denied' ? {
    title: 'Critical Work Policy Violation',
    message: 'Location access denied. Enable location to continue.'
  } : null;

  return {
    liveTrackingPoints, // Empty array - tracking points come from global context
    isTracking: false, // Always false - tracking controlled by global context
    locationError: null, // No errors here - handled by global context
    permissionStatus,
    criticalError,
    startTracking: () => {
      console.warn('⚠️ Location tracking is now controlled by GlobalLocationContext. Use useGlobalLocation() instead.');
    },
    stopTracking: () => {
      console.warn('⚠️ Location tracking is now controlled by GlobalLocationContext. Use useGlobalLocation() instead.');
    }
  };
}
