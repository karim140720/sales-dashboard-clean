import React, { useState, useEffect, useRef } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
  CButton,
  CAlert,
  CFormLabel,
  CForm,
} from '@coreui/react'
import { useAuth } from '../../context/AuthContext'

const defaultProfile = 'https://i.postimg.cc/FsN3dMjx/image.png'

const UserProfilePage = () => {
  const { user } = useAuth()
  const [form, setForm] = useState({
    profilePic: '',
    displayName: '',
    password: '',
    confirm: '',
    email: '',
    phone: '',
    role: '',
    manager: '',
    username: '',
  })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const fileInputRef = useRef()

  useEffect(() => {
    // Load user data from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const u = users.find((u) => u.username === user.username)
    if (u) {
      setForm({
        profilePic: u.profilePic || '',
        displayName: u.displayName || '',
        password: '',
        confirm: '',
        email: u.email || '',
        phone: u.phone || '',
        role: u.role || '',
        manager: u.manager || '',
        username: u.username || '',
      })
    }
  }, [user])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handlePicChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (ev) => setForm((f) => ({ ...f, profilePic: ev.target.result }))
      reader.readAsDataURL(file)
    }
  }

  const handleSave = async () => {
    if (form.password && form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const idx = users.findIndex((u) => u.username === user.username)
    if (idx === -1) {
      setError('User not found.')
      return
    }
    // Only allow editing allowed fields
    users[idx].profilePic = form.profilePic
    users[idx].displayName = form.displayName
    if (form.password) {
      const hashed = await import('../../utils/hash').then((m) => m.hashPassword(form.password))
      users[idx].password = hashed
    }
    // Restricted fields: only editable by admin, supervisor, manager
    // (implement field-level permission if needed)
    setSuccess('Profile updated successfully.')
    localStorage.setItem('users', JSON.stringify(users))
    setForm((f) => ({ ...f, password: '', confirm: '' }))
  }

  return (
    <CCard className="mb-4" style={{ maxWidth: 500, margin: '0 auto' }}>
      <CCardHeader>My Profile</CCardHeader>
      <CCardBody>
        <CForm
          onSubmit={async (e) => {
            e.preventDefault()
            await handleSave()
          }}
        >
          {success && <CAlert color="success">{success}</CAlert>}
          {error && <CAlert color="danger">{error}</CAlert>}
          <div className="mb-3 text-center">
            <img
              src={form.profilePic || defaultProfile}
              alt="Profile"
              style={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                objectFit: 'cover',
                background: '#eee',
              }}
              onClick={() => fileInputRef.current.click()}
            />
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              ref={fileInputRef}
              onChange={handlePicChange}
            />
            <div className="small text-muted">Click image to change</div>
            <CButton
              color="danger"
              size="sm"
              className="mt-2"
              onClick={() => setForm((f) => ({ ...f, profilePic: '' }))}
            >
              Remove Picture
            </CButton>
          </div>
          <CFormLabel>Visible Name</CFormLabel>
          <CFormInput
            className="mb-2"
            name="displayName"
            value={form.displayName}
            onChange={handleChange}
          />
          <CFormLabel>New Password</CFormLabel>
          <CFormInput
            className="mb-2"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          <CFormLabel>Confirm Password</CFormLabel>
          <CFormInput
            className="mb-2"
            name="confirm"
            type="password"
            value={form.confirm}
            onChange={handleChange}
            autoComplete="new-password"
          />
          <hr />
          <CFormLabel>Username</CFormLabel>
          <CFormInput className="mb-2" name="username" value={form.username} disabled />
          <CFormLabel>Email</CFormLabel>
          <CFormInput className="mb-2" name="email" value={form.email} disabled />
          <CFormLabel>Phone Number</CFormLabel>
          <CFormInput className="mb-2" name="phone" value={form.phone} disabled />
          <CFormLabel>Role</CFormLabel>
          <CFormInput className="mb-2" name="role" value={form.role} disabled />
          <CFormLabel>Direct Manager</CFormLabel>
          <CFormInput className="mb-2" name="manager" value={form.manager} disabled />
          <div className="d-grid mt-3">
            <CButton color="primary" type="submit">
              Save Changes
            </CButton>
          </div>
        </CForm>
      </CCardBody>
    </CCard>
  )
}

export default UserProfilePage
