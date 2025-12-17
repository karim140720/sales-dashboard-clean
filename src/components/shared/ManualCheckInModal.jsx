import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

// This component no longer renders a modal itself. Instead it listens for the
// 'open-manual-checkin' event (dispatched by the bottom nav) and navigates to
// the Customers page with location.state.openManualCheckin=true so the existing
// modal inside `src/views/pages/Customers.js` can open.
export default function ManualCheckInModal() {
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (e) => {
      try {
        navigate('/customers', { state: { modalopen: true } })
      } catch (err) {
        // ignore navigation errors in weird test environments
      }
    }
    window.addEventListener('open-manual-checkin', handler)
    return () => window.removeEventListener('open-manual-checkin', handler)
  }, [navigate])

  return null
}