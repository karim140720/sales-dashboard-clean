import React from 'react'
import { CFooter } from '@coreui/react'

const AppFooter = () => {
  return (
    <CFooter className="footer-px-4">
      <div className="footer-ms-auto">
        <span>Dhyafatech.com © 2025, All Rights Reserved</span>
      </div>
    </CFooter>
  )
}

export default React.memo(AppFooter)
