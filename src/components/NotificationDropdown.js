import React, { useState } from 'react'
import {
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CDropdownHeader,
  CDropdownDivider,
  CBadge,
  CButton,
  CSpinner,
  CCard,
  CCardBody,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilBell, cilCheck, cilReload, cilPeople, cilX, cilTask, cilInfo, cilWarning } from '@coreui/icons'
import { useNotifications } from '../context/NotificationContext'
import './NotificationDropdown.css'

const NotificationModal = ({ visible, onClose, notifications, markAsRead, markAllAsRead, unreadCount, loading, refreshNotifications }) => {
  const [filter, setFilter] = useState('all') // all, unread, read

  const getImportanceColor = (importance) => {
    switch (importance) {
      case 'High': return 'danger'
      case 'Medium': return 'warning'
      case 'Normal': return 'info'
      default: return 'secondary'
    }
  }

  const getImportanceIcon = (importance) => {
    switch (importance) {
      case 'High': return cilWarning
      case 'Medium': return cilInfo
      case 'Normal': return cilTask
      default: return cilBell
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

  // Filter out duplicates and sort
  const uniqueNotifications = notifications.reduce((acc, notification) => {
    const key = `${notification.Header || notification.title}-${notification.Sender || notification.sender}-${notification.timestamp || notification.time}`
    if (!acc.find(n => {
      const existingKey = `${n.Header || n.title}-${n.Sender || n.sender}-${n.timestamp || n.time}`
      return existingKey === key
    })) {
      acc.push(notification)
    }
    return acc
  }, [])

  const sortedNotifications = uniqueNotifications.sort((a, b) => {
    const timeA = new Date(a.timestamp || a.time)
    const timeB = new Date(b.timestamp || b.time)
    return timeB - timeA
  })

  const filteredNotifications = sortedNotifications.filter(n => {
    if (filter === 'unread') return !n.read
    if (filter === 'read') return n.read
    return true
  })

  const handleMarkAsRead = (id) => {
    markAsRead(id)
  }

  return (
    <CModal 
      visible={visible} 
      onClose={onClose}
      size="lg"
      className="modern-notification-modal"
      backdrop="static"
    >
      <CModalHeader className="modern-notification-modal-header">
        <div className="d-flex align-items-center justify-content-between w-100">
          <div className="d-flex align-items-center gap-3">
            <div className="modern-notification-icon-wrapper">
              <CIcon icon={cilBell} size="xl" />
            </div>
            <div>
              <CModalTitle className="modern-notification-title">الإشعارات</CModalTitle>
              <small className="text-white-50">{filteredNotifications.length} إشعار</small>
            </div>
          </div>
          <CButton
            variant="ghost"
            color="light"
            onClick={onClose}
            className="modern-notification-close-btn"
          >
            <CIcon icon={cilX} />
          </CButton>
        </div>
      </CModalHeader>
      <CModalBody className="p-0">
        {/* Filter Tabs */}
        <div className="modern-notification-filters">
          <button
            className={`modern-notification-filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            الكل ({sortedNotifications.length})
          </button>
          <button
            className={`modern-notification-filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            غير المقروء ({unreadCount})
          </button>
          <button
            className={`modern-notification-filter-btn ${filter === 'read' ? 'active' : ''}`}
            onClick={() => setFilter('read')}
          >
            المقروء ({sortedNotifications.length - unreadCount})
          </button>
        </div>

        {/* Notifications List */}
        <div className="modern-notification-list">
          {filteredNotifications.length === 0 ? (
            <div className="modern-notification-empty">
              <CIcon icon={cilBell} size="3xl" className="text-muted mb-3" />
              <p className="text-muted mb-0">
                {filter === 'unread' ? 'لا توجد إشعارات غير مقروءة' : 
                 filter === 'read' ? 'لا توجد إشعارات مقروءة' : 
                 'لا توجد إشعارات'}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification, index) => {
              const importance = notification.Importance || notification.importance || 'Normal'
              const importanceColor = getImportanceColor(importance)
              const importanceIcon = getImportanceIcon(importance)
              
              return (
                <div
                  key={notification.id || index}
                  className={`modern-notification-item ${!notification.read ? 'unread' : ''}`}
                  onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                >
                  <div className="modern-notification-item-content">
                    <div className="modern-notification-indicator-wrapper">
                      <div className={`modern-notification-indicator bg-${importanceColor}`} />
                      <CIcon 
                        icon={importanceIcon} 
                        className={`text-${importanceColor} modern-notification-type-icon`}
                      />
                    </div>
                    <div className="modern-notification-text-content">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="modern-notification-item-title">
                          {notification.Header || notification.title || 'إشعار بدون عنوان'}
                        </h6>
                        {!notification.read && (
                          <span className="modern-notification-unread-badge" />
                        )}
                      </div>
                      <p className="modern-notification-item-text">
                        {notification.Content || notification.content || 'لا يوجد محتوى'}
                      </p>
                      <div className="d-flex justify-content-between align-items-center mt-2">
                        <div className="d-flex align-items-center gap-2">
                          <CIcon icon={cilPeople} size="sm" className="text-muted" />
                          <small className="text-muted">
                            {notification.Sender || notification.sender || 'غير محدد'}
                          </small>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <CBadge color={importanceColor} className="modern-notification-importance-badge">
                            {importance}
                          </CBadge>
                          <small className="text-muted">
                            {formatTime(notification.timestamp || notification.time)}
                          </small>
                        </div>
                      </div>
                    </div>
                    {!notification.read && (
                      <button
                        className="modern-notification-mark-read-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMarkAsRead(notification.id)
                        }}
                        title="تحديد كمقروء"
                      >
                        <CIcon icon={cilCheck} />
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CModalBody>
      <CModalFooter className="modern-notification-modal-footer">
        <div className="d-flex justify-content-between align-items-center w-100">
          <CButton
            color="secondary"
            variant="outline"
            onClick={refreshNotifications}
            disabled={loading}
            className="modern-notification-action-btn"
          >
            {loading ? (
              <CSpinner size="sm" />
            ) : (
              <>
                <CIcon icon={cilReload} className="me-2" />
                تحديث
              </>
            )}
          </CButton>
          {unreadCount > 0 && (
            <CButton
              color="primary"
              onClick={markAllAsRead}
              className="modern-notification-action-btn"
            >
              <CIcon icon={cilCheck} className="me-2" />
              تحديد الكل كمقروء
            </CButton>
          )}
        </div>
      </CModalFooter>
    </CModal>
  )
}

const NotificationDropdown = () => {
  const { notifications, markAsRead, markAllAsRead, unreadCount, loading, refreshNotifications } = useNotifications()
  const [showModal, setShowModal] = useState(false)

  const handleMarkAsRead = (id) => {
    markAsRead(id)
  }

  const handleRefresh = () => {
    refreshNotifications()
  }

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

  // Memoize deduplication and sorting for performance
  const sortedNotifications = React.useMemo(() => {
    const unique = notifications.reduce((acc, notification) => {
      const key = `${notification.Header || notification.title}-${notification.Sender || notification.sender}-${notification.timestamp || notification.time}`
      if (!acc.find(n => {
        const existingKey = `${n.Header || n.title}-${n.Sender || n.sender}-${n.timestamp || n.time}`
        return existingKey === key
      })) {
        acc.push(notification)
      }
      return acc
    }, [])
    return unique.sort((a, b) => {
      const timeA = new Date(a.timestamp || a.time)
      const timeB = new Date(b.timestamp || b.time)
      return timeB - timeA
    })
  }, [notifications])

  const recentNotifications = React.useMemo(() => sortedNotifications.slice(0, 8), [sortedNotifications])

  const getImportanceIcon = (importance) => {
    switch (importance) {
      case 'High': return cilWarning
      case 'Medium': return cilInfo
      case 'Normal': return cilTask
      default: return cilBell
    }
  }

  return (
    <>
      <CDropdown variant="nav-item">
        <CDropdownToggle caret={false} className="modern-notification-toggle">
          <div className="position-relative modern-notification-bell-wrapper">
            <CIcon 
              icon={cilBell} 
              size="xl"
              className="modern-notification-bell-icon"
            />
            {unreadCount > 0 && (
              <CBadge 
                color="danger" 
                className="position-absolute top-0 start-100 translate-middle rounded-pill modern-notification-badge"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </CBadge>
            )}
          </div>
        </CDropdownToggle>
        
        <CDropdownMenu 
          className="p-0 modern-notification-dropdown" 
          placement="bottom-end"
        >
          {/* Header */}
          <div className="modern-notification-dropdown-header">
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                <div className="modern-notification-header-icon">
                  <CIcon icon={cilBell} size="lg" />
                </div>
                <div>
                  <h6 className="mb-0 fw-bold">الإشعارات</h6>
                  {unreadCount > 0 && (
                    <small className="text-white-50">{unreadCount} غير مقروء</small>
                  )}
                </div>
              </div>
              <div className="d-flex gap-2">
                {unreadCount > 0 && (
                  <CButton 
                    size="sm" 
                    variant="ghost"
                    color="light"
                    className="modern-notification-header-btn"
                    onClick={markAllAsRead}
                  >
                    <CIcon icon={cilCheck} className="me-1" />
                    الكل
                  </CButton>
                )}
                <CButton 
                  size="sm" 
                  variant="ghost"
                  color="light"
                  className="modern-notification-header-btn"
                  onClick={handleRefresh}
                  disabled={loading}
                  title="تحديث الإشعارات"
                >
                  {loading ? (
                    <CSpinner size="sm" />
                  ) : (
                    <CIcon icon={cilReload} />
                  )}
                </CButton>
              </div>
            </div>
          </div>
          
          {/* Notifications Container with Scroll */}
          <div className="modern-notification-dropdown-list">
            {recentNotifications.length === 0 ? (
              <div className="modern-notification-dropdown-empty">
                <CIcon icon={cilBell} size="xl" className="text-muted mb-2" />
                <p className="text-muted mb-0">لا توجد إشعارات</p>
                <small className="text-muted">ستظهر الإشعارات الجديدة هنا</small>
              </div>
            ) : (
              recentNotifications.map((notification, index) => {
                const importance = notification.Importance || notification.importance || 'Normal'
                const importanceColor = getImportanceColor(importance)
                const importanceIcon = getImportanceIcon(importance)
                
                return (
                  <div 
                    key={notification.id || index} 
                    className={`modern-notification-dropdown-item ${!notification.read ? 'unread' : ''}`}
                    onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                  >
                    <div className="modern-notification-dropdown-item-content">
                      <div className="modern-notification-dropdown-indicator-wrapper">
                        <div className={`modern-notification-dropdown-indicator bg-${importanceColor}`} />
                        <CIcon 
                          icon={importanceIcon} 
                          className={`text-${importanceColor} modern-notification-dropdown-type-icon`}
                        />
                      </div>
                      <div className="modern-notification-dropdown-text-content">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="modern-notification-dropdown-item-title">
                            {notification.Header || notification.title || 'إشعار بدون عنوان'}
                          </h6>
                          {!notification.read && (
                            <span className="modern-notification-dropdown-unread-badge" />
                          )}
                        </div>
                        <p className="modern-notification-dropdown-item-text">
                          {notification.Content || notification.content || 'لا يوجد محتوى'}
                        </p>
                        <div className="d-flex justify-content-between align-items-center mt-2">
                          <div className="d-flex align-items-center gap-1">
                            <CIcon icon={cilPeople} size="sm" className="text-muted" />
                            <small className="text-muted">
                              {notification.Sender || notification.sender || 'غير محدد'}
                            </small>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <CBadge 
                              color={importanceColor} 
                              className="modern-notification-dropdown-importance-badge"
                            >
                              {importance}
                            </CBadge>
                            <small className="text-muted">
                              {formatTime(notification.timestamp || notification.time)}
                            </small>
                          </div>
                        </div>
                      </div>
                      {!notification.read && (
                        <button
                          className="modern-notification-dropdown-mark-read-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMarkAsRead(notification.id)
                          }}
                          title="تحديد كمقروء"
                        >
                          <CIcon icon={cilCheck} size="sm" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
          
          {/* Footer */}
          {sortedNotifications.length > 8 && (
            <div className="modern-notification-dropdown-footer">
              <CButton 
                color="primary" 
                variant="outline" 
                size="sm"
                className="modern-notification-view-all-btn"
                onClick={() => setShowModal(true)}
              >
                عرض جميع الإشعارات ({sortedNotifications.length})
              </CButton>
            </div>
          )}
        </CDropdownMenu>
      </CDropdown>

      {/* Notification Modal */}
      <NotificationModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        notifications={notifications}
        markAsRead={markAsRead}
        markAllAsRead={markAllAsRead}
        unreadCount={unreadCount}
        loading={loading}
        refreshNotifications={refreshNotifications}
      />
    </>
  )
}

export default NotificationDropdown
