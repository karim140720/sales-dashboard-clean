// Background Location Service
// Handles location collection even when app is closed/minimized
// Uses IndexedDB for offline storage and Background Sync API for reliability

class BackgroundLocationService {
  constructor() {
    this.db = null;
    this.watchId = null;
    this.isEnabled = false;
    this.syncInterval = null;
    this.minLocationUpdateInterval = 60000; // 1 minute
    this.lastSyncTime = 0;
    this.pendingLocations = [];
  }

  /**
   * Initialize the background location service
   */
  async initialize() {
    try {
      console.log('🔄 Initializing Background Location Service...');
      
      // Open IndexedDB
      await this.openDatabase();
      
      // Register service worker if available
      let registration = null;
      if ('serviceWorker' in navigator) {
        try {
          registration = await navigator.serviceWorker.getRegistration('/sw.js');
          if (registration) {
            console.log('✅ Service Worker already registered');
          } else {
            registration = await navigator.serviceWorker.register('/sw.js');
            console.log('✅ Service Worker registered');
          }
        } catch (error) {
          console.warn('⚠️ Service Worker registration failed:', error);
        }
      }
      
      // Request periodic sync permission (if supported)
      if (registration && ('periodicSync' in registration || 'sync' in registration)) {
        try {
          const permission = await navigator.permissions.query({ name: 'periodic-background-sync' });
          console.log('📋 Periodic sync permission status:', permission.state);
        } catch (error) {
          console.warn('⚠️ Periodic sync not fully supported:', error);
        }
      }
      
      console.log('✅ Background Location Service initialized');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize Background Location Service:', error);
      return false;
    }
  }

  /**
   * Start background location tracking
   */
  async startTracking(userEmail) {
    try {
      console.log('🚀 Starting background location tracking for:', userEmail);
      
      if (!navigator.geolocation) {
        console.error('❌ Geolocation not supported');
        return false;
      }
      
      this.userEmail = userEmail;
      this.isEnabled = true;
      
      // Request periodic sync (works even when app is closed on supported browsers)
      if ('serviceWorker' in navigator && 'periodicSync' in ServiceWorkerRegistration.prototype) {
        try {
          const registration = await navigator.serviceWorker.ready;
          await registration.periodicSync.register('periodic-location-sync', {
            minInterval: 15 * 60 * 1000 // 15 minutes
          });
          console.log('✅ Periodic background sync registered');
        } catch (error) {
          console.warn('⚠️ Periodic sync registration failed:', error);
          // Fall back to regular location tracking
        }
      }
      
      // Start watch position for continuous tracking
      this.startWatchPosition();
      
      // Set up manual sync interval (fallback)
      this.setupSyncInterval();
      
      return true;
    } catch (error) {
      console.error('❌ Failed to start background tracking:', error);
      return false;
    }
  }

