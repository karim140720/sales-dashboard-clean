// src/constants/permissions.js

// Define all roles
export const ROLES = {
  ADMIN: 'admin',
  SUPERVISOR: 'supervisor',
  MANAGER: 'manager',
  SALES_AGENT: 'sales_agent',
  HR: 'hr',
}

// Define all actions/pages/components and which roles can access them
export const PERMISSIONS = {
  // Pages
  dashboard: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.MANAGER, ROLES.SALES_AGENT],
  adminPanel: [ROLES.ADMIN],
  userManagement: [ROLES.ADMIN],
  auditLog: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.MANAGER],
  customerProfile: [ROLES.ADMIN, ROLES.MANAGER, ROLES.SUPERVISOR],
  routingMap: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.MANAGER, ROLES.SALES_AGENT],
  overview: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.MANAGER, ROLES.SALES_AGENT],
  // Actions
  createUser: [ROLES.ADMIN],
  editUser: [ROLES.ADMIN],
  deleteUser: [ROLES.ADMIN],
  viewReports: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.MANAGER, ROLES.SALES_AGENT, ROLES.HR],
  exportData: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.HR],
  // Buttons/components
  approveButton: [ROLES.ADMIN, ROLES.SUPERVISOR],
  deleteButton: [ROLES.ADMIN],
  // ...add more as needed
}

// Utility to check if a user has permission for a given action/page
export function hasPermission(user, permissionKey) {
  if (!user || !user.role) return false
  const allowedRoles = PERMISSIONS[permissionKey]
  if (!allowedRoles) return false
  return allowedRoles.includes(user.role)
}
