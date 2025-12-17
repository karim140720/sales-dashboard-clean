// src/utils/inAppNotificationManager.js
// In-app notification manager (no native browser notifications)

class InAppNotificationManager {
  constructor() {
    this.listeners = []
    this.notificationQueue = []
  }

  // Subscribe to notifications
  subscribe(callback) {
    this.listeners.push(callback)
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback)
    }
  }

  // Show notification
  showNotification(notification) {
    const notificationData = {
      id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      ...notification
    }

    // Add to queue
    this.notificationQueue.push(notificationData)

    // Notify all listeners
    this.listeners.forEach(callback => {
      try {
        callback(notificationData)
      } catch (error) {
        console.error('Error in notification listener:', error)
      }
    })

    return notificationData.id
  }

  // Show error notification
  showError(title, message, options = {}) {
    return this.showNotification({
      type: 'error',
      title: `⚠️ ${title}`,
      message: message,
      importance: 'High',
      color: 'danger',
      duration: options.duration || 8000,
      requireInteraction: true,
      ...options
    })
  }

  // Show success notification
  showSuccess(title, message, options = {}) {
    return this.showNotification({
      type: 'success',
      title: `✅ ${title}`,
      message: message,
      importance: 'Normal',
      color: 'success',
      duration: options.duration || 5000,
      ...options
    })
  }

  // Show info notification
  showInfo(title, message, options = {}) {
    return this.showNotification({
      type: 'info',
      title: `ℹ️ ${title}`,
      message: message,
      importance: 'Normal',
      color: 'info',
      duration: options.duration || 5000,
      ...options
    })
  }

  // Show warning notification
  showWarning(title, message, options = {}) {
    return this.showNotification({
      type: 'warning',
      title: `⚠️ ${title}`,
      message: message,
      importance: 'Medium',
      color: 'warning',
      duration: options.duration || 6000,
      ...options
    })
  }

  // Show task assignment notification
  showTaskAssignment(taskTitle, assignedBy, taskId = null, options = {}) {
    return this.showNotification({
      type: 'task_assignment',
      title: '📋 New Task Assigned',
      message: `You have been assigned a new task: "${taskTitle}" by ${assignedBy}`,
      importance: 'High',
      color: 'primary',
      duration: options.duration || 8000,
      requireInteraction: true,
      destination: taskId ? `#/tasks?taskId=${taskId}` : '#/tasks',
      taskId: taskId,
      ...options
    })
  }

  // Get notification queue
  getQueue() {
    return [...this.notificationQueue]
  }

  // Clear notification queue
  clearQueue() {
    this.notificationQueue = []
  }
}

// Create singleton instance
const inAppNotificationManager = new InAppNotificationManager()

export default inAppNotificationManager

