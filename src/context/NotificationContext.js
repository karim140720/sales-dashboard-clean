import React, { createContext, useContext, useEffect, useState, useRef } from 'react'
import { subscribeToNotifications, getUserNotifications, initializeSampleUsers, getAllUsers } from '../utils/notification'
import { useAuth } from './AuthContext'
import permissionManager from '../utils/permissionManager'
import NotificationPermissionPrompt from '../components/NotificationPermissionPrompt'
import HotReloadModal from '../components/HotReloadModal'
import notificationService from '../utils/notificationService'

const NotificationContext = createContext()

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [showUnreadAlert, setShowUnreadAlert] = useState(false)
  const [dismissedAlertTime, setDismissedAlertTime] = useState(null)
  const [loginNotifications, setLoginNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [processedNotificationIds, setProcessedNotificationIds] = useState(new Set())
  const processedNotificationIdsRef = useRef(new Set()) // Use ref to avoid dependency issues
  const [hotReloadNotification, setHotReloadNotification] = useState(null)
  const [showHotReloadModal, setShowHotReloadModal] = useState(false)
  const pollingIntervalRef = useRef(null)
  const lastCheckRef = useRef(null)

  // Initialize sample users on first load
  useEffect(() => {
    initializeSampleUsers()
  }, [])

  // Load notifications for this user from Google Sheets backend
  useEffect(() => {
    if (!user) return
    
    const loadUserNotifications = async () => {
      try {
        setLoading(true)
        const result = await getUserNotifications(user.username)
        if (result.success) {
          // Load existing read status from localStorage
          const readStatus = JSON.parse(localStorage.getItem(`notifications_read_${user.username}`) || '{}')
          
          // Deduplicate notifications by creating a unique key
          const uniqueNotifications = []
          const seenKeys = new Set()
          
          result.notifications.forEach(notification => {
            // Create unique key based on content, sender, and timestamp
            const uniqueKey = `${notification.Header || notification.title}-${notification.Sender || notification.sender}-${notification.timestamp || notification.time}`
            
            if (!seenKeys.has(uniqueKey)) {
              seenKeys.add(uniqueKey)
              uniqueNotifications.push({
                ...notification,
                id: notification.id || uniqueKey, // Ensure unique ID
                read: readStatus[notification.id || uniqueKey] || false
              })
            }
          })
          
          setNotifications(uniqueNotifications)
          
            // Check for unread notifications on login
          const unreadNotifications = uniqueNotifications.filter(n => !n.read)
          if (unreadNotifications.length > 0) {
            setLoginNotifications(unreadNotifications)
            
            // Check if we should show the alert
            const lastDismissalTime = parseInt(localStorage.getItem('lastNotificationDismissalTime') || '0');
            const now = new Date().getTime();
            const fiveMinutes = 5 * 60 * 1000;
            
            if (now - lastDismissalTime > fiveMinutes) {
              setShowUnreadAlert(true);
            }            // Mark these as processed to avoid duplicate toasts (update both state and ref)
            unreadNotifications.forEach(n => processedNotificationIdsRef.current.add(n.id))
            const newIds = new Set(unreadNotifications.map(n => n.id))
            setProcessedNotificationIds(prev => new Set([...prev, ...newIds]))
          }
        }
        lastCheckRef.current = new Date()
      } catch (error) {
        console.error('Error loading user notifications:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUserNotifications()

    // Subscribe for real-time notifications using desktop notification service
    const unsubscribe = notificationService.subscribeToNotifications((notification) => {
      if (notification.users && notification.users.includes(user.username)) {
        // Only add if not already processed (use ref to avoid dependency issues)
        if (!processedNotificationIdsRef.current.has(notification.id)) {
          setNotifications((prev) => {
            // Check if this notification already exists
            const existingKey = `${notification.title}-${notification.sender}-${notification.time}`
            const alreadyExists = prev.some(n => {
              const nKey = `${n.Header || n.title}-${n.Sender || n.sender}-${n.timestamp || n.time}`
              return nKey === existingKey
            })
            
            if (!alreadyExists) {
              const updated = [...prev, { ...notification, read: false }]
              // Check if we should show the alert for new notifications
              const lastDismissalTime = parseInt(localStorage.getItem('lastNotificationDismissalTime') || '0');
              const now = new Date().getTime();
              const fiveMinutes = 5 * 60 * 1000;
              
              if (now - lastDismissalTime > fiveMinutes) {
                setShowUnreadAlert(true);
              }
              
              // Show native push notification (works when app is closed)
              // In-app notification will be shown by InAppNotificationToaster component
              notificationService.showNotification(notification.title || notification.Header, {
                body: notification.content || notification.Content,
                icon: '/favicon.ico',
                tag: notification.id,
                data: notification,
                requireInteraction: notification.importance === 'High'
              }).catch(error => {
                console.warn('Failed to show push notification:', error);
              });
              
              return updated;
            }
            return prev;
          })

          // Special handling: if this value is a hot-reload instruction for this user, show modal
          try {
            const dest = notification.destination || notification.Destination || ''
            // Handle both array and string formats for users
            let users = notification.users || notification.receivedUsers || []
            if (typeof users === 'string') {
              // If it's a comma-separated string, split it
              users = users.split(',').map(u => u.trim())
            }
            if (!Array.isArray(users)) {
              users = []
            }
            
            // Check if destination is hot-reload and user is in the list
            if (dest === 'hot-reload' && users.length > 0) {
              const userMatches = users.some(u => {
                const username = typeof u === 'string' ? u.trim() : u
                return username === user.username || username === user.email
              })
              
              if (userMatches) {
                console.log('🔥 Hot reload notification received for user:', user.username)
                setHotReloadNotification(notification)
                setShowHotReloadModal(true)
              }
            }
          } catch (e) {
            console.error('Error processing hot-reload notification:', e)
          }
          
          // Mark as processed (update both state and ref)
          processedNotificationIdsRef.current.add(notification.id)
          setProcessedNotificationIds(prev => new Set([...prev, notification.id]))
        }
      }
    })

    // Set up polling for new notifications every 2 minutes (reduced frequency for better performance)
    const startPolling = () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
      
      pollingIntervalRef.current = setInterval(async () => {
        try {
          const result = await getUserNotifications(user.username)
          if (result.success && result.notifications) {
            setNotifications(prev => {
              // Load existing read status
              const readStatus = JSON.parse(localStorage.getItem(`notifications_read_${user.username}`) || '{}')
              
              // Deduplicate and process notifications
              const uniqueNotifications = []
              const seenKeys = new Set()
              
              result.notifications.forEach(notification => {
                const uniqueKey = `${notification.Header || notification.title}-${notification.Sender || notification.sender}-${notification.timestamp || notification.time}`
                
                if (!seenKeys.has(uniqueKey)) {
                  seenKeys.add(uniqueKey)
                  uniqueNotifications.push({
                    ...notification,
                    id: notification.id || uniqueKey,
                    read: readStatus[notification.id || uniqueKey] || false
                  })
                }
              })
              
              // Check for new notifications (use ref to avoid dependency issues)
              const currentIds = new Set(prev.map(n => n.id))
              const newNotifications = uniqueNotifications.filter(n => {
                const notificationId = n.id
                return !currentIds.has(notificationId) && !processedNotificationIdsRef.current.has(notificationId)
              })
              
              if (newNotifications.length > 0) {
                                // If any new notification contains a hot-reload destination for the current user, show the modal
                                try {
                                  newNotifications.forEach(n => {
                                    const dest = n.destination || n.Destination || ''
                                    // Handle both array and string formats for users
                                    let users = n.users || n.receivedUsers || []
                                    if (typeof users === 'string') {
                                      // If it's a comma-separated string, split it
                                      users = users.split(',').map(u => u.trim())
                                    }
                                    if (!Array.isArray(users)) {
                                      users = []
                                    }
                                    
                                    // Check if destination is hot-reload and user is in the list
                                    if (dest === 'hot-reload' && users.length > 0) {
                                      const userMatches = users.some(u => {
                                        const username = typeof u === 'string' ? u.trim() : u
                                        return username === user.username || username === user.email
                                      })
                                      
                                      if (userMatches) {
                                        console.log('🔥 Hot reload notification received via polling for user:', user.username)
                                        setHotReloadNotification(n)
                                        setShowHotReloadModal(true)
                                      }
                                    }
                                  })
                                } catch (e) {
                                  console.error('Error processing hot-reload notification in polling:', e)
                                }
                setShowUnreadAlert(true)
                
                // Mark as processed (update both state and ref)
                newNotifications.forEach(n => processedNotificationIdsRef.current.add(n.id))
                setProcessedNotificationIds(prev => new Set([...prev, ...newNotifications.map(n => n.id)]))
                
                // Show desktop notification for new notifications using the service
                newNotifications.forEach(notification => {
                  notificationService.showNotification(notification.Header || notification.title, {
                    body: notification.Content || notification.content,
                    icon: '/favicon.ico',
                    tag: notification.id,
                    data: notification
                  }).catch(error => {
                    console.warn('Failed to show desktop notification:', error);
                  });
                })
              }
              
              return uniqueNotifications
            })
            lastCheckRef.current = new Date()
          }
        } catch (error) {
          console.error('Error polling for notifications:', error)
        }
      }, 120000) // Check every 2 minutes instead of 30 seconds
    }

    // Start polling
    startPolling()

    // Request notification permission using permission manager
    if (permissionManager.isPermissionUnknown('notifications')) {
      permissionManager.requestNotificationPermission().catch(error => {
        console.error('Failed to request notification permission:', error);
      });
    }

    return () => {
      unsubscribe()
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }
  }, [user]) // Removed processedNotificationIds from dependencies to prevent infinite loop

  // Function to manually refresh notifications
  const refreshNotifications = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const result = await getUserNotifications(user.username)
      if (result.success) {
        // Load existing read status
        const readStatus = JSON.parse(localStorage.getItem(`notifications_read_${user.username}`) || '{}')
        
        // Deduplicate notifications
        const uniqueNotifications = []
        const seenKeys = new Set()
        
        result.notifications.forEach(notification => {
          const uniqueKey = `${notification.Header || notification.title}-${notification.Sender || notification.sender}-${notification.timestamp || notification.time}`
          
          if (!seenKeys.has(uniqueKey)) {
            seenKeys.add(uniqueKey)
            uniqueNotifications.push({
              ...notification,
              id: notification.id || uniqueKey,
              read: readStatus[notification.id || uniqueKey] || false
            })
          }
        })
        
        setNotifications(uniqueNotifications)
        lastCheckRef.current = new Date()
      }
    } catch (error) {
      console.error('Error refreshing notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = (id) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => n.id === id ? { ...n, read: true } : n)
      return updated
    })
    
    // Remove from login notifications if present
    setLoginNotifications(prev => prev.filter(n => n.id !== id))
    
    // Save read status to localStorage
    if (user) {
      const readStatus = JSON.parse(localStorage.getItem(`notifications_read_${user.username}`) || '{}')
      readStatus[id] = true
      localStorage.setItem(`notifications_read_${user.username}`, JSON.stringify(readStatus))
    }
  }

  const markAllAsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }))
      return updated
    })
    
    setLoginNotifications([])
    
    // Clear processed notification IDs to allow fresh toasts for new notifications
    setProcessedNotificationIds(new Set())
    
    // Save all as read to localStorage
    if (user) {
      const readStatus = {}
      notifications.forEach(n => {
        readStatus[n.id] = true
      })
      localStorage.setItem(`notifications_read_${user.username}`, JSON.stringify(readStatus))
    }
  }

  // Function to clear processed notification IDs (useful for debugging)
  const clearProcessedIds = () => {
    setProcessedNotificationIds(new Set())
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        markAsRead,
        markAllAsRead,
        unreadCount,
        showUnreadAlert,
        setShowUnreadAlert,
        loginNotifications,
        setLoginNotifications,
        loading,
        refreshNotifications,
        clearProcessedIds
      }}
    >
      {children}
      <NotificationPermissionPrompt
        onPermissionGranted={() => {
          console.log('✅ Notification permission granted');
        }}
        onPermissionDenied={() => {
          console.log('❌ Notification permission denied');
        }}
      />
      {/* Hot reload modal shown when a notification with destination 'hot-reload' is received */}
      <HotReloadModal
        visible={showHotReloadModal}
        userName={user?.username}
        onClose={() => setShowHotReloadModal(false)}
        onConfirm={async () => {
          try {
            if (hotReloadNotification && hotReloadNotification.id) {
              markAsRead(hotReloadNotification.id)
            }
          } catch (e) {
            console.warn('Failed to mark hot reload notification as read', e)
          }
          setShowHotReloadModal(false)
        }}
      />
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationContext)
}

// Helper function to get notifications for a specific user (for backward compatibility)
export function getUserNotificationsLocal(username, role) {
  // This function is kept for backward compatibility but now uses the backend
  return []
}

// Helper function to mark notification as read (for backward compatibility)
export function markNotificationAsRead(notificationId) {
  // This function is kept for backward compatibility but handled by the context
}
