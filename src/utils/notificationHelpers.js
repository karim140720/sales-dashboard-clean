// src/utils/notificationHelpers.js
// Comprehensive notification helpers for errors, confirmations, and task assignments
// Hybrid approach: In-app notifications when app is open + Native push notifications when app is closed

import inAppNotificationManager from './inAppNotificationManager'
import notificationService from './notificationService'

/**
 * Show error notification (in-app + native push when app closed)
 * @param {string} title - Error title
 * @param {string} message - Error message
 * @param {string} username - Username to send notification to (optional, defaults to current user)
 */
export async function notifyError(title, message, username = null) {
  try {
    // Show in-app notification immediately (when app is open)
    inAppNotificationManager.showError(title, message, {
      destination: '#/notification-center'
    })

    // Also show native push notification (works when app is closed)
    try {
      const status = notificationService.getPermissionStatus()
      if (status.permission === 'granted') {
        await notificationService.showNotification(`⚠️ ${title}`, {
          body: message,
          icon: '/favicon.ico',
          tag: `error-${Date.now()}`,
          requireInteraction: true,
          data: {
            type: 'error',
            destination: '#/notification-center'
          }
        })
      }
    } catch (pushError) {
      console.warn('Failed to show push notification:', pushError)
    }

    // Send to backend for persistence and cross-device sync
    try {
      let targetUser = username
      if (!targetUser) {
        const authData = localStorage.getItem('user')
        if (authData) {
          const user = JSON.parse(authData)
          targetUser = user.username
        }
      }

      if (targetUser) {
        await notificationService.sendNotification({
          title: `⚠️ ${title}`,
          content: message,
          importance: 'High',
          users: [targetUser],
          sender: 'System',
          destination: '#/notification-center',
          type: 'error'
        })
      }
    } catch (backendError) {
      console.warn('Failed to send error notification to backend:', backendError)
    }
  } catch (error) {
    console.error('Error showing error notification:', error)
  }
}

/**
 * Show success/confirmation notification (in-app + native push when app closed)
 * @param {string} title - Success title
 * @param {string} message - Success message
 * @param {string} username - Username to send notification to (optional)
 */
export async function notifySuccess(title, message, username = null) {
  try {
    // Show in-app notification immediately (when app is open)
    inAppNotificationManager.showSuccess(title, message, {
      destination: '#/notification-center'
    })

    // Also show native push notification (works when app is closed)
    try {
      const status = notificationService.getPermissionStatus()
      if (status.permission === 'granted') {
        await notificationService.showNotification(`✅ ${title}`, {
          body: message,
          icon: '/favicon.ico',
          tag: `success-${Date.now()}`,
          data: {
            type: 'success',
            destination: '#/notification-center'
          }
        })
      }
    } catch (pushError) {
      console.warn('Failed to show push notification:', pushError)
    }

    // Send to backend for persistence and cross-device sync
    try {
      let targetUser = username
      if (!targetUser) {
        const authData = localStorage.getItem('user')
        if (authData) {
          const user = JSON.parse(authData)
          targetUser = user.username
        }
      }

      if (targetUser) {
        await notificationService.sendNotification({
          title: `✅ ${title}`,
          content: message,
          importance: 'Normal',
          users: [targetUser],
          sender: 'System',
          destination: '#/notification-center',
          type: 'success'
        })
      }
    } catch (backendError) {
      console.warn('Failed to send success notification to backend:', backendError)
    }
  } catch (error) {
    console.error('Error showing success notification:', error)
  }
}

/**
 * Show task assignment notification (in-app + native push when app closed)
 * @param {string} assigneeUsername - Username of the assignee
 * @param {string} taskTitle - Task title
 * @param {string} assignedBy - Username of the person who assigned the task
 * @param {string} taskId - Task ID for navigation
 */
export async function notifyTaskAssignment(assigneeUsername, taskTitle, assignedBy, taskId = null) {
  try {
    const destination = taskId ? `#/tasks?taskId=${taskId}` : '#/tasks'
    
    // Show in-app notification immediately (when app is open)
    inAppNotificationManager.showTaskAssignment(taskTitle, assignedBy, taskId, {
      destination: destination
    })

    // Also show native push notification (works when app is closed)
    try {
      const status = notificationService.getPermissionStatus()
      if (status.permission === 'granted') {
        await notificationService.showNotification('📋 New Task Assigned', {
          body: `You have been assigned: "${taskTitle}" by ${assignedBy}`,
          icon: '/favicon.ico',
          tag: `task-assignment-${Date.now()}`,
          requireInteraction: true,
          data: {
            type: 'task_assignment',
            taskId: taskId,
            destination: destination
          }
        })
      }
    } catch (pushError) {
      console.warn('Failed to show push notification:', pushError)
    }

    // Send to backend for persistence and cross-device sync
    try {
      await notificationService.sendNotification({
        title: '📋 New Task Assigned',
        content: `You have been assigned a new task: "${taskTitle}" by ${assignedBy}`,
        importance: 'High',
        users: [assigneeUsername],
        sender: assignedBy,
        destination: destination,
        type: 'task_assignment'
      })
    } catch (backendError) {
      console.warn('Failed to send task assignment notification to backend:', backendError)
    }
  } catch (error) {
    console.error('Error showing task assignment notification:', error)
  }
}

