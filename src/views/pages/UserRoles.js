import React from 'react'
import { USER_ROLES } from '../../context/AuthContext'
import { CCard, CCardBody, CCardHeader, CListGroup, CListGroupItem } from '@coreui/react'
import { PERMISSIONS, ROLE_PERMISSIONS } from '../../context/permissions'

const UserRoles = () => {
  return (
    <CCard>
      <CCardHeader>User Roles & Accesses</CCardHeader>
      <CCardBody>
        <h6>Available Roles:</h6>
        <CListGroup className="mb-3">
          {USER_ROLES.map((role) => (
            <CListGroupItem key={role}>{role}</CListGroupItem>
          ))}
        </CListGroup>
        <h6>Access Permissions by Role:</h6>
        <CListGroup>
          {Object.entries(ROLE_PERMISSIONS).map(([role, perms]) => (
            <CListGroupItem key={role}>
              <b>{role}</b>: {perms.map(p => Object.keys(PERMISSIONS).find(k => PERMISSIONS[k] === p)).join(', ')}
            </CListGroupItem>
          ))}
        </CListGroup>
      </CCardBody>
    </CCard>
  )
}

export default UserRoles
