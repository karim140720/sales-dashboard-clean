// public/sw.js
// Advanced Service Worker with offline support, push notifications, background sync, and file handling

const VERSION = '2.0.0';
const CACHE_VERSION = 'sales-thv-v2';
const CACHE_GROUPS = {
  CORE: `${CACHE_VERSION}-core`,
  IMAGES: `${CACHE_VERSION}-images`,
  API: `${CACHE_VERSION}-api`,
  DYNAMIC: `${CACHE_VERSION}-dynamic`,
};

const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';
const OFFLINE_FALLBACK = '/offline.html';
const STALE_CACHE_TTL = 24 * 60 * 60 * 1000;

// ============================================
// INSTALL EVENT - Cache resources
// ============================================
self.addEventListener('install', (event) => {
  console.log(`✅ Service Worker v${VERSION} installing...`);
  event.waitUntil(
    Promise.all([
      // Cache core resources
      caches.open(CACHE_GROUPS.CORE).then((cache) => {
        return cache.addAll([
          '/',
          '/index.html',
          '/manifest.json',
          '/favicon.ico'
        ]).catch((error) => {
          console.warn('Failed to cache core resources:', error);
        });
      }),
      // Prepare offline page
      caches.open(CACHE_GROUPS.DYNAMIC).then((cache) => {
        return fetch(OFFLINE_FALLBACK).then((response) => {
          return cache.put(OFFLINE_FALLBACK, response);
        }).catch(() => {
          console.warn('Offline fallback page not available');
        });
      })
    ]).then(() => {
      console.log(`✅ Service Worker v${VERSION} installed`);
      self.skipWaiting();
    })
  );
});

