import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilX, cilWarning, cilCheckCircle, cilInfo } from '@coreui/icons'
import './ErrorModal.css'

const ErrorModal = ({ isOpen, type = 'error', title, message, onClose }) => {
  if (!isOpen) return null

  const iconMap = {
    error: cilWarning,
    success: cilCheckCircle,
    info: cilInfo,
    warning: cilWarning,
  }

  const colorMap = {
    error: '#ef4444',
    success: '#10b981',
    info: '#3b82f6',
    warning: '#f59e0b',
  }

  return (
    <div className="error-modal-overlay" onClick={onClose}>
      <div className="error-modal" onClick={(e) => e.stopPropagation()}>
        <button className="error-modal-close" onClick={onClose}>
          <CIcon icon={cilX} />
        </button>
        
        <div className="error-modal-icon-wrapper" style={{ '--icon-color': colorMap[type] }}>
          <div className="error-modal-icon">
            <CIcon icon={iconMap[type]} size="xl" />
          </div>
        </div>

        <h2 className="error-modal-title">{title}</h2>
        <p className="error-modal-message">{message}</p>

        <button 
          className="error-modal-btn" 
          style={{ '--btn-color': colorMap[type] }}
          onClick={onClose}
        >
          OK
        </button>
      </div>
    </div>
  )
}

export default ErrorModal

