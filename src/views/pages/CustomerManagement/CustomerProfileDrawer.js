import React, { useEffect, useState } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CBadge,
  CButton,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CAvatar,
} from '@coreui/react'
import { FaEnvelope, FaPhone, FaBuilding, FaUserTag, FaEdit, FaPlus } from 'react-icons/fa'
import googleSheets from '../../dashboard/googleSheets'

const CustomerProfileDrawer = ({ visible, onClose, customer, onAddActivity }) => {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('details')

  useEffect(() => {
    if (!customer) return
    const fetchActivities = async () => {
      setLoading(true)
      setError(null)
      try {
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk'
        const allActivities = await googleSheets.getSheetData(spreadsheetId, 'CRM')
        const filtered = (allActivities || []).filter(
          (row) => row.CustomerID === customer?.CustomerID,
        )
        setActivities(filtered)
      } catch (e) {
        setError('Could not load activities')
        setActivities([])
      } finally {
        setLoading(false)
      }
    }
    fetchActivities()
  }, [customer])

  if (!visible) return null

  return (
    <div
      className="customer-profile-drawer shadow-lg"
      style={{
        width: 400,
        position: 'fixed',
        right: 0,
        top: 0,
        height: '100%',
        background: '#fff',
        zIndex: 2000,
        overflowY: 'auto',
      }}
    >
      <CCard className="border-0 rounded-0">
        <CCardHeader className="bg-primary text-white d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <CAvatar color="info" textColor="white" size="lg">
              {customer?.name?.[0] || customer?.CustomerName?.[0] || '?'}
            </CAvatar>
            <div>
              <h5 className="mb-0">{customer?.name || customer?.CustomerName || '-'}</h5>
              <CBadge
                color={
                  customer?.status === 'Active' || customer?.District === 'Active'
                    ? 'success'
                    : 'secondary'
                }
              >
                {customer?.status || customer?.District || '-'}
              </CBadge>
            </div>
          </div>
          <CButton color="light" size="sm" onClick={onClose}>
            Close
          </CButton>
        </CCardHeader>
        <CCardBody>
          {/* Only Activities Section, Details removed */}
          <div className="crm-activities-unique">
            <div
              className="crm-activities-header-unique d-flex align-items-center justify-content-between"
              style={{ borderBottom: '1px solid #e5e5e5', paddingBottom: 8 }}
            >
              <span className="fw-bold" style={{ fontSize: '1.1rem' }}>
                Activities
              </span>
              <CButton
                color="secondary"
                variant="ghost"
                size="sm"
                className="rounded-circle shadow-sm border-0 action-btn"
                style={{
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginLeft: 8,
                }}
                title="Add Activity"
                onClick={() => {
                  if (onAddActivity) onAddActivity(customer)
                  if (onClose) onClose()
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  className="me-1"
                >
                  <path fill="currentColor" d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
                </svg>
              </CButton>
            </div>
            <div className="crm-activities-list-unique">
              {loading ? (
                <div>Loading...</div>
              ) : error ? (
                <div className="text-danger">{error}</div>
              ) : activities.length === 0 ? (
                <div>No activities found.</div>
              ) : (
                activities.map((act, idx) => {
                  // Activity mapping - debug logging removed
                  const timestamp = act.timestamp || act.Timestamp || act['Timestamp'] || '-'
                  // Try more possible user/admin keys
                  const User =
                    act.User ||
                    act.user ||
                    act['User'] ||
                    act.admin ||
                    act.Admin ||
                    act['Admin User'] ||
                    act.createdBy ||
                    act.owner ||
                    act['Created By'] ||
                    act['Owner'] ||
                    ''
                  // For debugging: show the full activity object as a tooltip
                  const userDisplay = User && User.trim() !== '' ? User : 'Unknown User'
                  const activityJson = JSON.stringify(act, null, 2)
                  return (
                    <div
                      key={idx}
                      className="crm-activity-card-unique m-9 p-3 border rounded shadow-sm"
                      style={{
                        position: 'relative',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span>
                          <FaUserTag className="me-1" style={{ opacity: 0.7 }} />
                          <b style={{ fontSize: '1rem' }}>{userDisplay}</b>
                          <span
                            className="badge rounded-pill bg-info text-dark ms-2"
                            style={{
                              fontSize: '0.85em',
                              fontWeight: 500,
                              letterSpacing: 1,
                              color: '#222',
                            }}
                          >
                            {act.TicketID || act.ticketID || act.ticketId || act['TicketID'] || '-'}
                          </span>
                        </span>
                        <span className="text-muted small">
                          <i className="bi bi-clock-history me-1" />
                          {timestamp}
                        </span>
                      </div>
                      <hr style={{ margin: '8px 0', borderColor: '#e5e7eb' }} />
                      <div className="mb-1">
                        <span className="fw-semibold">Call Reason:</span>{' '}
                        {act['Call Reason'] || act.CallReason || act['call reason'] || '-'}
                      </div>
                      <div className="mb-1">
                        <span className="fw-semibold">Customer Response:</span>{' '}
                        {act.Reachability || act['Reachability'] || act['Customer Response'] || '-'}
                      </div>
                      <div className="mb-1">
                        <span className="fw-semibold">Call Outcome:</span>{' '}
                        {act.CallOutcome || act['CallOutcome'] || act['Call Outcome'] || '-'}
                      </div>
                      <div className="mb-1">
                        <span className="fw-semibold">Comment:</span>{' '}
                        {act.NextActionDate || act['Comment'] || '-'}
                      </div>
                      <div className="mb-1">
                        <span className="fw-semibold">Next Action:</span>{' '}
                        {act.NextAction || act['Next Action'] || '-'}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </CCardBody>
      </CCard>
    </div>
  )
}

export default CustomerProfileDrawer
