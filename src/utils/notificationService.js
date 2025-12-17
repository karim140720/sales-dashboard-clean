// src/utils/notificationService.js
// Enhanced notification service with browser push notifications support

import {
  sendNotificationToUsers as sendNotificationToBackend,
  getNotifications,
  getUserNotifications,
  subscribeToNotifications
} from './notification';

class NotificationService {
  constructor() {
    this.subscribers = [];
    this.isSupported = 'Notification' in window && 'serviceWorker' in navigator;
    this.permission = this.isSupported ? Notification.permission : 'denied';
    this.serviceWorkerRegistration = null;
    this.vapidPublicKey = null; // Will be set from backend
  }

  // Initialize the notification service
  async initialize() {
    if (!this.isSupported) {
      console.warn('Browser notifications are not supported');
      return false;
    }

    try {
      // Register service worker
      await this.registerServiceWorker();

      // Check current permission status
      this.permission = Notification.permission;

      // Set up permission change listener
      this.setupPermissionListener();

      // Automatically request permission if not yet requested
      if (this.permission === 'default') {
        // Wait a bit before requesting to avoid interrupting user on page load
        setTimeout(async () => {
          try {
            await this.requestPermission();
            console.log('✅ Notification permission granted automatically');
          } catch (error) {
            console.log('ℹ️ Notification permission not granted:', error.message);
          }
        }, 2000); // Wait 2 seconds after page load
      }

      return true;
    } catch (error) {
      console.error('Failed to initialize notification service:', error);
      return false;
    }
  }

