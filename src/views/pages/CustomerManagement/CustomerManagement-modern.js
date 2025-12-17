import { hasPermission, PERMISSIONS } from '../../../context/permissions'
import React, { useState } from 'react'
import {
  CCard,
  CCardBody,
  CButton,
  CRow,
  CCol,
  CInputGroup,
  CFormInput,
  CBadge,
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CForm,
  CFormTextarea,
  CAlert,
  CModalTitle,
} from '@coreui/react'
import { FaPlus, FaSearch, FaSyncAlt } from 'react-icons/fa'
import CustomerTable from './CustomerTable'
import CustomerProfileDrawer from './CustomerProfileDrawer'
import { addCRMActivity } from './crmApi'
import { useAuth } from '../../../context/AuthContext'
import { Form } from 'react-bootstrap'
import '../../../styles/modern-page.css'; // Modern styling

const CALL_REASON_OPTIONS = [
  'Follow-up',
  'Onboarding',
  'Confirm Order',
  'Requested Call',
  'Customer Verfication',
  'Product Inquiry',
  'Sales',
  'Feedback / Survey',
  'Other',
]
const CUSTOMER_RESPONSE_OPTIONS = [
  'Placed orders through the platform.',
  'High Price.',
  'Need a visit.',
  'Call again.',
  'Requested the price list.',
  'Requested products are not listed at DhyafaTech',
  'Presentation and explanatory video sent',
  'He refused the platform',
  'Quote Rejected.',
  'Quote Requested.',
  'Quote Accepted.',
  'Made an Order Offline',
]
const CALL_OUTCOME_OPTIONS = [
  'Reached',
  'No Answer',
  'Busy',
  'Wrong Number',
  'Not Interested',
  'Callback Requested',
  'Other',
]
const NEXT_ACTION_OPTIONS = [
  'Schedule Demo',
  'Send Info',
  'Set up a Visit',
  'No Further Action',
  'Callback',
  'Escalate',
]

