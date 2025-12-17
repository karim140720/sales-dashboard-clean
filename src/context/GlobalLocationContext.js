import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import LocationTracker from '../utils/locationTracking';
import permissionManager from '../utils/permissionManager';
import backgroundLocationService from '../utils/backgroundLocationService';

const GlobalLocationContext = createContext();

export function useGlobalLocation() {
  const context = useContext(GlobalLocationContext);
  if (!context) {
    throw new Error('useGlobalLocation must be used within a GlobalLocationProvider');
  }
  return context;
}

export function GlobalLocationProvider({ children }) {
  const [isTracking, setIsTracking] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState('prompt');
  const [currentUser, setCurrentUser] = useState(null);
  const [hasUserGesture, setHasUserGesture] = useState(false);
  const [liveTrackingPoints, setLiveTrackingPoints] = useState([]);
  const locationTrackerRef = useRef(null);

  // Get current user from localStorage or auth context
  useEffect(() => {
    const checkUser = () => {
      const user = localStorage.getItem('user');
      if (user) {
        try {
          const userData = JSON.parse(user);
          const userEmail = userData.email || userData.username;
          if (userEmail && userEmail !== currentUser) {
            setCurrentUser(userEmail);
            console.log('✅ User detected for location tracking:', userEmail);
          }
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      } else if (currentUser) {
        // User logged out
        setCurrentUser(null);
      }
    };

    // Check immediately
    checkUser();

    // Also check when localStorage changes (in case user logs in)
    const handleStorageChange = (e) => {
      if (e.key === 'user') {
        checkUser();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentUser]);

  // Auto-start tracking when user logs in and permission is already granted
  useEffect(() => {
    if (currentUser && permissionStatus === 'granted' && !isTracking) {
      console.log('✅ User logged in with location permission, starting tracking automatically...');
      setHasUserGesture(true);
      setIsTracking(true);
    }
  }, [currentUser, permissionStatus, isTracking]);

  // Initialize permissions and listen for changes
  useEffect(() => {
    // Initialize permission manager
    permissionManager.initializePermissions();

    // Listen for location permission changes
    const unsubscribeLocation = permissionManager.onPermissionChange('location', (status) => {
      setPermissionStatus(status);
      if (status === 'denied') {
        setIsTracking(false);
        setLocationError('Location permission denied. Please enable location access.');
      } else if (status === 'granted' && currentUser && !isTracking) {
        // Auto-start tracking when permission is granted and user is logged in
        console.log('✅ Location permission granted, starting tracking automatically...');
        setHasUserGesture(true);
        setIsTracking(true);
      }
    });

    // Listen for camera permission changes (for potential future use)
    permissionManager.onPermissionChange('camera', (status) => {
      console.log('Camera permission status:', status);
    });

    // Listen for notification permission changes (for potential future use)
    permissionManager.onPermissionChange('notifications', (status) => {
      console.log('Notification permission status:', status);
    });

    return () => {
      unsubscribeLocation();
    };
  }, []);

  // Initialize background location service on mount
  useEffect(() => {
    const initBackgroundService = async () => {
      try {
        console.log('🔄 Initializing background location service...');
        const initialized = await backgroundLocationService.initialize();
        if (initialized) {
          console.log('✅ Background location service ready');
        }
      } catch (error) {
        console.warn('⚠️ Background location service initialization failed:', error);
      }
    };

    initBackgroundService();

    return () => {
      // Cleanup on unmount
      backgroundLocationService.close();
    };
  }, []);

  // Initialize global location tracker
  useEffect(() => {
    console.log('🔍 Location tracking conditions:', {
      currentUser: !!currentUser,
      isTracking,
      hasUserGesture,
      hasTracker: !!locationTrackerRef.current,
      permissionStatus
    });
    
    if (currentUser && isTracking && hasUserGesture && !locationTrackerRef.current) {
      console.log('🚀 Starting location tracker for user:', currentUser);
      locationTrackerRef.current = new LocationTracker(currentUser, {
        onError: (error) => {
          setIsTracking(false);
          if (error.code === 1) setLocationError('Location access denied.');
          else if (error.code === 2) setLocationError('Unable to detect location.');
          else if (error.code === 3) setLocationError('Location request timed out.');
          else setLocationError('Error tracking location.');
        },
        onSuccess: (position) => {
          setLocationError(null);
          const timestamp = new Date();
          const trackingPoint = {
            Rep: currentUser,
            timestamp: timestamp,
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            hasValidCoords: true,
            isLive: true
          };
          
          // Add to live tracking points
          setLiveTrackingPoints(prev => {
            const newPoints = [...prev, trackingPoint];
            // Keep only last 100 points for performance
            return newPoints.slice(-100);
          });
          
          console.log('✅ Location tracked successfully:', {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            user: currentUser,
            timestamp: timestamp.toISOString()
          });
        }
      });
      
      // Start the location tracking
      locationTrackerRef.current.start();
    }
    
    return () => {
      if (locationTrackerRef.current) {
        locationTrackerRef.current.stop();
        locationTrackerRef.current = null;
      }
    };
  }, [currentUser, isTracking, hasUserGesture]);

  // Handle tracking state changes
  useEffect(() => {
    if (locationTrackerRef.current) {
      if (isTracking) {
        locationTrackerRef.current.start();
      } else {
        locationTrackerRef.current.stop();
      }
    }
  }, [isTracking]);

  const startTracking = async () => {
    if (!currentUser) {
      console.log('⏳ Waiting for user authentication before starting location tracking...');
      return;
    }

    try {
      // Check current permission status
      const currentStatus = permissionManager.getPermissionStatus('location');

      if (currentStatus === 'granted') {
        // Permission already granted, start tracking immediately
        console.log('✅ Location permission already granted, starting tracking...');
        setHasUserGesture(true);
        setIsTracking(true);
        
        // Start background location service
        try {
          console.log('📱 Starting background location tracking...');
          const bgStarted = await backgroundLocationService.startTracking(currentUser);
          if (bgStarted) {
            console.log('✅ Background location tracking started');
          }
        } catch (error) {
          console.warn('⚠️ Background location tracking failed to start:', error);
          // Continue with foreground tracking anyway
        }
      } else if (currentStatus === 'denied') {
        // Permission denied, show error and try to request again
        setLocationError('Location access denied. Please enable location access in your browser settings.');
      } else if (currentStatus === 'unknown' || currentStatus === 'default') {
        // Permission not yet requested, try to request it
        console.log('🔄 Requesting location permission...');
        try {
          await permissionManager.requestLocationPermission();
          const newStatus = permissionManager.getPermissionStatus('location');

          if (newStatus === 'granted') {
            setHasUserGesture(true);
            setIsTracking(true);
            console.log('✅ Location permission granted and tracking started');
            
            // Start background location service
            try {
              const bgStarted = await backgroundLocationService.startTracking(currentUser);
              if (bgStarted) {
                console.log('✅ Background location tracking started');
              }
            } catch (error) {
              console.warn('⚠️ Background location tracking failed to start:', error);
            }
          } else {
            setLocationError('Location access denied. Please enable location access.');
          }
        } catch (error) {
          console.error('❌ Failed to request location permission:', error);
          setLocationError('Failed to request location permission. Please check your browser settings.');
        }
      }
    } catch (error) {
      console.error('❌ Error in startTracking:', error);
      setLocationError('Error starting location tracking. Please try again.');
    }
  };

  const stopTracking = () => {
    console.log('⏹️ Stopping location tracking');
    setIsTracking(false);
    // Note: Background service will continue in certain scenarios
    // To fully stop it, call backgroundLocationService.stopTracking() directly
  };

  const value = {
    isTracking,
    locationError: locationError && locationError !== 'No user logged in. Please log in to start location tracking.' ? locationError : null,
    permissionStatus,
    currentUser,
    hasUserGesture,
    liveTrackingPoints,
    startTracking,
    stopTracking,
    criticalError: permissionStatus === 'denied' ? {
      title: 'Critical Work Policy Violation',
      message: 'Location access denied. Enable location to continue.'
    } : null
  };

  return (
    <GlobalLocationContext.Provider value={value}>
      {children}
    </GlobalLocationContext.Provider>
  );
}
