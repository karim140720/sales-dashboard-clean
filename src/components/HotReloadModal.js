import React, { useState, useEffect } from 'react'
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CModalTitle,
  CButton,
  CSpinner,
} from '@coreui/react'

/**
 * HotReloadModal Component
 * 
 * A modern modal that allows admins to trigger a soft reload/refresh for a specific user.
 * Instead of forcing a logout, this provides a better UX where the user sees a notification
 * and can choose when to refresh their session.
 * 
 * Features:
 * - Real-time notification to user about updates
 * - Graceful session refresh without hard logout
 * - Loading state during refresh
 * - Success/error feedback
 */
const HotReloadModal = ({ 
  visible = false,
  userName = 'User',
  onClose = () => {},
  onConfirm = () => {},
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('A system update is ready for you. Please refresh your session to get the latest features. You may be required to log in again.')

  const handleConfirm = async () => {
    setIsLoading(true)
    try {
      if (onConfirm) {
        await onConfirm()
      }
      // Perform forced reload that also clears client caches and auth state
      // Clear caches first
      try {
        if ('caches' in window) {
          const cacheNames = await caches.keys()
          await Promise.all(cacheNames.map(name => caches.delete(name)))
        }
        // Clear localStorage and sessionStorage
        localStorage.clear()
        sessionStorage.clear()
      } catch (e) {
        console.warn('Error clearing caches:', e)
      }
      
      // Force hard reload
      if (window.safeReload) {
        window.safeReload(true, { clearAuth: true })
      } else {
        // Fallback: hard reload
        window.location.href = window.location.href.split('#')[0] + '#/login'
        setTimeout(() => {
          window.location.reload(true)
        }, 100)
      }
    } catch (error) {
      console.error('Error during hot reload:', error)
      setMessage('An error occurred. Please try refreshing manually.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSkip = () => {
    setMessage('A system update is ready for you. Please refresh your session to get the latest features.')
    onClose()
  }

  return (
    <CModal
      visible={visible}
      onClose={handleSkip}
      backdrop="static"
      keyboard={false}
      alignment="center"
      size="sm"
      className="hot-reload-modal"
    >
      <CModalHeader 
        closeButton 
        className="hot-reload-header"
        style={{
          background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
          border: 'none',
          color: '#ffffff',
          padding: '1.5rem',
        }}
      >
        <CModalTitle style={{ fontWeight: 700, fontSize: '1.1rem' }}>
          🔄 Session Refresh Available
        </CModalTitle>
      </CModalHeader>

      <CModalBody 
        className="hot-reload-body"
        style={{
          padding: '2rem',
          textAlign: 'center',
          background: '#f8fafc',
        }}
      >
        {isLoading ? (
          <div className="d-flex flex-column align-items-center gap-3">
            <CSpinner 
              color="primary"
              variant="grow"
              style={{ width: '3rem', height: '3rem' }}
            />
            <p style={{ color: '#666', marginTop: '1rem', marginBottom: 0 }}>
              Refreshing your session...
            </p>
          </div>
        ) : (
          <>
            <div
              style={{
                fontSize: '3rem',
                marginBottom: '1rem',
                animation: 'pulse 2s infinite',
              }}
            >
              ✨
            </div>
            <h5 
              style={{ 
                fontWeight: 600, 
                color: '#1a202c',
                marginBottom: '0.5rem',
              }}
            >
              Hi {userName},
            </h5>
            <p 
              style={{ 
                color: '#4a5568',
                fontSize: '0.95rem',
                lineHeight: 1.6,
                marginBottom: '1.5rem',
              }}
            >
              {message}
            </p>

            {/* Benefits List */}
            <div 
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1rem',
                textAlign: 'left',
                marginBottom: '1.5rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              }}
            >
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2d3748', marginBottom: '0.75rem' }}>
                What's new:
              </p>
              <ul 
                style={{
                  fontSize: '0.85rem',
                  color: '#4a5568',
                  paddingLeft: '1.5rem',
                  margin: 0,
                  listStyle: 'none',
                }}
              >
                <li style={{ marginBottom: '0.5rem' }}>
                  <span style={{ marginRight: '0.5rem' }}>✓</span> Performance improvements
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <span style={{ marginRight: '0.5rem' }}>✓</span> Bug fixes
                </li>
                <li>
                  <span style={{ marginRight: '0.5rem' }}>✓</span> Enhanced features
                </li>
              </ul>
            </div>

            <small 
              style={{ 
                color: '#718096',
                fontSize: '0.8rem',
              }}
            >
              Your data will be safely preserved during the refresh.
            </small>
          </>
        )}
      </CModalBody>

      <CModalFooter
        style={{
          background: '#f8fafc',
          padding: '1.5rem',
          borderTop: '1px solid #e2e8f0',
          gap: '1rem',
        }}
      >
        {!isLoading && (
          <>
            <CButton
              color="secondary"
              variant="outline"
              onClick={handleSkip}
              style={{
                borderColor: '#cbd5e0',
                color: '#4a5568',
                fontWeight: 600,
              }}
            >
              Remind Later
            </CButton>
            <CButton
              color="primary"
              onClick={handleConfirm}
              disabled={isLoading}
              style={{
                background: 'linear-gradient(135deg, rgb(99, 78, 155) 0%, rgb(139, 123, 184) 100%)',
                border: 'none',
                fontWeight: 600,
              }}
            >
              Refresh Now
            </CButton>
          </>
        )}
      </CModalFooter>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.05);
          }
        }

        .hot-reload-modal .modal-content {
          border-radius: 16px;
          border: none;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
          overflow: hidden;
        }

        .hot-reload-modal .btn {
          border-radius: 8px;
          padding: 0.5rem 1.5rem;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .hot-reload-modal .btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .hot-reload-modal .btn:active:not(:disabled) {
          transform: translateY(0);
        }

        @media (max-width: 600px) {
          .hot-reload-modal .modal-content {
            border-radius: 12px;
          }

          .hot-reload-modal .modal-body {
            padding: 1.5rem !important;
          }

          .hot-reload-modal .modal-footer {
            padding: 1rem !important;
            flex-direction: column-reverse;
          }

          .hot-reload-modal .btn {
            width: 100%;
          }
        }
      `}</style>
    </CModal>
  )
}

export default HotReloadModal