const CustomerManagementModern = () => {
  const [search, setSearch] = useState('')
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [activityModal, setActivityModal] = useState(false)
  const [activityCustomer, setActivityCustomer] = useState(null)
  const [activityNote, setActivityNote] = useState('')
  const [activityCallReason, setActivityCallReason] = useState('')
  const [activityReachability, setActivityReachability] = useState('')
  const [activityLoading, setActivityLoading] = useState(false)
  const [refreshLoading, setRefreshLoading] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [activitySuccess, setActivitySuccess] = useState(null)
  const [activityCustomerResponse, setActivityCustomerResponse] = useState('')
  const [activityCallOutcome, setActivityCallOutcome] = useState('')
  const [activityNextAction, setActivityNextAction] = useState('')
  const [activityTicketID, setActivityTicketID] = useState('')
  const [activitySubFields, setActivitySubFields] = useState({})
  const [ticketCount, setTicketCount] = useState(1)
  const [tableRefreshKey, setTableRefreshKey] = useState(0)

  // Generate a unique TicketID (A + ticket count + day + hour)
  function generateTicketID() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const numbers = '0123456789'
    let id = ''
    // 2 random letters
    for (let i = 0; i < 2; i++) {
      id += letters.charAt(Math.floor(Math.random() * letters.length))
    }
    // 3 random digits
    for (let i = 0; i < 3; i++) {
      id += numbers.charAt(Math.floor(Math.random() * numbers.length))
    }
    return `A-${id}`
  }

  // Map of Customer Response to subfield configs
  const CUSTOMER_RESPONSE_SUBFIELDS = {
    'Placed orders through the platform.': [],
    'High Price.': [
      { key: 'Reason', label: 'Reason for High Price', type: 'text' },
      { key: 'Products', label: 'Which Products', type: 'text' },
    ],
    'Need a visit.': [{ key: 'visitDate', label: 'Preferred Visit Date', type: 'date' }],
    'Call again.': [
      { key: 'callbackDate', label: 'Callback Date', type: 'date' },
      { key: 'Reason', label: 'Callback Reason', type: 'text' },
    ],
    'Requested the price list.': [],
    'Requested products are not listed at DhyafaTech': [
      { key: 'brand', label: 'Brand / Supplier Name / Vendor Name', type: 'text' },
      { key: 'productDetails', label: 'Product Details', type: 'text' },
    ],
    'Presentation and explanatory video sent': [],
    'He refused the platform': [
      { key: 'refusalReason', label: 'Reason for Refusal', type: 'text' },
    ],
    'Quote Rejected.': [
      { key: 'rejectionReason', label: 'Reason for Quote Rejection', type: 'text' },
      { key: 'competitor', label: 'Competitor (if any)', type: 'text' },
    ],
    'Quote Requested.': [{ key: 'quoteDetails', label: 'Requested Quote Details', type: 'text' }],
    'Quote Accepted.': [],
    'Made an Order Offline': [{ key: 'orderDetails', label: 'Order Details', type: 'text' }],
  }

  // Only allow telesales, managers, and admin to access CRM
  const { user } = useAuth()
  if (!user || !(hasPermission(user.role, PERMISSIONS.VIEW_DASHBOARD) || user.role === 'telesales' )) {
    return (
      <div className="text-center mt-5">
        <h3>Access Denied</h3>
        <p>You do not have permission to access the CRM. Please contact your administrator.</p>
      </div>
    )
  }

  // Handler to open drawer from table
  const handleOpenDrawer = (customer) => {
    // Normalize customer object for the drawer
    setSelectedCustomer({
      ...customer,
      name: customer.CustomerName || customer.name || '-',
      status: customer.District || customer.status || '-',
      CustomerID: customer.CustomerID || customer.CustomerId || customer.id || '-',
      User: customer.Assignee || customer.user,
    })
    setDrawerVisible(true)
  }
  const handleCloseDrawer = () => setDrawerVisible(false)

  // Handler to open activity modal from drawer or table
  const handleCreateActivity = (customer) => {
    setActivityCustomer(customer)
    setActivityNote('')
    setActivityCallReason('')
    setActivityReachability('')
    setActivitySuccess(null)
    setActivityTicketID(generateTicketID())
    setActivityModal(true)
  }
  const handleSaveActivity = async () => {
    setActivityLoading(true)
    try {
      const ticketID = activityTicketID || generateTicketID()
      await addCRMActivity({
        TicketID: ticketID,
        CustomerID: activityCustomer?.CustomerID,
        CallReason: activityCallReason,
        Reachability: activityReachability,
        CustomerResponse: activityCustomerResponse,
        CallOutcome: activityCallOutcome,
        NextAction: activityNextAction,
        Comment: JSON.stringify({
          subfields: activitySubFields,
          comment: activityNote,
        }),
        AdminUser: user?.username || 'Unknown', // Pass logged-in user's name as AdminUser
      })
      setActivitySuccess('Activity logged successfully!')
      setTimeout(() => setActivityModal(false), 1200)
    } catch (e) {
      setActivitySuccess('Failed to log activity')
    } finally {
      setActivityLoading(false)
    }
  }

  // Refresh handler with spinner
  const handleRefresh = async () => {
    setRefreshLoading(true)
    setTimeout(() => {
      setTableRefreshKey((k) => k + 1)
      setRefreshLoading(false)
    }, 800) // Simulate async refresh
  }

  // Search handler with spinner (optional, for demo)
  const handleSearch = (e) => {
    setSearch(e.target.value)
    setSearchLoading(true)
    setTimeout(() => {
      setSearchLoading(false)
    }
, 500) // Simulate async search
  }

  // Columns for the activity log table
  const activityColumns = [
    { key: 'timestamp', label: 'Timestamp' },
    { key: 'TicketID', label: 'Ticket ID' },
    { key: 'CustomerID', label: 'CustomerID' },
    { key: 'User', label: 'Admin User' },
    { key: 'CallReason', label: 'Call Reason' },
    { key: 'CustomerResponse', label: 'Customer Response' },
    { key: 'CallOutcome', label: 'Call Outcome' },
    { key: 'NextAction', label: 'Next Action' },
    { key: 'Comment', label: 'Comment' },
  ]

  return (
    <div className={`crm-namespace crm-drawer-layout${drawerVisible ? ' crm-drawer-open' : ''}`}>
      <div className="customer-mgmt-freshdesk-ui crm-main-content">
        <div className="d-flex justify-content-between mb-4 customers-header-row">
          <button className="modern-btn modern-btn-secondary" 
            variant="outline"
            className="d-flex align-items-center gap-2 shadow-sm px-4 fw-bold"
            style={{
              borderRadius: '2rem',
              fontWeight: 600,
              fontSize: '1.08rem',
              background: '#f7f8fa',
              color: '#3056b3',
              border: '1.5px solid #e3e7ed',
            }}
            onClick={handleRefresh}
            title="Refresh customer data"
            disabled={refreshLoading}
          >
            {refreshLoading ? <span className="me-2"><span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span></span> : <FaSyncAlt style={{ fontSize: '1.1em' }} />}
            {refreshLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
        <div className="mb-4 w-100 customers-card modern-card">
          <div className="modern-card"Body>
            <div className="d-flex justify-content-between mb-4 customers-header-row">
              <div className="w-100">
                <Form>
                <CInputGroup>
                  <input type="text"
                    className="form-control customers-search-input modern-input"
                    style={{ borderRadius: 10, fontSize: 17, padding: '10px 14px' }}
                    value={search}
                    onChange={handleSearch}
                    placeholder="اكتب اسم المنشأة أو رقم الجوال"
                    name="customer-search"
                    autoComplete="off"
                    autoFocus
                  />
                  <button className="modern-btn modern-btn-primary px-3" disabled={searchLoading}>
                    {searchLoading ? <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> : <FaSearch />}
                  </button>
                </CInputGroup>
                </Form>
              </div>
              <div/>
            </div>
            <CustomerTable
              key={tableRefreshKey}
              search={search}
              onViewCustomer={handleOpenDrawer}
              onCreateActivity={handleCreateActivity}
              // You may want to pass className="customers-table" to your table for consistent style
            />
          </div>
        </div>
      </div>
      {drawerVisible && (
        <div className="crm-side-drawer">
          <CustomerProfileDrawer
            visible={drawerVisible}
            onClose={handleCloseDrawer}
            customer={selectedCustomer}
            onAddActivity={handleCreateActivity}
          />
        </div>
      )}
      {activityModal && (
        <CModal visible={activityModal} onClose={() => setActivityModal(false)}>
          <div className="modern-modal-header">
            <h5 className="modern-modal-title">Log Call Activity</h5>
          </div>
          <div className="modern-modal-body">
            <CForm>
              <div className="mb-3">
                <label className="form-label">Customer</label>
                <input className="modern-input" value={activityCustomer?.CustomerName || ''} disabled />
              </div>
              <div className="mb-3">
                <label className="form-label">Call Reason</label>
                <select
                  className="form-select shadow-sm"
                  value={activityCallReason}
                  onChange={(e) => setActivityCallReason(e.target.value)}
                  required
                >
                  <option value="">Select reason</option>
                  {CALL_REASON_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Customer Response</label>
                <select
                  className="form-select shadow-sm"
                  value={activityCustomerResponse}
                  onChange={(e) => {
                    setActivityCustomerResponse(e.target.value)
                    setActivitySubFields({}) // Reset subfields on change
                  }}
                  required
                >
                  <option value="">Select response</option>
                  {CUSTOMER_RESPONSE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              {/* Render subfields if needed */}
              {CUSTOMER_RESPONSE_SUBFIELDS[activityCustomerResponse]?.map((field) => (
                <div className="mb-3" key={field.key}>
                  <label className="form-label">{field.label}</label>
                  <input
                    className="form-control shadow-sm"
                    type={field.type}
                    value={activitySubFields[field.key] || ''}
                    onChange={(e) =>
                      setActivitySubFields((s) => ({ ...s, [field.key]: e.target.value }))
                    }
                  />
                </div>
              ))}
              <div className="mb-3">
                <label className="form-label">Call Outcome</label>
                <select
                  className="form-select shadow-sm"
                  value={activityCallOutcome}
                  onChange={(e) => setActivityCallOutcome(e.target.value)}
                  required
                >
                  <option value="">Select outcome</option>
                  {CALL_OUTCOME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Next Action</label>
                <select
                  className="form-select shadow-sm"
                  value={activityNextAction}
                  onChange={(e) => setActivityNextAction(e.target.value)}
                  required
                >
                  <option value="">Select next action</option>
                  {NEXT_ACTION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Comment</label>
                <textarea
                  className="form-control shadow-sm"
                  value={activityNote}
                  onChange={(e) => setActivityNote(e.target.value)}
                  placeholder="Optional notes"
                />
              </div>
              {activitySuccess && (
                <div className="modern-alert modern-alert-success my-2">
                  {activitySuccess}
                </div>
              )}
            </CForm>
          </div>
          <div className="modern-modal-footer">
            <div className="d-flex justify-content-end gap-3 w-100 mt-2">
              <button className="modern-btn modern-btn-secondary" 
                variant="outline"
                className="px-4"
                onClick={() => setActivityModal(false)}
                disabled={activityLoading}
              >
                Cancel
              </button>
              <button className="modern-btn modern-btn-primary px-4"
                onClick={handleSaveActivity}
                disabled={activityLoading || !activityCustomerResponse}
              >
                {activityLoading ? <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> : null}
                {activityLoading ? 'Saving...' : 'Save Activity'}
              </button>
            </div>
          </div>
        </CModal>
      )}
    </div>
  )
}

export default CustomerManagementModern
