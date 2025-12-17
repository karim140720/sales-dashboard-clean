/**
 * ModernButton - Unified Button Component
 * Provides consistent button styling across the application
 */
import React from 'react'
import { CButton } from '@coreui/react'
import PropTypes from 'prop-types'

const ModernButton = ({ 
  children, 
  variant = 'primary',
  className = '',
  ...props 
}) => {
  const variantClass = `modern-btn-${variant}`
  
  return (
    <CButton 
      className={`modern-btn ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </CButton>
  )
}

ModernButton.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'info', 'warning']),
  className: PropTypes.string,
}

export default ModernButton

