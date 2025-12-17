import React, { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react'

// routes config
import routes from '../routes'
import ProtectedRoute from './ProtectedRoute'

const protectedRouteMap = {
  '/user-management': 'userManagement',
  '/audit-log': 'auditLog',
  '/user-roles': 'userRoles', // Protect User Roles page for admin only
  '/user-roles-management': 'roleManagement', // Protect User Roles Management page for admin only
}

const AppContent = () => {
  return (
    <CContainer className="px-3 px-md-4 app-content-container" fluid style={{ maxWidth: '100%', overflowX: 'hidden' }}>
      {/* NON-BLOCKING Suspense: Show empty fallback for instant render */}
      <Suspense fallback={null}>
        <Routes>
          {routes.map((route, idx) => {
            if (!route.element) return null
            const permissionKey = protectedRouteMap[route.path]
            const Element = route.element
            return (
              <Route
                key={idx}
                path={route.path}
                exact={route.exact}
                name={route.name}
                element={
                  permissionKey ? (
                    <ProtectedRoute permissionKey={permissionKey}>
                      <Element />
                    </ProtectedRoute>
                  ) : (
                    <Element />
                  )
                }
              />
            )
          })}
          {/* Removed conflicting redirect - route at '/' already handles it */}
        </Routes>
      </Suspense>
    </CContainer>
  )
}

export default React.memo(AppContent)
