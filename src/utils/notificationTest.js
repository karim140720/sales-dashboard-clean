// src/utils/notificationTest.js
// Utility for testing the notification system

import notificationService from './notificationService';

/**
 * Test function to verify notification system is working
 */
export async function testNotificationSystem() {
  console.log('🔔 Testing notification system...');

  try {
    // 1. Check if notifications are supported
    const status = notificationService.getPermissionStatus();
    console.log('📊 Notification status:', status);

    if (!status.supported) {
      console.error('❌ Browser notifications are not supported');
      return { success: false, message: 'Browser notifications not supported' };
    }

    // 2. Check service worker registration
    if (!status.serviceWorkerRegistered) {
      console.warn('⚠️ Service Worker not registered');
      try {
        await notificationService.registerServiceWorker();
        console.log('✅ Service Worker registered successfully');
      } catch (error) {
        console.error('❌ Failed to register Service Worker:', error);
        return { success: false, message: 'Service Worker registration failed' };
      }
    }

    // 3. Check current permission
    if (status.permission === 'denied') {
      console.error('❌ Notification permission denied');
      return { success: false, message: 'Notification permission denied' };
    }

    // 4. Request permission if needed
    if (status.permission !== 'granted') {
      console.log('🔄 Requesting notification permission...');
      try {
        const granted = await notificationService.requestPermission();
        if (!granted) {
          console.error('❌ Permission request denied');
          return { success: false, message: 'Permission request denied' };
        }
        console.log('✅ Notification permission granted');
      } catch (error) {
        console.error('❌ Permission request failed:', error);
        return { success: false, message: 'Permission request failed' };
      }
    }

    // 5. Test showing a notification
    console.log('🔔 Testing notification display...');
    try {
      const notification = await notificationService.showNotification(
        'اختبار الإشعارات',
        {
          body: 'تم تفعيل نظام الإشعارات بنجاح! 🎉',
          icon: '/favicon.ico',
          tag: 'test-notification',
          requireInteraction: false
        }
      );

      if (notification) {
        console.log('✅ Test notification shown successfully');

        // Auto-close test notification after 3 seconds
        setTimeout(() => {
          notification.close();
        }, 3000);

        return {
          success: true,
          message: 'Notification system is working perfectly!'
        };
      } else {
        console.error('❌ Failed to show test notification');
        return { success: false, message: 'Failed to show test notification' };
      }
    } catch (error) {
      console.error('❌ Test notification failed:', error);
      return { success: false, message: 'Test notification failed' };
    }

  } catch (error) {
    console.error('❌ Notification system test failed:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Quick test function for console usage
 */
export function quickNotificationTest() {
  testNotificationSystem().then(result => {
    console.log('🔔 Test result:', result);
    if (result.success) {
      console.log('✅ Desktop notification system ready!');
    } else {
      console.error('❌ Desktop notification system needs attention:', result.message);
    }
  });
}

// Make it available globally for easy testing
if (typeof window !== 'undefined') {
  window.testNotifications = quickNotificationTest;
  window.notificationService = notificationService;
}
