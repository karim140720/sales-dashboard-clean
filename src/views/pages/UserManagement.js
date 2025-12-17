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
  CTabList,
  CTab,
  CTabContent,
  CTabPanel,
  CFormCheck,
  CFormTextarea,
  CBadge,
  CSpinner,
  CLink,
} from '@coreui/react'
import { useAuth } from '../../context/AuthContext'
import { USER_ROLES } from '../../context/AuthContext'
import { hasPermission, PERMISSIONS } from '../../context/permissions'
import * as gsApi from '../dashboard/googleAppsScriptApi'
import { sendNotificationToUsers } from '../../utils/notification'
import { logAudit } from '../../utils/audit'
import '../../styles/modern-page.css'; // Modern styling

const UserManagement = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [targets, setTargets] = useState([])
  const [formQuestions, setFormQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  
  // Hot Reload Modal State
  const [showHotReloadModal, setShowHotReloadModal] = useState(false)
  const [hotReloadTarget, setHotReloadTarget] = useState(null)

  // User Management States
  const [showUserModal, setShowUserModal] = useState(false)
  const [userModalType, setUserModalType] = useState('create')
  const [userForm, setUserForm] = useState({
    username: '',
    role: USER_ROLES[0],
  })
  const [editUserIndex, setEditUserIndex] = useState(null)
  const [showUserDeleteConfirm, setShowUserDeleteConfirm] = useState(false)
  const [deleteUserIndex, setDeleteUserIndex] = useState(null)
  
  // Target Management States
  const [showTargetModal, setShowTargetModal] = useState(false)
  const [targetModalType, setTargetModalType] = useState('create')
  const [targetForm, setTargetForm] = useState({
    email: '',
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

  // Handle Hot Reload Trigger
  const handleHotReload = async (user) => {
    setHotReloadTarget(user)
    setShowHotReloadModal(true)
  }

  const handleHotReloadConfirm = async () => {
    // The hotReloadUser API is not defined in the googleAppsScriptApi. Log the request
    try {
      // Send a notification to the target user using the notification backend
      const title = 'Session Refresh Available'
      const content = `An administrator requested you refresh your session to receive updates. Please refresh your browser to get the latest features.`
      
      // Ensure users is an array
      const targetUsers = Array.isArray(hotReloadTarget) ? hotReloadTarget : [hotReloadTarget]
      
      await sendNotificationToUsers({
        title,
        content,
        sender: user?.username || 'System',
        importance: 'High',
        users: targetUsers, // Pass as array
        destination: 'hot-reload'
      })

      // Log audit event
      await logAudit({
        action: 'hotReloadRequested',
        targetUser: hotReloadTarget,
        timestamp: new Date().toISOString(),
        performedBy: user?.username || 'unknown',
      })

      console.log(`Hot reload notification sent to ${hotReloadTarget}`)
    } catch (error) {
      console.error('Error sending hot reload notification:', error)
    } finally {
      setShowHotReloadModal(false)
    }
  }

  // Load all data on component mount
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true)
      try {
        // Fetch existing users and targets data from the API
        const [usersData, targetsData] = await Promise.all([
          gsApi.fetchUsers(),
          gsApi.fetchTargets(),
        ])

        // Normalize users response - handle multiple shapes returned by Apps Script
        // Known shapes: [] (array), { data: [...] }, { success: true, users: [...] }
        if (Array.isArray(usersData)) {
          setUsers(usersData)
        } else if (usersData && Array.isArray(usersData.data)) {
          setUsers(usersData.data)
        } else if (usersData && Array.isArray(usersData.users)) {
          setUsers(usersData.users)
        } else {
          console.warn('Unexpected users response shape:', usersData)
          setUsers([])
        }

        // Normalize targets response - known shapes: [] , { data: [...] }, { success: true, targets: [...] }
        if (Array.isArray(targetsData)) {
          setTargets(targetsData)
        } else if (targetsData && Array.isArray(targetsData.data)) {
          setTargets(targetsData.data)
        } else if (targetsData && Array.isArray(targetsData.targets)) {
          setTargets(targetsData.targets)
        } else {
          console.warn('Unexpected targets response shape:', targetsData)
          setTargets([])
        }

        // Small debug log to confirm UI sees loaded users/targets counts
        const usersCount = Array.isArray(usersData) ? usersData.length : (usersData?.users?.length ?? usersData?.data?.length ?? 0)
        const targetsCount = Array.isArray(targetsData) ? targetsData.length : (targetsData?.targets?.length ?? targetsData?.data?.length ?? 0)
        console.debug('UserManagement loaded users:', usersCount, 'targets:', targetsCount)
        if (usersCount > 0) console.debug('Sample user:', Array.isArray(usersData) ? usersData[0] : (usersData.users?.[0] ?? usersData.data?.[0]))
        if (targetsCount > 0) console.debug('Sample target:', Array.isArray(targetsData) ? targetsData[0] : (targetsData.targets?.[0] ?? targetsData.data?.[0]))
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchAllData()
  }, [])

  // Handle user form submit
  const handleSaveUser = async () => {
    if (!userForm.username || !userForm.role) {
      alert('Please fill required fields')
      return
    }

    const newUser = {
      username: userForm.username,
      role: userForm.role,
      email: userForm.email || '',
      firstName: userForm.firstName || '',
      lastName: userForm.lastName || '',
      status: userForm.status || 'active',
      createdAt: new Date().toISOString(),
    }

    if (userModalType === 'create') {
      setUsers([...users, newUser])
      await logAudit({
        action: 'createUser',
        user: newUser.username,
        details: newUser,
        performedBy: user?.username,
      })
    } else {
      const updatedUsers = [...users]
      updatedUsers[editUserIndex] = newUser
      setUsers(updatedUsers)
      await logAudit({
        action: 'editUser',
        user: newUser.username,
        details: newUser,
        performedBy: user?.username,
      })
    }

    setShowUserModal(false)
    setUserForm({ username: '', role: USER_ROLES[0], email: '', firstName: '', lastName: '', status: 'active' })
    setEditUserIndex(null)
  }

  // Handle delete user
  const handleDeleteUser = async () => {
    if (deleteUserIndex !== null) {
      const deletedUser = users[deleteUserIndex]
      const updatedUsers = users.filter((_, i) => i !== deleteUserIndex)
      setUsers(updatedUsers)
      
      await logAudit({
        action: 'deleteUser',
        user: deletedUser.username,
        performedBy: user?.username,
      })

      setShowUserDeleteConfirm(false)
      setDeleteUserIndex(null)
    }
  }

  // Handle delete target
  const handleDeleteTarget = async () => {
    if (deleteTargetIndex !== null) {
      const deletedTarget = targets[deleteTargetIndex]
      const updatedTargets = targets.filter((_, i) => i !== deleteTargetIndex)
      setTargets(updatedTargets)

      await logAudit({
        action: 'deleteTarget',
        email: deletedTarget.email,
        performedBy: user?.username,
      })

      setShowTargetDeleteConfirm(false)
      setDeleteTargetIndex(null)
    }
  }

  // Handle target form submit
  const handleSaveTarget = async () => {
    if (!targetForm.email) {
      alert('Please fill required fields')
      return
    }

    const newTarget = {
      ...targetForm,
      createdAt: new Date().toISOString(),
    }

    if (targetModalType === 'create') {
      setTargets([...targets, newTarget])
      await logAudit({
        action: 'createTarget',
        email: newTarget.email,
        details: newTarget,
        performedBy: user?.username,
      })
    } else {
      const updatedTargets = [...targets]
      updatedTargets[editTargetIndex] = newTarget
      setTargets(updatedTargets)
      await logAudit({
        action: 'editTarget',
        email: newTarget.email,
        details: newTarget,
        performedBy: user?.username,
      })
    }

    setShowTargetModal(false)
    setTargetForm({ email: '', target_visits: 0, target_calls: 0, target_reachability: 0, target_gmv: 0, target_quotations: 0, working_days: 22 })
    setEditTargetIndex(null)
  }

  // Modern Styles - Now using design system classes
  // Removed inline styles in favor of CSS classes from design-system.scss

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="text-center">
          <CSpinner color="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3" style={{ fontSize: 18, fontWeight: 600, color: '#6366f1' }}>
            Loading User Management...
          </div>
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
      <div className="container-lg">
        {/* Header */}
        <div style={{
          marginBottom: '2rem',
          textAlign: 'center',
        }}>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '0.5rem',
            letterSpacing: '-0.5px',
          }}>
            👥 User Management
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#64748b' }}>
            Manage users, targets, and team performance efficiently
          </p>
        </div>

        {/* Modern Tabs */}
        <CCard className="modern-card">
          <CCardBody style={{ padding: '2rem' }}>
            <CTabs activeItemKey={activeTab} onActiveItemChange={setActiveTab}>
              <CTabList variant="tabs">
                <CTab itemKey="users">👤 Users</CTab>
                <CTab itemKey="targets">🎯 Targets</CTab>
              </CTabList>
              <CTabContent>
                {/* Users Tab */}
                <CTabPanel itemKey="users">
                  <div style={{ marginTop: '1.5rem' }}>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h4 style={{ fontWeight: 700, fontSize: '1.3rem', color: '#0f172a' }}>
                        All Users
                        <small style={{ marginLeft: 10, color: '#6b7280', fontWeight: 600, fontSize: '0.85rem' }}>
                          {loading ? 'loading…' : `${users.length} user${users.length === 1 ? '' : 's'}`}
                        </small>
                      </h4>
                      <CButton
                        className="modern-btn"
                        onClick={() => {
                          setUserModalType('create')
                          setUserForm({ username: '', role: USER_ROLES[0], email: '', firstName: '', lastName: '', status: 'active' })
                          setShowUserModal(true)
                        }}
                      >
                        + Add New User
                      </CButton>
                    </div>
                    {users.length === 0 ? (
                      <CAlert color="info" className="text-center">
                        No users found. Create one to get started!
                      </CAlert>
                    ) : (
                      <div className="table-responsive">
                        <CTable striped hover responsive style={{ marginBottom: 0 }}>
                          <CTableHead style={{
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                          }}>
                            <CTableRow style={{ color: '#ffffff' }}>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }}>Username</CTableHeaderCell>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }}>Email</CTableHeaderCell>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }}>Role</CTableHeaderCell>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }}>Status</CTableHeaderCell>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }} className="text-center">Actions</CTableHeaderCell>
                            </CTableRow>
                          </CTableHead>
                          <CTableBody>
                            {users.map((u, index) => (
                              <CTableRow key={index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <CTableDataCell style={{ fontWeight: 600, color: '#0f172a' }}>{u.username}</CTableDataCell>
                                <CTableDataCell>{u.email || '-'}</CTableDataCell>
                                <CTableDataCell>
                                  <CBadge style={{
                                    background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                                    color: '#ffffff',
                                    fontWeight: 600,
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                  }}>
                                    {u.role}
                                  </CBadge>
                                </CTableDataCell>
                                <CTableDataCell>
                                  <CBadge style={{
                                    background: u.status === 'active' ? '#10b981' : '#ef4444',
                                    color: '#ffffff',
                                    fontWeight: 600,
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                  }}>
                                    {u.status}
                                  </CBadge>
                                </CTableDataCell>
                                <CTableDataCell className="text-center">
                                  <div className="d-flex gap-2 justify-content-center">
                                    <CButton
                                      className="btn btn-sm"
                                      style={{
                                        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                                        color: '#ffffff',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontWeight: 600,
                                        padding: '6px 12px',
                                      }}
                                      onClick={() => {
                                        setUserModalType('edit')
                                        setEditUserIndex(index)
                                        setUserForm(u)
                                        setShowUserModal(true)
                                      }}
                                    >
                                      ✏️ Edit
                                    </CButton>
                                    <CButton
                                      className="btn btn-sm"
                                      style={{
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        color: '#ffffff',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontWeight: 600,
                                        padding: '6px 12px',
                                      }}
                                      onClick={() => handleHotReload(u.username)}
                                    >
                                      🔄 Hot Reload
                                    </CButton>
                                    <CButton
                                      className="btn btn-sm"
                                      style={{
                                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                        color: '#ffffff',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontWeight: 600,
                                        padding: '6px 12px',
                                      }}
                                      onClick={() => {
                                        setDeleteUserIndex(index)
                                        setShowUserDeleteConfirm(true)
                                      }}
                                    >
                                      🗑️ Delete
                                    </CButton>
                                  </div>
                                </CTableDataCell>
                              </CTableRow>
                            ))}
                          </CTableBody>
                        </CTable>
                      </div>
                    )}
                  </div>
                </CTabPanel>
                {/* Targets Tab */}
                <CTabPanel itemKey="targets">
                  <div style={{ marginTop: '1.5rem' }}>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h4 style={{ fontWeight: 700, fontSize: '1.3rem', color: '#0f172a' }}>
                        Performance Targets
                        <small style={{ marginLeft: 10, color: '#6b7280', fontWeight: 600, fontSize: '0.85rem' }}>
                          {loading ? 'loading…' : `${targets.length} target${targets.length === 1 ? '' : 's'}`}
                        </small>
                      </h4>
                      <CButton
                        className="modern-btn"
                        onClick={() => {
                          setTargetModalType('create')
                          setTargetForm({ email: '', target_visits: 0, target_calls: 0, target_reachability: 0, target_gmv: 0, target_quotations: 0, working_days: 22 })
                          setShowTargetModal(true)
                        }}
                      >
                        + Add Target
                      </CButton>
                    </div>
                    {targets.length === 0 ? (
                      <CAlert color="info" className="text-center">
                        No targets configured. Create one to set team goals!
                      </CAlert>
                    ) : (
                      <div className="table-responsive">
                        <CTable striped hover responsive style={{ marginBottom: 0 }}>
                          <CTableHead style={{
                            background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                          }}>
                            <CTableRow style={{ color: '#ffffff' }}>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }}>Email</CTableHeaderCell>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }}>Visits</CTableHeaderCell>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }}>Calls</CTableHeaderCell>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }}>GMV</CTableHeaderCell>
                              <CTableHeaderCell style={{ color: '#ffffff', fontWeight: 700 }} className="text-center">Actions</CTableHeaderCell>
                            </CTableRow>
                          </CTableHead>
                          <CTableBody>
                            {targets.map((t, index) => (
                              <CTableRow key={index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <CTableDataCell style={{ fontWeight: 600, color: '#0f172a' }}>{t.email}</CTableDataCell>
                                <CTableDataCell>{t.target_visits}</CTableDataCell>
                                <CTableDataCell>{t.target_calls}</CTableDataCell>
                                <CTableDataCell>{t.target_gmv}</CTableDataCell>
                                <CTableDataCell className="text-center">
                                  <div className="d-flex gap-2 justify-content-center">
                                    <CButton
                                      className="btn btn-sm"
                                      style={{
                                        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                                        color: '#ffffff',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontWeight: 600,
                                        padding: '6px 12px',
                                      }}
                                      onClick={() => {
                                        setTargetModalType('edit')
                                        setEditTargetIndex(index)
                                        setTargetForm(t)
                                        setShowTargetModal(true)
                                      }}
                                    >
                                      ✏️ Edit
                                    </CButton>
                                    <CButton
                                      className="btn btn-sm"
                                      style={{
                                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                        color: '#ffffff',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontWeight: 600,
                                        padding: '6px 12px',
                                      }}
                                      onClick={() => {
                                        setDeleteTargetIndex(index)
                                        setShowTargetDeleteConfirm(true)
                                      }}
                                    >
                                      🗑️ Delete
                                    </CButton>
                                  </div>
                                </CTableDataCell>
                              </CTableRow>
                            ))}
                          </CTableBody>
                        </CTable>
                      </div>
                    )}
                  </div>
                </CTabPanel>
              </CTabContent>
            </CTabs>
          </CCardBody>
        </CCard>
      </div>

      {/* User Modal */}
      <CModal
        visible={showUserModal}
        onClose={() => setShowUserModal(false)}
        backdrop="static"
        size="lg"
      >
        <CModalHeader closeButton className="modern-card-header">
          {userModalType === 'create' ? '➕ Add New User' : '✏️ Edit User'}
        </CModalHeader>
        <CModalBody style={{ padding: '2rem' }}>
          <div className="form-group mb-3">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Username *</label>
            <CFormInput
              value={userForm.username}
              onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
              placeholder="Enter username"
              style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
            />
          </div>
          <div className="form-group mb-3">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Email</label>
            <CFormInput
              type="email"
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              placeholder="Enter email"
              style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
            />
          </div>
          <div className="form-group mb-3">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Role *</label>
            <CFormSelect
              value={userForm.role}
              onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
            >
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </CFormSelect>
          </div>
          <div className="form-group mb-3">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Status</label>
            <CFormSelect
              value={userForm.status}
              onChange={(e) => setUserForm({ ...userForm, status: e.target.value })}
              style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </CFormSelect>
          </div>
        </CModalBody>
        <CModalFooter style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
          <CButton
            className="btn"
            style={{ borderRadius: '10px', color: '#64748b', border: '1px solid #e2e8f0' }}
            onClick={() => setShowUserModal(false)}
          >
            Cancel
          </CButton>
          <CButton
            className="modern-btn"
            onClick={handleSaveUser}
          >
            Save User
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Target Modal */}
      <CModal
        visible={showTargetModal}
        onClose={() => setShowTargetModal(false)}
        backdrop="static"
        size="lg"
      >
        <CModalHeader closeButton className="modern-card-header">
          {targetModalType === 'create' ? '➕ Add Target' : '✏️ Edit Target'}
        </CModalHeader>
        <CModalBody style={{ padding: '2rem' }}>
          <div className="form-group mb-3">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Email *</label>
            <CFormInput
              type="email"
              value={targetForm.email}
              onChange={(e) => setTargetForm({ ...targetForm, email: e.target.value })}
              placeholder="Enter email"
              style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
            />
          </div>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Target Visits</label>
              <CFormInput
                type="number"
                value={targetForm.target_visits}
                onChange={(e) => setTargetForm({ ...targetForm, target_visits: parseInt(e.target.value) || 0 })}
                style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
              />
            </div>
            <div className="col-md-6 mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Target Calls</label>
              <CFormInput
                type="number"
                value={targetForm.target_calls}
                onChange={(e) => setTargetForm({ ...targetForm, target_calls: parseInt(e.target.value) || 0 })}
                style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
              />
            </div>
            <div className="col-md-6 mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Target GMV (SAR)</label>
              <CFormInput
                type="number"
                value={targetForm.target_gmv}
                onChange={(e) => setTargetForm({ ...targetForm, target_gmv: parseInt(e.target.value) || 0 })}
                style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
              />
            </div>
            <div className="col-md-6 mb-3">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>Working Days</label>
              <CFormInput
                type="number"
                value={targetForm.working_days}
                onChange={(e) => setTargetForm({ ...targetForm, working_days: parseInt(e.target.value) || 22 })}
                style={{ borderRadius: '10px', borderColor: '#e2e8f0', padding: '10px' }}
              />
            </div>
          </div>
        </CModalBody>
        <CModalFooter style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
          <CButton
            className="btn"
            style={{ borderRadius: '10px', color: '#64748b', border: '1px solid #e2e8f0' }}
            onClick={() => setShowTargetModal(false)}
          >
            Cancel
          </CButton>
          <CButton
            className="modern-btn"
            onClick={handleSaveTarget}
          >
            Save Target
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete Confirmation Modal */}
      <CModal
        visible={showUserDeleteConfirm || showTargetDeleteConfirm}
        onClose={() => {
          setShowUserDeleteConfirm(false)
          setShowTargetDeleteConfirm(false)
        }}
        backdrop="static"
      >
        <CModalHeader closeButton className="modern-card-header" style={{
          background: 'linear-gradient(135deg, var(--color-danger) 0%, var(--color-danger-dark) 100%)',
        }}>
          ⚠️ Confirm Deletion
        </CModalHeader>
        <CModalBody style={{ padding: '2rem' }}>
          <p style={{ fontSize: '1rem', color: '#0f172a', marginBottom: 0 }}>
            Are you sure you want to delete this item? This action cannot be undone.
          </p>
        </CModalBody>
        <CModalFooter style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
          <CButton
            className="btn"
            style={{ borderRadius: '10px', color: '#64748b', border: '1px solid #e2e8f0' }}
            onClick={() => {
              setShowUserDeleteConfirm(false)
              setShowTargetDeleteConfirm(false)
            }}
          >
            Cancel
          </CButton>
          <CButton
            style={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 600,
              padding: '10px 20px',
              cursor: 'pointer',
            }}
            onClick={() => {
              if (showUserDeleteConfirm) {
                handleDeleteUser()
              } else if (showTargetDeleteConfirm) {
                handleDeleteTarget()
              }
            }}
          >
            Delete
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Hot Reload Modal */}
      <CModal visible={showHotReloadModal} onClose={() => setShowHotReloadModal(false)}>
        <CModalHeader>Confirm Hot Reload</CModalHeader>
        <CModalBody>
          <p style={{ margin: 0 }}>
            Send a hot reload request to <strong>{hotReloadTarget}</strong>?
            This will attempt to refresh the user's session where supported.
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setShowHotReloadModal(false)}>Cancel</CButton>
          <CButton color="primary" onClick={handleHotReloadConfirm} style={{ marginLeft: 8 }}>Confirm</CButton>
        </CModalFooter>
      </CModal>
    </div>
  )
}

export default UserManagement
