// src/components/InAppNotificationToaster.js
// Enhanced in-app notification toaster component styled to match the Overview page

import React, { useEffect, useState } from 'react'
import {
  CToast,
  CToastBody,
  CToastHeader,
  CToaster,
  CButton
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilCheckCircle,
  cilWarning,
  cilInfo,
  cilTask,
  cilX
} from '@coreui/icons'
import inAppNotificationManager from '../utils/inAppNotificationManager'

const COLORS = {
  success: {
    color: '#0db47f', // overview green
    bg: 'rgba(13,180,127,0.12)',
    icon: cilCheckCircle
  },
  error: {
    color: '#ff2b56',
    bg: 'rgba(255,43,86,0.12)',
    icon: cilWarning
  },
  warning: {
    color: '#faad14',
    bg: 'rgba(250,173,20,0.12)',
    icon: cilWarning
  },
  info: {
    color: '#0090e7', // a blue from overview
    bg: 'rgba(0,144,231,0.08)',
    icon: cilInfo
  },
  task_assignment: {
    color: '#7047eb',
    bg: 'rgba(112,71,235,0.08)',
    icon: cilTask
  }
}

const InAppNotificationToaster = () => {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const unsubscribe = inAppNotificationManager.subscribe((notification) => {
      setNotifications(prev => {
        const exists = prev.some(n =>
          n.id === notification.id ||
          (n.title === notification.title &&
            n.message === notification.message &&
            Math.abs(new Date(n.timestamp) - new Date(notification.timestamp)) < 1000)
        )

        if (exists) {
          return prev
        }

        return [...prev, { ...notification, visible: true }]
      })

      if (notification.duration) {
        setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== notification.id))
        }, notification.duration)
      }
    })

    return unsubscribe
  }, [])

  const handleClose = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId))
  }

  const getStyle = (notification) => {
    const meta = COLORS[notification.type] || COLORS.info
    return {
      minWidth: '360px',
      maxWidth: '480px',
      boxShadow: '0 6px 24px rgba(31,35,41,0.10)',
      border: `1px solid ${meta.color}`,
      borderRadius: '12px',
      background: meta.bg,
      cursor: notification.destination ? 'pointer' : 'default',
      padding: 0,
      overflow: 'hidden'
    }
  }

  const getIconMeta = (notification) => {
    const meta = COLORS[notification.type] || COLORS.info
    return {
      icon: meta.icon,
      color: meta.color
    }
  }

  const handleNotificationClick = (notification) => {
    if (notification.destination) {
      if (notification.destination.startsWith('#')) {
        window.location.hash = notification.destination
      } else if (notification.destination.startsWith('http')) {
        window.open(notification.destination, '_blank')
      } else {
        window.location.href = notification.destination
      }
    }
    handleClose(notification.id)
  }

  return (
    <CToaster
      placement="top-end"
      className="position-fixed"
      style={{ zIndex: 9999, top: '88px', right: '28px' }}
    >
      {notifications.map(notification => {
        const meta = COLORS[notification.type] || COLORS.info
        const iconMeta = getIconMeta(notification)
        return (
          <CToast
            key={notification.id}
            autohide={!notification.requireInteraction}
            visible={notification.visible}
            delay={notification.duration || 4000}
            onClose={() => handleClose(notification.id)}
            className="mb-3"
            style={getStyle(notification)}
            onClick={() =>
              notification.destination && handleNotificationClick(notification)
            }
          >
            <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-0" style={{background: 'transparent'}}>
              <div className="d-flex align-items-center">
                <span
                  className="d-flex align-items-center justify-content-center me-3"
                  style={{
                    width: 40, height: 40,
                    background: meta.bg,
                    borderRadius: '50%',
                    border: `1.5px solid ${meta.color}`,
                  }}
                >
                  <CIcon icon={iconMeta.icon} size="xl" style={{ color: iconMeta.color, fontSize: 24 }} />
                </span>
                <div>
                  <div className="fw-semibold" style={{ fontSize: '1rem', color: '#2b2d3d' }}>
                    {notification.title}
                  </div>
                  <div className="text-body-secondary" style={{ fontSize: 13, color: '#7d869b' }}>
                    {formatTime(notification.timestamp)}
                  </div>
                </div>
              </div>
              <CButton
                color="link"
                size="sm"
                className="p-0 ms-3 d-flex align-items-center"
                style={{ color: '#a3acb9', fontSize: 18, border: 'none', background: 'none' }}
                onClick={e => { e.stopPropagation(); handleClose(notification.id) }}
              >
                <CIcon icon={cilX} />
              </CButton>
            </div>
            <CToastBody className="px-4 py-3" style={{ fontSize: 15, color: '#2b2d3d', background: 'transparent' }}>
              <div>{notification.message}</div>
              {notification.destination && (
                <div>
                  <small className="text-primary d-block mt-2 fw-semibold" style={{ color: meta.color }}>
                    Click to view &rarr;
                  </small>
                </div>
              )}
            </CToastBody>
          </CToast>
        );
      })}
    </CToaster>
  )
}

const formatTime = (dateString) => {
  try {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now - date) / 1000)

    if (diffInSeconds < 6) return 'Just now'
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`
    const diffInMinutes = Math.floor(diffInSeconds / 60)
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch (error) {
    return 'Just now'
  }
}

export default InAppNotificationToaster
