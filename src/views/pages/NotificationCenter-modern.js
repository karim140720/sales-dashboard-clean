import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
  CFormTextarea,
  CButton,
  CAlert,
  CFormSelect,
  CFormCheck,
  CCol,
  CRow,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CBadge,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CSpinner,
  CProgress,
  CProgressBar,
} from '@coreui/react'
import { useAuth } from '../../context/AuthContext'
import { hasPermission, PERMISSIONS } from '../../context/permissions'
import {
  sendNotificationToUsers,
  initializeSampleUsers,
  clearAndReinitializeUsers,
  getUsersByRole,
  getAllUsers,
  getNotifications
} from '../../utils/notification'
import notificationService from '../../utils/notificationService'
import '../../styles/modern-page.css'; // Modern styling
import CIcon from '@coreui/icons-react'
import { 
  cilSend, 
  cilPlus, 
  cilPeople, 
  cilBell, 
  cilReload,
  cilExternalLink,
  cilTrash,
  cilCheckCircle,
  cilWarning,
  cilInfo
} from '@coreui/icons'
import { parseTimestamp, formatDate } from '../../utils/dateUtils' // Use centralized date utils
import NotificationPermissionPrompt from '../../components/NotificationPermissionPrompt'

const NotificationCenterModern = () => {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [importance, setImportance] = useState('Normal')
  const [destination, setDestination] = useState('')
  const [sendType, setSendType] = useState('all')
  const [selectedRole, setSelectedRole] = useState('')
  const [selectedUsers, setSelectedUsers] = useState([])
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [showPreview, setShowPreview] = useState(false)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNotifications: 0,
    unreadCount: 0,
    systemHealth: 'good'
  })
  const [notificationSettings, setNotificationSettings] = useState({
    pushEnabled: false,
    soundEnabled: true,
    showDesktopNotifications: true,
    showMobileNotifications: true
  })
  const [showPermissionModal, setShowPermissionModal] = useState(false)

  useEffect(() => {
    initializeSampleUsers()
    loadUsersFromBackend()
    loadNotifications()
    initializeNotificationService()
  }, [])

  // Initialize notification service and check permissions
  const initializeNotificationService = async () => {
    try {
      const initialized = await notificationService.initialize()
      if (initialized) {
        const permissionStatus = notificationService.getPermissionStatus()
        setNotificationSettings(prev => ({
          ...prev,
          pushEnabled: permissionStatus.permission === 'granted'
        }))

        // Check if we should show permission prompt
        if (permissionStatus.permission === 'default' && !localStorage.getItem('notificationPermissionPromptShown')) {
          setTimeout(() => {
            setShowPermissionModal(true)
          }, 2000)
        }
      }
    } catch (error) {
      console.error('Failed to initialize notification service:', error)
    }
  }

  const loadUsersFromBackend = async () => {
    try {
      const usersArr = await getAllUsers()
      setUsers(usersArr)
      setRoles([...new Set(usersArr.map((u) => u.role))])
      setStats(prev => ({ ...prev, totalUsers: usersArr.length }))
    } catch (error) {
      const sampleUsers = JSON.parse(localStorage.getItem('users_cache') || '{"users": []}').users
      if (sampleUsers.length > 0) {
        setUsers(sampleUsers)
        setRoles([...new Set(sampleUsers.map((u) => u.role))])
        setStats(prev => ({ ...prev, totalUsers: sampleUsers.length }))
      }
    }
  }

  const loadNotifications = async () => {
    try {
      const result = await getNotifications()
      if (result.success) {
        const sortedNotifications = result.notifications.sort((a, b) => parseTimestamp(b.timestamp) - parseTimestamp(a.timestamp))
        setNotifications(sortedNotifications)
        setStats(prev => ({ 
          ...prev, 
          totalNotifications: sortedNotifications.length,
          unreadCount: sortedNotifications.filter(n => !n.read).length
        }))
      }
    } catch (err) {
      console.error('Error loading notifications:', err)
    }
  }

  const getRecipients = () => {
    if (sendType === 'all') return users.map((u) => u.username)
    if (sendType === 'role') {
      const roleUsers = users.filter(u => u.role === selectedRole)
      return roleUsers.map((u) => u.username)
    }
    if (sendType === 'specific') return selectedUsers
    return []
  }

  const handleSend = async () => {
    if (!title.trim() || !content.trim()) {
      setError('يجب إدخال العنوان والمحتوى')
      return
    }

    const recipients = getRecipients()
    if (recipients.length === 0) {
      setError('يجب اختيار مستخدمين للإرسال')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Use the enhanced notification service that supports desktop notifications
      await notificationService.sendNotification({
        title: title.trim(),
        content: content.trim(),
        sender: user.username,
        importance,
        users: recipients,
        destination: destination.trim() || undefined,
      })

      setSuccess('تم إرسال الإشعار بنجاح')
      setTitle('')
      setContent('')
      setDestination('')
      setSelectedUsers([])
      setImportance('Normal')
      setSendType('all')
      setSelectedRole('')

      await loadNotifications()
    } catch (err) {
      setError('حدث خطأ أثناء إرسال الإشعار')
      console.error('Error sending notification:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUserToggle = (username) => {
    setSelectedUsers(prev => 
      prev.includes(username) 
        ? prev.filter(u => u !== username)
        : [...prev, username]
    )
  }

  const refreshUsers = async () => {
    try {
      await loadUsersFromBackend()
      setSuccess('تم تحديث قائمة المستخدمين')
    } catch (error) {
      setError('فشل في تحديث قائمة المستخدمين')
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

  const getImportanceIcon = (importance) => {
    switch (importance) {
      case 'High': return cilWarning 
      case 'Medium': return cilInfo
      case 'Normal': return cilCheckCircle
      default: return cilInfo
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffInMinutes = Math.floor((now - date) / (1000 * 60))
      
      if (diffInMinutes < 1) return 'الآن'
      if (diffInMinutes < 60) return `${diffInMinutes} دقيقة`
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} ساعة`
      return date.toLocaleDateString('ar-SA')
    } catch (err) {
      return dateString
    }
  }

  // Only allow admin users
  if (!user || !hasPermission(user.role, PERMISSIONS.SEND_NOTIFICATIONS)) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="text-center modern-card" style={{ maxWidth: 500 }}>
          <div className="modern-card"Body className="p-5">
            <CIcon icon={cilWarning } size="3xl" className="text-warning mb-3" />
            <h4 className="text-danger mb-3">Access Denied</h4>
            <p className="text-muted">You do not have permission to send notifications.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="notification-center">
      {/* Header Section */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h2 className="mb-1">
              <CIcon icon={cilBell} className="me-2 text-primary" />
              مركز الإشعارات
            </h2>
            <p className="text-muted mb-0">إدارة وإرسال الإشعارات للمستخدمين</p>
          </div>
          <div className="d-flex gap-2">
            <button className="modern-btn" color="outline-primary" 
              variant="outline"
              onClick={refreshUsers}
              className="d-flex align-items-center gap-2"
            >
              <CIcon icon={cilReload} />
              تحديث
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <CRow className="g-3 mb-4">
          <CCol md={3}>
            <div className="border-0 shadow-sm h-100 modern-card">
              <div className="modern-card"Body className="text-center p-3">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <CIcon icon={cilPeople} size="xl" className="text-primary" />
                </div>
                <h4 className="mb-1">{stats.totalUsers}</h4>
                <small className="text-muted">إجمالي المستخدمين</small>
              </div>
            </div>
          </CCol>
          <CCol md={3}>
            <div className="border-0 shadow-sm h-100 modern-card">
              <div className="modern-card"Body className="text-center p-3">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <CIcon icon={cilBell} size="xl" className="text-info" />
                </div>
                <h4 className="mb-1">{stats.totalNotifications}</h4>
                <small className="text-muted">الإشعارات المرسلة</small>
              </div>
            </div>
          </CCol>
          <CCol md={3}>
            <div className="border-0 shadow-sm h-100 modern-card">
              <div className="modern-card"Body className="text-center p-3">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <CIcon icon={cilCheckCircle} size="xl" className="text-success" />
                </div>
                <h4 className="mb-1">{stats.unreadCount}</h4>
                <small className="text-muted">الإشعارات الجديدة</small>
              </div>
            </div>
          </CCol>
          <CCol md={3}>
            <div className="border-0 shadow-sm h-100 modern-card">
              <div className="modern-card"Body className="text-center p-3">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <div className={`rounded-circle ${stats.systemHealth === 'good' ? 'bg-success' : 'bg-warning'}`} 
                       style={{ width: '20px', height: '20px' }}></div>
                </div>
                <h6 className="mb-1">{stats.systemHealth === 'good' ? 'ممتاز' : 'تحتاج انتباه'}</h6>
                <small className="text-muted">حالة النظام</small>
              </div>
            </div>
          </CCol>
        </CRow>
      </div>

      {/* Notification Settings */}
      <CRow className="mb-4">
        <CCol xs={12}>
          <div className="border-0 shadow-sm modern-card">
            <div className="modern-card"Header className="bg-light border-0">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <CIcon icon={cilBell} className="me-2" />
                  إعدادات الإشعارات
                </h5>
                <span className="modern-badge"
                  color={notificationSettings.pushEnabled ? "success" : "secondary"}
                  className="fs-6 px-3 py-2"
                >
                  {notificationSettings.pushEnabled ? 'مفعل' : 'معطل'}
                </span>
              </div>
            </div>
            <div className="modern-card"Body className="p-4">
              <CRow className="g-3">
                <CCol md={6}>
                  <div className="d-flex align-items-center justify-content-between p-3 bg-light rounded">
                    <div>
                      <h6 className="mb-1">إشعارات سطح المكتب</h6>
                      <small className="text-muted">تلقي إشعارات حتى عند إغلاق التطبيق</small>
                    </div>
                    <CFormCheck
                      type="checkbox"
                      id="desktop-notifications"
                      checked={notificationSettings.showDesktopNotifications}
                      onChange={(e) => setNotificationSettings(prev => ({
                        ...prev,
                        showDesktopNotifications: e.target.checked
                      }))}
                    />
                  </div>
                </CCol>
                <CCol md={6}>
                  <div className="d-flex align-items-center justify-content-between p-3 bg-light rounded">
                    <div>
                      <h6 className="mb-1">إشعارات الهاتف</h6>
                      <small className="text-muted">تلقي إشعارات على الأجهزة المحمولة</small>
                    </div>
                    <CFormCheck
                      type="checkbox"
                      id="mobile-notifications"
                      checked={notificationSettings.showMobileNotifications}
                      onChange={(e) => setNotificationSettings(prev => ({
                        ...prev,
                        showMobileNotifications: e.target.checked
                      }))}
                    />
                  </div>
                </CCol>
                <CCol md={6}>
                  <div className="d-flex align-items-center justify-content-between p-3 bg-light rounded">
                    <div>
                      <h6 className="mb-1">صوت الإشعارات</h6>
                      <small className="text-muted">تشغيل صوت عند وصول إشعار جديد</small>
                    </div>
                    <CFormCheck
                      type="checkbox"
                      id="sound-notifications"
                      checked={notificationSettings.soundEnabled}
                      onChange={(e) => setNotificationSettings(prev => ({
                        ...prev,
                        soundEnabled: e.target.checked
                      }))}
                    />
                  </div>
                </CCol>
                <CCol md={6}>
                  <button className="modern-btn" color={notificationSettings.pushEnabled ? "success" : "primary"}
                    variant="outline"
                    className="w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={async () => {
                      try {
                        if (notificationSettings.pushEnabled) {
                          // Disable push notifications (you might want to unsubscribe here)
                          setNotificationSettings(prev => ({ ...prev, pushEnabled: false }))
                        } else {
                          const granted = await notificationService.requestPermission()
                          if (granted) {
                            setNotificationSettings(prev => ({ ...prev, pushEnabled: true }))
                            localStorage.setItem('notificationPermissionPromptShown', 'true')
                            setShowPermissionModal(false)
                          }
                        }
                      } catch (error) {
                        console.error('Error toggling push notifications:', error)
                      }
                    }}
                  >
                    <CIcon icon={notificationSettings.pushEnabled ? cilCheckCircle : cilBell} />
                    {notificationSettings.pushEnabled ? 'إشعارات مفعلة' : 'تفعيل الإشعارات الحية'}
                  </button>
                </CCol>
              </CRow>
            </div>
          </div>
        </CCol>
      </CRow>

      {/* Send Notification Form */}
      <CRow className="mb-4">
        <CCol xs={12}>
          <div className="border-0 shadow-sm modern-card">
            <div className="modern-card"Header className="bg-primary text-white border-0">
              <h5 className="mb-0">
                <CIcon icon={cilSend} className="me-2" />
                إرسال إشعار جديد
              </h5>
            </div>
            <div className="modern-card"Body className="p-4">
              {success && (
                <div className="modern-alert modern-alert-success" dismissible onClose={() => setSuccess('')} className="mb-4">
                  <CIcon icon={cilCheckCircle} className="me-2" />
                  {success}
                </div>
              )}
              {error && (
                <div className="modern-alert modern-alert-danger" dismissible onClose={() => setError('')} className="mb-4">
                  <CIcon icon={cilWarning } className="me-2" />
                  {error}
                </div>
              )}

              <CRow className="g-3 mb-4">
                <CCol md={8}>
                  <CFormInput
                    label="عنوان الإشعار"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="أدخل عنوان الإشعار"
                    className="form-control-lg"
                  />
                </CCol>
                <CCol md={4}>
                  <select className="modern-select" label="مستوى الأهمية"
                    value={importance}
                    onChange={(e) => setImportance(e.target.value)}
                    className="form-control-lg"
                  >
                    <option value="Normal">عادي</option>
                    <option value="Medium">متوسط</option>
                    <option value="High">عالي</option>
                  </select>
                </CCol>
              </CRow>

              <textarea className="modern-textarea" label="محتوى الإشعار"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="أدخل محتوى الإشعار"
                rows={4}
                className="mb-4 form-control-lg"
              />

              <CFormInput
                label="رابط الوجهة (اختياري)"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="مثال: /customers أو https://example.com"
                className="mb-4 form-control-lg"
              />

              {destination && (
                <div className="mb-3 p-3 bg-light rounded">
                  <small className="text-muted">
                    <i className="bi bi-link-45deg me-2"></i>
                    سيتم توجيه المستخدم إلى: <strong>{destination}</strong>
                  </small>
                </div>
              )}

              <CRow className="g-3 mb-4">
                <CCol md={4}>
                  <select className="modern-select" label="نوع الإرسال"
                    value={sendType}
                    onChange={(e) => setSendType(e.target.value)}
                    className="form-control-lg"
                  >
                    <option value="all">جميع المستخدمين</option>
                    <option value="role">حسب الدور</option>
                    <option value="specific">مستخدمين محددين</option>
                  </select>
                </CCol>

                {sendType === 'role' && (
                  <CCol md={4}>
                    <select className="modern-select" label="اختر الدور"
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="form-control-lg"
                    >
                      <option value="">اختر الدور</option>
                      {roles.map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </CCol>
                )}

                {sendType === 'specific' && (
                  <CCol md={8}>
                    <label className="form-label d-flex align-items-center gap-2">
                      <CIcon icon={cilPeople} />
                      اختر المستخدمين
                    </label>
                    <div className="border rounded p-3 bg-light" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {users.length === 0 ? (
                        <div className="text-center text-muted py-3">
                          <CIcon icon={cilPeople} size="lg" className="mb-2" />
                          <p>لا يوجد مستخدمين متاحين</p>
                        </div>
                      ) : (
                        <>
                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <small className="text-muted">
                              {selectedUsers.length} من {users.length} مستخدم محدد
                            </small>
                            {selectedUsers.length > 0 && (
                              <button className="modern-btn" size="sm"
                                color="outline-secondary"
                                onClick={() => setSelectedUsers([])}
                              >
                                إلغاء التحديد
                              </button>
                            )}
                          </div>
                          <div className="row g-2">
                            {users.map(user => (
                              <div key={user.username} className="col-md-6">
                                <CFormCheck
                                  id={`user-${user.username}`}
                                  label={
                                    <div className="d-flex align-items-center gap-2">
                                      <span className="fw-medium">{user.username}</span>
                                      <span className="modern-badge" color="secondary" size="sm">{user.role}</span>
                                    </div>
                                  }
                                  checked={selectedUsers.includes(user.username)}
                                  onChange={() => handleUserToggle(user.username)}
                                  className="user-checkbox"
                                />
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </CCol>
                )}
              </CRow>

              <div className="d-flex gap-3 align-items-center">
                <button className="modern-btn modern-btn-primary"  
                  size="lg"
                  onClick={handleSend} 
                  disabled={loading}
                  className="d-flex align-items-center gap-2 px-4"
                >
                  {loading ? (
                    <>
                      <CSpinner size="sm" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <CIcon icon={cilSend} />
                      إرسال الإشعار
                    </>
                  )}
                </button>
                <button className="modern-btn" color="outline-secondary" 
                  size="lg"
                  onClick={() => setShowPreview(true)}
                  disabled={!title.trim() || !content.trim()}
                  className="d-flex align-items-center gap-2 px-4"
                >
                  <CIcon icon={cilExternalLink} />
                  معاينة
                </button>
                {sendType !== 'all' && (
                  <div className="ms-auto">
                    <span className="modern-badge modern-badge-info fs-6 px-3 py-2">
                      سيتم الإرسال إلى: {getRecipients().length} مستخدم
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CCol>
      </CRow>

      {/* Notifications List */}
      <CRow>
        <CCol xs={12}>
          <div className="border-0 shadow-sm modern-card">
            <div className="modern-card"Header className="bg-light border-0">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <CIcon icon={cilBell} className="me-2" />
                  الإشعارات المرسلة
                </h5>
                <span className="modern-badge modern-badge-primary fs-6 px-3 py-2">
                  {notifications.length} إشعار
                </span>
              </div>
            </div>
            <div className="modern-card"Body className="p-0">
              {notifications.length === 0 ? (
                <div className="text-center py-5">
                  <CIcon icon={cilBell} size="3xl" className="text-muted mb-3" />
                  <h5 className="text-muted">لا توجد إشعارات مرسلة</h5>
                  <p className="text-muted">ستظهر الإشعارات المرسلة هنا</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <CTable hover className="mb-0">
                    <CTableHead className="bg-light">
                      <CTableRow>
                        <CTableHeaderCell className="border-0">التاريخ</CTableHeaderCell>
                        <CTableHeaderCell className="border-0">المرسل</CTableHeaderCell>
                        <CTableHeaderCell className="border-0">العنوان</CTableHeaderCell>
                        <CTableHeaderCell className="border-0">الأهمية</CTableHeaderCell>
                        <CTableHeaderCell className="border-0">المحتوى</CTableHeaderCell>
                        <CTableHeaderCell className="border-0">المستلمون</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {notifications.map((notification, index) => (
                        <CTableRow key={index} className="align-middle">
                          <CTableDataCell>
                            <small className="text-muted">{formatDate(notification.timestamp)}</small>
                          </CTableDataCell>
                          <CTableDataCell>
                            <div className="d-flex align-items-center gap-2">
                              <CIcon icon={cilPeople} className="text-primary" />
                              <span className="fw-medium">{notification.Sender}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell>
                            <strong>{notification.Header}</strong>
                          </CTableDataCell>
                          <CTableDataCell>
                            <span className="modern-badge" 
                              color={getImportanceColor(notification.Importance)}
                              className="d-flex align-items-center gap-1 px-2 py-1"
                            >
                              <CIcon icon={getImportanceIcon(notification.Importance)} size="sm" />
                              {notification.Importance}
                            </span>
                          </CTableDataCell>
                          <CTableDataCell>
                            <div className="text-truncate" style={{ maxWidth: '200px' }} title={notification.Content}>
                              {notification.Content}
                            </div>
                          </CTableDataCell>
                          <CTableDataCell>
                            <small className="text-muted">{notification['Received Users']}</small>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>
                </div>
              )}
            </div>
          </div>
        </CCol>
      </CRow>

      {/* Preview Modal */}
      <CModal visible={showPreview} onClose={() => setShowPreview(false)} size="lg" className="modal-dialog-centered">
        <CModalHeader className="bg-primary text-white border-0">
          <h5 className="modern-modal-title">
            <CIcon icon={cilExternalLink} className="me-2" />
            معاينة الإشعار
          </h5>
        </div>
        <CModalBody className="p-4">
          <div className="border rounded p-4 bg-light">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <h4 className="mb-0">{title}</h4>
              <span className="modern-badge" 
                color={getImportanceColor(importance)} 
                className="d-flex align-items-center gap-1 px-3 py-2"
              >
                <CIcon icon={getImportanceIcon(importance)} />
                {importance}
              </span>
            </div>
            <div className="row mb-3">
              <div className="col-md-6">
                <small className="text-muted">من:</small>
                <div className="fw-medium">{user.username}</div>
              </div>
              <div className="col-md-6">
                <small className="text-muted">إلى:</small>
                <div className="fw-medium">{getRecipients().length} مستخدم</div>
              </div>
            </div>

            {destination && (
              <div className="row mb-3">
                <div className="col-12">
                  <small className="text-muted">الوجهة:</small>
                  <div className="fw-medium text-primary">
                    <i className="bi bi-link-45deg me-2"></i>
                    {destination}
                  </div>
                </div>
              </div>
            )}
            <hr />
            <div className="notification-content">
              <p className="mb-0" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{content}</p>
            </div>
          </div>
        </div>
        <CModalFooter className="border-0">
          <button className="modern-btn modern-btn-secondary"  onClick={() => setShowPreview(false)}>
            إغلاق
          </button>
        </div>
      </CModal>

      <style>{`
        .notification-center {
          padding: 1.5rem;
        }
        
        .user-checkbox .form-check-input:checked {
          background-color: #321fdb;
          border-color: #321fdb;
        }
        
        .user-checkbox .form-check-label {
          cursor: pointer;
          padding: 8px;
          border-radius: 6px;
          transition: all 0.2s ease;
        }
        
        .user-checkbox .form-check-label:hover {
          background-color: rgba(50, 31, 219, 0.1);
          transform: translateY(-1px);
        }
        
        .user-checkbox .form-check-input:checked + .form-check-label {
          background-color: rgba(50, 31, 219, 0.1);
          border: 1px solid rgba(50, 31, 219, 0.2);
        }
        
        .card {
          transition: all 0.3s ease;
        }
        
        .card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1) !important;
        }
        
        .table tbody tr {
          transition: all 0.2s ease;
        }
        
        .table tbody tr:hover {
          background-color: rgba(50, 31, 219, 0.05) !important;
          transform: scale(1.01);
        }
        
        .form-control-lg {
          border-radius: 8px;
          border: 2px solid #e9ecef;
          transition: all 0.3s ease;
        }
        
        .form-control-lg:focus {
          border-color: #321fdb;
          box-shadow: 0 0 0 0.2rem rgba(50, 31, 219, 0.25);
        }
        
        .btn-lg {
          border-radius: 8px;
          font-weight: 600;
          transition: all 0.3s ease;
        }
        
        .btn-lg:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        }

        /* Custom switch styling for checkboxes */
        .form-check-input:checked {
          background-color: #321fdb;
          border-color: #321fdb;
        }

        .form-check-input {
          width: 3em;
          height: 1.5em;
          border-radius: 0.75em;
          background-color: #ccc;
          border: none;
          position: relative;
          transition: background-color 0.3s ease;
        }

        .form-check-input:checked::after {
          content: '';
          position: absolute;
          top: 0.125em;
          left: 1.625em;
          width: 1.25em;
          height: 1.25em;
          border-radius: 50%;
          background-color: white;
          transition: transform 0.3s ease;
          transform: translateX(-1.5em);
        }

        .form-check-input:not(:checked)::after {
          content: '';
          position: absolute;
          top: 0.125em;
          left: 0.125em;
          width: 1.25em;
          height: 1.25em;
          border-radius: 50%;
          background-color: white;
          transition: transform 0.3s ease;
        }
      `}</style>

      {/* Notification Permission Prompt */}
      <NotificationPermissionPrompt
        visible={showPermissionModal}
        onClose={() => {
          setShowPermissionModal(false)
          localStorage.setItem('notificationPermissionPromptShown', 'true')
        }}
        onPermissionGranted={() => {
          setNotificationSettings(prev => ({ ...prev, pushEnabled: true }))
          setShowPermissionModal(false)
          localStorage.setItem('notificationPermissionPromptShown', 'true')
        }}
      />
    </div>
  )
}

export default NotificationCenterModern
