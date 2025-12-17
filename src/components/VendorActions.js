import React, { useState } from 'react'
import {
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormSelect,
  CFormLabel,
  CAlert,
  CSpinner
} from '@coreui/react'
import {
  FaEdit,
  FaBan,
  FaCheck,
  FaExclamationTriangle,
  FaDownload,
  FaTrash
} from 'react-icons/fa'

const VendorActions = ({
  selectedVendors,
  onStatusChange,
  onBulkEdit,
  onExport,
  onDelete,
  loading = false
}) => {
  const [statusModalVisible, setStatusModalVisible] = useState(false)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [confirmAction, setConfirmAction] = useState('')

  const handleStatusChange = () => {
    if (onStatusChange && newStatus) {
      onStatusChange(selectedVendors, newStatus)
      setStatusModalVisible(false)
      setNewStatus('')
    }
  }

  const handleBulkEdit = () => {
    if (onBulkEdit) {
      onBulkEdit(selectedVendors)
      setEditModalVisible(false)
    }
  }

  const handleDelete = () => {
    if (onDelete) {
      onDelete(selectedVendors)
      setDeleteModalVisible(false)
      setConfirmAction('')
    }
  }

  const handleExport = () => {
    if (onExport) {
      onExport(selectedVendors)
    }
  }

  if (selectedVendors.length === 0) {
    return null
  }

  const getStatusOptions = () => [
    { value: 'A', label: 'Active' },
    { value: 'D', label: 'Disabled' },
    { value: 'N', label: 'New' }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'A': return 'success'
      case 'D': return 'danger'
      case 'N': return 'warning'
      default: return 'secondary'
    }
  }

  return (
    <>
      <div className="vendor-bulk-actions">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <strong className="selected-count">
              {selectedVendors.length} vendor{selectedVendors.length !== 1 ? 's' : ''} selected
            </strong>
          </div>
          <div className="bulk-buttons">
            <CButton
              color="outline-info"
              size="sm"
              onClick={handleExport}
              disabled={loading}
            >
              <FaDownload className="me-1" />
              Export
            </CButton>

            <CButton
              color="outline-warning"
              size="sm"
              onClick={() => setEditModalVisible(true)}
              disabled={loading}
            >
              <FaEdit className="me-1" />
              Bulk Edit
            </CButton>

            <CButton
              color="outline-success"
              size="sm"
              onClick={() => {
                setNewStatus('A')
                setStatusModalVisible(true)
              }}
              disabled={loading}
            >
              <FaCheck className="me-1" />
              Activate
            </CButton>

            <CButton
              color="outline-danger"
              size="sm"
              onClick={() => {
                setNewStatus('D')
                setStatusModalVisible(true)
              }}
              disabled={loading}
            >
              <FaBan className="me-1" />
              Disable
            </CButton>

            <CButton
              color="outline-danger"
              size="sm"
              onClick={() => setDeleteModalVisible(true)}
              disabled={loading}
            >
              <FaTrash className="me-1" />
              Delete
            </CButton>
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          {selectedVendors.map(vendorId => (
            <span key={vendorId} className={`badge bg-${getStatusColor('A')} me-1`}>
              {vendorId}
            </span>
          ))}
        </div>
      </div>

      {/* Status Change Modal */}
      <CModal visible={statusModalVisible} onClose={() => setStatusModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>
            <FaExclamationTriangle className="me-2 text-warning" />
            Change Vendor Status
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CAlert color="warning">
            You are about to change the status of {selectedVendors.length} vendor{selectedVendors.length !== 1 ? 's' : ''} to{' '}
            <strong>{getStatusOptions().find(opt => opt.value === newStatus)?.label}</strong>.
          </CAlert>

          <div className="mb-3">
            <CFormLabel htmlFor="statusSelect">New Status</CFormLabel>
            <CFormSelect
              id="statusSelect"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
            >
              {getStatusOptions().map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </CFormSelect>
          </div>

          <p className="text-muted small">
            {newStatus === 'A' && 'Active vendors can receive orders and appear in the marketplace.'}
            {newStatus === 'D' && 'Disabled vendors cannot receive orders and are hidden from the marketplace.'}
            {newStatus === 'N' && 'New vendors are pending review and activation.'}
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setStatusModalVisible(false)}>
            Cancel
          </CButton>
          <CButton
            color={newStatus === 'D' ? 'danger' : 'success'}
            onClick={handleStatusChange}
            disabled={!newStatus || loading}
          >
            {loading ? (
              <>
                <CSpinner size="sm" className="me-1" />
                Updating...
              </>
            ) : (
              `Set to ${getStatusOptions().find(opt => opt.value === newStatus)?.label}`
            )}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Bulk Edit Modal */}
      <CModal visible={editModalVisible} onClose={() => setEditModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>
            <FaEdit className="me-2 text-primary" />
            Bulk Edit Vendors
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CAlert color="info">
            You are about to edit {selectedVendors.length} vendor{selectedVendors.length !== 1 ? 's' : ''}.
            This action will open the bulk edit interface.
          </CAlert>

          <p className="text-muted small">
            The bulk edit feature allows you to update common fields across multiple vendors simultaneously.
            This includes contact information, business settings, and operational parameters.
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setEditModalVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleBulkEdit} disabled={loading}>
            {loading ? (
              <>
                <CSpinner size="sm" className="me-1" />
                Opening...
              </>
            ) : (
              'Open Bulk Editor'
            )}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete Confirmation Modal */}
      <CModal visible={deleteModalVisible} onClose={() => setDeleteModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>
            <FaExclamationTriangle className="me-2 text-danger" />
            Delete Vendors
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CAlert color="danger">
            <strong>Warning:</strong> You are about to permanently delete{' '}
            {selectedVendors.length} vendor{selectedVendors.length !== 1 ? 's' : ''}.
            This action cannot be undone.
          </CAlert>

          <div className="mb-3">
            <CFormLabel htmlFor="confirmInput">Type "DELETE" to confirm</CFormLabel>
            <input
              type="text"
              className="form-control"
              id="confirmInput"
              value={confirmAction}
              onChange={(e) => setConfirmAction(e.target.value)}
              placeholder="Type DELETE to confirm"
            />
          </div>

          <p className="text-muted small">
            This will permanently remove the selected vendors from the system.
            All associated data, including orders, documents, and history will be lost.
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => {
            setDeleteModalVisible(false)
            setConfirmAction('')
          }}>
            Cancel
          </CButton>
          <CButton
            color="danger"
            onClick={handleDelete}
            disabled={confirmAction !== 'DELETE' || loading}
          >
            {loading ? (
              <>
                <CSpinner size="sm" className="me-1" />
                Deleting...
              </>
            ) : (
              'Delete Permanently'
            )}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default VendorActions
