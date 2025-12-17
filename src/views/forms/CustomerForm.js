import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CButton,
  CAlert,
  CSpinner,
} from '@coreui/react'
import { useAuth } from '../../context/AuthContext'
import googleSheets from '../dashboard/googleSheets'
import { hasVisitToday } from '../../utils/visitValidation'
import { CIcon } from '@coreui/icons-react'
import { cilTrash, cilPlus } from '@coreui/icons'

const GOOGLE_APPS_SCRIPT_URL = `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec`

const CustomerForm = () => {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: '',
    location: '',
  })
  const [brandSelection, setBrandSelection] = useState([])
  const [brandProducts, setBrandProducts] = useState({})
  const [productInputs, setProductInputs] = useState({}) // Track product input per brand
  const [currentBrand, setCurrentBrand] = useState('')
  const [currentProduct, setCurrentProduct] = useState('')
  const [madeOrder, setMadeOrder] = useState('No')
  const [orderGMV, setOrderGMV] = useState('0')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)
  const [showBrandsSection, setShowBrandsSection] = useState(null) // null: not answered, true/false: answered
  const [geoLocation, setGeoLocation] = useState('')
  const [geoError, setGeoError] = useState(null)
  const [geoLoading, setGeoLoading] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setFormData((f) => ({
      ...f,
      name: decodeURIComponent(params.get('name') || ''),
      phone: decodeURIComponent(params.get('phone') || ''),
      notes: decodeURIComponent(params.get('notes') || ''),
      location: decodeURIComponent(params.get('location') || ''),
    }))
  }, [location.search])

  // useEffect to request geolocation ONCE on mount
  useEffect(() => {
    setGeoLoading(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGeoLocation(`${pos.coords.latitude},${pos.coords.longitude}`)
          setGeoError(null)
          setGeoLoading(false)
        },
        (err) => {
          setGeoError(
            'Could not get your location. Please allow location access for accurate visit logging.',
          )
          setGeoLoading(false)
        },
        { timeout: 10000 },
      )
    } else {
      setGeoError('Geolocation is not supported by your browser.')
      setGeoLoading(false)
    }
  }, []) // <-- only on mount

  const handleBrandSelect = () => {
    if (currentBrand && !brandSelection.includes(currentBrand)) {
      setBrandSelection([...brandSelection, currentBrand])
      setBrandProducts((prev) => ({ ...prev, [currentBrand]: [] }))
      setProductInputs((prev) => ({ ...prev, [currentBrand]: '' }))
    }
    setCurrentBrand('')
  }

  const handleProductAdd = (brand) => {
    const product = productInputs[brand]
    if (product && brand) {
      setBrandProducts((prev) => ({
        ...prev,
        [brand]: [...(prev[brand] || []), product],
      }))
      setProductInputs((prev) => ({ ...prev, [brand]: '' }))
    }
  }

  const handleProductInputChange = (brand, value) => {
    setProductInputs((prev) => ({ ...prev, [brand]: value }))
  }

  const handleRemoveProduct = (brand, index) => {
    setBrandProducts((prev) => ({
      ...prev,
      [brand]: prev[brand].filter((_, i) => i !== index),
    }))
  }

  const handleRemoveBrand = (brand) => {
    setBrandSelection((prev) => prev.filter((b) => b !== brand))
    setBrandProducts((prev) => {
      const copy1 = { ...prev }
      delete copy1[brand]
      return copy1
    })
    setProductInputs((prev) => {
      const copy2 = { ...prev }
      delete copy2[brand]
      return copy2
    })
  }

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    setIsSubmitting(true)
    setError(null)
    setSuccess(false)

    // Prevent submit if geolocation is loading or failed
    if (geoLoading) {
      setError('Waiting for your location. Please allow location access.')
      setIsSubmitting(false)
      return
    }
    if (!geoLocation) {
      setError('Could not get your location. Please allow location access and try again.')
      setIsSubmitting(false)
      return
    }

    // تحقق من عدم وجود زيارة لنفس العميل اليوم
    try {
      const alreadyExists = await hasVisitToday(formData.name, googleSheets)
      if (alreadyExists) {
        setError('تم تسجيل زيارة لهذا العميل اليوم بالفعل. لا يمكن إرسال النموذج مرتين في نفس اليوم.')
        setIsSubmitting(false)
        return
      }
    } catch (err) {
      setError('حدث خطأ أثناء التحقق من التكرار: ' + (err.message || err))
      setIsSubmitting(false)
      return
    }

    try {
      const locationstamp = geoLocation

      // Prepare query params for the correct Google Apps Script endpoint (Visits sheet, not Forms)
      const params = new URLSearchParams({
        action: 'visit',
        sheet: 'Visits',
        timestamp: new Date().toISOString(),
        Assignee: user?.username || '',
        Customer: formData.name,
        'Phone Number': formData.phone,
        Notes: formData.notes,
        'Customer Location': formData.location,
        brandProductData: JSON.stringify(brandProducts),
        madeOrder,
        orderGMV,
        locationstamp,
        photo_id: '', // Column K - will be populated when photo is uploaded
      })

      // Use the correct endpoint for the Visits sheet (not the Forms endpoint)
      const url = `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec?${params.toString()}`
      const response = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Accept': 'application/json',
        }
      })
      const result = await response.json()

      if (!result.success || !response.ok) throw new Error('Submission failed')
      setSuccess(true)
      setIsSubmitting(false)
      setTimeout(() => navigate('/dashboard'), 1000)
    } catch (err) {
      setError('فشل في إرسال النموذج. حاول مرة أخرى.')
      setIsSubmitting(false)
    }
  }

  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={10} lg={8}>
        <CCard className="mb-4">
          <CCardHeader>Customer Visit</CCardHeader>
          <CCardBody>
            {success && <CAlert color="success">Submitted successfully</CAlert>}
            {error && <CAlert color="danger">{error}</CAlert>}
            {geoError && (
              <CAlert color="danger" className="mb-2">
                <strong>Warning:</strong> Your location could not be detected and will NOT be sent
                with the form. The "locationstamp" column will be empty. Please allow location
                access for accurate visit logging.
              </CAlert>
            )}
            {geoLoading && (
              <CAlert color="info" className="mb-2">
                Requesting your location...
              </CAlert>
            )}
            <CForm onSubmit={handleSubmit}>
              <CFormLabel>Customer Name</CFormLabel>
              <CFormInput
                name="name"
                value={formData.name}
                onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
                required
                readOnly={!!formData.name}
              />
              <CFormLabel className="mt-3">Phone Number</CFormLabel>
              <CFormInput
                name="phone"
                value={formData.phone}
                onChange={(e) => setFormData((f) => ({ ...f, phone: e.target.value }))}
                required
                readOnly={!!formData.phone}
              />
              <CFormLabel className="mt-3">Notes</CFormLabel>
              <CFormInput
                name="notes"
                value={formData.notes}
                onChange={(e) => setFormData((f) => ({ ...f, notes: e.target.value }))}
              />
              <CFormLabel className="mt-3">Customer Location</CFormLabel>
              <CFormInput
                name="location"
                value={formData.location}
                onChange={(e) => setFormData((f) => ({ ...f, location: e.target.value }))}
                readOnly={!!formData.location}
              />

              <CFormLabel className="mt-4">Order Made?</CFormLabel>
              <CFormSelect value={madeOrder} onChange={(e) => setMadeOrder(e.target.value)}>
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </CFormSelect>
              <CFormLabel className="mt-2">Order Value (GMV)</CFormLabel>
              <CFormInput value={orderGMV} onChange={(e) => setOrderGMV(e.target.value)} />

              <div className="mt-4 d-flex justify-content-end">
                <CButton
                  type="submit"
                  color="primary"
                  disabled={isSubmitting || geoLoading || !geoLocation}
                >
                  {isSubmitting ? <CSpinner size="sm" /> : 'Submit'}
                </CButton>
              </div>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default CustomerForm
