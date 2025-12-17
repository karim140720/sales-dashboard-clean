import { hasPermission, PERMISSIONS } from '../context/permissions'
import React, { useEffect, useState } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CFormSelect,
  CButton,
  CTable,
  CAlert,
  CFormInput,
} from '@coreui/react'
import { sendNotificationToUsers } from '../utils/notification'
import { USER_ROLES } from '../context/AuthContext'

// يجب تحديث هذا الرابط برابط Google Apps Script الخاص بك
const GOOGLE_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxsBrKuKOlKJVvOCUR4dAxuKLfM3eGjw3rPZIcsLYNVD1lgTip6xcYJgBBf_yi7r9d3/exec'

const AdminPanel = () => {
  const [customers, setCustomers] = useState([])
  const [role, setRole] = useState(USER_ROLES[0])
  const [username, setUsername] = useState('admin')
  const [error, setError] = useState(null)
  const [notificationMsg, setNotificationMsg] = useState('')
  const [markedUsers, setMarkedUsers] = useState([]) // Example: array of usernames

  useEffect(() => {
    fetch(`${GOOGLE_APPS_SCRIPT_URL}?action=getCustomers&role=${role}&username=${username}`, {
      method: 'GET',
      mode: 'cors',
      headers: {
        'Accept': 'application/json',
      }
    })
      .then((res) => res.json())
      .then((data) => setCustomers(data.customers || []))
      .catch(() => setError('فشل في تحميل العملاء'))
  }, [role, username])

  // Example: Mark users by selection (for demo, mark all customers)
  useEffect(() => {
    setMarkedUsers(customers.map((c) => c.repUsername).filter(Boolean))
  }, [customers])

  const handleSendNotification = async () => {
    if (!notificationMsg.trim()) return
    
    try {
      await sendNotificationToUsers({
        title: 'إشعار إداري',
        content: notificationMsg,
        sender: 'admin',
        importance: 'Normal',
        users: markedUsers
      })
      setNotificationMsg('')
      setError(null)
    } catch (err) {
      setError('فشل في إرسال الإشعار')
    }
  }

  return (
    <CRow className="justify-content-center">
      <CCol xs={12} md={10} lg={8}>
        <CCard className="mb-4">
          <CCardHeader>لوحة إدارة العملاء والمندوبين</CCardHeader>
          <CCardBody>
            {error && <CAlert color="danger">{error}</CAlert>}
            <CFormSelect className="mb-3" value={role} onChange={(e) => setRole(e.target.value)}>
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </option>
              ))}
            </CFormSelect>
            <div className="mb-3 d-flex align-items-center gap-2">
              <CFormInput
                placeholder="اكتب رسالة إشعار للمرشحين..."
                value={notificationMsg}
                onChange={(e) => setNotificationMsg(e.target.value)}
                style={{ maxWidth: 400 }}
              />
              <CButton
                color="primary"
                onClick={handleSendNotification}
                disabled={!notificationMsg.trim()}
              >
                إرسال إشعار
              </CButton>
            </div>
            <CTable striped hover responsive>
              <thead>
                <tr>
                  <th>اسم العميل</th>
                  <th>رقم التليفون</th>
                  <th>النشاط</th>
                  <th>المندوب</th>
                  <th>المدير</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c, i) => (
                  <tr key={i}>
                    <td>{c.name}</td>
                    <td>{c.phone}</td>
                    <td>{c.activity}</td>
                    <td>{c.repUsername}</td>
                    <td>{c.managerUsername || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </CTable>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default AdminPanel
