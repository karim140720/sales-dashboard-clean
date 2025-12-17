import React, { useState, useEffect, useMemo } from 'react'
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CButton,
  CSpinner,
  CBadge,
  CProgress,
  CAlert,
} from '@coreui/react'
import { FaMapMarkerAlt, FaPhone, FaCheckCircle, FaTimesCircle, FaInfoCircle, FaChartLine } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { useOverviewData } from '../views/overview/useOverviewData'
import CameraCaptureModal from './CameraCaptureModal'
import { parseTimestamp, formatDate } from '../utils/dateUtils'
import '../styles/modern-page.css'

// Riyadh bounds for location checking
const RIYADH_BOUNDS = {
  minLat: 24.4,
  maxLat: 25.0,
  minLng: 46.5,
  maxLng: 47.0
}

/**
 * Check if a customer location is in Riyadh KSA
 */
function isInRiyadhKSA(location) {
  if (!location || typeof location !== 'string') return false
  
  try {
    const [lat, lng] = location.split(',').map(Number)
    if (isNaN(lat) || isNaN(lng)) return false
    
    return lat >= RIYADH_BOUNDS.minLat && 
           lat <= RIYADH_BOUNDS.maxLat &&
           lng >= RIYADH_BOUNDS.minLng && 
           lng <= RIYADH_BOUNDS.maxLng
  } catch {
    return false
  }
}

/**
 * Get user targets from overview data
 */
function getUserTargets(user, targets) {
  if (!user || !targets || !Array.isArray(targets)) {
    return { Visits: 0, Calls: 0, Quotations: 0, GMV: 0 }
  }

  const normalizedUser = user.toString().trim()
  const lookupKeys = [
    normalizedUser,
    normalizedUser.toLowerCase(),
    normalizedUser.toLowerCase().replace(/[.\s]/g, ''),
    normalizedUser.replace(/^A\. /, 'A '),
    normalizedUser.split(' ')[0],
    normalizedUser.split('@')[0],
  ]

  for (const key of lookupKeys) {
    const target = targets.find(t => {
      const email = (t.email || '').toString().toLowerCase()
      const userField = (t.user || t.User || t.name || '').toString().trim().toLowerCase()
      return email === key.toLowerCase() || 
             userField === key.toLowerCase() ||
             userField.replace(/[.\s]/g, '') === key.toLowerCase().replace(/[.\s]/g, '')
    })
    
    if (target) {
      return {
        Visits: Number(target.target_visits || 0),
        Calls: Number(target.target_calls || 0),
        Quotations: Number(target.target_quotations || 0),
        GMV: Number(target.target_gmv || 0),
      }
    }
  }

  return { Visits: 0, Calls: 0, Quotations: 0, GMV: 0 }
}