// ============================================
// ACTIVATE EVENT - Clean up old caches
// ============================================
self.addEventListener('activate', (event) => {
  console.log(`✅ Service Worker v${VERSION} activating...`);
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (!Object.values(CACHE_GROUPS).includes(cacheName)) {
            console.log(`🗑️ Deleting old cache: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log(`✅ Service Worker v${VERSION} activated`);
      // NOTE: Removed self.clients.claim() to prevent automatic page reloads
      // This was causing continuous reload loops during development
      // Clients will use the new SW on next page load instead
    })
  );
});

// ============================================
// FETCH EVENT - Smart caching strategies
// ============================================
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip chrome extensions and other non-http(s) protocols
  if (!url.protocol.startsWith('http')) return;

  // Bypass dev HMR / local dev servers (3009) to avoid SW intercepting HMR pings
  // which can fail while developing and cause noisy 503 errors in the client.
  if ((url.hostname === '127.0.0.1' || url.hostname === 'localhost') && (url.port === '3009' || url.port === '3008')) {
    // Let the request go to network directly (avoid caching behavior)
    event.respondWith(fetch(request).catch(() => new Response('Dev server unavailable', { status: 503 })));
    return;
  }

  // Strategy based on request type
  if (url.pathname.match(/\.(jpg|jpeg|png|gif|webp|svg|ico)$/i)) {
    // Images: Cache first, fallback to network
    event.respondWith(cacheImageFirst(request));
  } else if (url.href.includes(API_BASE_URL)) {
    // API calls: Network first, fallback to cache
    event.respondWith(networkFirstAPI(request));
  } else if (request.destination === 'document') {
    // HTML documents: Network first with offline fallback
    event.respondWith(networkFirstDocument(request));
  } else {
    // Other resources: Cache first, fallback to network
    event.respondWith(cacheFirstStrategy(request));
  }
});

// ============================================
// CACHING STRATEGIES
// ============================================

/**
 * Cache First Strategy: Use cache if available, fallback to network
 * Best for: Static assets that change infrequently
 */
async function cacheFirstStrategy(request) {
  const cacheName = CACHE_GROUPS.DYNAMIC;
  const cached = await caches.match(request);
  
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);
    
    // Only cache successful responses
    if (response && response.status === 200) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.error('Fetch failed for:', request.url, error);
    return new Response('Offline - Resource unavailable', { status: 503 });
  }
}

/**
 * Image Caching: Cache first with version tracking
 */
async function cacheImageFirst(request) {
  const cached = await caches.match(request);
  
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);
    
    if (response && response.status === 200) {
      const cache = await caches.open(CACHE_GROUPS.IMAGES);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.warn('Failed to load image:', request.url);
    // Return a placeholder SVG image
    return new Response(
      `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
        <rect fill="#f0f0f0" width="100" height="100"/>
        <text x="50" y="50" text-anchor="middle" dy=".3em" fill="#999">Image</text>
      </svg>`,
      { headers: { 'Content-Type': 'image/svg+xml' } }
    );
  }
}

/**
 * Network First Strategy for API calls
 * Best for: Dynamic data that changes frequently
 */
async function networkFirstAPI(request) {
  const cacheName = CACHE_GROUPS.API;

  try {
    const response = await fetch(request);
    
    // Cache successful responses
    if (response && response.status === 200) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.warn('Network failed, trying cache for:', request.url);
    
    // Try to get from cache
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }
    
    // No cache available
    return new Response(
      JSON.stringify({
        error: 'Offline',
        message: 'No cached data available. Please check your connection.'
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

/**
 * Network First Strategy for HTML documents
 * Best for: Pages that should be fresh but need offline support
 */
async function networkFirstDocument(request) {
  try {
    const response = await fetch(request);
    
    if (response && response.status === 200) {
      const cache = await caches.open(CACHE_GROUPS.DYNAMIC);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.warn('Network failed for document:', request.url);
    
    // Try to get from cache
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }
    
    // Return offline page
    return caches.match(OFFLINE_FALLBACK) || 
      new Response('Offline - Page unavailable', { status: 503 });
  }
}

// ============================================
// PUSH NOTIFICATIONS
// ============================================

self.addEventListener('push', (event) => {
  console.log('🔔 Push notification received:', event);

  let notificationData = {};

  try {
    // Parse notification data from push event
    if (event.data) {
      notificationData = event.data.json();
    } else {
      notificationData = {
        title: 'New Notification',
        body: 'You have a new notification',
        icon: '/favicon.ico',
        badge: '/favicon.ico'
      };
    }
  } catch (error) {
    console.error('Error parsing push data:', error);
    notificationData = {
      title: 'New Notification',
      body: 'You have a new notification',
      icon: '/favicon.ico',
      badge: '/favicon.ico'
    };
  }

  // Determine notification type and set appropriate options
  const notificationType = notificationData.type || notificationData.data?.type || 'info';
  const importance = notificationData.importance || 'Normal';

  const options = {
    body: notificationData.body || notificationData.content,
    icon: notificationData.icon || '/favicon.ico',
    badge: notificationData.badge || '/favicon.ico',
    tag: notificationData.tag || `notification-${Date.now()}`,
    data: {
      ...notificationData.data,
      type: notificationType,
      destination: notificationData.destination || notificationData.data?.destination,
      timestamp: Date.now()
    },
    requireInteraction: importance === 'High' || notificationType === 'error',
    actions: notificationData.actions || [
      { action: 'view', title: 'View' },
      { action: 'dismiss', title: 'Dismiss' }
    ],
    silent: notificationData.silent || false,
    timestamp: Date.now(),
    vibrate:
      notificationType === 'error' || importance === 'High'
        ? [200, 100, 200, 100, 200]
        : importance === 'Medium'
          ? [200, 100, 200]
          : [100]
  };

  event.waitUntil(
    self.registration.showNotification(
      notificationData.title || 'Notification',
      options
    )
  );
});

// ============================================
// NOTIFICATION CLICK HANDLER
// ============================================

self.addEventListener('notificationclick', (event) => {
  console.log('👆 Notification clicked:', event);

  const notification = event.notification;
  const data = notification.data || {};

  // Close the notification
  notification.close();

  // Handle destination navigation if provided
  if (data.destination) {
    const destination = data.destination;
    console.log('📍 Navigating to:', destination);

    if (destination.startsWith('http://') || destination.startsWith('https://')) {
      // External URL - open in new tab
      event.waitUntil(clients.openWindow(destination));
    } else if (destination.startsWith('/')) {
      // Internal app route - open in existing window or new
      event.waitUntil(
        clients.matchAll({ type: 'window' }).then((clientList) => {
          // Check if app is already open
          for (let client of clientList) {
            if (client.url.includes(self.location.origin)) {
              client.postMessage({
                type: 'NAVIGATE',
                destination: destination
              });
              client.focus();
              return;
            }
          }

          // App not open, open it to the destination
          return clients.openWindow(self.location.origin + destination);
        })
      );
    }
    return;
  }

  // Handle action clicks
  if (event.action) {
    switch (event.action) {
      case 'view':
        event.waitUntil(
          clients.matchAll({ type: 'window' }).then((clientList) => {
            for (let client of clientList) {
              if (client.url.includes(self.location.origin)) {
                client.focus();
                client.postMessage({
                  type: 'NOTIFICATION_CLICK',
                  data: data
                });
                return;
              }
            }
            return clients.openWindow(self.location.origin + '#/notification-center');
          })
        );
        break;

      case 'dismiss':
        // Just close the notification (already done above)
        break;

      default:
        event.waitUntil(
          clients.matchAll({ type: 'window' }).then((clientList) => {
            for (let client of clientList) {
              if (client.url.includes(self.location.origin)) {
                client.focus();
                client.postMessage({
                  type: 'NOTIFICATION_CLICK',
                  data: data
                });
                return;
              }
            }
            return clients.openWindow(self.location.origin + '#/notification-center');
          })
        );
    }
  }
});

// ============================================
// NOTIFICATION CLOSE HANDLER
// ============================================

self.addEventListener('notificationclose', (event) => {
  console.log('📭 Notification dismissed:', event);

  const data = event.notification.data || {};

  // Send analytics/tracking data to backend if needed
  if (data.trackingUrl) {
    fetch(data.trackingUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'dismissed',
        timestamp: Date.now(),
        data: data
      })
    }).catch((error) => console.warn('Failed to track notification dismissal:', error));
  }
});

// ============================================
// BACKGROUND SYNC
// ============================================

self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync event:', event.tag);

  if (event.tag === 'sync-pending-actions') {
    event.waitUntil(syncPendingActions());
  } else if (event.tag === 'sync-offline-data') {
    event.waitUntil(syncOfflineData());
  }
});

async function syncPendingActions() {
  try {
    const db = await openIndexedDB();
    const pendingActions = await getPendingActions(db);

    console.log(`📤 Syncing ${pendingActions.length} pending actions...`);

    for (const action of pendingActions) {
      try {
        const response = await fetch(action.url, {
          method: action.method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.body)
        });

        if (response.ok) {
          await removePendingAction(db, action.id);
          console.log(`✅ Synced action: ${action.id}`);
        } else {
          console.warn(`⚠️ Failed to sync action: ${action.id}`, response.status);
        }
      } catch (error) {
        console.error('Error syncing action:', error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
    throw error;
  }
}

async function syncOfflineData() {
  try {
    const db = await openIndexedDB();
    console.log('📊 Syncing offline data...');
    // Implement offline data sync logic here
  } catch (error) {
    console.error('Offline data sync failed:', error);
    throw error;
  }
}

// ============================================
// PERIODIC BACKGROUND SYNC
// ============================================

self.addEventListener('periodicsync', (event) => {
  console.log('⏰ Periodic sync event:', event.tag);

  if (event.tag === 'update-data') {
    event.waitUntil(updateAppData());
  } else if (event.tag === 'cleanup-cache') {
    event.waitUntil(cleanupOldCache());
  }
});

async function updateAppData() {
  try {
    console.log('🔄 Updating app data in background...');
    // Implement periodic data update logic
  } catch (error) {
    console.error('Failed to update app data:', error);
  }
}

async function cleanupOldCache() {
  try {
    console.log('🗑️ Cleaning up old cache entries...');
    const cacheNames = await caches.keys();

    for (const cacheName of cacheNames) {
      const cache = await caches.open(cacheName);
      const requests = await cache.keys();

      for (const request of requests) {
        const response = await cache.match(request);
        if (response) {
          const dateHeader = response.headers.get('date');
          if (dateHeader) {
            const cacheDate = new Date(dateHeader).getTime();
            const now = Date.now();

            if (now - cacheDate > STALE_CACHE_TTL) {
              await cache.delete(request);
              console.log(`🗑️ Deleted stale cache: ${request.url}`);
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Cache cleanup failed:', error);
  }
}

// ============================================
// MESSAGE HANDLER - Communication with main thread
// ============================================

self.addEventListener('message', (event) => {
  console.log('💬 Service Worker received message:', event.data);

  const { type, data } = event.data;

  switch (type) {
    case 'SKIP_WAITING':
      // Force the waiting service worker to become active
      self.skipWaiting();
      break;

    case 'CLEAR_CACHE':
      event.waitUntil(
        caches.keys().then((cacheNames) => {
          return Promise.all(
            cacheNames.map((cacheName) => {
              console.log(`🗑️ Clearing cache: ${cacheName}`);
              return caches.delete(cacheName);
            })
          );
        })
      );
      break;

    case 'CACHE_URLS':
      event.waitUntil(
        caches.open(CACHE_GROUPS.DYNAMIC).then(async (cache) => {
          await cache.addAll(data.urls || []);
          console.log(`✅ Cached ${data.urls?.length || 0} URLs`);
        })
      );
      break;

    case 'SHOW_NOTIFICATION':
      self.registration.showNotification(data.title, data.options);
      break;

    default:
      console.warn('Unknown message type:', type);
  }
});

// ============================================
// UTILITY FUNCTIONS - IndexedDB for offline data
// ============================================

function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('sales-dashboard-db', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('pending-actions')) {
        db.createObjectStore('pending-actions', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('offline-data')) {
        db.createObjectStore('offline-data', { keyPath: 'id' });
      }
    };
  });
}

async function getPendingActions(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pending-actions', 'readonly');
    const store = transaction.objectStore('pending-actions');
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function removePendingAction(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pending-actions', 'readwrite');
    const store = transaction.objectStore('pending-actions');
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// ============================================
// BACKGROUND SYNC - Location Tracking
// ============================================

/**
 * Background sync event for location updates
 * Triggered when network becomes available
 */
self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync event:', event.tag);
  
  if (event.tag === 'sync-location') {
    event.waitUntil(syncLocationData());
  } else if (event.tag === 'sync-pending-actions') {
    event.waitUntil(syncPendingActions());
  }
});

/**
 * Sync location data from IndexedDB to server
 */
async function syncLocationData() {
  try {
    console.log('📡 Starting background location sync...');
    
    const db = await openIndexedDB();
    const pendingLocations = await getPendingLocations(db);
    
    if (pendingLocations.length === 0) {
      console.log('✅ No pending locations to sync');
      return;
    }
    
    console.log(`📤 Syncing ${pendingLocations.length} pending location updates...`);
    
    // Batch send locations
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
            isBackgroundSync: true
          })
        });
        
        if (response.ok) {
          console.log('✅ Location synced:', {
            rep: location.rep,
            lat: location.lat,
            lng: location.lng,
            timestamp: location.timestamp
          });
          // Remove from pending after successful sync
          await removePendingLocation(db, location.id);
        } else {
          console.warn('⚠️ Failed to sync location:', response.status);
        }
      } catch (error) {
        console.error('❌ Error syncing location:', error);
        // Will retry on next sync
      }
    }
    
    db.close();
    console.log('✅ Background location sync completed');
  } catch (error) {
    console.error('❌ Background sync error:', error);
    throw error; // Rethrow to trigger retry
  }
}

/**
 * Periodic background sync for location updates (if supported)
 * Triggered periodically even when app is closed
 */
self.addEventListener('periodicsync', (event) => {
  console.log('⏰ Periodic sync event:', event.tag);
  
  if (event.tag === 'periodic-location-sync') {
    event.waitUntil(performPeriodicLocationSync());
  }
});

/**
 * Perform periodic location sync
 */
async function performPeriodicLocationSync() {
  try {
    console.log('⏰ Performing periodic location sync...');
    
    const db = await openIndexedDB();
    const pendingLocations = await getPendingLocations(db);
    
    if (pendingLocations.length > 0) {
      console.log(`📤 Found ${pendingLocations.length} pending locations for periodic sync`);
      await syncLocationData();
    }
    
    db.close();
  } catch (error) {
    console.error('❌ Periodic sync error:', error);
  }
}

/**
 * Get pending locations from IndexedDB
 */
async function getPendingLocations(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pending-locations', 'readonly');
    const store = transaction.objectStore('pending-locations');
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || []);
  });
}

/**
 * Remove a pending location after successful sync
 */
async function removePendingLocation(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pending-locations', 'readwrite');
    const store = transaction.objectStore('pending-locations');
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

/**
 * Add a location to pending sync queue
 */
async function addPendingLocation(location) {
  try {
    const db = await openIndexedDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('pending-locations', 'readwrite');
      const store = transaction.objectStore('pending-locations');
      const request = store.add({
        ...location,
        id: `${location.rep}-${location.timestamp}-${Math.random()}`,
        retries: 0
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        console.log('📌 Location added to sync queue');
        resolve(request.result);
      };
    }).finally(() => db.close());
  } catch (error) {
    console.error('❌ Error adding pending location:', error);
  }
}

/**
 * Open IndexedDB for location storage
 */
function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SalesThvDB', 2);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create pending-locations store if it doesn't exist
      if (!db.objectStoreNames.contains('pending-locations')) {
        const store = db.createObjectStore('pending-locations', { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
        store.createIndex('rep', 'rep', { unique: false });
        console.log('✅ Created pending-locations store');
      }
    };
  });
}

// ============================================
// SERVICE WORKER READY
// ============================================

console.log(`✨ Service Worker v${VERSION} ready`);
