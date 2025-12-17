import React, { useState, useEffect } from 'react';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CButton,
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
  CForm,
  CFormLabel,
  CFormInput,
  CFormSelect,
  CFormTextarea,
  CAlert,
  CSpinner,
  CInputGroup,
  CInputGroupText,
  CFormCheck,
  CButtonGroup
} from '@coreui/react';
import {
  FaUserShield,
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
  FaSave,
  FaTimes,
  FaEye,
  FaCog
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { logAdminAction, logError } from '../../utils/audit';
import '../../styles/modern-page.css'; // Modern styling

const UserRolesManagementModern = () => {
  const { user } = useAuth();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [formData, setFormData] = useState({
    role_name: '',
    role_description: '',
    permissions: [],
    is_active: true,
    priority_level: 1
  });

  // Available permissions
  const availablePermissions = [
    { id: 'user_management', name: 'User Management', category: 'Administration' },
    { id: 'audit_log', name: 'Audit Log Access', category: 'Administration' },
    { id: 'dashboard_access', name: 'Dashboard Access', category: 'Core' },
    { id: 'customer_management', name: 'Customer Management', category: 'CRM' },
    { id: 'vendor_management', name: 'Vendor Management', category: 'CRM' },
    { id: 'order_management', name: 'Order Management', category: 'Sales' },
    { id: 'visit_management', name: 'Visit Management', category: 'Sales' },
    { id: 'reporting', name: 'Reporting', category: 'Analytics' },
    { id: 'data_export', name: 'Data Export', category: 'Analytics' },
    { id: 'system_config', name: 'System Configuration', category: 'Administration' },
    { id: 'notification_send', name: 'Send Notifications', category: 'Communication' },
    { id: 'role_management', name: 'Role Management', category: 'Administration' }
  ];

  // Priority levels
  const priorityLevels = [
    { value: 1, label: 'Low' },
    { value: 2, label: 'Medium' },
    { value: 3, label: 'High' },
    { value: 4, label: 'Critical' }
  ];

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    setLoading(true);
    try {
      // Simulate API call - replace with actual API
      const mockRoles = [
        {
          id: 1,
          role_name: 'admin',
          role_description: 'Full system access with all permissions',
          permissions: availablePermissions.map(p => p.id),
          is_active: true,
          priority_level: 4,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          user_count: 2
        },
        {
          id: 2,
          role_name: 'manager',
          role_description: 'Management access with reporting and user oversight',
          permissions: ['dashboard_access', 'customer_management', 'vendor_management', 'order_management', 'visit_management', 'reporting', 'data_export'],
          is_active: true,
          priority_level: 3,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          user_count: 5
        },
        {
          id: 3,
          role_name: 'sales_agent',
          role_description: 'Sales agent with customer and visit management',
          permissions: ['dashboard_access', 'customer_management', 'visit_management', 'order_management'],
          is_active: true,
          priority_level: 2,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          user_count: 15
        },
        {
          id: 4,
          role_name: 'telesales',
          role_description: 'Telephone sales with limited access',
          permissions: ['dashboard_access', 'customer_management', 'order_management'],
          is_active: true,
          priority_level: 1,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          user_count: 8
        }
      ];
      
      setRoles(mockRoles);
      
      // Log the action
      await logAdminAction(user.username, 'ROLES_VIEWED', {
        action_type: 'VIEW_ROLES',
        target_resource: 'ROLE_MANAGEMENT',
        details: 'Viewed all user roles'
      });
      
    } catch (error) {
      setError('Failed to load roles: ' + error.message);
      console.error('Error loading roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = () => {
    setModalMode('create');
    setSelectedRole(null);
    setFormData({
      role_name: '',
      role_description: '',
      permissions: [],
      is_active: true,
      priority_level: 1
    });
    setShowModal(true);
  };

  const handleEditRole = (role) => {
    setModalMode('edit');
    setSelectedRole(role);
    setFormData({
      role_name: role.role_name,
      role_description: role.role_description,
      permissions: role.permissions || [],
      is_active: role.is_active,
      priority_level: role.priority_level
    });
    setShowModal(true);
  };

  const handleViewRole = (role) => {
    setModalMode('view');
    setSelectedRole(role);
    setFormData({
      role_name: role.role_name,
      role_description: role.role_description,
      permissions: role.permissions || [],
      is_active: role.is_active,
      priority_level: role.priority_level
    });
    setShowModal(true);
  };

  const handleDeleteRole = async (role) => {
    if (window.confirm(`Are you sure you want to delete the role "${role.role_name}"? This action cannot be undone.`)) {
      try {
        setLoading(true);
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setRoles(prev => prev.filter(r => r.id !== role.id));
        setSuccess(`Role "${role.role_name}" deleted successfully`);
        
        // Log the action
        await logAdminAction(user.username, 'ROLE_DELETED', {
          action_type: 'DELETE_ROLE',
          target_resource: 'ROLE_MANAGEMENT',
          target_role: role.role_name,
          details: `Deleted role: ${role.role_name}`
        });
        
      } catch (error) {
        setError('Failed to delete role: ' + error.message);
        console.error('Error deleting role:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSaveRole = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Validate form
      if (!formData.role_name.trim()) {
        setError('Role name is required');
        return;
      }
      
      if (formData.permissions.length === 0) {
        setError('At least one permission must be selected');
        return;
      }
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const roleData = {
        ...formData,
        id: modalMode === 'edit' ? selectedRole.id : Date.now(),
        created_at: modalMode === 'create' ? new Date().toISOString() : selectedRole.created_at,
        updated_at: new Date().toISOString(),
        user_count: modalMode === 'edit' ? selectedRole.user_count : 0
      };
      
      if (modalMode === 'create') {
        setRoles(prev => [...prev, roleData]);
        setSuccess(`Role "${formData.role_name}" created successfully`);
        
        await logAdminAction(user.username, 'ROLE_CREATED', {
          action_type: 'CREATE_ROLE',
          target_resource: 'ROLE_MANAGEMENT',
          target_role: formData.role_name,
          details: `Created new role: ${formData.role_name}`
        });
      } else {
        setRoles(prev => prev.map(r => r.id === selectedRole.id ? roleData : r));
        setSuccess(`Role "${formData.role_name}" updated successfully`);
        
        await logAdminAction(user.username, 'ROLE_UPDATED', {
          action_type: 'UPDATE_ROLE',
          target_resource: 'ROLE_MANAGEMENT',
          target_role: formData.role_name,
          details: `Updated role: ${formData.role_name}`
        });
      }
      
      setShowModal(false);
      
    } catch (error) {
      setError('Failed to save role: ' + error.message);
      console.error('Error saving role:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (permissionId, checked) => {
    setFormData(prev => ({
      ...prev,
      permissions: checked
        ? [...prev.permissions, permissionId]
        : prev.permissions.filter(p => p !== permissionId)
    }));
  };

  const filteredRoles = roles.filter(role =>
    role.role_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    role.role_description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPermissionName = (permissionId) => {
    const permission = availablePermissions.find(p => p.id === permissionId);
    return permission ? permission.name : permissionId;
  };

  const getPermissionCategory = (permissionId) => {
    const permission = availablePermissions.find(p => p.id === permissionId);
    return permission ? permission.category : 'Other';
  };

  const groupedPermissions = availablePermissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = [];
    }
    acc[permission.category].push(permission);
    return acc;
  }, {});

  return (
    <div className="user-roles-management">
      <div className="mb-4">
        <h4 className="mb-3">User Roles Management</h4>
        <p className="text-muted">Manage user roles, permissions, and access levels</p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="modern-alert modern-alert-danger mb-3" onClose={() => setError('')}>
          {error}
        </div>
      )}
      {success && (
        <div className="modern-alert modern-alert-success mb-3" onClose={() => setSuccess('')}>
          {success}
        </div>
      )}

      {/* Search and Actions */}
      <div className="mb-4 modern-card">
        <div className="modern-card"Body>
          <CRow className="align-items-center">
            <CCol md={6}>
              <CInputGroup>
                <CInputGroupText>
                  <FaSearch />
                </CInputGroupText>
                <CFormInput
                  placeholder="Search roles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </CInputGroup>
            </CCol>
            <CCol md={6} className="text-end">
              <button className="modern-btn modern-btn-primary" 
                onClick={handleCreateRole}
                disabled={loading}
              >
                <FaPlus className="me-2" />
                Create Role
              </button>
            </CCol>
          </CRow>
        </div>
      </div>

      {/* Roles Table */}
      <div className="modern-card">
        <div className="modern-card"Header>
          <h6 className="mb-0">User Roles ({filteredRoles.length})</h6>
        </div>
        <div className="modern-card"Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="modern-spinner"></div>
              <p className="mt-2 text-muted">Loading roles...</p>
            </div>
          ) : (
            <CTable hover responsive>
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Role Name</CTableHeaderCell>
                  <CTableHeaderCell>Description</CTableHeaderCell>
                  <CTableHeaderCell>Permissions</CTableHeaderCell>
                  <CTableHeaderCell>Priority</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell>Users</CTableHeaderCell>
                  <CTableHeaderCell>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {filteredRoles.map((role) => (
                  <CTableRow key={role.id}>
                    <CTableDataCell>
                      <div className="d-flex align-items-center">
                        <FaUserShield className="me-2 text-primary" />
                        <strong>{role.role_name}</strong>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div className="text-truncate" style={{ maxWidth: '200px' }}>
                        {role.role_description}
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <div className="d-flex flex-wrap gap-1">
                        {role.permissions.slice(0, 3).map(permission => (
                          <span className="modern-badge" key={permission} color="info" size="sm">
                            {getPermissionName(permission)}
                          </span>
                        ))}
                        {role.permissions.length > 3 && (
                          <span className="modern-badge" color="secondary" size="sm">
                            +{role.permissions.length - 3} more
                          </span>
                        )}
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <span className="modern-badge"
                        color={
                          role.priority_level === 4 ? 'danger' :
                          role.priority_level === 3 ? 'warning' :
                          role.priority_level === 2 ? 'info' : 'secondary'
                        }
                      >
                        {priorityLevels.find(p => p.value === role.priority_level)?.label}
                      </span>
                    </CTableDataCell>
                    <CTableDataCell>
                      <span className="modern-badge" color={role.is_active ? 'success' : 'danger'}>
                        {role.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </CTableDataCell>
                    <CTableDataCell>
                      <span className="fw-bold">{role.user_count}</span>
                    </CTableDataCell>
                    <CTableDataCell>
                      <CButtonGroup size="sm">
                        <button className="modern-btn modern-btn-primary" 
                          variant="outline"
                          onClick={() => handleViewRole(role)}
                        >
                          <FaEye />
                        </button>
                        <button className="modern-btn" color="warning"
                          variant="outline"
                          onClick={() => handleEditRole(role)}
                        >
                          <FaEdit />
                        </button>
                        <button className="modern-btn modern-btn-danger" 
                          variant="outline"
                          onClick={() => handleDeleteRole(role)}
                          disabled={role.user_count > 0}
                        >
                          <FaTrash />
                        </button>
                      </CButtonGroup>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          )}
        </div>
      </div>

      {/* Role Modal */}
      <CModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        size="lg"
      >
        <div className="modern-modal-header">
          <h5 className="modern-modal-title">
            {modalMode === 'create' ? 'Create New Role' :
             modalMode === 'edit' ? 'Edit Role' : 'View Role'}
          </h5>
        </div>
        <div className="modern-modal-body">
          <CForm>
            <CRow className="mb-3">
              <CCol md={6}>
                <CFormLabel htmlFor="role_name">Role Name *</CFormLabel>
                <CFormInput
                  id="role_name"
                  value={formData.role_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, role_name: e.target.value }))}
                  disabled={modalMode === 'view'}
                  placeholder="Enter role name"
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="priority_level">Priority Level</CFormLabel>
                <select className="modern-select" id="priority_level"
                  value={formData.priority_level}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority_level: parseInt(e.target.value) }))}
                  disabled={modalMode === 'view'}
                >
                  {priorityLevels.map(level => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </CCol>
            </CRow>

            <div className="mb-3">
              <CFormLabel htmlFor="role_description">Description</CFormLabel>
              <textarea className="modern-textarea" id="role_description"
                value={formData.role_description}
                onChange={(e) => setFormData(prev => ({ ...prev, role_description: e.target.value }))}
                disabled={modalMode === 'view'}
                placeholder="Enter role description"
                rows={3}
              />
            </div>

            <div className="mb-3">
              <CFormLabel>Permissions *</CFormLabel>
              <div className="border rounded p-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {Object.entries(groupedPermissions).map(([category, permissions]) => (
                  <div key={category} className="mb-3">
                    <h6 className="text-muted small mb-2">{category}</h6>
                    <div className="row">
                      {permissions.map(permission => (
                        <div key={permission.id} className="col-md-6 mb-2">
                          <CFormCheck
                            id={`permission_${permission.id}`}
                            label={permission.name}
                            checked={formData.permissions.includes(permission.id)}
                            onChange={(e) => handlePermissionChange(permission.id, e.target.checked)}
                            disabled={modalMode === 'view'}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <CFormCheck
                id="is_active"
                label="Active Role"
                checked={formData.is_active}
                onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                disabled={modalMode === 'view'}
              />
            </div>
          </CForm>
        </div>
        <div className="modern-modal-footer">
          <button className="modern-btn modern-btn-secondary" 
            onClick={() => setShowModal(false)}
          >
            {modalMode === 'view' ? 'Close' : 'Cancel'}
          </button>
          {modalMode !== 'view' && (
            <button className="modern-btn modern-btn-primary" 
              onClick={handleSaveRole}
              disabled={loading}
            >
              {loading ? (
                <>
                  <CSpinner size="sm" className="me-2" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave className="me-2" />
                  {modalMode === 'create' ? 'Create Role' : 'Update Role'}
                </>
              )}
            </button>
          )}
        </div>
      </CModal>
    </div>
  );
};

export default UserRolesManagementModern;
