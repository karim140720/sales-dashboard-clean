// src/components/ProtectedRoute.js
import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { hasPermission } from '../constants/permissions'

// Usage: <ProtectedRoute permissionKey="adminPanel"> <AdminPanel /> </ProtectedRoute>
const ProtectedRoute = ({ permissionKey, children }) => {
  const { user } = useAuth()
  if (!user || !hasPermission(user, permissionKey)) {
    // Redirect to login or unauthorized page
    return <Navigate to="/login" replace />
  }
  return children
}

export default ProtectedRoute
