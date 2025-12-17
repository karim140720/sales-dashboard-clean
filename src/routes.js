import React from 'react'
import ProtectedRoute from './components/ProtectedRoute'

const HelpCenter = React.lazy(() => import('./components/HelpCenter'))

// Help Pages
const GettingStartedGuide = React.lazy(() => import('./views/help/GettingStartedGuide'))
const UserInterfaceOverview = React.lazy(() => import('./views/help/UserInterfaceOverview'))
const SalesFundamentals = React.lazy(() => import('./views/help/SalesFundamentals'))
const BestPractices = React.lazy(() => import('./views/help/BestPractices'))
const FAQ = React.lazy(() => import('./views/help/FAQ'))
const Troubleshooting = React.lazy(() => import('./views/help/Troubleshooting'))
const CustomerPsychology = React.lazy(() => import('./views/help/CustomerPsychology'))
const ObjectionHandling = React.lazy(() => import('./views/help/ObjectionHandling'))
const VisitNewCustomer = React.lazy(() => import('./views/help/VisitNewCustomer'))
const PhoneEtiquette = React.lazy(() => import('./views/help/PhoneEtiquette'))
const CallStructure = React.lazy(() => import('./views/help/CallStructure'))
const LeadQualification = React.lazy(() => import('./views/help/LeadQualification'))
const OpeningScripts = React.lazy(() => import('./views/help/OpeningScripts'))
const ClosingTechniques = React.lazy(() => import('./views/help/ClosingTechniques'))
const FollowupTemplates = React.lazy(() => import('./views/help/FollowupTemplates'))
const RoleResponsibilities = React.lazy(() => import('./views/help/RoleResponsibilities'))
const KeyTasks = React.lazy(() => import('./views/help/KeyTasks'))
const PerformanceMetrics = React.lazy(() => import('./views/help/PerformanceMetrics'))
const QuickFixes = React.lazy(() => import('./views/help/QuickFixes'))

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Dailytasks = React.lazy(() => import('./views/dashboard/Dailytasks'))
const Customers = React.lazy(() => import('./views/pages/Customers'))
const Orders = React.lazy(() => import('./views/pages/Orders'))
const Colors = React.lazy(() => import('./views/theme/colors/Colors'))
const Typography = React.lazy(() => import('./views/theme/typography/Typography'))

// Base
const Accordion = React.lazy(() => import('./views/base/accordion/Accordion'))
const Breadcrumbs = React.lazy(() => import('./views/base/breadcrumbs/Breadcrumbs'))
const Cards = React.lazy(() => import('./views/base/cards/Cards'))
const Carousels = React.lazy(() => import('./views/base/carousels/Carousels'))
const Collapses = React.lazy(() => import('./views/base/collapses/Collapses'))
const ListGroups = React.lazy(() => import('./views/base/list-groups/ListGroups'))
const Navs = React.lazy(() => import('./views/base/navs/Navs'))
const Paginations = React.lazy(() => import('./views/base/paginations/Paginations'))
const Placeholders = React.lazy(() => import('./views/base/placeholders/Placeholders'))
const Popovers = React.lazy(() => import('./views/base/popovers/Popovers'))
const Progress = React.lazy(() => import('./views/base/progress/Progress'))
const Spinners = React.lazy(() => import('./views/base/spinners/Spinners'))
const Tabs = React.lazy(() => import('./views/base/tabs/Tabs'))
const Tables = React.lazy(() => import('./views/base/tables/Tables'))
const Tooltips = React.lazy(() => import('./views/base/tooltips/Tooltips'))

// Buttons
const Buttons = React.lazy(() => import('./views/buttons/buttons/Buttons'))
const ButtonGroups = React.lazy(() => import('./views/buttons/button-groups/ButtonGroups'))
const Dropdowns = React.lazy(() => import('./views/buttons/dropdowns/Dropdowns'))

