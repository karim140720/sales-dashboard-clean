import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CButton,
  CCard,
  CSpinner,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilPeople } from '@coreui/icons'
import { useAuth } from '../../../context/AuthContext'
import { hashPassword } from '../../../context/AuthContext'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isNewUser, setIsNewUser] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  
  // Unified login handler: verify user and password on login
  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result === true) {
      navigate('/')
    } else if (result && result.status === 'new_user') {
      setIsNewUser(true)
      setInfo('Welcome! Please set your password to continue.')
    } else {
      setError('Invalid email or password.')
    }
  }

  // Handle new password creation
  const handleSetPassword = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!newPassword || !confirmPassword) {
      setError('Please enter and confirm your new password.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    const success = await login(email, newPassword, { setPassword: true })
    setLoading(false)
    if (success === true) {
      navigate('/')
    } else {
      setError('Failed to set password. Please try again.')
    }
  }

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100vw',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ position: 'relative', zIndex: 1, width: '100%' }}>
        <CContainer>
          <CRow className="justify-content-center">
            <CCol xs={12} sm={10} md={7} lg={5} xl={4}>
              <CCardGroup>
                <CCard
                  className="p-4 login-modal-card"
                  style={{
                    background: 'rgba(255,255,255,0.10)',
                    WebkitBackdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    marginLeft: 'auto',
                    marginRight: 'auto',
                  }}
                >
                  <CCardBody>
                    <div className="text-center mb-4">
                      <img
                        src="https://i.postimg.cc/KYZ2n2mq/dhyafatech-logo-648q-fo.png"
                        alt="Logo"
                        style={{
                          marginBottom: 12,
                          maxWidth: '100%',
                          height: 'auto',
                        }}
                      />
                    </div>
                    {!isNewUser ? (
                      <CForm onSubmit={handleFormSubmit}>
                        <div style={{ maxWidth: 320, margin: '0 auto' }}>
                          {error && (
                            <CAlert color="danger" className="mb-3">
                              {error}
                            </CAlert>
                          )}
                          {info && (
                            <CAlert color="info" className="mb-3">
                              {info}
                            </CAlert>
                          )}
                          {loading && (
                            <div className="text-center my-3">
                              <CSpinner color="primary" />
                            </div>
                          )}
                          <CInputGroup className="mb-3">
                            <CInputGroupText>
                              <CIcon icon={cilPeople} />
                            </CInputGroupText>
                            <CFormInput
                              placeholder="Email"
                              autoComplete="username"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              required
                              disabled={loading}
                            />
                          </CInputGroup>
                          <CInputGroup className="mb-4">
                            <CInputGroupText>
                              <CIcon icon={cilLockLocked} />
                            </CInputGroupText>
                            <CFormInput
                              type={showPassword ? 'text' : 'password'}
                              placeholder="Password"
                              autoComplete="current-password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              required
                              disabled={loading}
                            />
                          </CInputGroup>
                          <div className="mb-3">
                            <input
                              type="checkbox"
                              id="showPassword"
                              checked={showPassword}
                              onChange={() => setShowPassword((v) => !v)}
                              disabled={loading}
                            />
                            <label htmlFor="showPassword" style={{ marginLeft: 8 }}>
                              Show Password
                            </label>
                          </div>
                          <CRow>
                            <CCol xs={6}>
                              <CButton type="submit" color="primary" className="px-4" disabled={loading}>
                                {loading ? 'Logging in...' : 'Login'}
                              </CButton>
                            </CCol>
                          </CRow>
                        </div>
                      </CForm>
                    ) : (
                      <CForm onSubmit={handleSetPassword}>
                        {error && (
                          <CAlert color="danger" className="mb-3">
                            {error}
                          </CAlert>
                        )}
                        {info && (
                          <CAlert color="info" className="mb-3">
                            {info}
                          </CAlert>
                        )}
                        {loading && (
                          <div className="text-center my-3">
                            <CSpinner color="primary" />
                          </div>
                        )}
                        <CInputGroup className="mb-3">
                          <CInputGroupText>New Password</CInputGroupText>
                          <CFormInput
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            disabled={loading}
                          />
                        </CInputGroup>
                        <CInputGroup className="mb-3">
                          <CInputGroupText>Confirm Password</CInputGroupText>
                          <CFormInput
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            disabled={loading}
                          />
                        </CInputGroup>
                        <CButton type="submit" color="primary" className="px-4" disabled={loading}>
                          {loading ? 'Setting...' : 'Set Password'}
                        </CButton>
                      </CForm>
                    )}
                  </CCardBody>
                </CCard>
              </CCardGroup>
            </CCol>
          </CRow>
        </CContainer>
      </div>
    </div>
  )
}

export default Login
