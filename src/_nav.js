import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBell,
  cilCalculator,
  cilChartPie,
  cilCursor,
  cilPin,
  cilDescription,
  cilDrop,
  cilExternalLink,
  cilNotes,
  cilPencil,
  cilPuzzle,
  cilSpeedometer,
  cilStar,
  cilSpreadsheet,
  cilInfo,
  cilBuilding,
  cilPeople,
  cilCode,
  cilTask,
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'
const _nav = [
  {
    component: CNavItem,
    name: 'Overview',
    to: '/overview',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    permissionKey: 'overview',
  },
  {
    component: CNavItem,
    name: 'Customer Check-in',
    to: '/customers',
    icon: <CIcon icon={cilPin} customClassName="nav-icon" />,
  },
  // {
  //   component: CNavItem,
  //   name: 'Customers THV',
  //   to: '/customers2',
  //   icon: <CIcon icon={cilPin} customClassName="nav-icon" />,
  // },  
  {
    component: CNavItem,
    name: 'Customer Management',
    to: '/customer-management',
    icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
  },
  // {
  //   component: CNavItem,
  //   name: 'Customer Management 2',
  //   to: '/customer-management2',
  //   icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
  // },
  {
    component: CNavItem,
    name: 'User Management',
    to: '/user-management',
    icon: <CIcon icon={cilPencil} customClassName="nav-icon" />,
    permissionKey: 'userManagement', // Custom property for filtering
  },
  {
    component: CNavItem,
    name: 'Visit Scheduler',
    to: '/visit-scheduler',
    icon: <CIcon icon={cilDescription} customClassName="nav-icon" />, // use existing icon
    permissionKey: 'visitScheduler',
  },
  {
    component: CNavItem,
    name: 'Plan Routing Assignment',
    to: '/map',
    icon: <CIcon icon={cilCursor} customClassName="nav-icon" />, // Changed to map marker icon
    permissionKey: 'routingMap',
  },
  {
    component: CNavItem,
    name: 'Orders',
    to: '/orders',
    icon: <CIcon icon={cilSpreadsheet} customClassName="nav-icon" />,
  },
  { component: CNavItem,
    name: 'Performance',
    to: '/performance',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Audit Log',
    to: '/audit-log',
    icon: <CIcon icon={cilNotes} customClassName="nav-icon" />,
    permissionKey: 'auditLog',
  },

  {
    component: CNavItem,
    name: 'Vendors',
    to: '/vendors',
    icon: <CIcon icon={cilBuilding} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Notification Center',
    to: '/notification-center',
    icon: <CIcon icon={cilBell} customClassName="nav-icon" />,
    permissionKey: 'sendNotifications', // Admin only
  },
  {
    component: CNavItem,
    name: 'Rep Routes',
    to: '/rep-routes',
    icon: <CIcon icon={cilPin} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Rep Routes Premium',
    to: '/rep-routes-premium',
    icon: <CIcon icon={cilPin} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Quotations',
    to: '/quotation-generator',
    icon: <CIcon icon={cilNotes} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Task Management',
    to: '/tasks',
    icon: <CIcon icon={cilTask} customClassName="nav-icon" />,
  },
  // {
  //   component: CNavItem,
  //   name: 'Team View',
  //   to: '/tasks?view=team',
  //   icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
  // },
  {
    component: CNavItem,
    name: 'Help Center',
    to: '/help-center',
    icon: <CIcon icon={cilInfo} customClassName="nav-icon" />,
  },
  // {
  //   component: CNavItem,
  //   name: 'User Roles Management',
  //   to: '/user-roles-management',
  //   icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
  //   permissionKey: 'roleManagement',
  // },  
  {
    component: CNavItem,
    name: 'Smart Recommendations',
    to: '/smart-recommendations',
    icon: <CIcon icon={cilCode} customClassName="nav-icon" />,
  },
]

export default _nav
