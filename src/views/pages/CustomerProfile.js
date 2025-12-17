import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CCard, CCardBody, CCardHeader, CRow, CCol, CButton, CSpinner } from '@coreui/react'
import googleSheets from '../../views/dashboard/googleSheets'

const CustomerProfile = () => {
  const { id: customerId } = useParams()
  const navigate = useNavigate()
  const [customer, setCustomer] = useState(null)
  const [profileData, setProfileData] = useState({
    visits: 0,
    orderValue: 0,
    vendors: [],
    notes: '',
    visitsDetails: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true)
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk'

        // Fetch visit data from Forms
        const formsSheet = await googleSheets.getSheetData(spreadsheetId, 'Forms')
        const customerForms = formsSheet.filter(
          (row) => (row['CustomerID'] || row['customerID']) === customerId,
        )

        const visits = customerForms.length
        const orderValue = customerForms.reduce(
          (sum, row) => sum + (parseFloat(row['Order GMV']) || 0),
          0,
        )
        const vendors = customerForms.flatMap((row) =>
          row['Vendor'] ? row['Vendor'].split(',') : [],
        )
        const notes = customerForms
          .map((row) => row['Notes'])
          .filter(Boolean)
          .join(' | ')
        const visitsDetails = customerForms.map((row) => ({
          date: row['Timestamp'] || '',
          orderValue: row['Order GMV'] || '',
          vendors: row['Vendor'] || '',
        }))

        setProfileData({ visits, orderValue, vendors, notes, visitsDetails })

        // Fetch customer data from Current Active Customers only
        const current = await googleSheets.getSheetData(spreadsheetId, 'Current Active Customers')
        const foundCustomer = current.find(
          (c) => c.CustomerID === customerId || c.ID === customerId,
        )

        if (!foundCustomer) {
          throw new Error('Customer data not found in the sheet.')
        }

        setCustomer(foundCustomer)
        setError(null)
      } catch (err) {
        console.error(err)
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    if (customerId) fetchProfile()
    else {
      setError('No customer code provided.')
      setIsLoading(false)
    }
  }, [customerId])

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <CSpinner /> Loading...
      </div>
    )
  }

  if (error && !customer) {
    return (
      <div className="text-center text-danger py-5">
        <p>Error fetching customer data:</p>
        <p>{error}</p>
      </div>
    )
  }

  // Calculate average order value
  const avgOrderValue =
    profileData.visits > 0 ? (profileData.orderValue / profileData.visits).toFixed(2) : 0

  return (
    <CRow>
      <CCol xs={12} md={10} lg={8} className="mx-auto">
        <div className="mb-4 mt-4">
          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                style={{ width: 60, height: 60, fontSize: 32 }}
              >
                <span role="img" aria-label="avatar">
                  👤
                </span>
              </div>
              <div>
                <div className="fs-4 fw-bold text-primary">
                  {customer?.['Customer Name'] || 'Customer'}
                </div>
                <div className="text-muted small">
                  {customer?.['Phone Number'] && <span>{customer['Phone Number']}</span>}
                  {customer?.['City'] && <span> | {customer['City']}</span>}
                  {customer?.['District'] && <span> | {customer['District']}</span>}
                  {customer?.['CustomerID'] && <span> | ID: {customer['CustomerID']}</span>}
                </div>
              </div>
            </div>
            <CButton
              color="primary"
              variant="outline"
              onClick={() => navigate(`/customer-edit/${encodeURIComponent(customerId)}`)}
            >
              Edit Data
            </CButton>
          </div>
          <div className="row g-3 mb-4">
            {[
              { title: 'Number of Orders', value: profileData.visits, color: 'primary' },
              { title: 'Order Value', value: profileData.orderValue, color: 'success' },
              { title: 'Avg Order Value', value: avgOrderValue, color: 'info' },
              {
                title: 'Unique Vendors',
                value: Array.isArray(profileData.vendors)
                  ? new Set(profileData.vendors.map((v) => v.trim()).filter(Boolean)).size
                  : 0,
                color: 'primary',
              },
            ].map((item, idx) => (
              <div key={idx} className="col-6 col-md-3">
                <CCard className="text-center shadow-sm border-0">
                  <CCardBody>
                    <div className={`fs-4 fw-bold text-${item.color}`}>{item.value || '--'}</div>
                    <div className="text-muted small">{item.title}</div>
                  </CCardBody>
                </CCard>
              </div>
            ))}
          </div>

          {/* Visits Table */}
          <CCard className="mb-4 border-0 shadow-sm">
            <CCardHeader className="fw-bold border-bottom">Orders Table</CCardHeader>
            <CCardBody>
              {profileData.visitsDetails.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-bordered align-middle text-center mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Date</th>
                        <th>Order Value</th>
                        <th>Vendors</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profileData.visitsDetails.map((visit, idx) => (
                        <tr key={idx}>
                          <td>{visit.date}</td>
                          <td>{visit.orderValue}</td>
                          <td>{visit.vendors || 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-muted text-center py-3">No Orders recorded yet</div>
              )}
            </CCardBody>
          </CCard>

          {/* Notes */}
          <CCard className="mb-4 border-0 shadow-sm">
            <CCardHeader className="fw-bold border-bottom">Customer Notes</CCardHeader>
            <CCardBody>
              {profileData.notes ? (
                <div>{profileData.notes}</div>
              ) : (
                <div className="text-muted">No notes yet</div>
              )}
            </CCardBody>
          </CCard>

          {/* Products */}
          <CCard className="mb-4 border-0 shadow-sm">
            <CCardHeader className="fw-bold border-bottom">Customer Vendors</CCardHeader>
            <CCardBody>
              {profileData.vendors.length > 0 ? (
                <ul className="list-group list-group-flush">
                  {[...new Set(profileData.vendors.map((v) => v.trim()).filter(Boolean))].map(
                    (vendor, idx) => (
                      <li key={idx} className="list-group-item">
                        {vendor}
                      </li>
                    ),
                  )}
                </ul>
              ) : (
                <div className="text-muted">No vendors recorded yet</div>
              )}
            </CCardBody>
          </CCard>
        </div>
      </CCol>
    </CRow>
  )
}

export default CustomerProfile
