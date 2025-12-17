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
} from '@coreui/react'
import { useAuth } from '../../context/AuthContext'
import { USER_ROLES } from '../../context/AuthContext'
import { hasPermission, PERMISSIONS } from '../../context/permissions'
import * as gsApi from '../dashboard/googleAppsScriptApi'
import { logAudit } from '../../utils/audit'
import '../../styles/modern-page.css'; // Modern styling

const UserManagementModern = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [targets, setTargets] = useState([])
  const [formQuestions, setFormQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  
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
  
  // Modal Field Management States
  const [showModalEditor, setShowModalEditor] = useState(false)
  const [modalEditorType, setModalEditorType] = useState('create')
  const [selectedModal, setSelectedModal] = useState('')
  const [modalFieldForm, setModalFieldForm] = useState({
    field_name: '',
    field_label: '',
    field_type: 'text',
    field_options: '',
    is_required: false,
    is_readonly: false,
    placeholder: '',
    validation: '',
    order: 0,
    role_restriction: '',
  })
  const [editFieldIndex, setEditFieldIndex] = useState(null)
  const [showFieldDeleteConfirm, setShowFieldDeleteConfirm] = useState(false)
  const [deleteFieldIndex, setDeleteFieldIndex] = useState(null)
  
  // Available modals in the project
  const [availableModals, setAvailableModals] = useState([
    { id: 'customer_form', name: 'Customer Form', description: 'Main customer visit form' },
    { id: 'user_management', name: 'User Management', description: 'User creation and editing' },
    { id: 'target_management', name: 'Target Management', description: 'Target setting and editing' },
    { id: 'customer_profile', name: 'Customer Profile', description: 'Customer profile editing' },
    { id: 'visit_logging', name: 'Visit Logging', description: 'Visit data entry form' },
  ])
  
  const [modalFields, setModalFields] = useState([])
  const [selectedUserForTarget, setSelectedUserForTarget] = useState('')
  
  const [error, setError] = useState('')

  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadUsers(),
        loadTargets(),
        loadModalFields()
      ])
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

  const loadModalFields = async () => {
    const res = await gsApi.fetchModalFields()
    if (res.success) {
      setModalFields(res.fields)
    }
  }

  // User Management Functions
  const openUserModal = (type, idx = null) => {
    setUserModalType(type)
    setError('')
    if (type === 'edit' && idx !== null) {
      setUserForm({
        username: users[idx].username,
        role: users[idx].role,
      })
      setEditUserIndex(idx)
    } else {
      setUserForm({ username: '', role: USER_ROLES[0] })
      setEditUserIndex(null)
    }
    setShowUserModal(true)
  }

  const closeUserModal = () => {
    setShowUserModal(false)
    setError('')
  }

  const handleUserChange = (e) => {
    setUserForm({ ...userForm, [e.target.name]: e.target.value })
  }

  const handleUserSave = async () => {
    if (!userForm.username.trim()) {
      setError('Email is required.')
      return
    }
    if (!USER_ROLES.includes(userForm.role)) {
      setError('Invalid role.')
      return
    }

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
    }

    await loadUsers()
    closeUserModal()
  }

  const handleUserDeleteClick = (idx) => {
    setDeleteUserIndex(idx)
    setShowUserDeleteConfirm(true)
  }

  const confirmUserDelete = async () => {
    const username = users[deleteUserIndex].username
    const res = await gsApi.deleteUser(username)
    if (res.success) {
      logAudit({
        username: user.username,
        action: 'deleteUser',
        details: `Deleted user ${username}`,
      })
      await loadUsers()
    } else {
      alert(res.message || 'Error deleting user.')
    }
    setShowUserDeleteConfirm(false)
    setDeleteUserIndex(null)
  }

  const handleLogoutUser = async (email) => {
    if (!window.confirm(`Are you sure you want to log out user ${email}?`)) return
    const res = await gsApi.logoutUser(email)
    if (res.success) {
      logAudit({
        username: user.username,
        action: 'logoutUser',
        details: `Logged out user ${email}`,
      })
      alert(`User ${email} has been logged out.`)
    } else {
      alert(res.message || `Failed to log out user ${email}`)
    }
  }

  // Target Management Functions
  const openTargetModal = (type, idx = null, userIdx = null) => {
    setTargetModalType(type)
    setError('')
    if (type === 'edit' && idx !== null) {
      setTargetForm({

        email: targets[idx].email,
        user: targets[idx].user,
        target_visits: targets[idx].target_visits,
        target_calls: targets[idx].target_calls,
        target_reachability: targets[idx].target_reachability,
        target_gmv: targets[idx].target_gmv,
        target_quotations: targets[idx].target_quotations,
        working_days: targets[idx].working_days,
      })
      setEditTargetIndex(idx)
    } else {
      const selectedUser = userIdx !== null ? users[userIdx] : null
      setTargetForm({
        email: selectedUser?.username || '',
        user: selectedUser?.role || USER_ROLES[0],
        target_visits: 0,
        target_calls: 0,
        target_reachability: 0,
        target_gmv: 0,
        target_quotations: 0,
        working_days: 22,
      })
      setEditTargetIndex(null)
    }
    setShowTargetModal(true)
  }

  const closeTargetModal = () => {
    setShowTargetModal(false)
    setError('')
  }

  const handleTargetChange = (e) => {
    const { name, value, type, checked } = e.target
    setTargetForm({
      ...targetForm,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleTargetSave = async () => {
    setError('')
    
    // Basic validation
    if (!targetForm.email.trim()) {
      setError('Email is required.')
      return
    }
    if (!targetForm.user.trim()) {
      setError('User name is required.')
      return
    }
    
    // Check if at least one target is set
    const hasTargets = targetForm.target_visits > 0 || 
                      targetForm.target_calls > 0 || 
                      targetForm.target_reachability > 0 || 
                      targetForm.target_gmv > 0
                      targetForm.target_quotations > 0
    
    if (!hasTargets) {
      setError('Please set at least one target value')
      return
    }

    if (targetModalType === 'create') {
      const res = await gsApi.addTarget(targetForm)
      if (!res.success) {
        setError(res.message || 'Error adding target.')
        return
      }
      logAudit({
        username: user.username,
        action: 'createTarget',
        details: `Created target for ${targetForm.email} with role ${targetForm.user}`,
      })
    } else if (targetModalType === 'edit') {
      const res = await gsApi.updateTarget(targetForm)
      if (!res.success) {
        setError(res.message || 'Error updating target.')
        return
      }
      logAudit({
        username: user.username,
        action: 'editTarget',
        details: `Updated target for ${targetForm.email} with role ${targetForm.user}`,
      })
    }

    await loadTargets()
    closeTargetModal()
    setSelectedUserForTarget('') // Reset user selection
  }

  const handleTargetDeleteClick = (idx) => {
    setDeleteTargetIndex(idx)
    setShowTargetDeleteConfirm(true)
  }

  const confirmTargetDelete = async () => {
    const email = targets[deleteTargetIndex].email
    const user = targets[deleteTargetIndex].user
    const res = await gsApi.deleteTarget(email)
    if (res.success) {
      logAudit({
        username: user.username,
        action: 'deleteTarget',
        details: `Deleted target for ${email} with role ${user}`,
      })
      await loadTargets()
    } else {
      alert(res.message || 'Error deleting target.')
    }
    setShowTargetDeleteConfirm(false)
    setDeleteTargetIndex(null)
  }

  // Modal Field Management Functions
  const openModalEditor = (type, modalId = '', idx = null) => {
    setModalEditorType(type)
    setSelectedModal(modalId)
    setError('')
    
    if (type === 'edit' && idx !== null) {
      const field = modalFields.find(f => f.id === idx)
      if (field) {
        setModalFieldForm({
          field_name: field.field_name,
          field_label: field.field_label,
          field_type: field.field_type,
          field_options: field.field_options || '',
          is_required: field.is_required,
          is_readonly: field.is_readonly,
          placeholder: field.placeholder || '',
          validation: field.validation || '',
          order: field.order,
          role_restriction: field.role_restriction || '',
        })
        setEditFieldIndex(idx)
      }
    } else {
      setModalFieldForm({
        field_name: '',
        field_label: '',
        field_type: 'text',
        field_options: '',
        is_required: false,
        is_readonly: false,
        placeholder: '',
        validation: '',
        order: modalFields.filter(f => f.modal_id === modalId).length + 1,
        role_restriction: '',
      })
      setEditFieldIndex(null)
    }
    setShowModalEditor(true)
  }

  const closeModalEditor = () => {
    setShowModalEditor(false)
    setError('')
  }

  const handleModalFieldChange = (e) => {
    const { name, value, type, checked } = e.target
    setModalFieldForm({
      ...modalFieldForm,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleModalFieldSave = async () => {
    if (!modalFieldForm.field_name.trim()) {
      setError('Field name is required.')
      return
    }
    if (!modalFieldForm.field_label.trim()) {
      setError('Field label is required.')
      return
    }
    if (!selectedModal) {
      setError('Please select a modal.')
      return
    }

    const fieldData = {
      ...modalFieldForm,
      modal_id: selectedModal,
      field_options: modalFieldForm.field_options || ''
    }

    if (modalEditorType === 'create') {
      const res = await gsApi.addModalField(fieldData)
      if (!res.success) {
        setError(res.message || 'Error adding modal field.')
        return
      }
      logAudit({
        username: user.username,
        action: 'createModalField',
        details: `Created field ${modalFieldForm.field_name} for ${selectedModal}`,
      })
    } else if (modalEditorType === 'edit') {
      const res = await gsApi.updateModalField(fieldData)
      if (!res.success) {
        setError(res.message || 'Error updating modal field.')
        return
      }
      logAudit({
        username: user.username,
        action: 'editModalField',
        details: `Updated field ${modalFieldForm.field_name} for ${selectedModal}`,
      })
    }

    await loadModalFields()
    closeModalEditor()
  }

  const handleFieldDeleteClick = (idx) => {
    setDeleteFieldIndex(idx)
    setShowFieldDeleteConfirm(true)
  }

  const confirmFieldDelete = async () => {
    const fieldId = deleteFieldIndex
    const res = await gsApi.deleteModalField(fieldId)
    if (res.success) {
      const field = modalFields.find(f => f.id === fieldId)
      logAudit({
        username: user.username,
        action: 'deleteModalField',
        details: `Deleted field ${field?.field_name} from ${field?.modal_id}`,
      })
      await loadModalFields()
    } else {
      alert(res.message || 'Error deleting modal field.')
    }
    setShowFieldDeleteConfirm(false)
    setDeleteFieldIndex(null)
  }

  const getRoleBasedTargetFields = (role) => {
    switch (role) {
      case 'sales_agent':
        return ['target_visits', 'target_gmv', 'target_quotations']
      case 'telesales':
        return ['target_calls', 'target_reachability', 'target_gmv']
      default:
        return ['target_visits', 'target_calls', 'target_reachability', 'target_gmv', 'target_quotations']
    }
  }

  if (loading) {
    return (
      <div className="mb-4 modern-card">
        <div className="modern-card-body text-center">
          <div className="modern-spinner"></div>
          <p className="mt-2">Loading control tower data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-4 modern-card">
      <div className="modern-card"Header>
        <h4>Control Tower - User & Target Management</h4>
      </div>
      <div className="modern-card"Body>
        <CTabs activeTab={activeTab} onActiveTabChange={setActiveTab}>
          <CTab title="Users" itemKey="users">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5>User Management</h5>
              {user && hasPermission(user.role, PERMISSIONS.USER_MANAGEMENT) && (
                <CLink
                  className="btn btn-success"
                  onClick={() => openUserModal('create')}
                  role="button"
                >
                  Add User
                </CLink>
              )}
            </div>
            
        <CTable striped responsive>
          <CTableHead>
            <CTableRow>
              <CTableHeaderCell>Email</CTableHeaderCell>
              <CTableHeaderCell>Role</CTableHeaderCell>
              <CTableHeaderCell>Actions</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            {users.map((u, idx) => (
              <CTableRow key={idx}>
                <CTableDataCell>{u.username}</CTableDataCell>
                    <CTableDataCell>
                      <span className="modern-badge modern-badge-primary">{u.role}</span>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div className="d-flex gap-1">
                        <CLink
                          className="btn btn-sm btn-info"
                          onClick={() => openUserModal('edit', idx)}
                          role="button"
                        >
                          Edit
                        </CLink>
                        <CLink
                          className="btn btn-sm btn-danger"
                          onClick={() => handleUserDeleteClick(idx)}
                          role="button"
                        >
                          Delete
                        </CLink>
                        {user && user.username === 'k.said@dhyafatech.com' && (
                          <CLink
                            className="btn btn-sm btn-warning"
                            onClick={() => handleLogoutUser(u.username)}
                            role="button"
                          >
                            Logout
                          </CLink>
                        )}
                      </div>
                    </CTableDataCell>
              </CTableRow>
            ))}
          </CTableBody>
        </CTable>
          </CTab>

          <CTab title="Targets" itemKey="targets">
            <div className="mb-4">
              <h5 className="mb-3">Target Management</h5>
              
              {/* Quick Target Setting */}
              <div className="mb-4 modern-card">
                <div className="modern-card"Header>
                  <h6 className="mb-0">Quick Target Setting</h6>
                </div>
                <div className="modern-card"Body>
                  <div className="row">
                    <div className="col-md-4">
                      <select className="modern-select" value={selectedUserForTarget || ''}
                        onChange={(e) => setSelectedUserForTarget(e.target.value)}
                      >
                        <option value="">Select User to Set Targets</option>
                        {users.map((u, idx) => (
                          <option key={idx} value={idx}>
                            {u.username} ({u.role})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-8">
                      {selectedUserForTarget !== null && selectedUserForTarget !== '' && (
                        <div className="d-flex gap-2 align-items-center">
                          <span className="text-muted">Set targets for:</span>
                          <span className="modern-badge modern-badge-primary">
                            {users[selectedUserForTarget]?.username} ({users[selectedUserForTarget]?.role})
                          </span>
                          <CLink
                            className="btn btn-success btn-sm"
                            onClick={() => openTargetModal('create', null, selectedUserForTarget)}
                            role="button"
                          >
                            Set Targets
                          </CLink>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Targets Overview */}
              <div className="modern-card">
                <div className="modern-card"Header>
                  <div className="d-flex justify-content-between align-items-center">
                    <h6 className="mb-0">Current Targets Overview</h6>
                    <span className="modern-badge modern-badge-info">{targets.length} targets set</span>
                  </div>
                </div>
                <div className="modern-card"Body>
                  {targets.length === 0 ? (
                    <div className="text-center py-4">
                      <p className="text-muted">No targets set yet. Select a user above to set targets.</p>
                    </div>
                  ) : (
                    <div className="row">
                      {targets.map((target, idx) => (
                        <div key={idx} className="col-md-6 col-lg-4 mb-3">
                          <div className="h-100 modern-card">
                            <div className="modern-card"Body>
                              <div className="d-flex justify-content-between align-items-start mb-2">
                                <h6 className="mb-0">{target.email}</h6>
                                <span className="modern-badge" color="secondary">{target.user}</span>
                              </div>
                              <p className="text-muted small mb-3">{target.email}</p>
                              
                              <div className="row g-2">
                                {target.target_visits > 0 && (
                                  <div className="col-6">
                                    <div className="text-center p-2 bg-light rounded">
                                      <div className="fw-bold text-primary">{target.target_visits}</div>
                                      <div className="small text-muted">Visits</div>
                                    </div>
                                  </div>
                                )}
                                {target.target_calls > 0 && (
                                  <div className="col-6">
                                    <div className="text-center p-2 bg-light rounded">
                                      <div className="fw-bold text-info">{target.target_calls}</div>
                                      <div className="small text-muted">Calls</div>
                                    </div>
                                  </div>
                                )}
                                {target.target_reachability > 0 && (
                                  <div className="col-6">
                                    <div className="text-center p-2 bg-light rounded">
                                      <div className="fw-bold text-warning">{target.target_reachability}</div>
                                      <div className="small text-muted">Reachability</div>
                                    </div>
                                  </div>
                                )}
                                {target.target_gmv > 0 && (
                                  <div className="col-6">
                                    <div className="text-center p-2 bg-light rounded">
                                      <div className="fw-bold text-success">{target.target_gmv}</div>
                                      <div className="small text-muted">GMV</div>
                                    </div>
                                  </div>
                                )}
                                {target.target_quotations > 0 && (
                                  <div className="col-6">
                                    <div className="text-center p-2 bg-light rounded">
                                      <div className="fw-bold text-secondary">{target.target_quotations}</div>
                                      <div className="small text-muted">Quotations</div>
                                    </div>
                                  </div>
                                )}
                              </div>
                              
                              <div className="d-flex gap-1 mt-3">
                                <CLink
                                  className="btn btn-info btn-sm flex-fill"
                                  onClick={() => openTargetModal('edit', idx)}
                                  role="button"
                                >
                                  Edit
                                </CLink>
                                <CLink
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleTargetDeleteClick(idx)}
                                  role="button"
                                >
                                  Delete
                                </CLink>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CTab>

          <CTab title="Modal Fields" itemKey="modals">
            <div className="mb-4">
              <h5 className="mb-3">Modal Field Management</h5>
              
              {/* Modal Selection and Quick Actions */}
              <div className="mb-4 modern-card">
                <div className="modern-card"Header>
                  <h6 className="mb-0">Select Modal to Manage</h6>
                </div>
                <div className="modern-card"Body>
                  <div className="row">
                    <div className="col-md-6">
                      <select className="modern-select" value={selectedModal}
                        onChange={(e) => setSelectedModal(e.target.value)}
                        
                      >
                        <option value="">Choose a modal to edit fields</option>
                        {availableModals.map((modal) => (
                          <option key={modal.id} value={modal.id}>
                            {modal.name} - {modal.description}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      {selectedModal && (
                        <div className="d-flex gap-2 align-items-center">
                          <span className="text-muted">Managing:</span>
                          <span className="modern-badge modern-badge-primary">
                            {availableModals.find(m => m.id === selectedModal)?.name}
                          </span>
                          <CLink
                            className="btn btn-success btn-sm"
                            onClick={() => openModalEditor('create', selectedModal)}
                            role="button"
                          >
                            Add Field
                          </CLink>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Fields Management */}
              {selectedModal ? (
                <div className="modern-card">
                  <div className="modern-card"Header>
                    <div className="d-flex justify-content-between align-items-center">
                      <h6 className="mb-0">
                        Fields for {availableModals.find(m => m.id === selectedModal)?.name}
                      </h6>
                      <span className="modern-badge modern-badge-info">
                        {modalFields.filter(f => f.modal_id === selectedModal).length} fields
                      </span>
                    </div>
                  </div>
                  <div className="modern-card"Body>
                    {modalFields.filter(f => f.modal_id === selectedModal).length === 0 ? (
                      <div className="text-center py-4">
                        <p className="text-muted">No fields added yet for this modal.</p>
                        <CLink
                          className="btn btn-success"
                          onClick={() => openModalEditor('create', selectedModal)}
                          role="button"
                        >
                          Add First Field
                        </CLink>
                      </div>
                    ) : (
                      <div className="row">
                        {modalFields
                          .filter(field => field.modal_id === selectedModal)
                          .sort((a, b) => a.order - b.order)
                          .map((field, idx) => (
                            <div key={field.id} className="col-md-6 col-lg-4 mb-3">
                              <div className="h-100 modern-card">
                                <div className="modern-card-body">
                                  <div className="d-flex justify-content-between align-items-start mb-2">
                                    <h6 className="mb-0">{field.field_label}</h6>
                                    <span className="modern-badge modern-badge-info ms-2">{field.field_type}</span>
                                  </div>
                                  <p className="text-muted small mb-2">Field: {field.field_name}</p>
                                  
                                  <div className="d-flex flex-wrap gap-1 mb-3">
                                    {field.is_required && (
                                      <span className="modern-badge modern-badge-danger small">Required</span>
                                    )}
                                    {field.is_readonly && (
                                      <span className="modern-badge modern-badge-warning small">Readonly</span>
                                    )}
                                    <span className="modern-badge" color="secondary">Order: {field.order}</span>
                                  </div>
                                  
                                  {field.field_options && field.field_options.length > 0 && (
                                    <div className="mb-3">
                                      <small className="text-muted">Options:</small>
                                      <div className="small">
                                        {field.field_options.join(', ')}
                                      </div>
                                    </div>
                                  )}
                                  
                                  {field.placeholder && (
                                    <div className="mb-3">
                                      <small className="text-muted">Placeholder:</small>
                                      <div className="small text-muted">"{field.placeholder}"</div>
                                    </div>
                                  )}
                                  
                                  <div className="d-flex gap-1">
                                    <CLink
                                      className="btn btn-info btn-sm flex-fill"
                                      onClick={() => openModalEditor('edit', field.modal_id, field.id)}
                                      role="button"
                                    >
                                      Edit
                                    </CLink>
                                    <CLink
                                      className="btn btn-danger btn-sm"
                                      onClick={() => handleFieldDeleteClick(field.id)}
                                      role="button"
                                    >
                                      Delete
                                    </CLink>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="modern-card">
                  <div className="modern-card-body text-center py-5">
                    <h6 className="text-muted">Select a modal above to start managing fields</h6>
                    <p className="text-muted small">Choose from Customer Form, User Management, Target Management, and more.</p>
                  </div>
                </div>
              )}
            </div>
          </CTab>
        </CTabs>

        {/* User Management Modal */}
        <CModal visible={showUserModal} onClose={closeUserModal}>
          <div className="modern-modal-header">{userModalType === 'create' ? 'Add User' : 'Edit User'}</div>
          <div className="modern-modal-body">
            {error && <div className="modern-alert modern-alert-danger">{error}</div>}
            <input className="mb-2 modern-input"
              name="username"
              label="Email"
              value={userForm.username}
              onChange={handleUserChange}
              disabled={userModalType === 'edit'}
            />
            <select className="mb-2 modern-select"
              name="role"
              label="Role"
              value={userForm.role}
              onChange={handleUserChange}
            >
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="modern-modal-footer">
            <div className="d-flex gap-2">
              <button className="modern-btn modern-btn-secondary"  onClick={closeUserModal}>
                Cancel
              </button>
              <button className="modern-btn modern-btn-primary"  onClick={handleUserSave}>
                {userModalType === 'create' ? 'Add' : 'Save'}
              </button>
            </div>
          </div>
        </CModal>
              
        {/* Target Management Modal */}
        <CModal visible={showTargetModal} onClose={closeTargetModal} size="lg">
          <div className="modern-modal-header">
          {targetModalType === 'create' ? 'Set Targets' : 'Edit Targets'} - {targetForm.email}
          </div>
          <div className="modern-modal-body">
            {error && <div className="modern-alert modern-alert-danger">{error}</div>}
            
            {/* User Info Display */}
            <div className="mb-4 modern-card">
              <div className="modern-card-body p-3">
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="mb-1">User Information</h6>
                    <p className="mb-1"><strong>Email:</strong> {targetForm.email}</p>
                    <p className="mb-0"><strong>Role:</strong> <span className="modern-badge modern-badge-primary">{targetForm.user}</span></p>
                  </div>
                  <div className="col-md-6">
                    <h6 className="mb-1">Working Period</h6>
                    <input name="working_days"
                      label="Working Days"
                      type="number"
                      value={targetForm.working_days}
                      onChange={handleTargetChange}
                      className="mb-2 modern-input"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Target Fields Based on Role */}
            <div className="row">
              <div className="col-12">
                <h6 className="mb-3">Set Targets for {targetForm.user} Role</h6>
                <div className="row g-3">
                  {getRoleBasedTargetFields(targetForm.user).includes('target_visits') && (
                    <div className="col-md-6">
                      <input className="modern-input" name="target_visits"
                        label="Target Visits (per working period)"
                        type="number"
                        value={targetForm.target_visits}
                        onChange={handleTargetChange}
                        placeholder="Enter number of visits"
                      />
                    </div>
                  )}
                  {getRoleBasedTargetFields(targetForm.user).includes('target_calls') && (
                    <div className="col-md-6">
                      <input className="modern-input" name="target_calls"
                        label="Target Calls (per working period)"
                        type="number"
                        value={targetForm.target_calls}
                        onChange={handleTargetChange}
                        placeholder="Enter number of calls"
                      />
                    </div>
                  )}
                  {getRoleBasedTargetFields(targetForm.user).includes('target_reachability') && (
                    <div className="col-md-6">
                      <input className="modern-input" name="target_reachability"
                        label="Target Reachability (per working period)"
                        type="number"
                        value={targetForm.target_reachability}
                        onChange={handleTargetChange}
                        placeholder="Enter reachability target"
                      />
                    </div>
                  )}
                  {getRoleBasedTargetFields(targetForm.user).includes('target_gmv') && (
                    <div className="col-md-6">
                      <input className="modern-input" name="target_gmv"
                        label="Target GMV (per working period)"
                        type="number"
                        value={targetForm.target_gmv}
                        onChange={handleTargetChange}
                        placeholder="Enter GMV target"
                      />
                    </div>
                  )}
                  {getRoleBasedTargetFields(targetForm.user).includes('target_quotations') && (
                    <div className="col-md-6">
                      <input className="modern-input" name="target_quotations"
                        label="Target Quotations (per working period)"
                        type="number"
                        value={targetForm.target_quotations}
                        onChange={handleTargetChange}
                        placeholder="Enter number of quotations"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="modern-modal-footer">
            <div className="d-flex gap-2">
              <button className="modern-btn modern-btn-secondary"  onClick={closeTargetModal}>
                Cancel
              </button>
              <button className="modern-btn modern-btn-primary"  onClick={handleTargetSave}>
                {targetModalType === 'create' ? 'Set Targets' : 'Update Targets'}
              </button>
            </div>
          </div>
        </CModal>

        {/* Modal Field Management Modal */}
        <CModal visible={showModalEditor} onClose={closeModalEditor} size="lg">
          <div className="modern-modal-header">
            {modalEditorType === 'create' ? 'Add Field to' : 'Edit Field in'} {availableModals.find(m => m.id === selectedModal)?.name}
          </div>
          <div className="modern-modal-body">
            {error && <div className="modern-alert modern-alert-danger">{error}</div>}
            
            <div className="row">
              <div className="col-md-6">
                <input className="mb-2 modern-input"
                  name="field_name"
                  label="Field Name (variable name)"
                  value={modalFieldForm.field_name}
                  onChange={handleModalFieldChange}
                  placeholder="e.g., customer_name"
                />
                <input className="mb-2 modern-input"
                  name="field_label"
                  label="Field Label (display text)"
                  value={modalFieldForm.field_label}
                  onChange={handleModalFieldChange}
                  placeholder="e.g., Customer Name"
                />
                <select className="mb-2 modern-select"
                  name="field_type"
                  label="Field Type"
                  value={modalFieldForm.field_type}
                  onChange={handleModalFieldChange}
                >
                  <option value="text">Text Input</option>
                  <option value="textarea">Text Area</option>
                  <option value="select">Dropdown</option>
                  <option value="radio">Radio Buttons</option>
                  <option value="checkbox">Checkboxes</option>
                  <option value="number">Number Input</option>
                  <option value="date">Date Picker</option>
                  <option value="email">Email Input</option>
                  <option value="tel">Phone Input</option>
                </select>
                <input className="mb-2 modern-input"
                  name="placeholder"
                  label="Placeholder Text"
                  value={modalFieldForm.placeholder}
                  onChange={handleModalFieldChange}
                  placeholder="Enter placeholder text"
                />
              </div>
              <div className="col-md-6">
                {(modalFieldForm.field_type === 'select' || 
                  modalFieldForm.field_type === 'radio' || 
                  modalFieldForm.field_type === 'checkbox') && (
                  <textarea className="mb-2 modern-textarea"
                    name="field_options"
                    label="Options (separated by |)"
                    value={modalFieldForm.field_options}
                    onChange={handleModalFieldChange}
                    placeholder="Option 1|Option 2|Option 3"
                    rows={3}
                  />
                )}
                <input className="mb-2 modern-input"
                  name="validation"
                  label="Validation Rules"
                  value={modalFieldForm.validation}
                  onChange={handleModalFieldChange}
                  placeholder="e.g., min:3,max:50"
                />
                <input className="mb-2 modern-input"
                  name="order"
                  label="Display Order"
                  type="number"
                  value={modalFieldForm.order}
                  onChange={handleModalFieldChange}
                />
                <input className="mb-2 modern-input"
                  name="role_restriction"
                  label="Role Restriction (optional)"
                  value={modalFieldForm.role_restriction}
                  onChange={handleModalFieldChange}
                  placeholder="sales_agent,telesales"
                />
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <CFormCheck
                  className="mb-2"
                  name="is_required"
                  label="Required Field"
                  checked={modalFieldForm.is_required}
                  onChange={handleModalFieldChange}
                />
              </div>
              <div className="col-md-6">
                <CFormCheck
                  className="mb-2"
                  name="is_readonly"
                  label="Readonly Field"
                  checked={modalFieldForm.is_readonly}
                  onChange={handleModalFieldChange}
                />
              </div>
            </div>
          </div>
          <div className="modern-modal-footer">
            <div className="d-flex gap-2">
              <button className="modern-btn modern-btn-secondary"  onClick={closeModalEditor}>
                Cancel
              </button>
              <button className="modern-btn modern-btn-primary"  onClick={handleModalFieldSave}>
                {modalEditorType === 'create' ? 'Add' : 'Save'}
              </button>
            </div>
          </div>
        </CModal>

        {/* Delete Confirmation Modals */}
        <CModal visible={showUserDeleteConfirm} onClose={() => setShowUserDeleteConfirm(false)}>
          <div className="modern-modal-header">Confirm Delete User</div>
          <div className="modern-modal-body">Are you sure you want to delete this user?</div>
          <div className="modern-modal-footer">
            <div className="d-flex gap-2">
              <button className="modern-btn modern-btn-secondary"  onClick={() => setShowUserDeleteConfirm(false)}>
                Cancel
              </button>
              <button className="modern-btn modern-btn-danger"  onClick={confirmUserDelete}>
                Delete
              </button>
            </div>
          </div>
        </CModal>

        <CModal visible={showTargetDeleteConfirm} onClose={() => setShowTargetDeleteConfirm(false)}>
          <div className="modern-modal-header">Confirm Delete Target</div>
          <div className="modern-modal-body">Are you sure you want to delete this target?</div>
          <div className="modern-modal-footer">
            <div className="d-flex gap-2">
              <button className="modern-btn modern-btn-secondary"  onClick={() => setShowTargetDeleteConfirm(false)}>
                Cancel
              </button>
              <button className="modern-btn modern-btn-danger"  onClick={confirmTargetDelete}>
                Delete
              </button>
            </div>
          </div>
        </CModal>

        <CModal visible={showFieldDeleteConfirm} onClose={() => setShowFieldDeleteConfirm(false)}>
          <div className="modern-modal-header">Confirm Delete Field</div>
          <div className="modern-modal-body">Are you sure you want to delete this modal field?</div>
          <div className="modern-modal-footer">
            <div className="d-flex gap-2">
              <button className="modern-btn modern-btn-secondary"  onClick={() => setShowFieldDeleteConfirm(false)}>
                Cancel
              </button>
              <button className="modern-btn modern-btn-danger"  onClick={confirmFieldDelete}>
                Delete
              </button>
            </div>
          </div>
        </CModal>
      </div>
    </div>
  )
}

export default UserManagementModern
