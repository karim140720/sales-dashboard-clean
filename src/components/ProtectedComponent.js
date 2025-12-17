// src/components/ProtectedComponent.js
import React from 'react'
import { useAuth } from '../context/AuthContext'
import { hasPermission } from '../constants/permissions'

// Usage: <ProtectedComponent permissionKey="deleteButton"> <button>Delete</button> </ProtectedComponent>
const ProtectedComponent = ({ permissionKey, children }) => {
  const { user } = useAuth()
  if (!user || !hasPermission(user, permissionKey)) {
    return null
  }
  return children
}

export default ProtectedComponent