  // Register service worker for push notifications
  async registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      throw new Error('Service Worker not supported');
    }

    try {
      this.serviceWorkerRegistration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered successfully:', this.serviceWorkerRegistration);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      throw error;
    }
  }

  // Set up listener for permission changes
  setupPermissionListener() {
    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'notifications' }).then((permissionStatus) => {
        permissionStatus.addEventListener('change', () => {
          this.permission = Notification.permission;
          this.notifyPermissionChange();
        });
      });
    }
  }

  // Request notification permission
  async requestPermission() {
    if (!this.isSupported) {
      throw new Error('Browser notifications not supported');
    }

    if (this.permission === 'granted') {
      return true;
    }

    if (this.permission === 'denied') {
      throw new Error('Notification permission denied. Please enable notifications in browser settings.');
    }

    try {
      const permission = await Notification.requestPermission();
      this.permission = permission;

      if (permission === 'granted') {
        // Permission granted, register for push notifications if needed
        await this.subscribeForPushNotifications();
        return true;
      } else {
        throw new Error('Notification permission denied');
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      throw error;
    }
  }

  // Subscribe for push notifications
  async subscribeForPushNotifications() {
    if (!this.serviceWorkerRegistration) {
      await this.registerServiceWorker();
    }

    try {
      // Try to get VAPID public key from backend (optional - wo not break if not implemented)
      let vapidKey = null;
      try {
        vapidKey = await this.getVapidPublicKey();
      } catch (error) {
        console.warn('VAPID key endpoint not available yet - push notifications will work with basic functionality');
      }

      if (vapidKey) {
        const subscription = await this.serviceWorkerRegistration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this.urlBase64ToUint8Array(vapidKey)
        });

        // Try to send subscription to backend for storage (optional)
        try {
          await this.sendSubscriptionToBackend(subscription);
        } catch (error) {
          console.warn('Subscription storage endpoint not available yet - continuing with basic notifications');
        }

        console.log('Push notification subscription successful');
        return subscription;
      } else {
        // Subscribe without VAPID key for basic functionality
        const subscription = await this.serviceWorkerRegistration.pushManager.subscribe({
          userVisibleOnly: true
        });

        console.log('Basic push notification subscription successful (no VAPID)');
        return subscription;
      }
    } catch (error) {
      console.error('Push notification subscription failed:', error);
      throw error;
    }
  }

  // Get VAPID public key from backend
  async getVapidPublicKey() {
    // This should be implemented on your backend to return the VAPID public key
    // For now, return a placeholder or implement the backend call
    const response = await fetch('/api/notifications/vapid-key');
    if (!response.ok) {
      throw new Error('Failed to get VAPID key');
    }
    const { vapidPublicKey } = await response.json();
    return vapidPublicKey;
  }

  // Send subscription to backend for storage
  async sendSubscriptionToBackend(subscription) {
    const response = await fetch('/api/notifications/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        userAgent: navigator.userAgent
      })
    });

    if (!response.ok) {
      throw new Error('Failed to send subscription to backend');
    }

    return await response.json();
  }

  // Show desktop notification (always show as desktop notification)
  async showNotification(title, options = {}) {
    if (this.permission !== 'granted') {
      console.warn('Cannot show notification: permission not granted');
      return null;
    }

    try {
      // Always show desktop notification using service worker if available
      if (this.serviceWorkerRegistration) {
        return this.serviceWorkerRegistration.showNotification(title, {
          body: options.body || '',
          icon: options.icon || '/favicon.ico',
          badge: options.badge || '/favicon.ico',
          tag: options.tag || 'default',
          requireInteraction: options.requireInteraction || false,
          actions: options.actions || [],
          data: {
            destination: options.destination || options.data?.destination,
            ...options.data
          },
          ...options
        });
      } else {
        // Fallback to regular notification if service worker not available
        return new Notification(title, {
          body: options.body || '',
          icon: options.icon || '/favicon.ico',
          tag: options.tag || 'default',
          requireInteraction: options.requireInteraction || false,
          ...options
        });
      }
    } catch (error) {
      console.error('Error showing notification:', error);
      return null;
    }
  }

  // Subscribe to desktop notifications (always show as desktop notifications)
  subscribeToNotifications(callback) {
    return subscribeToNotifications((notificationData) => {
      // Always show desktop notification if permission granted
      if (this.permission === 'granted') {
        this.showNotification(notificationData.title || notificationData.Header, {
          body: notificationData.content || notificationData.Content,
          icon: '/favicon.ico',
          tag: `notification-${notificationData.id}`,
          data: notificationData,
          destination: notificationData.destination,
          requireInteraction: notificationData.importance === 'High'
        }).catch(error => {
          // Silently handle errors - notifications still work via in-app
          console.debug('Notification display skipped:', error.message);
        });
      }

      // Always call the callback for internal processing
      callback(notificationData);
    });
  }

  // Send notification with both in-app and push notification support
  async sendNotification({ title, content, importance = 'Normal', users, sender, destination, type = 'info' }) {
    try {
      // Send to backend (existing functionality)
      const result = await sendNotificationToBackend({
        title,
        content,
        importance,
        users,
        sender,
        destination
      });

      // If permission granted, try to send push notifications to users
      // This is optional - if it fails, in-app and backend notifications still work
      if (this.permission === 'granted' && users && users.length > 0) {
        try {
          const pushResult = await this.sendPushNotificationsToUsers(users, {
            title,
            body: content,
            icon: '/favicon.ico',
            tag: `notification-${Date.now()}`,
            requireInteraction: importance === 'High',
            type: type,
            importance: importance,
            data: {
              destination: destination,
              type: type
            }
          });
          
          // Only log if it's an unexpected error (not 404/500 which means endpoint doesn't exist)
          if (!pushResult.success && !pushResult.message.includes('not available')) {
            // Silently continue - push notifications are optional
          }
        } catch (pushError) {
          // Silently continue - push notifications are optional
          // In-app notifications and backend notifications still work
        }
      }

      return result;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  }

  // Send push notifications to specific users
  // This is optional - if the endpoint doesn't exist, notifications still work via in-app and backend
  async sendPushNotificationsToUsers(users, notificationData) {
    try {
      const response = await fetch('/api/notifications/send-push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          users,
          notification: notificationData
        })
      });

      if (!response.ok) {
        // If the endpoint returns 404, 500, or 501, it means it's not implemented yet
        // This is fine - we'll just skip push notifications and use in-app + backend instead
        if (response.status === 404 || response.status === 500 || response.status === 501) {
          // Silently skip - this endpoint is optional
          return { success: false, message: 'Push endpoint not available' };
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      // If it's a network error or the endpoint doesn't exist, silently skip
      // This allows in-app notifications and backend notifications to continue working
      if (error.message.includes('Failed to fetch') ||
          error.message.includes('NetworkError') ||
          error.message.includes('ERR_ABORTED') ||
          error.message.includes('500') ||
          error.message.includes('404')) {
        // Silently skip - push notifications are optional
        return { success: false, message: 'Push notification service not available' };
      }

      // Only log unexpected errors
      console.warn('Push notification endpoint error (optional, continuing):', error.message);
      return { success: false, message: error.message };
    }
  }

  // Utility function to convert VAPID key
  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  // Get notification permission status
  getPermissionStatus() {
    return {
      supported: this.isSupported,
      permission: this.permission,
      serviceWorkerRegistered: !!this.serviceWorkerRegistration
    };
  }

  // Notify subscribers of permission changes
  notifyPermissionChange() {
    this.subscribers.forEach(callback => callback(this.permission));
  }

  // Subscribe to permission changes
  onPermissionChange(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }
}

// Create singleton instance
const notificationService = new NotificationService();

// Initialize on module load
notificationService.initialize().catch(console.error);

export default notificationService;
export { NotificationService };
