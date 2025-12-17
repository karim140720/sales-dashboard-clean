import React, { useMemo, useCallback } from 'react'
import { FixedSizeList as List } from 'react-window'
import {
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'

/**
 * Virtualized Customer Table Component
 * Renders only visible rows in the viewport to improve performance
 * 
 * Props:
 * - data: Array of customer rows
 * - columns: Column definitions
 * - renderRow: Function to render each row
 * - rowHeight: Height of each row (default: 60)
 * - containerHeight: Container height (default: 500)
 */
const VirtualizedCustomerTable = ({
  data = [],
  columns = [],
  renderRow,
  rowHeight = 60,
  containerHeight = 500,
}) => {
  // Memoize data to prevent unnecessary re-renders
  const memoizedData = useMemo(() => data, [data])

  // Row renderer for react-window
  const Row = useCallback(({ index, style }) => (
    <div style={style}>
      {renderRow ? renderRow(memoizedData[index], index) : null}
    </div>
  ), [memoizedData, renderRow])

  if (!memoizedData || memoizedData.length === 0) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>No data available</div>
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <List
        height={containerHeight}
        itemCount={memoizedData.length}
        itemSize={rowHeight}
        width="100%"
        overscanCount={5}
      >
        {Row}
      </List>
    </div>
  )
}

export default React.memo(VirtualizedCustomerTable)