//Forms
const ChecksRadios = React.lazy(() => import('./views/forms/checks-radios/ChecksRadios'))
const FloatingLabels = React.lazy(() => import('./views/forms/floating-labels/FloatingLabels'))
const FormControl = React.lazy(() => import('./views/forms/form-control/FormControl'))
const InputGroup = React.lazy(() => import('./views/forms/input-group/InputGroup'))
const Layout = React.lazy(() => import('./views/forms/layout/Layout'))
const Range = React.lazy(() => import('./views/forms/range/Range'))
const Select = React.lazy(() => import('./views/forms/select/Select'))
const Validation = React.lazy(() => import('./views/forms/validation/Validation'))
const CustomerForm = React.lazy(() => import('./views/forms/CustomerForm'))

const Charts = React.lazy(() => import('./views/charts/Charts'))

// Icons
const CoreUIIcons = React.lazy(() => import('./views/icons/coreui-icons/CoreUIIcons'))
const Flags = React.lazy(() => import('./views/icons/flags/Flags'))
const Brands = React.lazy(() => import('./views/icons/brands/Brands'))

// Notifications
const Alerts = React.lazy(() => import('./views/notifications/alerts/Alerts'))
const Badges = React.lazy(() => import('./views/notifications/badges/Badges'))
const Modals = React.lazy(() => import('./views/notifications/modals/Modals'))
const Toasts = React.lazy(() => import('./views/notifications/toasts/Toasts'))
const NotificationPage = React.lazy(() => import('./views/NotificationPage'))
const NotificationCenter = React.lazy(() => import('./views/pages/NotificationCenter'))
const NotificationTest = React.lazy(() => import('./views/pages/NotificationTest'))

const Widgets = React.lazy(() => import('./views/widgets/Widgets'))
const CustomerProfile = React.lazy(() => import('./views/pages/CustomerProfile'))
const UserManagement = React.lazy(() => import('./views/pages/UserManagement.js'))
const AuditLog = React.lazy(() => import('./views/AuditLog.js'))
const UserProfile = React.lazy(() => import('./views/pages/UserProfile.js'))
const UserProfilePage = React.lazy(() => import('./views/pages/UserProfilePage.js'))
const UserRoles = React.lazy(() => import('./views/pages/UserRoles'))
const UserRolesManagement = React.lazy(() => import('./views/pages/UserRolesManagement'))
const MapPage = React.lazy(() => import('./views/pages/MapPage'))
// const RepRoutesPage = React.lazy(() => import('./views/pages/RepRoutesPage'))
const RepRoutesPageClean = React.lazy(() => import('./views/pages/RepRoutesPageClean'))
const RepRoutesPagePremium = React.lazy(() => import('./views/pages/RepRoutesPremium'))
const CustomerEdit = React.lazy(() => import('./views/pages/CustomerEdit'))
const CustomerManagement = React.lazy(
  () => import('./views/pages/CustomerManagement/CustomerManagement'),
)
const CustomerManagement2 = React.lazy(
  () => import('./views/pages/CustomerManagement/CustomerManagement2'),
)
const Vendors = React.lazy(() => import('./views/pages/Vendors'))
const SmartRecommendationsDashboard = React.lazy(() => import('./views/pages/SmartRecommendationsDashboard.js'))
const VisitScheduler = React.lazy(() => import('./views/pages/VisitScheduler'))

const Overview = React.lazy(() => import('./views/overview/OverviewWithAccessControl'));
const Performance = React.lazy(() => import('./views/overview/Performance'));


const QuotationGenerator = React.lazy(() => import('./views/pages/QuotationGenerator'));
const TaskManagement = React.lazy(() => import('./features/tasks/components/TaskManagement'));
const UserDetailPage = React.lazy(() => import('./features/tasks/components/UserDetailPage'));