  /**
   * Stop background location tracking
   */
  stopTracking() {
    console.log('⏹️ Stopping background location tracking');
    
    this.isEnabled = false;
    
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * Start watching position continuously
   */
  startWatchPosition() {
    if (this.watchId !== null) {
      console.warn('⚠️ Watch position already running');
      return;
    }
    
    console.log('👁️ Starting geolocation watch position');
    
    this.watchId = navigator.geolocation.watchPosition(
      (position) => this.handleLocationUpdate(position),
      (error) => this.handleLocationError(error),
      {
        enableHighAccuracy: false, // Battery efficient
        maximumAge: 30000, // Accept cached position up to 30 seconds old
        timeout: 30000 // Wait up to 30 seconds for position
      }
    );
  }

  /**
   * Handle location update
   */
  async handleLocationUpdate(position) {
    try {
      const now = Date.now();
      
      // Throttle updates
      if (now - this.lastSyncTime < this.minLocationUpdateInterval) {
        return;
      }
      
      const { latitude, longitude, accuracy } = position.coords;
      
      const locationData = {
        rep: this.userEmail,
        lat: latitude,
        lng: longitude,
        accuracy: accuracy || null,
        timestamp: new Date().toISOString(),
        source: 'background'
      };
      
      console.log('📍 Location captured:', {
        lat: latitude.toFixed(6),
        lng: longitude.toFixed(6),
        accuracy: accuracy,
        time: locationData.timestamp
      });
      
      // Store in IndexedDB
      await this.savePendingLocation(locationData);
      
      // Try to sync immediately (will fail gracefully if offline)
      await this.syncLocations();
      
      this.lastSyncTime = now;
    } catch (error) {
      console.error('❌ Error handling location update:', error);
    }
  }

  /**
   * Handle location error
   */
  handleLocationError(error) {
    console.warn('⚠️ Geolocation error:', {
      code: error.code,
      message: error.message
    });
  }

  /**
   * Set up interval-based sync for reliability
   */
  setupSyncInterval() {
    // Sync every 5 minutes
    this.syncInterval = setInterval(() => {
      console.log('⏰ Periodic sync interval triggered');
      this.syncLocations().catch(console.error);
    }, 5 * 60 * 1000);
  }

  /**
   * Save location to IndexedDB for offline storage
   */
  async savePendingLocation(locationData) {
    try {
      if (!this.db) {
        await this.openDatabase();
      }
      
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction('pending-locations', 'readwrite');
        const store = transaction.objectStore('pending-locations');
        
        const item = {
          id: `${locationData.rep}-${Date.now()}-${Math.random()}`,
          ...locationData,
          synced: false,
          retries: 0,
          createdAt: Date.now()
        };
        
        const request = store.add(item);
        
        request.onerror = () => {
          console.error('❌ Error saving location to DB:', request.error);
          reject(request.error);
        };
        
        request.onsuccess = () => {
          console.log('✅ Location saved to offline storage');
          resolve(item.id);
        };
      });
    } catch (error) {
      console.error('❌ Failed to save pending location:', error);
    }
  }

  /**
   * Sync pending locations to server
   */
  async syncLocations() {
    try {
      if (!this.db) {
        return;
      }
      
      const pendingLocations = await this.getPendingLocations();
      
      if (pendingLocations.length === 0) {
        console.log('✅ No pending locations to sync');
        return;
      }
      
      console.log(`📤 Syncing ${pendingLocations.length} pending locations...`);
      
      const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';
      
      // Batch sync
      for (const location of pendingLocations) {
        try {
          const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'trackLocation',
              rep: location.rep,
              lat: location.lat,
              lng: location.lng,
              timestamp: location.timestamp,
              accuracy: location.accuracy,
              source: 'background-service'
            })
          });
          
          if (response.ok) {
            console.log('✅ Location synced successfully:', location.rep);
            // Mark as synced
            await this.markLocationSynced(location.id);
          } else {
            console.warn('⚠️ Server returned error:', response.status);
            await this.incrementLocationRetries(location.id);
          }
        } catch (error) {
          console.warn('⚠️ Sync failed (will retry):', error.message);
          // Don't increment retries for network errors - will retry on next attempt
        }
      }
      
      // Clean up old synced locations
      await this.cleanupOldSyncedLocations();
      
      // Trigger background sync API if available
      if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
        try {
          const registration = await navigator.serviceWorker.ready;
          await registration.sync.register('sync-location');
          console.log('✅ Background sync registered');
        } catch (error) {
          console.warn('⚠️ Could not register background sync:', error);
        }
      }
    } catch (error) {
      console.error('❌ Error during location sync:', error);
    }
  }

  /**
   * Get pending unsync'd locations
   */
  async getPendingLocations() {
    try {
      if (!this.db) {
        return [];
      }
      
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction('pending-locations', 'readonly');
        const store = transaction.objectStore('pending-locations');
        const index = store.index('synced');
        const request = index.getAll(false); // Get unsync'd locations
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result || []);
      });
    } catch (error) {
      console.error('❌ Error getting pending locations:', error);
      return [];
    }
  }

  /**
   * Mark a location as synced
   */
  async markLocationSynced(id) {
    try {
      if (!this.db) {
        return;
      }
      
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction('pending-locations', 'readwrite');
        const store = transaction.objectStore('pending-locations');
        const request = store.get(id);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const item = request.result;
          if (item) {
            item.synced = true;
            item.syncedAt = Date.now();
            const updateRequest = store.put(item);
            updateRequest.onsuccess = () => resolve();
            updateRequest.onerror = () => reject(updateRequest.error);
          } else {
            resolve();
          }
        };
      });
    } catch (error) {
      console.error('❌ Error marking location as synced:', error);
    }
  }

  /**
   * Increment retry count for a location
   */
  async incrementLocationRetries(id) {
    try {
      if (!this.db) {
        return;
      }
      
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction('pending-locations', 'readwrite');
        const store = transaction.objectStore('pending-locations');
        const request = store.get(id);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const item = request.result;
          if (item) {
            item.retries = (item.retries || 0) + 1;
            const updateRequest = store.put(item);
            updateRequest.onsuccess = () => resolve();
            updateRequest.onerror = () => reject(updateRequest.error);
          } else {
            resolve();
          }
        };
      });
    } catch (error) {
      console.error('❌ Error incrementing retries:', error);
    }
  }

  /**
   * Clean up old synced locations (older than 7 days)
   */
  async cleanupOldSyncedLocations() {
    try {
      if (!this.db) {
        return;
      }
      
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction('pending-locations', 'readwrite');
        const store = transaction.objectStore('pending-locations');
        const index = store.index('timestamp');
        const range = IDBKeyRange.upperBound(sevenDaysAgo);
        const request = index.openCursor(range);
        
        let deletedCount = 0;
        
        request.onerror = () => reject(request.error);
        request.onsuccess = (event) => {
          const cursor = event.target.result;
          if (cursor) {
            if (cursor.value.synced) {
              cursor.delete();
              deletedCount++;
            }
            cursor.continue();
          } else {
            console.log(`🧹 Cleaned up ${deletedCount} old location records`);
            resolve(deletedCount);
          }
        };
      });
    } catch (error) {
      console.error('❌ Error cleaning up old locations:', error);
    }
  }

  /**
   * Open IndexedDB
   */
  async openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('SalesThvDB', 2);
      
      request.onerror = () => {
        console.error('❌ Failed to open IndexedDB:', request.error);
        reject(request.error);
      };
      
      request.onsuccess = () => {
        this.db = request.result;
        console.log('✅ IndexedDB opened');
        resolve(this.db);
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        if (!db.objectStoreNames.contains('pending-locations')) {
          const store = db.createObjectStore('pending-locations', { keyPath: 'id' });
          store.createIndex('synced', 'synced', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('rep', 'rep', { unique: false });
          console.log('✅ Created pending-locations store');
        }
      };
    });
  }

  /**
   * Get statistics about pending locations
   */
  async getStats() {
    try {
      const pendingLocations = await this.getPendingLocations();
      
      return {
        total: pendingLocations.length,
        enabled: this.isEnabled,
        userEmail: this.userEmail,
        lastSyncTime: new Date(this.lastSyncTime).toLocaleString(),
        locations: pendingLocations.map(loc => ({
          rep: loc.rep,
          lat: loc.lat,
          lng: loc.lng,
          timestamp: loc.timestamp,
          retries: loc.retries
        }))
      };
    } catch (error) {
      console.error('❌ Error getting stats:', error);
      return { error: error.message };
    }
  }

  /**
   * Close database connection
   */
  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('🔌 Database closed');
    }
    this.stopTracking();
  }
}

// Create singleton instance
const backgroundLocationService = new BackgroundLocationService();

export default backgroundLocationService;
