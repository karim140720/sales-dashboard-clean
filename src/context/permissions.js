export const PERMISSIONS = {
  VIEW_DASHBOARD: 'view_dashboard',
  EDIT_SALES: 'edit_sales',
  GENERATE_REPORTS: 'generate_reports',
  USER_MANAGEMENT: 'user_management',
  VIEW_AUDIT_LOGS: 'view_audit_logs',
  SEND_NOTIFICATIONS: 'send_notifications',
  VIEW_NOTIFICATIONS: 'view_notifications',
  
  // Navigation permission keys
  OVERVIEW: 'overview',
  USER_MANAGEMENT_NAV: 'userManagement',
  ROUTING_MAP: 'routingMap',
  AUDIT_LOG: 'auditLog',
  USER_ROLES: 'userRoles',
  SEND_NOTIFICATIONS_NAV: 'sendNotifications',
  // ...add other permissions as needed
};

// Define all permissions for each user type
const ADMIN_PERMISSIONS = [
  PERMISSIONS.VIEW_DASHBOARD,
  PERMISSIONS.EDIT_SALES,
  PERMISSIONS.GENERATE_REPORTS,
  PERMISSIONS.USER_MANAGEMENT,
  PERMISSIONS.VIEW_AUDIT_LOGS,
  PERMISSIONS.SEND_NOTIFICATIONS,
  PERMISSIONS.VIEW_NOTIFICATIONS,
  
  // Navigation permissions
  PERMISSIONS.OVERVIEW,
  PERMISSIONS.USER_MANAGEMENT_NAV,
  PERMISSIONS.ROUTING_MAP,
  PERMISSIONS.AUDIT_LOG,
  PERMISSIONS.USER_ROLES,
  PERMISSIONS.SEND_NOTIFICATIONS_NAV,
  // Add more admin permissions here as needed
];

const SUPERVISOR_MANAGER_PERMISSIONS = [
  PERMISSIONS.VIEW_DASHBOARD,
  PERMISSIONS.EDIT_SALES,
  PERMISSIONS.GENERATE_REPORTS,
  PERMISSIONS.VIEW_NOTIFICATIONS,
  
  // Navigation permissions
  PERMISSIONS.OVERVIEW,
  PERMISSIONS.ROUTING_MAP,
  PERMISSIONS.AUDIT_LOG,
  // Add more shared supervisor/manager permissions here as needed
];

const SALES_AGENT_PERMISSIONS = [
  PERMISSIONS.VIEW_DASHBOARD,
  PERMISSIONS.VIEW_NOTIFICATIONS,
  
  // Navigation permissions
  PERMISSIONS.OVERVIEW,
  // Add more sales agent permissions here as needed
];

const TELESALES_PERMISSIONS = [
  PERMISSIONS.VIEW_DASHBOARD,
  PERMISSIONS.VIEW_NOTIFICATIONS,
  
  // Navigation permissions
  PERMISSIONS.OVERVIEW,
  // Add more telesales permissions here as needed
];

// Map each role to its permissions
export const ROLE_PERMISSIONS = {
  admin: ADMIN_PERMISSIONS,
  supervisor: SUPERVISOR_MANAGER_PERMISSIONS,
  manager: SUPERVISOR_MANAGER_PERMISSIONS,
  sales_agent: SALES_AGENT_PERMISSIONS,
  telesales: TELESALES_PERMISSIONS,
};

export function hasPermission(role, permission) {
  return ROLE_PERMISSIONS[role]?.includes(permission);
}
