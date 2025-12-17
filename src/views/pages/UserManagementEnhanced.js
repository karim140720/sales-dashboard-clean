import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CFormInput,
  CFormSelect,
  CAlert,
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CTabs,
  CTab,
  CTabContent,
  CTabPane,
  CFormCheck,
  CFormTextarea,
  CBadge,
  CSpinner,
  CLink,
  CCol,
  CRow,
} from '@coreui/react'
import { useAuth } from '../../context/AuthContext'
import { USER_ROLES } from '../../context/AuthContext'
import { hasPermission, PERMISSIONS } from '../../context/permissions'
import * as gsApi from '../dashboard/googleAppsScriptApi'
import { logAudit } from '../../utils/audit'
import '../../styles/modern-page.css'

// Modern icon components
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)

const ShieldIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
)

const TargetIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="9" />
  </svg>
)

const SettingsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24M1 12h6m6 0h6M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24" />
  </svg>
)

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
)

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
)

const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)

const UserManagementModern = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [targets, setTargets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // User Modal States
  const [showUserModal, setShowUserModal] = useState(false)
  const [userModalType, setUserModalType] = useState('create')
  const [userForm, setUserForm] = useState({ username: '', role: USER_ROLES[0] })
  const [editUserIndex, setEditUserIndex] = useState(null)
  const [showUserDeleteConfirm, setShowUserDeleteConfirm] = useState(false)
  const [deleteUserIndex, setDeleteUserIndex] = useState(null)

  // Target Modal States
  const [showTargetModal, setShowTargetModal] = useState(false)
  const [targetModalType, setTargetModalType] = useState('create')
  const [targetForm, setTargetForm] = useState({
    email: '',
    user: USER_ROLES[0],
    target_visits: 0,
    target_calls: 0,
    target_reachability: 0,
    target_gmv: 0,
    target_quotations: 0,
    working_days: 22,
  })
  const [editTargetIndex, setEditTargetIndex] = useState(null)
  const [showTargetDeleteConfirm, setShowTargetDeleteConfirm] = useState(false)
  const [deleteTargetIndex, setDeleteTargetIndex] = useState(null)

  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = async () => {
    setLoading(true)
    try {
      await Promise.all([loadUsers(), loadTargets()])
    } catch (error) {
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const loadUsers = async () => {
    const res = await gsApi.fetchUsers()
    if (res.success) {
      setUsers(res.users)
    }
  }

  const loadTargets = async () => {
    const res = await gsApi.fetchTargets()
    if (res.success) {
      setTargets(res.targets)
    }
  }

  // User Management Functions
  const openUserModal = (type, idx = null) => {
    setUserModalType(type)
    setError('')
    setSuccessMessage('')
    if (type === 'edit' && idx !== null) {
      setUserForm({ username: users[idx].username, role: users[idx].role })
      setEditUserIndex(idx)
    } else {
      setUserForm({ username: '', role: USER_ROLES[0] })
      setEditUserIndex(null)
    }
    setShowUserModal(true)
  }

  const handleUserChange = (e) => {
    setUserForm({ ...userForm, [e.target.name]: e.target.value })
  }

  const handleUserSave = async () => {
    setError('')
    if (!userForm.username.trim()) {
      setError('Email is required.')
      return
    }
    if (!USER_ROLES.includes(userForm.role)) {
      setError('Invalid role.')
      return
    }

    try {
      if (userModalType === 'create') {
        const res = await gsApi.addUser({ email: userForm.username, role: userForm.role })
        if (!res.success) {
          setError(res.message || 'Error adding user.')
          return
        }
        logAudit({
          username: user.username,
          action: 'createUser',
          details: `Created user ${userForm.username} with role ${userForm.role}`,
        })
        setSuccessMessage(`User ${userForm.username} created successfully!`)
      } else if (userModalType === 'edit') {
        const oldUsername = users[editUserIndex].username
        const res = await gsApi.updateUser({
          oldEmail: oldUsername,
          newEmail: userForm.username,
          role: userForm.role,
        })
        if (!res.success) {
          setError(res.message || 'Error updating user.')
          return
        }
        logAudit({
          username: user.username,
          action: 'editUser',
          details: `Updated user ${oldUsername} to ${userForm.username} with role ${userForm.role}`,
        })
        setSuccessMessage(`User updated successfully!`)
      }

      await loadUsers()
      setTimeout(() => {
        setShowUserModal(false)
        setSuccessMessage('')
      }, 1500)
    } catch (err) {
      setError(err.message || 'An error occurred')
    }
  }

  const handleUserDeleteClick = (idx) => {
    setDeleteUserIndex(idx)
    setShowUserDeleteConfirm(true)
  }

  const confirmUserDelete = async () => {
    try {
      const username = users[deleteUserIndex].username
      const res = await gsApi.deleteUser(username)
      if (res.success) {
        logAudit({
          username: user.username,
          action: 'deleteUser',
          details: `Deleted user ${username}`,
        })
        setSuccessMessage(`User ${username} deleted successfully!`)
        await loadUsers()
      } else {
        setError(res.message || 'Error deleting user.')
      }
      setShowUserDeleteConfirm(false)
      setDeleteUserIndex(null)
    } catch (err) {
      setError(err.message || 'An error occurred')
    }
  }

  const handleLogoutUser = async (email) => {
    if (!window.confirm(`Are you sure you want to send a refresh request to ${email}?`)) return
    try {
      const res = await gsApi.logoutUser(email)
      if (res.success) {
        logAudit({
          username: user.username,
          action: 'softReload',
          details: `Sent refresh request to ${email}`,
        })
        setSuccessMessage(`Refresh request sent to ${email}!`)
      } else {
        setError(res.message || `Failed to send refresh request to ${email}`)
      }
    } catch (err) {
      setError(err.message || 'An error occurred')
    }
  }

  // Target Management Functions
  const handleTargetChange = (e) => {
    const { name, value, type, checked } = e.target
    setTargetForm({
      ...targetForm,
      [name]: type === 'checkbox' ? checked : name.includes('target') || name === 'working_days' ? Number(value) : value,
    })
  }

  const handleTargetSave = async () => {
    setError('')
    if (!targetForm.email.trim()) {
      setError('Email is required.')
      return
    }

    try {
      if (targetModalType === 'create') {
        const res = await gsApi.addTarget(targetForm)
        if (!res.success) {
          setError(res.message || 'Error adding target.')
          return
        }
        setSuccessMessage('Target created successfully!')
      } else if (targetModalType === 'edit') {
        const res = await gsApi.updateTarget(targetForm)
        if (!res.success) {
          setError(res.message || 'Error updating target.')
          return
        }
        setSuccessMessage('Target updated successfully!')
      }

      await loadTargets()
      setTimeout(() => {
        setShowTargetModal(false)
        setSuccessMessage('')
      }, 1500)
    } catch (err) {
      setError(err.message || 'An error occurred')
    }
  }

  const handleTargetDeleteClick = (idx) => {
    setDeleteTargetIndex(idx)
    setShowTargetDeleteConfirm(true)
  }

  const confirmTargetDelete = async () => {
    try {
      const email = targets[deleteTargetIndex].email
      const res = await gsApi.deleteTarget(email)
      if (res.success) {
        setSuccessMessage(`Target deleted successfully!`)
        await loadTargets()
      } else {
        setError(res.message || 'Error deleting target.')
      }
      setShowTargetDeleteConfirm(false)
      setDeleteTargetIndex(null)
    } catch (err) {
      setError(err.message || 'An error occurred')
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="text-center">
          <CSpinner color="primary" variant="grow" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      background: 'linear-gradient(135deg, #f0f2f5 0%, #e4e7eb 100%)',
      minHeight: '100vh',
      padding: '2rem 1rem',
    }}>
      <CRow className="mb-4">
        <CCol xs={12}>
          <div style={{
            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
            borderRadius: '16px',
            padding: '2rem',
            color: '#ffffff',
            boxShadow: '0 8px 32px rgba(99, 102, 241, 0.2)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
              <ShieldIcon />
              <h1 style={{ marginBottom: 0, fontSize: '2rem', fontWeight: 700 }}>User Management</h1>
            </div>
            <p style={{ marginBottom: 0, opacity: 0.9, fontSize: '0.95rem' }}>
              Manage users, roles, and performance targets
            </p>
          </div>
        </CCol>
      </CRow>

      {error && (
        <CAlert color="danger" dismissible onClose={() => setError('')} className="mb-4" style={{ borderRadius: '12px' }}>
          <strong>Error:</strong> {error}
        </CAlert>
      )}

      {successMessage && (
        <CAlert color="success" dismissible onClose={() => setSuccessMessage('')} className="mb-4" style={{ borderRadius: '12px' }}>
          <strong>Success!</strong> {successMessage}
        </CAlert>
      )}

      <CRow className="mb-4">
        <CCol xs={12}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            boxShadow: '0 4px 16px rgba(99, 78, 155, 0.12)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            overflow: 'hidden',
            backdropFilter: 'blur(20px)',
          }}>
            <CTabs activeItemKey={activeTab} onActiveItemChange={setActiveTab}>
              {/* Users Tab */}
              <CTab itemKey="users" title={<span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><UserIcon /> Users</span>}>
                <CTabContent>
                  <div style={{ padding: '2rem' }}>
                    <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                      <h5 style={{ marginBottom: 0, fontWeight: 600, fontSize: '1.2rem' }}>
                        All Users ({users.length})
                      </h5>
                      <CButton
                        color="primary"
                        onClick={() => openUserModal('create')}
                        style={{
                          background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                          border: 'none',
                          borderRadius: '8px',
                          fontWeight: 600,
                          padding: '0.5rem 1.5rem',
                        }}
                      >
                        + Add User
                      </CButton>
                    </div>

                    <div className="table-responsive" style={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      overflow: 'hidden',
                    }}>
                      <CTable striped hover>
                        <CTableHead style={{
                          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                          borderBottom: '2px solid #e2e8f0',
                        }}>
                          <CTableRow>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#2d3748', padding: '1rem' }}>Email</CTableHeaderCell>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#2d3748', padding: '1rem' }}>Role</CTableHeaderCell>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#2d3748', padding: '1rem', textAlign: 'center' }}>Actions</CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>
                        <CTableBody>
                          {users.map((u, idx) => (
                            <CTableRow key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <CTableDataCell style={{ padding: '1rem', fontWeight: 500 }}>{u.username}</CTableDataCell>
                              <CTableDataCell style={{ padding: '1rem' }}>
                                <CBadge
                                  color={u.role === 'admin' ? 'danger' : u.role === 'supervisor' ? 'warning' : 'info'}
                                  style={{ padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: 600 }}
                                >
                                  {u.role}
                                </CBadge>
                              </CTableDataCell>
                              <CTableDataCell style={{ padding: '1rem', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                  <CButton
                                    color="warning"
                                    size="sm"
                                    onClick={() => openUserModal('edit', idx)}
                                    style={{
                                      border: 'none',
                                      background: '#fbbf24',
                                      color: '#ffffff',
                                      borderRadius: '6px',
                                      padding: '0.4rem 0.8rem',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '0.4rem',
                                    }}
                                  >
                                    <EditIcon /> Edit
                                  </CButton>
                                  {hasPermission(user.role, PERMISSIONS.EDIT_ADMIN) && (
                                    <CButton
                                      color="info"
                                      size="sm"
                                      onClick={() => handleLogoutUser(u.username)}
                                      style={{
                                        border: 'none',
                                        background: '#06b6d4',
                                        color: '#ffffff',
                                        borderRadius: '6px',
                                        padding: '0.4rem 0.8rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.4rem',
                                      }}
                                    >
                                      <LogoutIcon /> Refresh
                                    </CButton>
                                  )}
                                  <CButton
                                    color="danger"
                                    size="sm"
                                    onClick={() => handleUserDeleteClick(idx)}
                                    style={{
                                      border: 'none',
                                      background: '#ef4444',
                                      color: '#ffffff',
                                      borderRadius: '6px',
                                      padding: '0.4rem 0.8rem',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '0.4rem',
                                    }}
                                  >
                                    <TrashIcon /> Delete
                                  </CButton>
                                </div>
                              </CTableDataCell>
                            </CTableRow>
                          ))}
                        </CTableBody>
                      </CTable>
                    </div>
                  </div>
                </CTabContent>
              </CTab>

              {/* Targets Tab */}
              <CTab itemKey="targets" title={<span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><TargetIcon /> Targets</span>}>
                <CTabContent>
                  <div style={{ padding: '2rem' }}>
                    <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                      <h5 style={{ marginBottom: 0, fontWeight: 600, fontSize: '1.2rem' }}>
                        Performance Targets ({targets.length})
                      </h5>
                      <CButton
                        color="primary"
                        onClick={() => {
                          setTargetModalType('create')
                          setTargetForm({
                            email: '',
                            user: USER_ROLES[0],
                            target_visits: 0,
                            target_calls: 0,
                            target_reachability: 0,
                            target_gmv: 0,
                            target_quotations: 0,
                            working_days: 22,
                          })
                          setShowTargetModal(true)
                        }}
                        style={{
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          border: 'none',
                          borderRadius: '8px',
                          fontWeight: 600,
                          padding: '0.5rem 1.5rem',
                        }}
                      >
                        + Add Target
                      </CButton>
                    </div>

                    <div className="table-responsive" style={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      overflow: 'hidden',
                    }}>
                      <CTable striped hover size="sm">
                        <CTableHead style={{
                          background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                          borderBottom: '2px solid #d1fae5',
                        }}>
                          <CTableRow>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#047857', padding: '1rem', fontSize: '0.9rem' }}>User</CTableHeaderCell>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#047857', padding: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>Visits</CTableHeaderCell>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#047857', padding: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>Calls</CTableHeaderCell>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#047857', padding: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>GMV</CTableHeaderCell>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#047857', padding: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>Quotations</CTableHeaderCell>
                            <CTableHeaderCell style={{ fontWeight: 600, color: '#047857', padding: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>Actions</CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>
                        <CTableBody>
                          {targets.map((t, idx) => (
                            <CTableRow key={idx} style={{ borderBottom: '1px solid #d1fae5' }}>
                              <CTableDataCell style={{ padding: '1rem', fontWeight: 500, fontSize: '0.9rem' }}>{t.email}</CTableDataCell>
                              <CTableDataCell style={{ padding: '1rem', textAlign: 'center', fontSize: '0.9rem' }}><CBadge color="primary">{t.target_visits}</CBadge></CTableDataCell>
                              <CTableDataCell style={{ padding: '1rem', textAlign: 'center', fontSize: '0.9rem' }}><CBadge color="info">{t.target_calls}</CBadge></CTableDataCell>
                              <CTableDataCell style={{ padding: '1rem', textAlign: 'center', fontSize: '0.9rem' }}><CBadge color="success">{t.target_gmv}</CBadge></CTableDataCell>
                              <CTableDataCell style={{ padding: '1rem', textAlign: 'center', fontSize: '0.9rem' }}><CBadge color="warning">{t.target_quotations}</CBadge></CTableDataCell>
                              <CTableDataCell style={{ padding: '1rem', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                  <CButton
                                    color="warning"
                                    size="sm"
                                    onClick={() => {
                                      setTargetModalType('edit')
                                      setTargetForm(t)
                                      setShowTargetModal(true)
                                    }}
                                    style={{
                                      border: 'none',
                                      background: '#fbbf24',
                                      color: '#ffffff',
                                      borderRadius: '6px',
                                      padding: '0.3rem 0.6rem',
                                    }}
                                  >
                                    <EditIcon />
                                  </CButton>
                                  <CButton
                                    color="danger"
                                    size="sm"
                                    onClick={() => handleTargetDeleteClick(idx)}
                                    style={{
                                      border: 'none',
                                      background: '#ef4444',
                                      color: '#ffffff',
                                      borderRadius: '6px',
                                      padding: '0.3rem 0.6rem',
                                    }}
                                  >
                                    <TrashIcon />
                                  </CButton>
                                </div>
                              </CTableDataCell>
                            </CTableRow>
                          ))}
                        </CTableBody>
                      </CTable>
                    </div>
                  </div>
                </CTabContent>
              </CTab>
            </CTabs>
          </div>
        </CCol>
      </CRow>

      {/* User Modal */}
      <CModal visible={showUserModal} onClose={() => setShowUserModal(false)} size="lg">
        <CModalHeader closeButton style={{
          background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
          color: '#ffffff',
          borderBottom: 'none',
        }}>
          <CModalTitle style={{ fontWeight: 700 }}>
            {userModalType === 'create' ? '➕ Add New User' : '✏️ Edit User'}
          </CModalTitle>
        </CModalHeader>
        <CModalBody style={{ padding: '2rem', background: '#f8fafc' }}>
          {error && <CAlert color="danger" className="mb-3">{error}</CAlert>}
          {successMessage && <CAlert color="success" className="mb-3">{successMessage}</CAlert>}
          
          <div className="mb-3">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Email Address *</label>
            <CFormInput
              name="username"
              value={userForm.username}
              onChange={handleUserChange}
              placeholder="user@example.com"
              style={{ borderRadius: '8px', border: '1px solid #cbd5e0', padding: '0.75rem' }}
            />
          </div>

          <div className="mb-3">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Role *</label>
            <CFormSelect
              name="role"
              value={userForm.role}
              onChange={handleUserChange}
              options={USER_ROLES.map(r => ({ label: r, value: r }))}
              style={{ borderRadius: '8px', border: '1px solid #cbd5e0', padding: '0.75rem' }}
            />
          </div>
        </CModalBody>
        <CModalFooter style={{ padding: '1.5rem', background: '#ffffff', borderTop: '1px solid #e2e8f0' }}>
          <CButton
            color="secondary"
            onClick={() => setShowUserModal(false)}
            style={{ borderRadius: '8px' }}
          >
            Cancel
          </CButton>
          <CButton
            color="primary"
            onClick={handleUserSave}
            style={{
              background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
            }}
          >
            {successMessage ? '✓ Saved!' : 'Save'}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete Confirmation Modal */}
      <CModal visible={showUserDeleteConfirm} onClose={() => setShowUserDeleteConfirm(false)}>
        <CModalBody style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h5 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Delete User?</h5>
          <p style={{ color: '#666', marginBottom: '1.5rem' }}>
            Are you sure you want to delete this user? This action cannot be undone.
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowUserDeleteConfirm(false)}>
            Cancel
          </CButton>
          <CButton
            color="danger"
            onClick={confirmUserDelete}
            style={{ background: '#ef4444', border: 'none' }}
          >
            Delete
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Target Modal */}
      <CModal visible={showTargetModal} onClose={() => setShowTargetModal(false)} size="lg">
        <CModalHeader closeButton style={{
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          color: '#ffffff',
          borderBottom: 'none',
        }}>
          <CModalTitle style={{ fontWeight: 700 }}>
            {targetModalType === 'create' ? '🎯 Add Performance Target' : '🎯 Edit Target'}
          </CModalTitle>
        </CModalHeader>
        <CModalBody style={{ padding: '2rem', background: '#f8fafc' }}>
          {error && <CAlert color="danger" className="mb-3">{error}</CAlert>}
          
          <CRow>
            <CCol md={6} className="mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Email *</label>
              <CFormInput
                name="email"
                value={targetForm.email}
                onChange={handleTargetChange}
                placeholder="user@example.com"
                style={{ borderRadius: '8px', border: '1px solid #cbd5e0' }}
              />
            </CCol>
            <CCol md={6} className="mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Role</label>
              <CFormSelect
                name="user"
                value={targetForm.user}
                onChange={handleTargetChange}
                options={USER_ROLES.map(r => ({ label: r, value: r }))}
                style={{ borderRadius: '8px', border: '1px solid #cbd5e0' }}
              />
            </CCol>
          </CRow>

          <CRow>
            <CCol md={6} className="mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Target Visits</label>
              <CFormInput
                type="number"
                name="target_visits"
                value={targetForm.target_visits}
                onChange={handleTargetChange}
                style={{ borderRadius: '8px', border: '1px solid #cbd5e0' }}
              />
            </CCol>
            <CCol md={6} className="mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Target Calls</label>
              <CFormInput
                type="number"
                name="target_calls"
                value={targetForm.target_calls}
                onChange={handleTargetChange}
                style={{ borderRadius: '8px', border: '1px solid #cbd5e0' }}
              />
            </CCol>
          </CRow>

          <CRow>
            <CCol md={6} className="mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Target GMV</label>
              <CFormInput
                type="number"
                name="target_gmv"
                value={targetForm.target_gmv}
                onChange={handleTargetChange}
                style={{ borderRadius: '8px', border: '1px solid #cbd5e0' }}
              />
            </CCol>
            <CCol md={6} className="mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Target Quotations</label>
              <CFormInput
                type="number"
                name="target_quotations"
                value={targetForm.target_quotations}
                onChange={handleTargetChange}
                style={{ borderRadius: '8px', border: '1px solid #cbd5e0' }}
              />
            </CCol>
          </CRow>

          <div className="mb-3">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block', color: '#2d3748' }}>Working Days</label>
            <CFormInput
              type="number"
              name="working_days"
              value={targetForm.working_days}
              onChange={handleTargetChange}
              style={{ borderRadius: '8px', border: '1px solid #cbd5e0' }}
            />
          </div>
        </CModalBody>
        <CModalFooter style={{ padding: '1.5rem', background: '#ffffff', borderTop: '1px solid #e2e8f0' }}>
          <CButton
            color="secondary"
            onClick={() => setShowTargetModal(false)}
            style={{ borderRadius: '8px' }}
          >
            Cancel
          </CButton>
          <CButton
            color="success"
            onClick={handleTargetSave}
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
            }}
          >
            Save Target
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete Target Confirmation */}
      <CModal visible={showTargetDeleteConfirm} onClose={() => setShowTargetDeleteConfirm(false)}>
        <CModalBody style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h5 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Delete Target?</h5>
          <p style={{ color: '#666', marginBottom: '1.5rem' }}>
            Are you sure you want to delete this performance target?
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowTargetDeleteConfirm(false)}>
            Cancel
          </CButton>
          <CButton
            color="danger"
            onClick={confirmTargetDelete}
            style={{ background: '#ef4444', border: 'none' }}
          >
            Delete
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  )
}

export default UserManagementModern
