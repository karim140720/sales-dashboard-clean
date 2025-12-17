import React, { useState, useEffect } from 'react'
import { CCard, CCardBody, CCardHeader, CFormInput, CButton, CAlert } from '@coreui/react'
import useAuth from '../../context/AuthContext'

const UserProfile = () => {
  const { user } = useAuth()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setForm({ password: '', confirm: '' })
    setSuccess('')
    setError('')
  }, [user])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSave = async () => {
    if (!form.password || form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const idx = users.findIndex((u) => u.username === user.username)
    if (idx === -1) {
      setError('User not found.')
      return
    }
    users[idx].password = await hashPassword(form.password)
    localStorage.setItem('users', JSON.stringify(users))
    setSuccess('Password updated successfully.')
    setForm({ password: '', confirm: '' })
  }

  return (
    <CCard className="mb-4">
      <CCardHeader>My Profile</CCardHeader>
      <CCardBody>
        <div>
          <b>Username:</b> {user.username}
        </div>
        <div>
          <b>Role:</b> {user.role}
        </div>
        <hr />
        <h6>Change Password</h6>
        {success && <CAlert color="success">{success}</CAlert>}
        {error && <CAlert color="danger">{error}</CAlert>}
        <CFormInput
          className="mb-2"
          name="password"
          label="New Password"
          type="password"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
        />
        <CFormInput
          className="mb-2"
          name="confirm"
          label="Confirm Password"
          type="password"
          value={form.confirm}
          onChange={handleChange}
          autoComplete="new-password"
        />
        <CButton color="primary" onClick={handleSave}>
          Update Password
        </CButton>
      </CCardBody>
    </CCard>
  )
}

export default UserProfile;
