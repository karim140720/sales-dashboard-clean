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
} from '@coreui/react'
import { sendNotificationToUsers } from '../utils/notification'
import { useAuth } from '../context/AuthContext'
import { hasPermission, PERMISSIONS } from '../context/permissions'
// import './NotificationPage.css'; // All styles are now in style.scss

const NotificationPage = () => {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [file, setFile] = useState(null)
  const [importance, setImportance] = useState('Normal')
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [sendType, setSendType] = useState('all')
  const [selectedRole, setSelectedRole] = useState('')
  const [selectedUsers, setSelectedUsers] = useState([])

  useEffect(() => {
    const stored = localStorage.getItem('users')
    const usersArr = stored ? JSON.parse(stored) : []
    setUsers(usersArr)
    setRoles([...new Set(usersArr.map((u) => u.role))])
  }, [])

  const getRecipients = () => {
    if (sendType === 'all') return users.map((u) => u.username)
    if (sendType === 'role')
      return users.filter((u) => u.role === selectedRole).map((u) => u.username)
    if (sendType === 'specific') return selectedUsers
    return []
  }

  const handleSend = () => {
    if (!title.trim() || !content.trim()) {
      setError('يجب إدخال العنوان والمحتوى')
      return
    }
    const markedUsers = getRecipients()
    if (markedUsers.length === 0) {
      setError('يجب اختيار مستخدمين للإرسال')
      return
    }
    sendNotificationToUsers({
      title,
      content,
      sender: user.username,
      importance,
      users: markedUsers
    })
    setSuccess('تم إرسال الإشعار بنجاح')
    setTitle('')
    setContent('')
    setFile(null)
    setError('')
    setSelectedUsers([])
    setImportance('Normal')
  }

  // Only allow admin and managerial roles
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_DASHBOARD)) {
    return (
      <CCard className="mx-auto my-4" style={{ maxWidth: 600 }}>
        <CCardHeader>Access Denied</CCardHeader>
        <CCardBody>
          <CAlert color="danger">You do not have permission to send notifications.</CAlert>
        </CCardBody>
      </CCard>
    )
  }

  return (
    <CCard className="mx-auto my-4" style={{ maxWidth: 600 }}>
      <CCardHeader>Send New Notification</CCardHeader>
      <CCardBody>
        {success && <CAlert color="success">{success}</CAlert>}
        {error && <CAlert color="danger">{error}</CAlert>}
        <CFormInput
          className="mb-3"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <CFormTextarea
          className="mb-3"
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
        />
        <input
          type="file"
          className="form-control mb-3"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <CFormSelect
          className="mb-3"
          value={importance}
          onChange={(e) => setImportance(e.target.value)}
        >
          <option value="Normal">Normal</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </CFormSelect>
        <CFormSelect
          className="mb-3"
          value={sendType}
          onChange={(e) => setSendType(e.target.value)}
        >
          <option value="all">Send to All</option>
          <option value="role">Send by Role</option>
          <option value="specific">Send to Specific Users</option>
        </CFormSelect>
        {sendType === 'role' && (
          <CFormSelect
            className="mb-3"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
          >
            <option value="">Select Role</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </CFormSelect>
        )}
        {sendType === 'specific' && (
          <div
            className="mb-3 user-checkbox-list"
            style={{
              maxHeight: 150,
              overflowY: 'auto',
              border: '1px solid #eee',
              borderRadius: 6,
              padding: 8,
            }}
          >
            {users.map((u) => (
              <div className="user-checkbox-item" key={u.username}>
                <CFormCheck
                  type="checkbox"
                  id={`user-${u.username}`}
                  label={`${u.username} (${u.role})`}
                  checked={selectedUsers.includes(u.username)}
                  onChange={(e) => {
                    setSelectedUsers((prev) =>
                      e.target.checked
                        ? [...prev, u.username]
                        : prev.filter((x) => x !== u.username),
                    )
                  }}
                />
              </div>
            ))}
          </div>
        )}
        <CButton color="primary" onClick={handleSend}>
          Send
        </CButton>
      </CCardBody>
    </CCard>
  )
}

export default NotificationPage
