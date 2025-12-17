import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilX, cilWarning } from '@coreui/icons'
import './ConfirmModal.css'

const ConfirmModal = ({ isOpen, title, message, confirmText = 'Confirm', cancelText = 'Cancel', onConfirm, onCancel, isDangerous = false }) => {
  if (!isOpen) return null

  return (
    <div className="confirm-modal-overlay" onClick={onCancel}>
      <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
        <button className="confirm-modal-close" onClick={onCancel}>
          <CIcon icon={cilX} />
        </button>
        
        <div className="confirm-modal-icon-wrapper" style={{ '--icon-color': isDangerous ? '#ef4444' : '#f59e0b' }}>
          <div className="confirm-modal-icon">
            <CIcon icon={cilWarning} size="xl" />
          </div>
        </div>

        <h2 className="confirm-modal-title">{title}</h2>
        <p className="confirm-modal-message">{message}</p>

        <div className="confirm-modal-actions">
          <button 
            className="confirm-modal-btn secondary" 
            onClick={onCancel}
          >
            {cancelText}
          </button>
          <button 
            className={`confirm-modal-btn ${isDangerous ? 'danger' : 'primary'}`}
            style={{ '--btn-color': isDangerous ? '#ef4444' : '#634e9b' }}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal

