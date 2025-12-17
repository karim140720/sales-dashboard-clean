/**
 * ModernBadge - Unified Badge Component
 * Provides consistent badge styling across the application
 */
import React from 'react'
import { CBadge } from '@coreui/react'
import PropTypes from 'prop-types'

const ModernBadge = ({ 
  children, 
  color = 'primary',
  className = '',
  ...props 
}) => {
  const colorClass = `modern-badge-${color}`
  
  return (
    <CBadge 
      className={`modern-badge ${colorClass} ${className}`}
      {...props}
    >
      {children}
    </CBadge>
  )
}

ModernBadge.propTypes = {
  children: PropTypes.node.isRequired,
  color: PropTypes.oneOf(['primary', 'success', 'danger', 'warning', 'info', 'secondary']),
  className: PropTypes.string,
}

export default ModernBadge

