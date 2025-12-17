/**
 * ModernCard - Unified Card Component
 * Provides consistent card styling across the application
 */
import React from 'react'
import { CCard, CCardBody, CCardHeader } from '@coreui/react'
import PropTypes from 'prop-types'

const ModernCard = ({ 
  children, 
  header, 
  headerStyle,
  bodyStyle,
  className = '',
  hover = true,
  ...props 
}) => {
  return (
    <CCard 
      className={`modern-card ${hover ? 'modern-card-hover' : ''} ${className}`}
      {...props}
    >
      {header && (
        <CCardHeader className="modern-card-header" style={headerStyle}>
          {header}
        </CCardHeader>
      )}
      <CCardBody className="modern-card-body" style={bodyStyle}>
        {children}
      </CCardBody>
    </CCard>
  )
}

ModernCard.propTypes = {
  children: PropTypes.node.isRequired,
  header: PropTypes.node,
  headerStyle: PropTypes.object,
  bodyStyle: PropTypes.object,
  className: PropTypes.string,
  hover: PropTypes.bool,
}

export default ModernCard

