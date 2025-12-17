import React, { useMemo, useCallback } from 'react'
import { CTableRow, CTableDataCell } from '@coreui/react'

/**
 * Optimized Customer Table Row Component
 * Memoized to prevent unnecessary re-renders when parent data changes
 * 
 * Props:
 * - item: Customer data object
 * - index: Row index
 * - lastVisit: Last visit data (memoized from parent)
 * - lastCrm: Last CRM activity (memoized from parent)
 * - onCheckInClick: Handler for check-in button
 * - renderCells: Function to render cell contents
 */
const OptimizedCustomerTableRow = React.memo(({
  item,
  index,
  lastVisit,
  lastCrm,
  onCheckInClick,
  renderCells,
}) => {
  // Memoize callbacks
  const handleCheckIn = useCallback(() => {
    if (onCheckInClick) {
      onCheckInClick(item)
    }
  }, [item, onCheckInClick])

  // Memoize computed values
  const statusInfo = useMemo(() => ({
    hasVisit: !!lastVisit,
    hasCrm: !!lastCrm,
    lastActivity: lastVisit || lastCrm,
  }), [lastVisit, lastCrm])

  return (
    <CTableRow
      style={{
        willChange: 'auto',
        transition: 'background-color 0.2s ease'
      }}
    >
      {renderCells ? (
        renderCells({ item, index, statusInfo, handleCheckIn })
      ) : (
        <>
          <CTableDataCell className="text-center align-middle">
            <span style={{ fontWeight: 600, fontSize: '1em' }}>
              {item.CustomerName}
            </span>
          </CTableDataCell>
          {/* Add more cells as needed */}
        </>
      )}
    </CTableRow>
  )
}, (prevProps, nextProps) => {
  // Custom comparison to avoid re-renders
  return (
    prevProps.item === nextProps.item &&
    prevProps.index === nextProps.index &&
    prevProps.lastVisit === nextProps.lastVisit &&
    prevProps.lastCrm === nextProps.lastCrm &&
    prevProps.onCheckInClick === nextProps.onCheckInClick &&
    prevProps.renderCells === nextProps.renderCells
  )
})

OptimizedCustomerTableRow.displayName = 'OptimizedCustomerTableRow'

export default OptimizedCustomerTableRow
