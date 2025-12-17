// Configuration
const SHEET_ID = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
const LOCATION_GID = '1832860944';

export class LocationTracker {
  constructor(repEmail, callbacks = {}) {
    this.repEmail = repEmail;
    this.watchId = null;
    this.lastUpdateTime = 0;
    this.minUpdateInterval = 60000; // Minimum 60 seconds between updates (reduced frequency)
    this.forceUpdateInterval = 300000; // Force update every 5 minutes (reduced from 15s)
    this.forceUpdateTimer = null;
    this.lastKnownPosition = null;
    this.onError = callbacks.onError || console.error;
    this.onSuccess = callbacks.onSuccess || (() => {});
    this.retryCount = 0;
    this.maxRetries = 3;
    this.isSending = false; // Prevent concurrent sends
    this.failedAttempts = 0; // Track failed attempts for backoff
  }

  start() {
    console.log('📍 LocationTracker.start() called for user:', this.repEmail);
    
    if (!navigator.geolocation) {
      console.error('❌ Geolocation not supported by this browser');
      this.onError(new Error('Geolocation not supported by this browser.'));
      return;
    }
    if (this.watchId !== null) {
      console.log('⚠️ Location tracker already running, skipping start');
      return;
    }

    console.log('🎯 Starting geolocation watchPosition...');
    this.startWatch({
      // Default to balanced settings to reduce timeouts on desktop browsers
      enableHighAccuracy: false,
      maximumAge: 10000, // allow up to 10s cached position
      timeout: 20000 // give GPS/WiFi time to respond
    });

    // Warm-up: attempt a one-time current position to seed last known
    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.lastKnownPosition = position;
          const { latitude, longitude } = position.coords;
          this.sendLocation(latitude, longitude);
          this.onSuccess(position);
        },
        (err) => {
          // Non-fatal; watch will continue
          console.warn('⚠️ Warm-up getCurrentPosition failed:', err.message);
        },
        { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 }
      );
    } catch (e) {
      console.warn('⚠️ Warm-up current position not available');
    }
  }

  stop() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.stopForceUpdateTimer();
  }

  startWatch(options) {
    // Clear any existing watch before starting a new one
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }

    this.watchId = navigator.geolocation.watchPosition(
      (position) => {
        this.retryCount = 0; // reset on success
        const now = Date.now();
        const timeSinceLastUpdate = now - this.lastUpdateTime;

        if (timeSinceLastUpdate < this.minUpdateInterval) {
          console.log(`⏱️ Location update throttled, too soon since last update (${timeSinceLastUpdate}ms < ${this.minUpdateInterval}ms)`);
          return;
        }

        this.lastUpdateTime = now;
        this.lastKnownPosition = position;

        console.log('✅ Geolocation success:', {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date().toISOString()
        });
        const { latitude, longitude } = position.coords;
        this.sendLocation(latitude, longitude);
        this.onSuccess(position);

        this.startForceUpdateTimer();
      },
      (error) => {
        console.error('❌ Geolocation error:', {
          code: error.code,
          message: error.message,
          user: this.repEmail
        });

        // For timeouts or unavailable, relax accuracy and retry a few times
        if ((error.code === 3 || error.code === 2) && this.retryCount < this.maxRetries) {
          this.retryCount += 1;
          const backoffMs = 2000 * this.retryCount;
          console.warn(`🔁 Retry ${this.retryCount}/${this.maxRetries} in ${backoffMs}ms with relaxed settings`);
          setTimeout(() => {
            // Try a quick current position first as a fallback
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                this.lastKnownPosition = pos;
                const { latitude, longitude } = pos.coords;
                this.sendLocation(latitude, longitude);
                this.onSuccess(pos);
              },
              () => {},
              { enableHighAccuracy: false, maximumAge: 120000, timeout: 8000 }
            );
            // Restart watch with more lenient options
            this.startWatch({ enableHighAccuracy: false, maximumAge: 30000, timeout: 25000 });
          }, backoffMs);
          return;
        }

        this.onError(error);
      },
      options
    );
  }

  startForceUpdateTimer() {
    // Clear existing timer
    this.stopForceUpdateTimer();
    
    // Set new timer
    this.forceUpdateTimer = setInterval(() => {
      console.log('🔄 Force location update triggered');
      if (this.lastKnownPosition) {
        const now = Date.now();
        const timeSinceLastUpdate = now - this.lastUpdateTime;
        
        if (timeSinceLastUpdate >= this.minUpdateInterval) {
          console.log('📍 Force update: Sending last known position');
          const { latitude, longitude } = this.lastKnownPosition.coords;
          this.sendLocation(latitude, longitude);
          this.lastUpdateTime = now;
        } else {
          console.log('⏱️ Force update skipped, too soon since last update');
        }
      } else {
        console.log('⚠️ Force update skipped, no known position');
      }
    }, this.forceUpdateInterval);
  }

  stopForceUpdateTimer() {
    if (this.forceUpdateTimer) {
      clearInterval(this.forceUpdateTimer);
      this.forceUpdateTimer = null;
    }
  }

  // Method to adjust update frequency
  setUpdateInterval(intervalMs) {
    this.minUpdateInterval = Math.max(60000, intervalMs); // Minimum 60 seconds
    this.forceUpdateInterval = Math.max(intervalMs * 5, 300000); // Force update at 5x interval, min 5 minutes
    console.log(`📍 Location update interval set to ${this.minUpdateInterval}ms, force update every ${this.forceUpdateInterval}ms`);
  }

  async sendLocation(latitude, longitude) {
    // Prevent concurrent sends
    if (this.isSending) {
      console.debug('📍 Location send already in progress, skipping');
      return;
    }

    // Check if enough time has passed since last update
    const now = Date.now();
    const timeSinceLastUpdate = now - this.lastUpdateTime;
    if (timeSinceLastUpdate < this.minUpdateInterval) {
      console.debug(`📍 Location send skipped, too soon (${Math.round(timeSinceLastUpdate / 1000)}s < ${this.minUpdateInterval / 1000}s)`);
      return;
    }

    // Exponential backoff if previous attempts failed
    if (this.failedAttempts > 0) {
      const backoffDelay = Math.min(60000 * Math.pow(2, this.failedAttempts - 1), 300000); // Max 5 minutes
      if (timeSinceLastUpdate < backoffDelay) {
        console.debug(`📍 Location send skipped due to backoff (${Math.round(timeSinceLastUpdate / 1000)}s < ${backoffDelay / 1000}s)`);
        return;
      }
    }

    this.isSending = true;
    const timestamp = new Date().toISOString();
    
    try {
      const BASE_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';
      const params = new URLSearchParams({
        action: 'trackLocation',
        repEmail: this.repEmail,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        timestamp,
      });
      
      const fetchUrl = `${BASE_URL}?${params.toString()}`;
      
      const response = await fetch(fetchUrl, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Accept': 'application/json',
        }
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Location sent successfully to Google Sheets');
        this.lastUpdateTime = now;
        this.failedAttempts = 0;
      } else {
        // Skip logging for expected behavior (duplicate prevention)
        if (!result.message || !result.message.includes('Entry skipped')) {
          console.warn('⚠️ Location send failed:', result.message);
        } else {
          console.debug('📍 Location entry skipped (duplicate prevention)');
        }
        this.lastUpdateTime = now; // Still update time to prevent spam
        this.failedAttempts = 0;
      }
    } catch (err) {
      console.error('❌ Error sending location:', err);
      this.failedAttempts++;
    } finally {
      this.isSending = false;
    }
  }
}

export default LocationTracker;
