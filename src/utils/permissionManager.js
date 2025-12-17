// src/utils/permissionManager.js
// Comprehensive permission management for location, camera, and notifications

class PermissionManager {
  constructor() {
    this.permissionStatus = {
      location: 'unknown',
      camera: 'unknown',
      notifications: 'unknown'
    };
    this.permissionCallbacks = {
      location: [],
      camera: [],
      notifications: []
    };
  }

  // Initialize all permissions on app startup
  async initializePermissions() {
    console.log('🔐 Initializing permission system...');

    try {
      // Check location permission
      await this.checkLocationPermission();

      // Check camera permission
      await this.checkCameraPermission();

      // Check notification permission
      await this.checkNotificationPermission();

      console.log('✅ Permission system initialized:', this.permissionStatus);
    } catch (error) {
      console.error('❌ Error initializing permissions:', error);
    }
  }

  // Location Permission Management
  async checkLocationPermission() {
    if (!navigator.permissions) {
      this.permissionStatus.location = 'unsupported';
      return;
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' });
      this.permissionStatus.location = permission.state;

      permission.addEventListener('change', () => {
        this.permissionStatus.location = permission.state;
        this.notifyCallbacks('location', permission.state);
      });

      this.notifyCallbacks('location', permission.state);
    } catch (error) {
      console.error('Error checking location permission:', error);
      this.permissionStatus.location = 'error';
    }
  }

  async requestLocationPermission() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.permissionStatus.location = 'granted';
          this.notifyCallbacks('location', 'granted');
          resolve(position);
        },
        (error) => {
          this.permissionStatus.location = 'denied';
          this.notifyCallbacks('location', 'denied');
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }

  // Camera Permission Management
  async checkCameraPermission() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.permissionStatus.camera = 'unsupported';
      return;
    }

    try {
      // Check if we can enumerate devices (indicates permission status)
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasCamera = devices.some(device => device.kind === 'videoinput');

      if (!hasCamera) {
        this.permissionStatus.camera = 'no-camera';
        return;
      }

      // Try to get camera permission by requesting a stream
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' }
        });

        // Immediately stop the stream since we just wanted to check permission
        stream.getTracks().forEach(track => track.stop());
        this.permissionStatus.camera = 'granted';
        this.notifyCallbacks('camera', 'granted');
      } catch (error) {
        if (error.name === 'NotAllowedError') {
          this.permissionStatus.camera = 'denied';
          this.notifyCallbacks('camera', 'denied');
        } else if (error.name === 'NotFoundError') {
          this.permissionStatus.camera = 'no-camera';
        } else {
          this.permissionStatus.camera = 'error';
        }
      }
    } catch (error) {
      console.error('Error checking camera permission:', error);
      this.permissionStatus.camera = 'error';
    }
  }

  async requestCameraPermission() {
    return new Promise((resolve, reject) => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        reject(new Error('Camera not supported'));
        return;
      }

      navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' }
      })
      .then((stream) => {
        this.permissionStatus.camera = 'granted';
        this.notifyCallbacks('camera', 'granted');
        resolve(stream);
      })
      .catch((error) => {
        this.permissionStatus.camera = 'denied';
        this.notifyCallbacks('camera', 'denied');
        reject(error);
      });
    });
  }

  // Notification Permission Management
  async checkNotificationPermission() {
    if (!('Notification' in window)) {
      this.permissionStatus.notifications = 'unsupported';
      return;
    }

    this.permissionStatus.notifications = Notification.permission;

    // Listen for permission changes
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const permission = await navigator.permissions.query({ name: 'notifications' });
        permission.addEventListener('change', () => {
          this.permissionStatus.notifications = Notification.permission;
          this.notifyCallbacks('notifications', Notification.permission);
        });
      } catch (error) {
        // Fallback for browsers that do not support notification permission query
        console.log('Notification permission query not supported');
      }
    }
  }

  async requestNotificationPermission() {
    if (!('Notification' in window)) {
      throw new Error('Notifications not supported');
    }

    if (Notification.permission === 'granted') {
      this.permissionStatus.notifications = 'granted';
      this.notifyCallbacks('notifications', 'granted');
      return 'granted';
    }

    if (Notification.permission === 'denied') {
      this.permissionStatus.notifications = 'denied';
      this.notifyCallbacks('notifications', 'denied');
      return 'denied';
    }

    const permission = await Notification.requestPermission();
    this.permissionStatus.notifications = permission;
    this.notifyCallbacks('notifications', permission);

    return permission;
  }

  // Utility Methods
  getPermissionStatus(type) {
    return this.permissionStatus[type] || 'unknown';
  }

  isPermissionGranted(type) {
    return this.permissionStatus[type] === 'granted';
  }

  isPermissionDenied(type) {
    return this.permissionStatus[type] === 'denied';
  }

  isPermissionUnknown(type) {
    return this.permissionStatus[type] === 'unknown' || this.permissionStatus[type] === 'default';
  }

  // Callback Management
  onPermissionChange(type, callback) {
    if (!this.permissionCallbacks[type]) {
      this.permissionCallbacks[type] = [];
    }
    this.permissionCallbacks[type].push(callback);

    // Immediately call with current status
    callback(this.permissionStatus[type]);

    // Return unsubscribe function
    return () => {
      this.permissionCallbacks[type] = this.permissionCallbacks[type].filter(cb => cb !== callback);
    };
  }

  notifyCallbacks(type, status) {
    if (this.permissionCallbacks[type]) {
      this.permissionCallbacks[type].forEach(callback => callback(status));
    }
  }

  // Auto-request permissions based on user needs
  async requestPermissionsBasedOnNeeds(needs = {}) {
    const results = {};

    if (needs.location && this.isPermissionUnknown('location')) {
      try {
        await this.requestLocationPermission();
        results.location = this.getPermissionStatus('location');
      } catch (error) {
        results.location = 'error';
        console.error('Failed to request location permission:', error);
      }
    }

    if (needs.camera && this.isPermissionUnknown('camera')) {
      try {
        await this.requestCameraPermission();
        results.camera = this.getPermissionStatus('camera');
      } catch (error) {
        results.camera = 'error';
        console.error('Failed to request camera permission:', error);
      }
    }

    if (needs.notifications && this.isPermissionUnknown('notifications')) {
      try {
        const permission = await this.requestNotificationPermission();
        results.notifications = permission;
      } catch (error) {
        results.notifications = 'error';
        console.error('Failed to request notification permission:', error);
      }
    }

    return results;
  }
}

// Create singleton instance
const permissionManager = new PermissionManager();

export default permissionManager;
export { PermissionManager };