/**
 * Show task status update notification
 * @param {string} username - Username to notify
 * @param {string} taskTitle - Task title
 * @param {string} oldStatus - Old status
 * @param {string} newStatus - New status
 * @param {string} updatedBy - Username who updated the status
 */
export async function notifyTaskStatusUpdate(username, taskTitle, oldStatus, newStatus, updatedBy) {
  try {
    await notificationService.sendNotification({
      title: '📝 Task Status Updated',
      content: `Task "${taskTitle}" status changed from ${oldStatus} to ${newStatus} by ${updatedBy}`,
      importance: 'Normal',
      users: [username],
      sender: updatedBy,
      destination: '#/tasks'
    })
  } catch (error) {
    console.error('Error sending task status update notification:', error)
  }
}

/**
 * Show API error notification
 * @param {Error} error - Error object
 * @param {string} operation - Operation that failed (e.g., "Saving task", "Loading data")
 */
export async function notifyApiError(error, operation = 'Operation') {
  const errorMessage = error.message || 'An unexpected error occurred'
  const title = `${operation} Failed`
  
  await notifyError(title, errorMessage)
}

/**
 * Show validation error notification
 * @param {string} field - Field name
 * @param {string} message - Validation message
 */
export async function notifyValidationError(field, message) {
  await notifyError('Validation Error', `${field}: ${message}`)
}

/**
 * Request notification permission if not already granted
 * This should be called early in the app lifecycle
 */
export async function requestNotificationPermissionIfNeeded() {
  try {
    const status = notificationService.getPermissionStatus()
    
    if (status.permission === 'default') {
      // Permission not yet requested
      try {
        await notificationService.requestPermission()
        console.log('✅ Notification permission granted')
        return true
      } catch (error) {
        console.warn('Notification permission denied or not supported:', error)
        return false
      }
    } else if (status.permission === 'granted') {
      return true
    } else {
      // Permission denied
      console.warn('Notification permission was previously denied')
      return false
    }
  } catch (error) {
    console.error('Error requesting notification permission:', error)
    return false
  }
}

/**
 * Show info notification (in-app + native push when app closed)
 * @param {string} title - Info title
 * @param {string} message - Info message
 * @param {string} username - Username to send notification to (optional)
 */
export async function notifyInfo(title, message, username = null) {
  try {
    // Show in-app notification immediately (when app is open)
    inAppNotificationManager.showInfo(title, message, {
      destination: '#/notification-center'
    })

    // Also show native push notification (works when app is closed)
    try {
      const status = notificationService.getPermissionStatus()
      if (status.permission === 'granted') {
        await notificationService.showNotification(`ℹ️ ${title}`, {
          body: message,
          icon: '/favicon.ico',
          tag: `info-${Date.now()}`,
          data: {
            type: 'info',
            destination: '#/notification-center'
          }
        })
      }
    } catch (pushError) {
      console.warn('Failed to show push notification:', pushError)
    }

    // Send to backend for persistence and cross-device sync
    try {
      let targetUser = username
      if (!targetUser) {
        const authData = localStorage.getItem('user')
        if (authData) {
          const user = JSON.parse(authData)
          targetUser = user.username
        }
      }

      if (targetUser) {
        await notificationService.sendNotification({
          title: `ℹ️ ${title}`,
          content: message,
          importance: 'Normal',
          users: [targetUser],
          sender: 'System',
          destination: '#/notification-center',
          type: 'info'
        })
      }
    } catch (backendError) {
      console.warn('Failed to send info notification to backend:', backendError)
    }
  } catch (error) {
    console.error('Error showing info notification:', error)
  }
}

/**
 * Show warning notification (in-app + native push when app closed)
 * @param {string} title - Warning title
 * @param {string} message - Warning message
 * @param {string} username - Username to send notification to (optional)
 */
export async function notifyWarning(title, message, username = null) {
  try {
    // Show in-app notification immediately (when app is open)
    inAppNotificationManager.showWarning(title, message, {
      destination: '#/notification-center'
    })

    // Also show native push notification (works when app is closed)
    try {
      const status = notificationService.getPermissionStatus()
      if (status.permission === 'granted') {
        await notificationService.showNotification(`⚠️ ${title}`, {
          body: message,
          icon: '/favicon.ico',
          tag: `warning-${Date.now()}`,
          data: {
            type: 'warning',
            destination: '#/notification-center'
          }
        })
      }
    } catch (pushError) {
      console.warn('Failed to show push notification:', pushError)
    }

    // Send to backend for persistence and cross-device sync
    try {
      let targetUser = username
      if (!targetUser) {
        const authData = localStorage.getItem('user')
        if (authData) {
          const user = JSON.parse(authData)
          targetUser = user.username
        }
      }

      if (targetUser) {
        await notificationService.sendNotification({
          title: `⚠️ ${title}`,
          content: message,
          importance: 'Medium',
          users: [targetUser],
          sender: 'System',
          destination: '#/notification-center',
          type: 'warning'
        })
      }
    } catch (backendError) {
      console.warn('Failed to send warning notification to backend:', backendError)
    }
  } catch (error) {
    console.error('Error showing warning notification:', error)
  }
}

export default {
  notifyError,
  notifySuccess,
  notifyTaskAssignment,
  notifyTaskStatusUpdate,
  notifyApiError,
  notifyValidationError,
  notifyInfo,
  notifyWarning,
  requestNotificationPermissionIfNeeded
}