const routes = [
  { path: '/', exact: true, name: 'Home', element: Overview },

  // { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  // { path: '/dailytasks', name: 'Daily Tasks', element: Dailytasks },
  { path: '/theme', name: 'Theme', element: Colors, exact: true },
  { path: '/theme/colors', name: 'Colors', element: Colors },
  { path: '/theme/typography', name: 'Typography', element: Typography },
  { path: '/base', name: 'Base', element: Cards, exact: true },
  { path: '/base/accordion', name: 'Accordion', element: Accordion },
  { path: '/base/breadcrumbs', name: 'Breadcrumbs', element: Breadcrumbs },
  { path: '/base/cards', name: 'Cards', element: Cards },
  { path: '/base/carousels', name: 'Carousel', element: Carousels },
  { path: '/base/collapses', name: 'Collapse', element: Collapses },
  { path: '/base/list-groups', name: 'List Groups', element: ListGroups },
  { path: '/base/navs', name: 'Navs', element: Navs },
  { path: '/base/paginations', name: 'Paginations', element: Paginations },
  { path: '/base/placeholders', name: 'Placeholders', element: Placeholders },
  { path: '/base/popovers', name: 'Popovers', element: Popovers },
  { path: '/base/progress', name: 'Progress', element: Progress },
  { path: '/base/spinners', name: 'Spinners', element: Spinners },
  { path: '/base/tabs', name: 'Tabs', element: Tabs },
  { path: '/base/tables', name: 'Tables', element: Tables },
  { path: '/base/tooltips', name: 'Tooltips', element: Tooltips },
  { path: '/buttons', name: 'Buttons', element: Buttons, exact: true },
  { path: '/buttons/buttons', name: 'Buttons', element: Buttons },
  { path: '/buttons/dropdowns', name: 'Dropdowns', element: Dropdowns },
  { path: '/buttons/button-groups', name: 'Button Groups', element: ButtonGroups },
  { path: '/charts', name: 'Charts', element: Charts },
  { path: '/forms', name: 'Forms', element: FormControl, exact: true },
  { path: '/quotation-generator', name: 'Quotations', element: QuotationGenerator },
  { path: '/forms/form-control', name: 'Form Control', element: FormControl },
  { path: '/forms/select', name: 'Select', element: Select },
  { path: '/forms/checks-radios', name: 'Checks & Radios', element: ChecksRadios },
  { path: '/forms/range', name: 'Range', element: Range },
  { path: '/forms/input-group', name: 'Input Group', element: InputGroup },
  { path: '/forms/floating-labels', name: 'Floating Labels', element: FloatingLabels },
  { path: '/forms/layout', name: 'Layout', element: Layout },
  { path: '/forms/validation', name: 'Validation', element: Validation },
  { path: '/customer-form', name: 'Customer Form', element: CustomerForm },
  { path: '/icons', exact: true, name: 'Icons', element: CoreUIIcons },
  { path: '/icons/coreui-icons', name: 'CoreUI Icons', element: CoreUIIcons },
  { path: '/icons/flags', name: 'Flags', element: Flags },
  { path: '/icons/brands', name: 'Brands', element: Brands },
  { path: '/notifications', name: 'Notifications', element: Alerts, exact: true },
  { path: '/notifications/alerts', name: 'Alerts', element: Alerts },
  { path: '/notifications/badges', name: 'Badges', element: Badges },
  { path: '/notifications/modals', name: 'Modals', element: Modals },
  { path: '/notifications/toasts', name: 'Toasts', element: Toasts },
  { path: '/notifications/send', name: 'إرسال إشعار', element: NotificationPage },
  { path: '/notification-center', name: 'Notification Center', element: NotificationCenter },
  { path: '/notification-test', name: 'اختبار الإشعارات', element: NotificationTest },
  { path: '/widgets', name: 'Widgets', element: Widgets },
  { path: '/customers', name: 'Customers', element: Customers },
  { path: '/customers/:id', name: 'Customer Profile', element: CustomerProfile },
  { path: '/customer-edit/:id', name: 'Edit Customer', element: CustomerEdit },
  { path: '/customers/form/:customerId', name: 'Customer Form', element: CustomerForm },
  { path: '/user-management', name: 'User Management', element: UserManagement },
  { path: '/audit-log', name: 'Audit Log', element: AuditLog },
  { path: '/profile', name: 'My Profile', element: UserProfile },
  { path: '/profile-page', name: 'Profile Page', element: UserProfilePage },
  { path: '/user-roles', name: 'User Roles', element: UserRoles },
  { path: '/user-roles-management', name: 'User Roles Management', element: UserRolesManagement },
  { path: '/smart-recommendations', name: 'Smart Recommendations Dashboard', element: SmartRecommendationsDashboard },
  { path: '/visit-scheduler', name: 'Visit Scheduler', element: VisitScheduler },
  { path: '/map', name: 'Map', element: MapPage },
  // { path: '/rep-routes', name: 'Rep Routes', element: RepRoutesPage },
  { path: '/rep-routes-premium', name: 'Rep Routes Premium', element: RepRoutesPagePremium },
  { path: '/customer-management', name: 'Customer Management', element: CustomerManagement },
  { path: '/customer-management2', name: 'Customer Management 2', element: CustomerManagement2 },
  { path: '/vendors', name: 'Vendors', element: Vendors },
  { path: '/overview', name: 'Overview', element: Overview },
  { path: '/performance', name: 'Performance', element: Performance },
  { path: '/dashboard', name: 'Dashboard', element: Overview },
  { path: '/orders', name: 'Orders', element: Orders },
  { path: '/help-center', name: 'Help Center', element: HelpCenter },
  { path: '/tasks', name: 'Task Management', element: TaskManagement },
  { path: '/tasks/team/:userId', name: 'User Details', element: UserDetailPage },

  // Help Pages
  { path: '/help/getting-started', name: 'Getting Started Guide', element: GettingStartedGuide },
  { path: '/help/ui-overview', name: 'User Interface Overview', element: UserInterfaceOverview },
  { path: '/help/sales-fundamentals', name: 'Sales Fundamentals', element: SalesFundamentals },
  { path: '/help/best-practices', name: 'Best Practices', element: BestPractices },
  { path: '/help/faq', name: 'Frequently Asked Questions', element: FAQ },
  { path: '/help/troubleshooting', name: 'Troubleshooting Guide', element: Troubleshooting },
  // Sales Training Pages
  { path: '/help/customer-psychology', name: 'Customer Psychology', element: CustomerPsychology },
  { path: '/help/objection-handling', name: 'Objection Handling', element: ObjectionHandling },
  { path: '/help/visit-new-customer', name: 'Visit - New Customer', element: VisitNewCustomer },
  
  // Telesales Training Pages
  { path: '/help/phone-etiquette', name: 'Phone Etiquette', element: PhoneEtiquette },
  { path: '/help/call-structure', name: 'Call Structure', element: CallStructure },
  { path: '/help/lead-qualification', name: 'Lead Qualification', element: LeadQualification },
  // Scripts & Templates Pages
  { path: '/help/opening-scripts', name: 'Opening Scripts', element: OpeningScripts },
  { path: '/help/closing-techniques', name: 'Closing Techniques', element: ClosingTechniques },
  { path: '/help/followup-templates', name: 'Follow-up Templates', element: FollowupTemplates },
  // Management Pages
  { path: '/help/role-responsibilities', name: 'Role & Responsibilities', element: RoleResponsibilities },
  { path: '/help/key-tasks', name: 'Key Tasks & Activities', element: KeyTasks },
  { path: '/help/performance-metrics', name: 'Performance Metrics', element: PerformanceMetrics },
  // Q&A Pages
  { path: '/help/quick-fixes', name: 'Quick Fixes', element: QuickFixes },
 ]

export default routes
