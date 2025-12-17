import React, { useEffect, useState } from 'react'
import { CToast, CToastBody, CToastHeader, CToaster, CToastClose } from '@coreui/react'
import { useNotifications } from '../context/NotificationContext'
import CIcon from '@coreui/icons-react'
import { cilBell, cilCheck } from '@coreui/icons'

const NotificationToast = () => {
  const { notifications, showUnreadAlert, setShowUnreadAlert, loginNotifications } = useNotifications()
  const [toasts, setToasts] = useState([])
  const [processedToastIds, setProcessedToastIds] = useState(new Set())
  
  // Count unread notifications (from both login and real-time)
  const unreadCount = notifications.filter(n => !n.read).length

  // Effect to handle showing/hiding unread alert based on local storage
  useEffect(() => {
    const lastDismissalTime = parseInt(localStorage.getItem('lastNotificationDismissalTime') || '0');
    const now = new Date().getTime();
    const fiveMinutes = 5 * 60 * 1000;

    if (unreadCount > 0) {
      // Only show alert if: we have unread notifications AND
      // either there's no dismissal time OR  it is been more than 5 minutes since dismissal
      if (!lastDismissalTime || now - lastDismissalTime > fiveMinutes) {
        setShowUnreadAlert(true);
      }
    } else {
      setShowUnreadAlert(false);
    }
  }, [unreadCount, setShowUnreadAlert]);

  // Show toast for new notifications on login (only unread and unprocessed)
  useEffect(() => {
    if (loginNotifications.length > 0 && showUnreadAlert) {
      const newToasts = loginNotifications
        .filter(notification => {
          // Only show if not already processed
          const toastId = `login-${notification.id}`
          return !processedToastIds.has(toastId)
        })
        .map((notification) => ({
          id: `login-${notification.id}`,
          title: notification.Header || notification.title || 'إشعار جديد',
          message: notification.Content || notification.content || '',
          importance: notification.Importance || notification.importance || 'Normal',
          sender: notification.Sender || notification.sender || '',
          timestamp: notification.timestamp || new Date().toISOString(),
          visible: true,
          autoHide: true
        }))
      
      if (newToasts.length > 0) {
        setToasts(prev => [...prev, ...newToasts])
        
        // Mark these as processed
        const newIds = new Set(newToasts.map(t => t.id))
        setProcessedToastIds(prev => new Set([...prev, ...newIds]))
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
          setToasts(prev => prev.filter(t => !newToasts.some(nt => nt.id === t.id)))
        }, 5000)
      }
    }
  }, [loginNotifications, showUnreadAlert, processedToastIds])

  // Show toast for new real-time notifications (only unread and unprocessed)
  useEffect(() => {
    if (notifications.length > 0) {
      const latestNotification = notifications[notifications.length - 1]
      
      // Check if this is a new notification that should show toast
      const shouldShowToast = latestNotification && 
        !latestNotification.read && 
        !processedToastIds.has(`realtime-${latestNotification.id}`) &&
        !processedToastIds.has(`login-${latestNotification.id}`) && // Also check login toasts
        !loginNotifications.some(n => 
          (n.Header || n.title) === (latestNotification.Header || latestNotification.title) &&
          (n.Sender || n.sender) === (latestNotification.Sender || latestNotification.sender)
        )
      
      if (shouldShowToast) {
        const newToast = {
          id: `realtime-${latestNotification.id}`,
          title: latestNotification.Header || latestNotification.title || 'إشعار جديد',
          message: latestNotification.Content || latestNotification.content || '',
          importance: latestNotification.Importance || latestNotification.importance || 'Normal',
          sender: latestNotification.Sender || latestNotification.sender || '',
          timestamp: latestNotification.timestamp || new Date().toISOString(),
          visible: true,
          autoHide: true
        }
        
        setToasts(prev => [...prev, newToast])
        
        // Mark as processed
        setProcessedToastIds(prev => new Set([...prev, newToast.id]))
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== newToast.id))
        }, 5000)
      }
    }
  }, [notifications, loginNotifications, processedToastIds])

  // Clear processed IDs when notifications change significantly
  useEffect(() => {
    // If we have a lot of processed IDs, clear them to prevent memory issues
    if (processedToastIds.size > 100) {
      setProcessedToastIds(new Set())
    }
  }, [processedToastIds.size])

  const getImportanceColor = (importance) => {
    switch (importance) {
      case 'High': return 'danger'
      case 'Medium': return 'warning'
      case 'Normal': return 'info'
      default: return 'secondary'
    }
  }

  const formatTime = (dateString) => {
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffInMinutes = Math.floor((now - date) / (1000 * 60))
      
      if (diffInMinutes < 1) return 'الآن'
      if (diffInMinutes < 60) return `${diffInMinutes} دقيقة`
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} ساعة`
      return date.toLocaleDateString('ar-SA')
    } catch (error) {
      return 'الآن'
    }
  }

  const handleClose = (toastId) => {
    setToasts(prev => prev.filter(t => t.id !== toastId))
  }

  // Ensure no duplicate toast IDs
  const uniqueToasts = toasts.filter((toast, index, self) => 
    index === self.findIndex(t => t.id === toast.id)
  )

  // Effect to handle alert state and check for new notifications
  useEffect(() => {
    // Count unread notifications that arrived after the last dismissal
    const lastDismissalTime = parseInt(localStorage.getItem('lastNotificationDismissalTime') || '0');
    const now = new Date().getTime();
    const fiveMinutes = 5 * 60 * 1000;

    // If  it is been more than 5 minutes since last dismissal and we have unread notifications
    if (now - lastDismissalTime > fiveMinutes && unreadCount > 0) {
      setShowUnreadAlert(true);
    }
  }, [unreadCount]);

  return (
    <CToaster placement="bottom-end" className="position-fixed" style={{ zIndex: 9999 }}>
      {unreadCount > 0 && showUnreadAlert && (
        <CToast
          color="info"
          autohide={true}
          visible
          delay={5000}
          onClose={() => {
            setShowUnreadAlert(false);
            localStorage.setItem('lastNotificationDismissalTime', new Date().getTime().toString());
          }}
        >
          <CToastHeader closeButton={false}>
            <CIcon icon={cilBell} className="me-2" />
            <strong className="me-auto">إشعارات غير مقروءة</strong>
            <small>{formatTime(new Date().toISOString())}</small>
            <CToastClose className="ms-2 me-1" onClick={() => {
              setShowUnreadAlert(false);
              localStorage.setItem('lastNotificationDismissalTime', new Date().getTime().toString());
            }} />
          </CToastHeader>
          <CToastBody>
            لديك {unreadCount} إشعار غير مقروء.
          </CToastBody>
        </CToast>
      )}
    </CToaster>
  )
}

export default NotificationToast