const CustomerActionModal = ({
  visible,
  onClose,
  customer,
  onVisitSubmit,
  onCallSubmit,
  visits = [],
  crmActivities = [],
  quotations = [],
  lang = 'en',
}) => {
  const { user } = useAuth()
  const overview = useOverviewData()
  const targets = Array.isArray(overview.targets) ? overview.targets : []

  const [actionType, setActionType] = useState(null) // 'visit' or 'call'
  const [showCamera, setShowCamera] = useState(false)
  const [capturedPicture, setCapturedPicture] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Visit form state
  const [visitNote, setVisitNote] = useState('')
  const [visitOutcome, setVisitOutcome] = useState('')
  const [visitSummary, setVisitSummary] = useState('')
  const [nextAction, setNextAction] = useState('')
  const [checkInLocation, setCheckInLocation] = useState('')
  // User geolocation state
  const [userLocation, setUserLocation] = useState('')

  // Call form state
  const [callNote, setCallNote] = useState('')
  const [callOutcome, setCallOutcome] = useState('')

  const t = (en, ar) => lang === 'ar' ? ar : en

  // Determine customer eligibility
  const eligibility = useMemo(() => {
    if (!customer) return { canVisit: false, canCall: false, callPriority: 0 }

    const location = customer.CustomerLocation || customer['Customer Location'] || ''
    const email = (customer.Email || customer.email || '').toString().toLowerCase()
    const isInRiyadh = isInRiyadhKSA(location)
    const hasNazeelEmail = email.includes('@nazeel.com')

    // Visits: Only for customers inside Riyadh
    const canVisit = isInRiyadh

    // Calls: Priority 1 = outside Riyadh OR no @nazeel.com email, Priority 2 = inside Riyadh
    let canCall = true
    let callPriority = 0
    if (!isInRiyadh || !hasNazeelEmail) {
      callPriority = 1 // High priority
    } else if (isInRiyadh) {
      callPriority = 2 // Second priority
    }

    return { canVisit, canCall, callPriority, isInRiyadh, hasNazeelEmail }
  }, [customer])

  // Get user targets and achievements
  const userMetrics = useMemo(() => {
    if (!user) return { targets: {}, achievements: {} }

    const userTargets = getUserTargets(user.email || user.username, targets)
    
    // Calculate achievements (today's date)
    const today = formatDate(new Date())
    
    const todayVisits = visits.filter(v => {
      const visitDate = v.timestamp || v.Timestamp || v.Date
      if (!visitDate) return false
      const date = parseTimestamp(visitDate)
      if (!date || isNaN(date.getTime())) return false
      return formatDate(date) === today
    }).length

    const todayCalls = crmActivities.filter(c => {
      const callDate = c.timestamp || c.Timestamp || c.Date
      if (!callDate) return false
      const date = parseTimestamp(callDate)
      if (!date || isNaN(date.getTime())) return false
      return formatDate(date) === today
    }).length

    const todayQuotations = quotations.filter(q => {
      const quoteDate = q.timestamp || q.Timestamp || q.Date
      if (!quoteDate) return false
      const date = parseTimestamp(quoteDate)
      if (!date || isNaN(date.getTime())) return false
      return formatDate(date) === today
    }).length

    return {
      targets: userTargets,
      achievements: {
        Visits: todayVisits,
        Calls: todayCalls,
        Quotations: todayQuotations,
      }
    }
  }, [user, targets, visits, crmActivities, quotations])

  // Calculate percentages
  const getPercentage = (achieved, target) => {
    if (!target || target === 0) return 0
    return Math.round((achieved / target) * 100)
  }

  const getBadgeColor = (percent) => {
    if (percent >= 100) return 'success'
    if (percent >= 75) return 'info'
    if (percent >= 50) return 'warning'
    return 'danger'
  }

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!visible) {
      setActionType(null)
      setShowCamera(false)
      setCapturedPicture(null)
      setLoading(false)
      setError(null)
      setSuccess(null)
      setVisitNote('')
      setVisitOutcome('')
      setVisitSummary('')
      setNextAction('')
      setCheckInLocation('')
      setUserLocation('')
      setCallNote('')
      setCallOutcome('')
    } else if (customer) {
      // Set customer location when modal opens
      setCheckInLocation(customer.CustomerLocation || customer['Customer Location'] || '')
      // Fetch user geolocation
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            setUserLocation(`${latitude},${longitude}`);
          },
          (err) => {
            setUserLocation('');
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      }
    }
  }, [visible, customer])

  const handleActionSelect = (type) => {
    setActionType(type)
    setError(null)
    setSuccess(null)
  }

  const handleVisitStart = () => {
    if (!eligibility.canVisit) {
      setError(t('Visits are only allowed for customers inside Riyadh', 'الزيارات مسموحة فقط للعملاء داخل الرياض'))
      return
    }
    setActionType('visit')
  }

  const handleCallStart = () => {
    setActionType('call')
  }

  const handlePhotoCapture = (imageData) => {
    setCapturedPicture(imageData)
    setShowCamera(false)
  }

  const handleVisitSubmit = async () => {
    // support both checkInNote (from a check-in modal) or visitNote (this component)
    const note = (typeof checkInNote !== 'undefined') ? checkInNote : visitNote

    if (!visitOutcome || !visitSummary || !nextAction || !note) {
      setError(t('Please fill in all required fields', 'يرجى ملء جميع الحقول المطلوبة'))
      return
    }

    if (!userLocation) {
      setError(t('Unable to get your location. Please enable location services.', 'تعذر الحصول على موقعك. يرجى تفعيل خدمات الموقع.'))
      return
    }

    setLoading(true)
    setError(null)

    try {
      if (onVisitSubmit) {
        await onVisitSubmit({
          customer,
          note,
          outcome: visitOutcome,
          summary: visitSummary,
          nextAction,
          customerLocation: checkInLocation,
          userLocation,
          locationstamp: {
            customer: checkInLocation,
            user: userLocation,
          },
          photoId: capturedPicture,
        })

        setSuccess(t('Visit submitted successfully!', 'تم إرسال الزيارة بنجاح!'))

        setTimeout(() => {
          onClose()
        }, 1500)
      }
    } catch (err) {
      setError(err?.message || t('Failed to submit visit', 'فشل إرسال الزيارة'))
    } finally {
      setLoading(false)
    }
  }

  const handleCallSubmit = async () => {
    if (!callOutcome) {
      setError(t('Please select call outcome', 'يرجى اختيار نتيجة المكالمة'))
      return
    }

    setLoading(true)
    setError(null)

    try {
      if (onCallSubmit) {
        await onCallSubmit({
          customer,
          note: callNote,
          outcome: callOutcome,
        })
        setSuccess(t('Call submitted successfully!', 'تم إرسال المكالمة بنجاح!'))
        setTimeout(() => {
          onClose()
        }, 1500)
      }
    } catch (err) {
      setError(err.message || t('Failed to submit call', 'فشل إرسال المكالمة'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CModal
        visible={visible}
        onClose={onClose}
        size="xl"
        backdrop="static"
        className="customer-action-modal"
        style={{ zIndex: 9999, display: visible ? 'block' : 'none' }}
      >
        <CModalHeader
          onClose={onClose}
          style={{
            background: customer 
              ? 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)'
              : '#f0f0f0',
            color: customer ? '#ffffff' : '#666666',
            borderBottom: 'none',
            padding: '1.5rem',
          }}
        >
          {customer ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                }}
              >
                {customer.CustomerName?.charAt(0) || 'C'}
              </div>
              <div>
                <h4 style={{ margin: 0, fontWeight: 700, fontSize: '1.25rem' }}>
                  {customer.CustomerName || t('Customer', 'العميل')}
                </h4>
                <div style={{ fontSize: '0.875rem', opacity: 0.9, marginTop: '4px' }}>
                  {customer.District || customer.Area || t('No location', 'لا يوجد موقع')}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>
              {t('Loading customer information...', 'جاري تحميل معلومات العميل...')}
            </div>
          )}
        </CModalHeader>

        <CModalBody style={{ padding: '1.5rem', background: '#f8f9fa' }}>
          {!customer && (
            <CAlert color="warning" style={{ marginBottom: '1rem', borderRadius: '12px' }}>
              {t('Loading customer information...', 'جاري تحميل معلومات العميل...')}
            </CAlert>
          )}

          {error && (
            <CAlert color="danger" style={{ marginBottom: '1rem', borderRadius: '12px' }}>
              {error}
            </CAlert>
          )}

          {success && (
            <CAlert color="success" style={{ marginBottom: '1rem', borderRadius: '12px' }}>
              {success}
            </CAlert>
          )}

          {customer && !actionType ? (
            // Action Selection Screen
            <div>
              {/* Customer Info Summary */}
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                }}
              >
                <h5 style={{ marginBottom: '1rem', fontWeight: 700, color: '#1a202c' }}>
                  {t('Customer Information', 'معلومات العميل')}
                </h5>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '4px' }}>
                      {t('Phone', 'الهاتف')}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 600, color: '#1a202c' }}>
                      {customer.Mobile || customer.Phone || '-'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '4px' }}>
                      {t('Email', 'البريد الإلكتروني')}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 600, color: '#1a202c' }}>
                      {customer.Email || customer.email || '-'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '4px' }}>
                      {t('Location', 'الموقع')}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 600, color: '#1a202c', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {eligibility.isInRiyadh ? (
                        <>
                          <FaCheckCircle style={{ color: '#10b981' }} />
                          {t('Inside Riyadh', 'داخل الرياض')}
                        </>
                      ) : (
                        <>
                          <FaTimesCircle style={{ color: '#ef4444' }} />
                          {t('Outside Riyadh', 'خارج الرياض')}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Targets & Achievements Summary */}
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                }}
              >
                <h5 style={{ marginBottom: '1rem', fontWeight: 700, color: '#1a202c', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaChartLine style={{ color: '#6366f1' }} />
                  {t('Today\'s Targets & Achievements', 'أهداف وإنجازات اليوم')}
                </h5>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                  {['Visits', 'Calls', 'Quotations'].map((metric) => {
                    const achieved = userMetrics.achievements[metric] || 0
                    const target = userMetrics.targets[metric] || 0
                    const percent = getPercentage(achieved, target)
                    const color = getBadgeColor(percent)

                    return (
                      <div
                        key={metric}
                        style={{
                          background: '#f8f9fa',
                          borderRadius: '12px',
                          padding: '1rem',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginBottom: '8px' }}>
                          {t(metric, metric === 'Visits' ? 'زيارات' : metric === 'Calls' ? 'مكالمات' : 'عروض أسعار')}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a202c' }}>
                            {achieved}
                          </span>
                          <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
                            / {target}
                          </span>
                        </div>
                        <CProgress
                          value={percent}
                          color={color}
                          style={{ height: '8px', borderRadius: '4px' }}
                        />
                        <div style={{ marginTop: '6px' }}>
                          <CBadge color={color} style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                            {percent}%
                          </CBadge>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                {/* Visit Button */}
                <button
                  onClick={handleVisitStart}
                  disabled={!eligibility.canVisit}
                  style={{
                    background: eligibility.canVisit
                      ? 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)'
                      : '#e2e8f0',
                    color: eligibility.canVisit ? '#ffffff' : '#94a3b8',
                    border: 'none',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    cursor: eligibility.canVisit ? 'pointer' : 'not-allowed',
                    transition: 'all 0.3s ease',
                    boxShadow: eligibility.canVisit ? '0 4px 12px rgba(99, 78, 155, 0.3)' : 'none',
                    opacity: eligibility.canVisit ? 1 : 0.6,
                  }}
                  onMouseEnter={(e) => {
                    if (eligibility.canVisit) {
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = '0 6px 16px rgba(99, 78, 155, 0.4)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (eligibility.canVisit) {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(99, 78, 155, 0.3)'
                    }
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                    <FaMapMarkerAlt style={{ fontSize: '32px' }} />
                    <div>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '4px' }}>
                        {t('Record Visit', 'تسجيل زيارة')}
                      </div>
                      <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>
                        {eligibility.canVisit
                          ? t('Available for this customer', 'متاح لهذا العميل')
                          : t('Only for customers inside Riyadh', 'فقط للعملاء داخل الرياض')}
                      </div>
                    </div>
                  </div>
                </button>

                {/* Call Button */}
                <button
                  onClick={handleCallStart}
                  style={{
                    background: eligibility.callPriority === 1
                      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                      : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: eligibility.callPriority === 1
                      ? '0 4px 12px rgba(16, 185, 129, 0.3)'
                      : '0 4px 12px rgba(99, 102, 241, 0.3)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = eligibility.callPriority === 1
                      ? '0 6px 16px rgba(16, 185, 129, 0.4)'
                      : '0 6px 16px rgba(99, 102, 241, 0.4)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = eligibility.callPriority === 1
                      ? '0 4px 12px rgba(16, 185, 129, 0.3)'
                      : '0 4px 12px rgba(99, 102, 241, 0.3)'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                    <FaPhone style={{ fontSize: '32px' }} />
                    <div>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '4px' }}>
                        {t('Record Call', 'ملخص مكالمة')}
                      </div>
                      <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>
                        {eligibility.callPriority === 1
                          ? t('High Priority', 'أولوية عالية')
                          : t('Available', 'متاح')}
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              {/* Eligibility Info */}
              {/* <div
                style={{
                  marginTop: '1.5rem',
                  padding: '1rem',
                  background: '#eef2ff',
                  borderRadius: '12px',
                  border: '1px solid #c7d2fe',
                }}
              >
                {/* <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}> */}
                  <FaInfoCircle style={{ color: '#6366f1', fontSize: '20px', marginTop: '2px', flexShrink: 0 }} />
                  <div style={{ fontSize: '0.875rem', color: '#4338ca' }}>
                    <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
                      <li>
                        {t('Calls have priority: ', 'المكالمات لها أولوية: ')}
                        {t('Priority 1: Customers outside Riyadh or without @nazeel.com email', 'الأولوية 1: العملاء خارج الرياض أو بدون بريد @nazeel.com')}
                        {', '}
                        {t('Priority 2: Customers inside Riyadh', 'الأولوية 2: العملاء داخل الرياض')}
                      </li>
                    </ul>
                  </div>
                {/* </div> */}
              {/* </div> */}
            </div>
          ) : actionType === 'visit' ? (
            // Visit Form
            <div>
              <h5 style={{ marginBottom: '1.5rem', fontWeight: 700, color: '#1a202c' }}>
                {t('Record Visit', 'تسجيل زيارة')}
              </h5>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#1a202c' }}>
                    {t('Visit Outcome *', 'نتيجة الزيارة *')}
                  </label>
                  <select
                    value={visitOutcome}
                    onChange={(e) => setVisitOutcome(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '1rem',
                    }}
                  >
                    <option value="">{t('Select outcome', 'اختر النتيجة')}</option>
                    <option value="success">{t('Successful', 'ناجحة')}</option>
                    <option value="partial">{t('Partially Successful', 'ناجحة جزئياً')}</option>
                    <option value="failed">{t('Failed', 'فاشلة')}</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#1a202c' }}>
                    {t('Visit Summary *', 'ملخص الزيارة *')}
                  </label>
                  <textarea
                    value={visitSummary}
                    onChange={(e) => setVisitSummary(e.target.value)}
                    rows={4}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '1rem',
                      resize: 'vertical',
                    }}
                    placeholder={t('Describe what happened during the visit...', 'اوصف ما حدث أثناء الزيارة...')}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#1a202c' }}>
                    {t('Next Action', 'الإجراء التالي')}
                  </label>
                  <input
                    type="text"
                    value={nextAction}
                    onChange={(e) => setNextAction(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '1rem',
                    }}
                    placeholder={t('What should be done next?', 'ماذا يجب أن يتم بعد ذلك؟')}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#1a202c' }}>
                    {t('Notes', 'ملاحظات')}
                  </label>
                  <textarea
                    value={visitNote}
                    onChange={(e) => setVisitNote(e.target.value)}
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '1rem',
                      resize: 'vertical',
                    }}
                    placeholder={t('Additional notes...', 'ملاحظات إضافية...')}
                  />
                </div>

                <div>
                  <button
                    onClick={() => setShowCamera(true)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '2px dashed #cbd5e1',
                      background: '#f8f9fa',
                      color: '#6366f1',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    {capturedPicture ? (
                      <>
                        <FaCheckCircle style={{ color: '#10b981' }} />
                        {t('Photo Captured', 'تم التقاط الصورة')}
                      </>
                    ) : (
                      <>
                        <FaMapMarkerAlt />
                        {t('Capture Photo', 'التقاط صورة')}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // Call Form
            <div>
              <h5 style={{ marginBottom: '1.5rem', fontWeight: 700, color: '#1a202c' }}>
                {t('Record Call', 'تسجيل مكالمة')}
              </h5>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#1a202c' }}>
                    {t('Call Outcome *', 'نتيجة المكالمة *')}
                  </label>
                  <select
                    value={callOutcome}
                    onChange={(e) => setCallOutcome(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '1rem',
                    }}
                  >
                    <option value="">{t('Select outcome', 'اختر النتيجة')}</option>
                    <option value="reached">{t('Reached', 'تم الوصول')}</option>
                    <option value="no_answer">{t('No Answer', 'لا إجابة')}</option>
                    <option value="busy">{t('Busy', 'مشغول')}</option>
                    <option value="voicemail">{t('Voicemail', 'صوتي')}</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#1a202c' }}>
                    {t('Notes', 'ملاحظات')}
                  </label>
                  <textarea
                    value={callNote}
                    onChange={(e) => setCallNote(e.target.value)}
                    rows={4}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '1rem',
                      resize: 'vertical',
                    }}
                    placeholder={t('Call details and conversation notes...', 'تفاصيل المكالمة وملاحظات المحادثة...')}
                  />
                </div>
              </div>
            </div>
          )}
        </CModalBody>

        <CModalFooter
          style={{
            background: '#ffffff',
            borderTop: '1px solid #e2e8f0',
            padding: '1rem 1.5rem',
          }}
        >
          <CButton
            color="secondary"
            onClick={() => {
              if (actionType) {
                setActionType(null)
              } else {
                onClose()
              }
            }}
            disabled={loading}
            style={{ borderRadius: '8px', padding: '10px 20px' }}
          >
            {actionType ? t('Back', 'رجوع') : t('Close', 'إغلاق')}
          </CButton>

          {actionType === 'visit' && (
            <CButton
              color="primary"
              onClick={handleVisitSubmit}
              disabled={loading || !visitOutcome || !visitSummary}
              style={{
                borderRadius: '8px',
                padding: '10px 20px',
                background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                border: 'none',
              }}
            >
              {loading ? (
                <>
                  <CSpinner size="sm" style={{ marginRight: '8px' }} />
                  {t('Submitting...', 'جاري الإرسال...')}
                </>
              ) : (
                t('Submit Visit', 'إرسال الزيارة')
              )}
            </CButton>
          )}

          {actionType === 'call' && (
            <CButton
              color="success"
              onClick={handleCallSubmit}
              disabled={loading || !callOutcome}
              style={{
                borderRadius: '8px',
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                border: 'none',
              }}
            >
              {loading ? (
                <>
                  <CSpinner size="sm" style={{ marginRight: '8px' }} />
                  {t('Submitting...', 'جاري الإرسال...')}
                </>
              ) : (
                t('Submit Call', 'إرسال المكالمة')
              )}
            </CButton>
          )}
        </CModalFooter>
      </CModal>

 {createPortal(
        <CameraCaptureModal
          isOpen={showCameraModal}
          onClose={() => {
            setShowCameraModal(false);
            setIsPicturePending(false);
          }}
          onCapture={handlePictureCapture}
          user={user}
          customer={checkInCustomer || manualCheckIn}
        />,
        document.body
      )}
    </>
  )

}

export default CustomerActionModal

