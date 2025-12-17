import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CButton,
  CSpinner,
  CForm,
  CFormInput,
  CAlert,
} from '@coreui/react'
import googleSheets from '../../views/dashboard/googleSheets'
import { updateCustomerClass, updateCustomerFields } from '../dashboard/googleAppsScriptApi'

const CustomerEdit = () => {
  const { id: customerId } = useParams()
  const navigate = useNavigate()
  const [customer, setCustomer] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [form, setForm] = useState({
    CustomerName: '',
    District: '',
    Class: '',
    City: '',
    CustomerLocation: '',
    Assignee: '',
    Target: '',
  })

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        setIsLoading(true)
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk'
        const current = await googleSheets.getSheetData(spreadsheetId, 'Current Active Customers')
        const found = current.find((c) => c.CustomerID === customerId || c.ID === customerId)
        if (!found) throw new Error('Customer not found.')
        setCustomer(found)
        setForm({
          CustomerName: found['Customer Name'] || '',
          District: found['District'] || '',
          Class: found['Class'] || '',
          City: found['City'] || '',
          CustomerLocation: found['Customer Location'] || '',
          Assignee: found['Assignee'] || '',
          Target: found['Target'] || '',
        })
        setError(null)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }
    fetchCustomer()
  }, [customerId])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSuccess(null)
    setError(null)
    try {
      // Update class field in the Google Sheet using Apps Script API
      const query = customerId || form.CustomerID || form.ID || form['CustomerID']
      const classType = form.Class
      // Update both the original 'Class' header and the new 'Class_type' column (for compatibility)
      const res = await updateCustomerFields({ query, fields: { Class: classType, classType } })
      if (!res || !res.success) {
        throw new Error('Failed to update Class column in sheet')
      }
      setSuccess('Customer updated successfully!')
      setTimeout(() => navigate(`/customers/${encodeURIComponent(customerId)}`), 1200)
    } catch (err) {
      setError('Failed to update customer.')
    }
  }

  if (isLoading)
    return (
      <div className="text-center py-5">
        <CSpinner /> Loading...
      </div>
    )
  if (error) return <div className="text-center text-danger py-5">{error}</div>

  return (
    <CRow>
      <CCol xs={12} md={10} lg={8} className="mx-auto">
        <CCard className="mb-4 mt-4 border-0 shadow-sm">
          <CCardHeader>Edit Customer Data</CCardHeader>
          <CCardBody>
            {success && <CAlert color="success">{success}</CAlert>}
            <CForm onSubmit={handleSubmit}>
              <CFormInput
                label="Customer Name"
                name="CustomerName"
                value={form.CustomerName}
                onChange={handleChange}
                className="mb-3"
                required
              />
              <CFormInput
                label="District"
                name="District"
                value={form.District}
                onChange={handleChange}
                className="mb-3"
              />
              <CFormInput
                label="Class"
                name="Class"
                value={form.Class}
                onChange={handleChange}
                className="mb-3"
              />
              <CFormInput
                label="City"
                name="City"
                value={form.City}
                onChange={handleChange}
                className="mb-3"
              />
              <CFormInput
                label="Customer Location"
                name="CustomerLocation"
                value={form.CustomerLocation}
                onChange={handleChange}
                className="mb-3"
              />
              <CFormInput
                label="Assignee"
                name="Assignee"
                value={form.Assignee}
                onChange={handleChange}
                className="mb-3"
              />
              <CFormInput
                label="Target"
                name="Target"
                value={form.Target}
                onChange={handleChange}
                className="mb-3"
              />
              <div className="d-flex justify-content-end gap-2">
                <CButton color="secondary" variant="outline" onClick={() => navigate(-1)}>
                  Cancel
                </CButton>
                <CButton color="primary" type="submit">
                  Save
                </CButton>
              </div>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default CustomerEdit
