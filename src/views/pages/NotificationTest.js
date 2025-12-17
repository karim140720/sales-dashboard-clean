import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CAlert,
  CSpinner,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CBadge,
  CFormInput,
  CFormTextarea,
  CFormSelect,
  CCol,
  CRow,
} from '@coreui/react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { 
  sendNotificationToUsers, 
  getUserNotifications, 
  getNotifications,
  testNotificationSystem,
  getAllUsers
} from '../../utils/notification'
import CIcon from '@coreui/icons-react'
import { cilSend, cilReload, cilBell, cilCheck } from '@coreui/icons'

const NotificationTest = () => {
  const { user } = useAuth()
  const { notifications, refreshNotifications, unreadCount } = useNotifications()
  const [testTitle, setTestTitle] = useState('إشعار تجريبي')
  const [testContent, setTestContent] = useState('هذا إشعار تجريبي لاختبار النظام')
  const [testImportance, setTestImportance] = useState('Normal')
  const [testUsers, setTestUsers] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [systemStatus, setSystemStatus] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    loadSystemStatus()
    loadAllUsers()
  }, [])

  const loadSystemStatus = async () => {
    setLoading(true)
    try {
      // Test notification system
      const systemWorking = await testNotificationSystem()
      
      // Test getting all notifications
      const allNotifications = await getNotifications()
      
      // Test getting user notifications
      const userNotifications = await getUserNotifications(user?.username || 'test')
      
      setSystemStatus({
        systemWorking,
        allNotifications: allNotifications.success ? allNotifications.notifications?.length || 0 : 0,
        userNotifications: userNotifications.success ? userNotifications.notifications?.length || 0 : 0,
        timestamp: new Date().toISOString()
      })
    } catch (err) {
      console.error('Error loading system status:', err)
      setSystemStatus({
        systemWorking: false,
        error: err.message
      })
    } finally {
      setLoading(false)
    }
  }

  const loadAllUsers = async () => {
    try {
      const users = await getAllUsers()
      setAllUsers(users)
      if (users.length > 0) {
        setTestUsers([users[0].username]) // Default to first user
      }
    } catch (error) {
      console.error('Error loading users:', error)
      // Fallback to cached users
      const cached = localStorage.getItem('users_cache')
      if (cached) {
        const cacheData = JSON.parse(cached)
        setAllUsers(cacheData.users)
        if (cacheData.users.length > 0) {
          setTestUsers([cacheData.users[0].username])
        }
      }
    }
  }

  const handleTestNotification = async () => {
    if (!testUsers.length) {
      setError('يرجى اختيار مستخدم واحد على الأقل')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await sendNotificationToUsers({
        title: testTitle,
        content: testContent,
        sender: user.username,
        importance: testImportance,
        users: testUsers
      })

      setSuccess('تم إرسال الإشعار التجريبي بنجاح')
      
      // Refresh notifications after sending
      setTimeout(() => {
        refreshNotifications()
        loadSystemStatus()
      }, 1000)
      
    } catch (err) {
      setError(`فشل في إرسال الإشعار: ${err.message}`)
      console.error('Error sending test notification:', err)
    } finally {
      setLoading(false)
    }
  }

  const getImportanceColor = (importance) => {
    switch (importance) {
      case 'High': return 'danger'
      case 'Medium': return 'warning'
      case 'Normal': return 'info'
      default: return 'secondary'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Date(dateString).toLocaleString('ar-SA')
    } catch (err) {
      return dateString
    }
  }

  if (!user) {
    return (
      <CCard className="mx-auto my-4" style={{ maxWidth: 600 }}>
        <CCardHeader>Access Denied</CCardHeader>
        <CCardBody>
          <CAlert color="danger">You must be logged in to access this page.</CAlert>
        </CCardBody>
      </CCard>
    )
  }

  return (
    <>
      <CRow>
        <CCol xs={12}>
          <CCard className="mb-4">
            <CCardHeader>
              <strong>اختبار نظام الإشعارات</strong>
            </CCardHeader>
            <CCardBody>
              {success && <CAlert color="success" dismissible onClose={() => setSuccess('')}>{success}</CAlert>}
              {error && <CAlert color="danger" dismissible onClose={() => setError('')}>{error}</CAlert>}

              {/* System Status */}
              <div className="mb-4 p-3 bg-light rounded">
                <h6>حالة النظام</h6>
                <div className="row">
                  <div className="col-md-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <div className={`rounded-circle ${systemStatus.systemWorking ? 'bg-success' : 'bg-danger'}`} 
                           style={{ width: '12px', height: '12px' }}></div>
                      <small>النظام يعمل: {systemStatus.systemWorking ? 'نعم' : 'لا'}</small>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <small>إجمالي الإشعارات: {systemStatus.allNotifications}</small>
                  </div>
                  <div className="col-md-3">
                    <small>إشعارات المستخدم: {systemStatus.userNotifications}</small>
                  </div>
                  <div className="col-md-3">
                    <small>آخر تحديث: {systemStatus.timestamp ? formatDate(systemStatus.timestamp) : 'N/A'}</small>
                  </div>
                </div>
                <CButton 
                  size="sm" 
                  color="outline-primary" 
                  onClick={loadSystemStatus}
                  disabled={loading}
                  className="mt-2"
                >
                  {loading ? <CSpinner size="sm" /> : <CIcon icon={cilReload} />}
                  تحديث الحالة
                </CButton>
              </div>

              {/* Test Notification Form */}
              <div className="mb-4 p-3 bg-light rounded">
                <h6>إرسال إشعار تجريبي</h6>
                <CRow>
                  <CCol md={6}>
                    <CFormInput
                      label="العنوان"
                      value={testTitle}
                      onChange={(e) => setTestTitle(e.target.value)}
                      className="mb-3"
                    />
                  </CCol>
                  <CCol md={6}>
                    <CFormSelect
                      label="الأهمية"
                      value={testImportance}
                      onChange={(e) => setTestImportance(e.target.value)}
                      className="mb-3"
                    >
                      <option value="Normal">عادي</option>
                      <option value="Medium">متوسط</option>
                      <option value="High">عالي</option>
                    </CFormSelect>
                  </CCol>
                </CRow>
                <CFormTextarea
                  label="المحتوى"
                  value={testContent}
                  onChange={(e) => setTestContent(e.target.value)}
                  rows={3}
                  className="mb-3"
                />
                <CFormSelect
                  label="المستخدمين المستهدفين"
                  value={testUsers}
                  onChange={(e) => setTestUsers([e.target.value])}
                  className="mb-3"
                >
                  {allUsers.map(user => (
                    <option key={user.username} value={user.username}>
                      {user.username} ({user.role})
                    </option>
                  ))}
                </CFormSelect>
                <CButton 
                  color="primary" 
                  onClick={handleTestNotification}
                  disabled={loading}
                  className="d-flex align-items-center gap-2"
                >
                  {loading ? (
                    <>
                      <CSpinner size="sm" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <CIcon icon={cilSend} />
                      إرسال إشعار تجريبي
                    </>
                  )}
                </CButton>
              </div>

              {/* Current Notifications */}
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6>الإشعارات الحالية</h6>
                  <div className="d-flex align-items-center gap-2">
                    <CBadge color="danger" className="d-flex align-items-center gap-1">
                      <CIcon icon={cilBell} />
                      {unreadCount} غير مقروء
                    </CBadge>
                    <CButton 
                      size="sm" 
                      color="outline-primary" 
                      onClick={refreshNotifications}
                      disabled={loading}
                    >
                      <CIcon icon={cilReload} />
                    </CButton>
                  </div>
                </div>
                
                {notifications.length === 0 ? (
                  <CAlert color="info">لا توجد إشعارات</CAlert>
                ) : (
                  <CTable hover responsive>
                    <CTableHead>
                      <CTableRow>
                        <CTableHeaderCell>التاريخ</CTableHeaderCell>
                        <CTableHeaderCell>المرسل</CTableHeaderCell>
                        <CTableHeaderCell>العنوان</CTableHeaderCell>
                        <CTableHeaderCell>الأهمية</CTableHeaderCell>
                        <CTableHeaderCell>المحتوى</CTableHeaderCell>
                        <CTableHeaderCell>الحالة</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {notifications.slice(0, 10).map((notification, index) => (
                        <CTableRow key={index}>
                          <CTableDataCell>{formatDate(notification.timestamp || notification.time)}</CTableDataCell>
                          <CTableDataCell>{notification.Sender || notification.sender}</CTableDataCell>
                          <CTableDataCell>{notification.Header || notification.title}</CTableDataCell>
                          <CTableDataCell>
                            <CBadge color={getImportanceColor(notification.Importance || notification.importance)}>
                              {notification.Importance || notification.importance}
                            </CBadge>
                          </CTableDataCell>
                          <CTableDataCell>
                            <div style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {notification.Content || notification.content}
                            </div>
                          </CTableDataCell>
                          <CTableDataCell>
                            {notification.read ? (
                              <CBadge color="success">مقروء</CBadge>
                            ) : (
                              <CBadge color="danger">غير مقروء</CBadge>
                            )}
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>
                )}
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </>
  )
}

export default NotificationTest
