import React, { useState, useEffect, useMemo } from 'react';
import { 
  CCard, 
  CCardHeader, 
  CCardBody, 
  CRow, 
  CCol, 
  CDropdown, 
  CDropdownToggle, 
  CDropdownMenu, 
  CDropdownItem, 
  CButton, 
  CFormInput,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CProgress,
  CSpinner,
  CBadge
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import {
  cilCheckCircle,
  cilXCircle,
  cilWarning,
  cilChartLine,
  cilClock,
  cilArrowRight,
  cilList,
  cilInfo,
  cilTruck,
  cilReload,
  cilUser
} from '@coreui/icons';
import { format, startOfDay, endOfDay, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subMonths, parseISO, differenceInHours, differenceInDays } from 'date-fns';
import { getSheetData } from '../../views/dashboard/googleSheets';
import '../../styles/modern-page.css'; // Modern styling

// Debug helper: enable by adding ?debugOrders=1 to the URL
const DEBUG = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debugOrders') === '1';

// Helper to fetch CSV from Google Sheets
async function fetchGoogleSheetCsv(sheetId, gid) {
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  const res = await fetch(url);
  const csv = await res.text();
  const rows = csv.split('\n').map(r => r.split(','));
  const header = rows[0].map(h => h.trim().toLowerCase().replace(/\s+/g, '_'));
  const data = rows.slice(1).filter(r => r.length === header.length).map(row => {
    const obj = {};
    header.forEach((h, i) => {
      obj[h.trim()] = row[i] ? row[i].trim() : '';
    });
    return obj;
  });
  return data;
}

// Helper to parse custom date formats
function parseCustomDate(str) {
  if (!str) return null;
  if (typeof str !== 'string') return new Date(str);
  
  // Handle DD/MM/YYYY HH:mm:ss format
  if (str.includes('/')) {
    const [datePart, timePart] = str.split(' ');
    if (!datePart) return null;
    const [d, m, y] = datePart.split('/').map(Number);
    if (!d || !m || !y) return null;
    let h = 0, min = 0, s = 0;
    if (timePart) {
      [h, min, s] = timePart.split(':').map(Number);
    }
    return new Date(y, m - 1, d, h, min, s);
  }
  
  // Handle YYYY-MM-DD HH:mm:ss format (from logs)
  if (str.includes('-') && str.includes(':')) {
    const [datePart, timePart] = str.split(' ');
    if (datePart && timePart) {
      const [y, m, d] = datePart.split('-').map(Number);
      const [h, min, s] = timePart.split(':').map(Number);
      if (y && m && d) {
        return new Date(y, m - 1, d, h || 0, min || 0, s || 0);
      }
    }
  }
  
  // Try standard Date parsing
  const date = new Date(str);
  return isNaN(date.getTime()) ? null : date;
}

// Modern gradient card component (matching CRMInsights style)
const InsightCard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  color = 'primary', 
  trend, 
  progress,
  children 
}) => {
  const colorMap = {
    primary: { bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', text: '#fff' },
    success: { bg: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)', text: '#fff' },
    warning: { bg: 'linear-gradient(135deg, #c084fc 0%, #9333ea 100%)', text: '#fff' },
    info: { bg: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', text: '#fff' },
    danger: { bg: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)', text: '#fff' },
    dark: { bg: 'linear-gradient(135deg, #6b21a8 0%, #4c1d95 100%)', text: '#fff' },
  };

  const colors = colorMap[color] || colorMap.primary;

  return (
    <CCard 
      className="mb-4 shadow-sm border-0" 
      style={{ 
        background: colors.bg,
        color: colors.text,
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
      }}
    >
      <CCardBody className="p-4">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <div className="text-white-50 small mb-1" style={{ opacity: 0.9 }}>
              {title}
            </div>
            <div className="h3 mb-0 fw-bold">{value}</div>
            {subtitle && (
              <div className="small mt-1" style={{ opacity: 0.8 }}>
                {subtitle}
              </div>
            )}
          </div>
          {icon && (
            <div 
              style={{ 
                width: 56, 
                height: 56, 
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CIcon icon={icon} size="xl" style={{ color: '#fff' }} />
            </div>
          )}
        </div>
        {trend && (
          <div className="d-flex align-items-center mt-2">
            <CIcon 
              icon={trend > 0 ? cilChartLine : cilArrowRight} 
              className="me-1" 
              style={{ fontSize: '14px' }}
            />
            <span className="small">
              {trend > 0 ? '+' : ''}{trend}% vs previous period
            </span>
          </div>
        )}
        {progress !== undefined && (
          <CProgress 
            className="mt-3" 
            value={progress} 
            color="light"
            style={{ height: '6px', borderRadius: '3px' }}
          />
        )}
        {children}
      </CCardBody>
    </CCard>
  );
};

// Order Logs Modal Component
const OrderLogsModal = ({ orderId, logs, isVisible, onClose }) => {
  if (!logs || logs.length === 0) {
    return (
      <CModal visible={isVisible} onClose={onClose} size="lg">
        <CModalHeader>
          <CModalTitle>Order #{orderId} - Activity Logs</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="text-center text-muted py-4">
            <CIcon icon={cilInfo} size="2xl" className="mb-3" />
            <p>No logs available for this order</p>
          </div>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={onClose}>Close</CButton>
        </CModalFooter>
      </CModal>
    );
  }

  // Sort logs by action time (newest first)
  const sortedLogs = [...logs].sort((a, b) => {
    const actionTimeA = a.action_time || a['Action Time'] || a['action time'] || '';
    const actionTimeB = b.action_time || b['Action Time'] || b['action time'] || '';
    const dateA = parseCustomDate(actionTimeA) || new Date(0);
    const dateB = parseCustomDate(actionTimeB) || new Date(0);
    return dateB - dateA;
  });

  return (
    <CModal visible={isVisible} onClose={onClose} size="lg">
      <CModalHeader>
        <CModalTitle>Order #{orderId} - Activity Logs ({logs.length})</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <div className="timeline" style={{ maxHeight: '500px', overflowY: 'auto' }}>
          {sortedLogs.map((log, index) => {
            // Handle different possible field name variations
            const actionTaken = log.action_taken || log['Action Taken'] || log['action taken'] || '';
            const statusBefore = log.status_before || log['Status Before'] || log['status before'] || '';
            const statusAfter = log.status_after || log['Status After'] || log['status after'] || '';
            const actionTakenBy = log.action_taken_by || log['Action Taken By'] || log['action taken by'] || '';
            const actionTime = log.action_time || log['Action Time'] || log['action time'] || '';
            
            const actionTimeDate = parseCustomDate(actionTime);
            const formattedTime = actionTimeDate ? format(actionTimeDate, 'PPpp') : actionTime || 'N/A';
            
            return (
              <div 
                key={index} 
                className="d-flex mb-4"
                style={{
                  borderLeft: '3px solid #8b5cf6',
                  paddingLeft: '16px',
                  position: 'relative'
                }}
              >
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <CBadge 
                        color={
                          actionTaken?.toLowerCase().includes('create') ? 'success' :
                          actionTaken?.toLowerCase().includes('status') ? 'info' :
                          actionTaken?.toLowerCase().includes('update') ? 'warning' :
                          'secondary'
                        }
                        className="me-2"
                      >
                        {actionTaken || 'Action'}
                      </CBadge>
                      {statusBefore && statusAfter && (
                        <span className="text-muted small ms-2">
                          {statusBefore} → {statusAfter}
                        </span>
                      )}
                    </div>
                    <small className="text-muted">{formattedTime}</small>
                  </div>
                  {actionTakenBy && (
                    <div className="d-flex align-items-center mt-2">
                      <CIcon icon={cilUser} className="me-2" size="sm" />
                      <span className="fw-medium">{actionTakenBy}</span>
                    </div>
                  )}
                  {/* Debug: Show all log fields if action_taken is missing */}
                  {!actionTaken && (
                    <div className="mt-2 p-2 bg-light rounded small">
                      <strong>Raw log data:</strong>
                      <pre className="mb-0" style={{ fontSize: '11px', maxHeight: '100px', overflow: 'auto' }}>
                        {JSON.stringify(log, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>Close</CButton>
      </CModalFooter>
    </CModal>
  );
};

function Orders() {
  // Orders table state
  const [ordersData, setOrdersData] = useState([]);
  const [ordersLogs, setOrdersLogs] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(true);
  const [ordersTab, setOrdersTab] = useState('All orders');
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const [selectedPreset, setSelectedPreset] = useState('all');
  const [selectedOrderLogs, setSelectedOrderLogs] = useState(null);
  const [logsModalVisible, setLogsModalVisible] = useState(false);
  const orderTabs = ['All orders', 'Active', 'Unpaid', 'Unfulfilled', 'Idle'];

  // Helper to check if an order is idle
  const isOrderIdle = (order) => {
    if (!order.timestamp) return false;
    
    const status = (order.status || '').toUpperCase();
    let orderDate = parseCustomDate(order.timestamp);
    
    if (!orderDate || isNaN(orderDate.getTime())) {
      return false;
    }

    const now = new Date();
    const hoursDiff = (now - orderDate) / (1000 * 60 * 60);
    
    // For O or Y status: idle after 5 hours
    if (['O', 'Y'].includes(status)) {
      return hoursDiff > 5;
    }
    
    // For P, E: idle after 48 hours
    if (['P', 'E'].includes(status)) {
      return hoursDiff > 48;
    }
    
    return false;
  };

  // Order metrics calculations
  const getOrderMetrics = (orders) => {
    const uniqueParentOrders = new Set(
      orders.map(o => {
        if (!o.parent_order_id || o.parent_order_id === '0') {
          return o.order_id;
        }
        return o.parent_order_id;
      }).filter(Boolean)
    );

    return {
      deliveredOrders: orders.filter(o => ['C', 'P'].includes((o.status || '').toUpperCase())),
      deliveredGMV: orders
        .filter(o => (o.status || '').toUpperCase() === 'C')
        .reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0),
      openOrders: orders.filter(o => ['O', 'E', 'Y'].includes((o.status || '').toUpperCase())),
      cancelledOrders: orders.filter(o => ['F'].includes((o.status || '').toUpperCase())),
      idleOrders: orders.filter(isOrderIdle),
      uniqueParentOrders: uniqueParentOrders.size
    };
  };

  // Filter orders by tab and date range
  const filterOrders = (orders, tab, range) => {
    let filtered = orders;
    if (range.start && range.end) {
      filtered = orders.filter(order => {
        const orderDate = parseCustomDate(order.timestamp);
        if (!orderDate || isNaN(orderDate.getTime())) return false;
        return orderDate >= range.start && orderDate <= range.end;
      });
    }

    const metrics = getOrderMetrics(filtered);

    switch (tab) {
      case 'All orders':
        return filtered;
      case 'Active':
        return metrics.openOrders;
      case 'Unpaid':
        return filtered.filter(o => ['O', 'Y'].includes((o.status || '').toUpperCase()));
      case 'Unfulfilled':
        return filtered.filter(o => ['I', 'F'].includes((o.status || '').toUpperCase()));
      case 'Idle':
        return metrics.idleOrders;
      default:
        return filtered;
    }
  };

  // Calculate comprehensive operational metrics
  const operationalMetrics = useMemo(() => {
    const filtered = filterOrders(ordersData, ordersTab, dateRange);
    const metrics = getOrderMetrics(filtered);
    
    // Calculate fulfillment times: from Paid status to Complete status
    // Paid (Paid, تم الدفع, P, مدفوع) is the start point
    // Complete (Complete, مكتمل, C) is the end point
    
    // Helper functions to check status values (defined at top level so they can be used in warnings)
    const isPaidStatus = (status) => {
      if (!status) return false;
      const statusStr = status.toString().trim();
      const statusUpper = statusStr.toUpperCase();
      const statusLower = statusStr.toLowerCase();
      // Check exact matches first, then includes
      return statusStr === 'Paid' ||
             statusStr === 'مدفوع' ||
             statusUpper === 'P' ||
             statusUpper === 'PAID' ||
             statusLower === 'paid' ||
             statusStr.includes('Paid') ||
             statusStr.includes('paid') ||
             statusStr.includes('مدفوع') ||
             statusStr.includes('دفع') ||
             statusStr.includes('تم الدفع') || // "Payment completed" in Arabic
             statusUpper.includes('PAID') ||
             // Also check for common payment-related statuses
             statusStr === 'Payment' ||
             statusStr === 'Payment Received' ||
             statusStr === 'تم الدفع';
    };
    
    const isCompleteStatus = (status) => {
      if (!status) return false;
      const statusStr = status.toString().trim();
      const statusUpper = statusStr.toUpperCase();
      const statusLower = statusStr.toLowerCase();
      // Check exact matches first, then includes
      return statusStr === 'Complete' ||
             statusStr === 'مكتمل' ||
             statusUpper === 'C' ||
             statusUpper === 'COMPLETE' ||
             statusLower === 'complete' ||
             statusStr.includes('Complete') ||
             statusStr.includes('complete') ||
             statusStr.includes('مكتمل') ||
             statusUpper.includes('COMPLETE');
    };
    
    const completedOrders = filtered.filter(o => {
      // Check multiple status field variations
      const status = (o.status || o.Status || o['status'] || '').toString().toUpperCase().trim();
      return status === 'C' || status === 'COMPLETE' || status === 'مكتمل';
    });
    const durations = [];
    
    // Always log a summary (not just in debug mode) if we have completed orders
    if (completedOrders.length > 0) {
      console.log(`[Fulfillment Calc] Found ${completedOrders.length} completed orders to process`);
    }
    
    // Debug: Log total completed orders and logs
    if (DEBUG) {
      console.log('[Fulfillment Calc] Completed orders:', completedOrders.length);
      console.log('[Fulfillment Calc] Total logs:', ordersLogs?.length || 0);
      if (completedOrders.length > 0) {
        console.log('[Fulfillment Calc] Sample completed order:', completedOrders[0]);
        console.log('[Fulfillment Calc] Sample order keys:', Object.keys(completedOrders[0] || {}));
      }
      if (ordersLogs && ordersLogs.length > 0) {
        console.log('[Fulfillment Calc] Sample log:', ordersLogs[0]);
        console.log('[Fulfillment Calc] Sample log keys:', Object.keys(ordersLogs[0] || {}));
      }
    }
    
    completedOrders.forEach(order => {
      // Try multiple field name variations for order ID
      const orderIdStr = (order.order_id?.toString() || order['Order ID']?.toString() || order['order id']?.toString() || order.orderId?.toString() || '').trim();
      const parentIdStr = (order.parent_order_id?.toString() || order['Parent Order ID']?.toString() || order['parent_order_id']?.toString() || order.parentOrderId?.toString() || '').trim();
      
      // Skip if no order ID
      if (!orderIdStr && !parentIdStr) {
        if (DEBUG) console.debug('[Fulfillment Calc] Skipping order with no ID:', order);
        return;
      }
      
      // Only process if logs exist
      if (ordersLogs && ordersLogs.length > 0) {
        const orderLogs = ordersLogs.filter(log => {
          // Handle different possible field name variations for log Order ID
          const logOrderId = (log.order_id || log['Order ID'] || log['order id'] || log['OrderID'] || log.orderId || '').toString().trim();
          
          // Try exact string match first
          if ((orderIdStr && logOrderId === orderIdStr) || (parentIdStr && logOrderId === parentIdStr)) {
            return true;
          }
          
          // Try numeric comparison if both are numeric
          const orderIdNum = orderIdStr ? parseInt(orderIdStr) : NaN;
          const parentIdNum = parentIdStr ? parseInt(parentIdStr) : NaN;
          const logOrderIdNum = logOrderId ? parseInt(logOrderId) : NaN;
          
          if (!isNaN(orderIdNum) && !isNaN(logOrderIdNum) && orderIdNum === logOrderIdNum) {
            return true;
          }
          if (!isNaN(parentIdNum) && !isNaN(logOrderIdNum) && parentIdNum === logOrderIdNum) {
            return true;
          }
          
          return false;
        });
        
        if (orderLogs.length > 0) {
          if (DEBUG) console.log(`[Fulfillment Calc] Order ${orderIdStr || parentIdStr}: Found ${orderLogs.length} logs`);
          
          // Sort logs by action time (oldest first) to find chronological order
          const sortedLogs = [...orderLogs].sort((a, b) => {
            const timeA = parseCustomDate(a.action_time || a['Action Time'] || a['action time'] || '') || new Date(0);
            const timeB = parseCustomDate(b.action_time || b['Action Time'] || b['action time'] || '') || new Date(0);
            return timeA - timeB;
          });
          
          // Find the FIRST log where status changed TO "Paid" (start point)
          // Look for logs where Status After is Paid
          let paidLog = null;
          let paidDate = null;
          
          for (const log of sortedLogs) {
            // Try all possible field name variations
            const statusAfter = (log.status_after || log['Status After'] || log['status after'] || log.statusAfter || '').toString().trim();
            
            if (DEBUG) {
              const logIndex = sortedLogs.indexOf(log);
              if (logIndex < 5) {
                console.log(`[Fulfillment Calc] Order ${orderIdStr || parentIdStr} - Log #${logIndex}: status_after="${statusAfter}", isPaid=${isPaidStatus(statusAfter)}`);
              }
            }
            
            if (isPaidStatus(statusAfter)) {
              const actionTime = log.action_time || log['Action Time'] || log['action time'] || log.actionTime || '';
              const parsedDate = parseCustomDate(actionTime);
              if (parsedDate && !isNaN(parsedDate.getTime())) {
                paidLog = log;
                paidDate = parsedDate;
                if (DEBUG) console.log(`[Fulfillment Calc] Found Paid log for Order ${orderIdStr || parentIdStr} at:`, parsedDate);
                break; // Take the first occurrence
              }
            }
          }
          
          // Find the LAST log where status changed TO "Complete" (end point)
          // Look for logs where Status After is Complete
          let completeLog = null;
          let completeDate = null;
          
          // Search from end to beginning to get the most recent Complete status
          for (let i = sortedLogs.length - 1; i >= 0; i--) {
            const log = sortedLogs[i];
            // Try all possible field name variations
            const statusAfter = (log.status_after || log['Status After'] || log['status after'] || log.statusAfter || '').toString().trim();
            
            if (DEBUG && i >= sortedLogs.length - 5) {
              console.log(`[Fulfillment Calc] Order ${orderIdStr || parentIdStr} - Log #${i}: status_after="${statusAfter}", isComplete=${isCompleteStatus(statusAfter)}`);
            }
            
            if (isCompleteStatus(statusAfter)) {
              const actionTime = log.action_time || log['Action Time'] || log['action time'] || log.actionTime || '';
              const parsedDate = parseCustomDate(actionTime);
              if (parsedDate && !isNaN(parsedDate.getTime())) {
                completeLog = log;
                completeDate = parsedDate;
                if (DEBUG) console.log(`[Fulfillment Calc] Found Complete log for Order ${orderIdStr || parentIdStr} at:`, parsedDate);
                break; // Take the last occurrence
              }
            }
          }
          
          // Calculate duration only if both Paid and Complete logs exist
          if (paidLog && completeLog && paidDate && completeDate) {
            // Calculate hours from Paid to Complete
            const hours = differenceInHours(completeDate, paidDate);
            // Only add positive durations (Complete should be after Paid)
            if (hours >= 0) {
              durations.push(hours);
              if (DEBUG) {
                console.log(`[Fulfillment Calc] Order ${orderIdStr || parentIdStr}: Paid=${paidDate.toISOString()}, Complete=${completeDate.toISOString()}, Duration=${hours}h`);
              }
            } else {
              // Debug: log if Complete is before Paid (shouldn't happen)
              console.warn(`[Fulfillment Calc] Order ${orderIdStr || parentIdStr}: Complete date (${completeDate.toISOString()}) is before Paid date (${paidDate.toISOString()})`);
            }
          } else {
            // Debug: log if we couldn't find both logs (only in debug mode to avoid console spam)
            if (DEBUG) {
              if (!paidLog) {
                const availableStatuses = sortedLogs.map(l => l.status_after || l['Status After'] || l['status after'] || 'N/A').filter(Boolean);
                console.warn(`[Fulfillment Calc] Order ${orderIdStr || parentIdStr}: No Paid status log found. Available statuses:`, availableStatuses);
              }
              if (!completeLog) {
                const availableStatuses = sortedLogs.map(l => l.status_after || l['Status After'] || l['status after'] || 'N/A').filter(Boolean);
                console.warn(`[Fulfillment Calc] Order ${orderIdStr || parentIdStr}: No Complete status log found. Available statuses:`, availableStatuses);
              }
            }
          }
        } else {
          if (DEBUG) console.warn(`[Fulfillment Calc] Order ${orderIdStr || parentIdStr}: No logs found for this order`);
        }
      }
    });
    
    // Debug summary - always log warning if no durations found
    if (DEBUG) {
      console.log(`[Fulfillment Calc] Summary: ${completedOrders.length} completed orders, ${durations.length} with valid Paid→Complete durations`);
      if (durations.length > 0) {
        console.log(`[Fulfillment Calc] Durations (hours):`, durations);
        console.log(`[Fulfillment Calc] Average: ${avgFulfillmentTime} hours`);
      }
    }
    
    // Always warn if we have completed orders but no durations (indicates a problem)
    if (completedOrders.length > 0 && durations.length === 0) {
      console.warn(`[Fulfillment Calc] ⚠️ WARNING: Found ${completedOrders.length} completed orders but 0 valid Paid→Complete durations!`);
      console.warn(`  This usually means:`);
      console.warn(`  1. Order IDs in logs don't match Order IDs in orders`);
      console.warn(`  2. Status values don't match (check for "Paid"/"مدفوع" and "Complete"/"مكتمل")`);
      console.warn(`  3. Field names are different than expected`);
      console.warn(`  Add ?debugOrders=1 to URL for detailed debugging`);
      
      // Show sample data to help diagnose
      if (completedOrders.length > 0 && ordersLogs && ordersLogs.length > 0) {
        const sampleOrder = completedOrders[0];
        const sampleOrderId = (sampleOrder.order_id?.toString() || sampleOrder['Order ID']?.toString() || sampleOrder.orderId?.toString() || '').trim();
        console.warn(`  Sample Order:`, {
          orderId: sampleOrderId,
          status: sampleOrder.status || sampleOrder.Status,
          allKeys: Object.keys(sampleOrder)
        });
        
        const matchingLogs = ordersLogs.filter(log => {
          const logOrderId = (log.order_id || log['Order ID'] || log.orderId || '').toString().trim();
          return logOrderId === sampleOrderId || 
                 (sampleOrderId && parseInt(sampleOrderId) && parseInt(logOrderId) === parseInt(sampleOrderId));
        });
        console.warn(`  Sample Order ${sampleOrderId}: Found ${matchingLogs.length} matching logs`);
        if (matchingLogs.length > 0) {
          const statuses = matchingLogs.map(l => {
            const status = l.status_after || l['Status After'] || l.statusAfter || 'N/A';
            return status;
          }).filter(s => s !== 'N/A');
          console.warn(`  Sample log statuses (Status After):`, statuses);
          console.warn(`  Sample log keys:`, Object.keys(matchingLogs[0] || {}));
          
          // Show full log details for first few logs
          const logDetails = matchingLogs.slice(0, 10).map(log => {
            const statusAfter = log.status_after || log['Status After'] || log.statusAfter || log['status after'] || 'N/A';
            const statusBefore = log.status_before || log['Status Before'] || log.statusBefore || log['status before'] || 'N/A';
            const actionTime = log.action_time || log['Action Time'] || log.actionTime || 'N/A';
            return {
              orderId: log.order_id || log['Order ID'] || log.orderId || 'N/A',
              statusBefore: statusBefore,
              statusAfter: statusAfter,
              actionTime: actionTime,
              parsedTime: parseCustomDate(actionTime)?.toISOString() || 'Invalid',
              isPaid: isPaidStatus(statusAfter),
              isComplete: isCompleteStatus(statusAfter),
              actionTaken: log.action_taken || log['Action Taken'] || log.actionTaken || 'N/A'
            };
          });
          console.warn(`  First 10 matching logs details (chronological):`, logDetails);
          const allStatusAfter = [...new Set(ordersLogs.map(l => l.status_after || l['Status After'] || l.statusAfter || 'N/A').filter(s => s !== 'N/A' && s !== ''))];
          const allStatusBefore = [...new Set(ordersLogs.map(l => l.status_before || l['Status Before'] || l.statusBefore || 'N/A').filter(s => s !== 'N/A' && s !== ''))];
          console.warn(`  All unique Status After values in ALL logs (${allStatusAfter.length} total):`, allStatusAfter.slice(0, 30));
          console.warn(`  All unique Status Before values in ALL logs (${allStatusBefore.length} total):`, allStatusBefore.slice(0, 30));
          
          // Check if any status contains payment-related keywords
          const paymentStatuses = allStatusAfter.filter(s => {
            const sLower = s.toString().toLowerCase();
            return sLower.includes('paid') || sLower.includes('دفع') || sLower.includes('مدفوع') || sLower === 'p';
          });
          if (paymentStatuses.length > 0) {
            console.warn(`  ✅ Found potential Paid statuses:`, paymentStatuses);
          } else {
            console.warn(`  ⚠️ No Paid status found in Status After. Checking Status Before...`);
            const paymentStatusesBefore = allStatusBefore.filter(s => {
              const sLower = s.toString().toLowerCase();
              return sLower.includes('paid') || sLower.includes('دفع') || sLower.includes('مدفوع') || sLower === 'p';
            });
            if (paymentStatusesBefore.length > 0) {
              console.warn(`  ✅ Found potential Paid statuses in Status Before:`, paymentStatusesBefore);
            }
          }
        } else {
          // Show a sample log to see what field names it has
          if (ordersLogs.length > 0) {
            console.warn(`  Sample log structure:`, {
              orderId: ordersLogs[0].order_id || ordersLogs[0]['Order ID'] || ordersLogs[0].orderId,
              statusAfter: ordersLogs[0].status_after || ordersLogs[0]['Status After'] || ordersLogs[0].statusAfter,
              allKeys: Object.keys(ordersLogs[0] || {})
            });
          }
        }
      }
    }
    
    const avgFulfillmentTime = durations.length > 0 
      ? (durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1)
      : 0;
    
    // Calculate idle durations
    const idleOrders = filtered.filter(isOrderIdle);
    const idleDurations = idleOrders.map(order => {
      const orderDate = parseCustomDate(order.timestamp);
      if (orderDate && !isNaN(orderDate.getTime())) {
        return differenceInHours(new Date(), orderDate);
      }
      return 0;
    });
    
    const avgIdleTime = idleDurations.length > 0
      ? (idleDurations.reduce((a, b) => a + b, 0) / idleDurations.length).toFixed(1)
      : 0;
    
    // Calculate fulfillment rate
    const totalOrders = filtered.length;
    const deliveredCount = completedOrders.length;
    const fulfillmentRate = totalOrders > 0 ? ((deliveredCount / totalOrders) * 100).toFixed(1) : 0;
    
    // Calculate on-time delivery (assuming < 48 hours is on-time)
    const onTimeDeliveries = durations.filter(t => t <= 48).length;
    const onTimeRate = durations.length > 0 
      ? ((onTimeDeliveries / durations.length) * 100).toFixed(1)
      : 0;
    
    return {
      ...metrics,
      avgFulfillmentTime,
      avgIdleTime,
      fulfillmentRate: parseFloat(fulfillmentRate),
      onTimeRate: parseFloat(onTimeRate),
      totalOrders,
      deliveredCount,
      idleCount: idleOrders.length
    };
  }, [ordersData, ordersLogs, ordersTab, dateRange]);

  // Date range presets
  const datePresets = {
    all: { label: 'All Time', range: () => ({ start: null, end: null }) },
    custom: { label: 'Custom Range', range: () => dateRange },
    today: { 
      label: 'Today',
      range: () => ({
        start: startOfDay(new Date()),
        end: endOfDay(new Date())
      })
    },
    yesterday: {
      label: 'Yesterday',
      range: () => ({
        start: startOfDay(subDays(new Date(), 1)),
        end: endOfDay(subDays(new Date(), 1))
      })
    },
    thisWeek: {
      label: 'This Week',
      range: () => ({
        start: startOfWeek(new Date(), { weekStartsOn: 1 }),
        end: endOfWeek(new Date(), { weekStartsOn: 1 })
      })
    },
    lastWeek: {
      label: 'Last Week',
      range: () => ({
        start: startOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 }),
        end: endOfWeek(subDays(new Date(), 7), { weekStartsOn: 1 })
      })
    },
    thisMonth: {
      label: 'This Month',
      range: () => ({
        start: startOfMonth(new Date()),
        end: endOfMonth(new Date())
      })
    },
    lastMonth: {
      label: 'Last Month',
      range: () => ({
        start: startOfMonth(subMonths(new Date(), 1)),
        end: endOfMonth(subMonths(new Date(), 1))
      })
    }
  };

  // Handle preset selection
  const handlePresetSelect = (presetKey) => {
    setSelectedPreset(presetKey);
    setDateRange(datePresets[presetKey].range());
  };

  // Fetch orders from Google Sheets
  useEffect(() => {
    async function fetchOrders() {
      setOrdersLoading(true);
      try {
        const sheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
        const gid = '1191628046';
        const data = await fetchGoogleSheetCsv(sheetId, gid);
        setOrdersData(data);
      } catch (e) {
        console.error('Error fetching orders:', e);
        setOrdersData([]);
      }
      setOrdersLoading(false);
    }
    fetchOrders();
  }, []);

  // Fetch Orders Logs
  useEffect(() => {
    async function fetchOrdersLogs() {
      setLogsLoading(true);
      try {
        const logs = await getSheetData(null, 'Orders Logs');
        setOrdersLogs(logs || []);
      } catch (e) {
        console.error('Error fetching orders logs:', e);
        setOrdersLogs([]);
      }
      setLogsLoading(false);
    }
    fetchOrdersLogs();
  }, []);

  // Handle viewing logs for an order (NOT filtered by date range - shows all logs for the order)
  const handleViewLogs = (orderId) => {
    if (!orderId) return;
    const orderIdStr = orderId.toString();
    // Always return all logs for this order, regardless of date range filter
    const logs = ordersLogs.filter(log => {
      // Handle different possible field name variations
      const logOrderId = (log.order_id || log['Order ID'] || log['order id'] || '').toString();
      return logOrderId === orderIdStr;
      // Note: No date range filtering - logs are always shown if they exist for the order
    });
    setSelectedOrderLogs({ orderId, logs });
    setLogsModalVisible(true);
  };

  // State for expanded groups
  const [expandedGroups, setExpandedGroups] = useState(new Set());

  // Helper to toggle group expansion
  const toggleGroup = (groupId) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    setExpandedGroups(newExpanded);
  };

  // Helper to determine if customer is from Nazeel
  const isNazeelCustomer = (email) => {
    if (!email) return false;
    const emailParts = email.toLowerCase().split('@');
    return emailParts.length > 1 && emailParts[1].includes('nazeel');
  };

  // Get customer type from orders array
  const getCustomerType = (orders) => {
    if (!orders || orders.length === 0) return { isNazeel: false };
    const isNazeel = orders.some(order => isNazeelCustomer(order.email));
    return { isNazeel, email: orders[0].email };
  };

  // Table columns
  const orderTableHeaders = [
    { key: 'order_id', label: 'Order ID' },
    { key: 'timestamp', label: 'Date' },
    { key: ['firstname', 'lastname'], label: 'Customer' },
    { key: 'company', label: 'Company' },
    { key: 'total', label: 'Total' },
    { key: 'status', label: 'Status' },
    { key: 'customer_type', label: 'Customer Type' },
    { key: 'issuer_name', label: 'Issuer' },
    { key: 'logs', label: 'Logs' },
  ];

  // Helper to group orders by parent_order_id
  const groupOrders = (orders) => {
    const groups = new Map();
    const standalone = [];

    orders.forEach(order => {
      if (order.parent_order_id && order.parent_order_id !== '0') {
        if (!groups.has(order.parent_order_id)) {
          groups.set(order.parent_order_id, []);
        }
        groups.get(order.parent_order_id).push(order);
      } else {
        standalone.push(order);
      }
    });

    return { groups, standalone };
  };

  // Helper to format date
  function formatDate(timestamp) {
    if (!timestamp) return '';
    const date = parseCustomDate(timestamp);
    if (!date || isNaN(date.getTime())) return timestamp;
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Helper to format customer name
  function formatCustomerName(row) {
    const firstName = row.firstname || '';
    const lastName = row.lastname || '';
    return [firstName, lastName].filter(Boolean).join(' ') || '-';
  }

  const filterOrdersByTab = (tab) => filterOrders(ordersData, tab, dateRange);

  // Company mapping
  const companyMap = {
    '6': 'HFCDA',
    '5': 'Saudi Paper',
    '3': 'Ava Waters',
    '10': 'PBIC',
    '25': 'شركة الأصول العربية للتغليف',
    '26': 'Imran - عمران',
    '27': 'Anttej-أنتج للمنتجات الورقية',
    '34': 'Bed Boss',
    '35': 'Keanu - كيانو',
    '1': 'Dhyafatech',
    '37': 'نطاق الجودة - Quality Zone'
  };

  // Helper to get company name
  function getCompanyName(companyId) {
    return companyMap[companyId] || '-';
  }

  // Helper to format status
  function getStatusBadge(status) {
    if (!status) return { color: 'secondary', text: 'Unknown' };
    const statusMap = {
      'O': { color: 'warning', text: 'In Progress' },
      'P': { color: 'success', text: 'Paid' },
      'E': { color: 'info', text: 'Under Shipping' },
      'C': { color: 'primary', text: 'Complete' },
      'I': { color: 'danger-light', text: 'Cancelled' },
      'F': { color: 'danger-light', text: 'Cancelled' },
      'Y': { color: 'warning', text: 'Awaiting Call' }
    };
    return statusMap[status] || { color: 'secondary', text: status };
  }

  // Format amount
  function formatAmount(amount) {
    return parseFloat(amount || 0).toLocaleString('en-US', {
      style: 'currency',
      currency: 'SAR'
    });
  }

  // Get logs count for an order (NOT filtered by date range - shows all logs for the order)
  const getLogsCount = (orderId) => {
    if (!orderId) return 0;
    const orderIdStr = orderId.toString();
    // Always return all logs for this order, regardless of date range filter
    return ordersLogs.filter(log => {
      // Handle different possible field name variations
      const logOrderId = (log.order_id || log['Order ID'] || log['order id'] || '').toString();
      return logOrderId === orderIdStr;
      // Note: No date range filtering - logs are always shown if they exist for the order
    }).length;
  };

  return (
    <div className="orders-page">
      <CCard className="mb-4 border-0 shadow-sm">
        <CCardHeader style={{ 
          background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', 
          color: '#fff',
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <strong>Orders Fulfillment Dashboard</strong>
        </CCardHeader>
      <CCardBody>
        {/* Date range selector */}
        <div className="d-flex align-items-center mb-4 gap-3 flex-wrap">
          <CDropdown>
            <CDropdownToggle color="primary">
              {datePresets[selectedPreset].label}
            </CDropdownToggle>
            <CDropdownMenu>
              {Object.entries(datePresets).map(([key, preset]) => (
                <CDropdownItem 
                  key={key}
                  onClick={() => handlePresetSelect(key)}
                  active={selectedPreset === key}
                >
                  {preset.label}
                </CDropdownItem>
              ))}
            </CDropdownMenu>
          </CDropdown>
          
          <div className="d-flex align-items-center gap-2">
            <CFormInput
              type="date"
              value={dateRange.start ? format(dateRange.start, 'yyyy-MM-dd') : ''}
              onChange={(e) => {
                setSelectedPreset('custom');
                setDateRange(prev => ({
                  ...prev,
                  start: e.target.value ? startOfDay(parseISO(e.target.value)) : null
                }));
              }}
            />
            <span>to</span>
            <CFormInput
              type="date"
              value={dateRange.end ? format(dateRange.end, 'yyyy-MM-dd') : ''}
              onChange={(e) => {
                setSelectedPreset('custom');
                setDateRange(prev => ({
                  ...prev,
                  end: e.target.value ? endOfDay(parseISO(e.target.value)) : null
                }));
              }}
            />
          </div>
        </div>

          {/* Modern Insight Cards */}
          <CRow className="mb-4">
            <CCol xs={12} md={6} lg={3}>
              <InsightCard
                title="Total Orders"
                value={operationalMetrics.totalOrders.toLocaleString()}
                subtitle={`${operationalMetrics.uniqueParentOrders} unique parent orders`}
                icon={cilList}
                color="primary"
                progress={100}
              />
            </CCol>
            <CCol xs={12} md={6} lg={3}>
              <InsightCard
                title="Fulfillment Rate"
                value={`${operationalMetrics.fulfillmentRate}%`}
                subtitle={`${operationalMetrics.deliveredCount} delivered orders`}
                icon={cilCheckCircle}
                  color="success" 
                progress={operationalMetrics.fulfillmentRate}
                />
              </CCol>
            <CCol xs={12} md={6} lg={3}>
              <InsightCard
                title="Avg Fulfillment Time"
                value={`${operationalMetrics.avgFulfillmentTime}h`}
                subtitle={`${operationalMetrics.onTimeRate}% on-time delivery`}
                icon={cilClock}
                  color="info" 
                />
              </CCol>
            <CCol xs={12} md={6} lg={3}>
              <InsightCard
                title="Idle Orders"
                value={operationalMetrics.idleCount.toLocaleString()}
                subtitle={`Avg ${operationalMetrics.avgIdleTime}h idle time`}
                icon={cilWarning}
                  color="warning" 
                progress={operationalMetrics.totalOrders > 0 
                  ? (operationalMetrics.idleCount / operationalMetrics.totalOrders * 100) 
                  : 0}
                />
              </CCol>
          </CRow>

          {/* Secondary Metrics Row */}
          <CRow className="mb-4">
            <CCol xs={12} md={6} lg={3}>
              <InsightCard
                title="Delivered GMV"
                value={formatAmount(operationalMetrics.deliveredGMV)}
                subtitle={`${operationalMetrics.deliveredOrders.length} orders`}
                icon={cilChartLine}
                color="success"
                />
              </CCol>
            <CCol xs={12} md={6} lg={3}>
              <InsightCard
                title="Open Orders"
                value={operationalMetrics.openOrders.length.toLocaleString()}
                subtitle="In progress, paid, or shipping"
                icon={cilReload}
                  color="warning" 
                />
              </CCol>
            <CCol xs={12} md={6} lg={3}>
              <InsightCard
                title="Cancelled Orders"
                value={operationalMetrics.cancelledOrders.length.toLocaleString()}
                subtitle="Failed or incomplete"
                icon={cilXCircle}
                color="danger"
                />
              </CCol>
            </CRow>

          {/* Orders Table Section */}
        <div className="orders-table-section mb-4">
          <div className="d-flex align-items-center mb-2" style={{ gap: 24 }}>
            {orderTabs.map(tab => (
              <button
                key={tab}
                className={`btn btn-link px-2${ordersTab === tab ? ' fw-bold text-primary' : ''}`}
                style={{ textDecoration: 'none', fontSize: 18 }}
                onClick={() => setOrdersTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="table-responsive" style={{ overflowX: 'auto', overflowY: 'visible' }}>
            <table className="table align-middle">
              <thead>
                <tr className="text-center">
                  <th className="text-center"><input type="checkbox" disabled /></th>
                  {orderTableHeaders.map(h => (
                    <th key={typeof h.key === 'string' ? h.key : h.key.join('_')} className="text-center">{h.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ordersLoading ? (
                    <tr><td colSpan={orderTableHeaders.length + 2} className="text-center p-4">
                      <CSpinner color="primary" />
                      <div className="mt-3 text-muted">Loading orders...</div>
                  </td></tr>
                ) : filterOrdersByTab(ordersTab).length === 0 ? (
                    <tr><td colSpan={orderTableHeaders.length + 2} className="text-center p-4">
                    <div className="text-muted">
                        <CIcon icon={cilInfo} className="me-2" />
                      No orders found.
                    </div>
                  </td></tr>
                ) : (() => {
                  const { groups, standalone } = groupOrders(filterOrders(ordersData, ordersTab, dateRange));
                  const rows = [];

                  // Add grouped orders
                  groups.forEach((groupOrders, parentId) => {
                    const firstOrder = groupOrders[0];
                    const allCompanies = [...new Set(groupOrders.map(o => getCompanyName(o.company_id)))];
                    const allStatuses = [...new Set(groupOrders.map(o => o.status))];
                    const totalAmount = groupOrders.reduce((sum, o) => sum + parseFloat(o.total || 0), 0);
                    const isExpanded = expandedGroups.has(parentId);
                      const logsCount = getLogsCount(parentId);
                    
                    rows.push(
                      <tr key={`group-${parentId}`} className={`group-row ${isExpanded ? 'expanded' : ''}`} 
                          style={{ 
                            backgroundColor: '#f8f9fa',
                            transition: 'all 0.2s ease-in-out',
                          }}>
                        <td className="align-middle text-center">
                          <button 
                            className="btn btn-sm text-primary p-0 d-flex align-items-center justify-content-center mx-auto"
                            style={{
                              width: '24px',
                              backgroundColor: '#e7e5ff',
                              height: '24px',
                              borderRadius: '6px',
                              transform: `rotate(${isExpanded ? '90deg' : '0deg'})`,
                              transition: 'all 0.2s ease-in-out'
                            }}
                            onClick={() => toggleGroup(parentId)}
                          >
                            <i className="fas fa-chevron-right"></i>
                          </button>
                        </td>
                        <td className="align-middle text-center">
                          <span className="badge bg-primary bg-opacity-10 text-primary px-2 py-1" style={{ fontSize: '0.85rem' }}>
                            #{parentId}
                          </span>
                        </td>
                        <td className="align-middle text-center">{formatDate(firstOrder.timestamp)}</td>
                        <td className="align-middle text-center">
                          <div className="d-flex align-items-center justify-content-center">
                            <div className="bg-light rounded-circle p-2 me-2">
                              <i className="fas fa-user text-primary"></i>
                            </div>
                            <div>
                              <div className="fw-medium">{formatCustomerName(firstOrder)}</div>
                              <small className="text-muted">{groupOrders.length} orders</small>
                            </div>
                          </div>
                        </td>
                        <td className="align-middle text-center">
                          <div className="d-flex flex-wrap gap-1 justify-content-center">
                            {allCompanies.map(company => (
                              <span key={company} className="badge bg-light text-dark border">
                                {company}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="align-middle text-center">
                          <div className="fw-semibold text-primary">
                            {formatAmount(totalAmount)}
                          </div>
                          <small className="text-muted">Total Amount</small>
                        </td>
                        <td className="align-middle text-center">
                          <div className="d-flex flex-wrap gap-1 justify-content-center">
                            {allStatuses.map(status => (
                              <span 
                                key={status}
                                className={`badge ${getStatusBadge(status).color === 'success-dark' 
                                  ? 'bg-success-subtle text-success border border-success' 
                                  : getStatusBadge(status).color === 'danger-light'
                                  ? 'bg-danger-subtle text-danger border border-danger'
                                  : `bg-${getStatusBadge(status).color}-subtle text-${getStatusBadge(status).color} border border-${getStatusBadge(status).color}`}`}
                              >
                                {getStatusBadge(status).text}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="align-middle text-center">
                          {(() => {
                            const customerType = getCustomerType(groupOrders);
                            return (
                              <span className={`badge ${customerType.isNazeel 
                                ? 'bg-primary-subtle text-primary border border-primary' 
                                : 'bg-secondary-subtle text-secondary border border-secondary'}`}
                              >
                                {customerType.isNazeel ? 'Nazeel Customer' : 'Outside Nazeel'}
                              </span>
                            );
                          })()}
                        </td>
                        <td className="align-middle text-center">
                          <div className="d-flex align-items-center justify-content-center">
                            <i className="fas fa-envelope text-muted me-2"></i>
                            {firstOrder.issuer_email || '-'}
                          </div>
                        </td>
                          <td className="align-middle text-center">
                            <CButton
                              color="primary"
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewLogs(parentId)}
                              disabled={logsCount === 0}
                            >
                              <CIcon icon={cilList} className="me-1" />
                              {logsCount > 0 && <CBadge color="info" className="ms-1">{logsCount}</CBadge>}
                            </CButton>
                          </td>
                      </tr>
                    );

                    if (isExpanded) {
                      groupOrders.forEach((order, index) => {
                        const isLast = index === groupOrders.length - 1;
                          const orderLogsCount = getLogsCount(order.order_id);
                        rows.push(
                          <tr key={order.order_id} className="child-row" 
                              style={{ 
                                backgroundColor: '#ffffff',
                                transition: 'all 0.2s ease-in-out'
                              }}>
                            <td className="align-middle text-center" style={{ width: '40px' }}>
                              <div className="ms-2" style={{ 
                                borderLeft: '1px solid #dee2e6',
                                borderBottom: isLast ? 'none' : '1px solid #dee2e6',
                                height: '100%',
                                width: '12px'
                              }}></div>
                            </td>
                            <td className="align-middle text-center">
                              <span className="badge bg-light text-secondary" style={{ fontSize: '0.85rem' }}>
                                #{order.order_id}
                              </span>
                            </td>
                            <td className="align-middle text-center small">{formatDate(order.timestamp)}</td>
                            <td className="align-middle text-center">{formatCustomerName(order)}</td>
                            <td className="align-middle text-center">
                              <span className="badge bg-light text-dark border">
                                {getCompanyName(order.company_id)}
                              </span>
                            </td>
                            <td className="align-middle text-center">{formatAmount(order.total)}</td>
                            <td className="align-middle text-center">
                              <span className={`badge ${getStatusBadge(order.status).color === 'success-dark' 
                                ? 'bg-success-subtle text-success border border-success' 
                                : getStatusBadge(order.status).color === 'danger-light'
                                ? 'bg-danger-subtle text-danger border border-danger'
                                : `bg-${getStatusBadge(order.status).color}-subtle text-${getStatusBadge(order.status).color} border border-${getStatusBadge(order.status).color}`}`}
                              >
                                {getStatusBadge(order.status).text}
                              </span>
                            </td>
                            <td className="align-middle text-center">
                              <span className={`badge ${isNazeelCustomer(order.email) 
                                ? 'bg-primary-subtle text-primary border border-primary' 
                                : 'bg-secondary-subtle text-secondary border border-secondary'}`}
                              >
                                {isNazeelCustomer(order.email) ? 'Nazeel Customer' : 'Outside Nazeel'}
                              </span>
                            </td>
                            <td className="align-middle text-center small text-muted">
                              <div className="d-flex align-items-center justify-content-center">
                                <i className="fas fa-envelope me-2"></i>
                                {order.issuer_email || '-'}
                              </div>
                            </td>
                              <td className="align-middle text-center">
                                <CButton
                                  color="primary"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewLogs(order.order_id)}
                                  disabled={orderLogsCount === 0}
                                >
                                  <CIcon icon={cilList} className="me-1" />
                                  {orderLogsCount > 0 && <CBadge color="info" className="ms-1">{orderLogsCount}</CBadge>}
                                </CButton>
                              </td>
                          </tr>
                        );
                      });
                    }
                  });

                  // Add standalone orders
                    standalone.forEach(order => {
                      const orderLogsCount = getLogsCount(order.order_id);
                        rows.push(
                            <tr key={order.order_id} className="standalone-row"
                                style={{ backgroundColor: '#ffffff',
                                  transition: 'all 0.2s ease-in-out' }}>
                                <td className="align-middle text-center">
                                    <input type="checkbox" />
                                </td>
                                <td className="align-middle text-center">
                                    <span className="badge bg-light text-secondary" style={{ fontSize: '0.85rem' }}>
                                        #{order.order_id}
                                    </span>
                                </td>
                                <td className="align-middle text-center">{formatDate(order.timestamp)}</td>
                                <td className="align-middle text-center">{formatCustomerName(order)}</td>
                                <td className="align-middle text-center">
                                    <span className="badge bg-light text-dark border">
                                        {getCompanyName(order.company_id)}
                                    </span>
                                </td>
                                <td className="align-middle text-center">{formatAmount(order.total)}</td>
                                <td className="align-middle text-center">
                                    <span className={`badge ${getStatusBadge(order.status).color === 'success-dark'
                                      ? 'bg-success-subtle text-success border border-success'
                                      : getStatusBadge(order.status).color === 'danger-light'
                                        ? 'bg-danger-subtle text-danger border border-danger'   
                                        : `bg-${getStatusBadge(order.status).color}-subtle text-${getStatusBadge(order.status).color} border border-${getStatusBadge(order.status).color}`}`}
                                    >
                                        {getStatusBadge(order.status).text}
                                    </span>
                                </td>
                                <td className="align-middle text-center">
                                    <span className={`badge ${isNazeelCustomer(order.email)
                                        ? 'bg-primary-subtle text-primary border border-primary'
                                        : 'bg-secondary-subtle text-secondary border border-secondary'}`}
                                    >
                                        {isNazeelCustomer(order.email) ? 'Nazeel Customer' : 'Outside Nazeel'}
                                    </span>
                                </td>
                                <td className="align-middle text-center">
                                    <div className="d-flex align-items-center justify-content-center">
                                        <i className="fas fa-envelope text-muted me-2"></i>
                                        {order.issuer_email || '-'}
                                    </div>
                                </td>
                          <td className="align-middle text-center">
                            <CButton
                              color="primary"
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewLogs(order.order_id)}
                              disabled={orderLogsCount === 0}
                            >
                              <CIcon icon={cilList} className="me-1" />
                              {orderLogsCount > 0 && <CBadge color="info" className="ms-1">{orderLogsCount}</CBadge>}
                            </CButton>
                          </td>
                            </tr>
                        );
                    });

                  return rows;
                })()}
              </tbody>
            </table> 
            </div>
        </div>
        </CCardBody>
      </CCard>

      {/* Order Logs Modal */}
      {selectedOrderLogs && (
        <OrderLogsModal
          orderId={selectedOrderLogs.orderId}
          logs={selectedOrderLogs.logs}
          isVisible={logsModalVisible}
          onClose={() => {
            setLogsModalVisible(false);
            setSelectedOrderLogs(null);
          }}
        />
      )}
    </div>
  );
}

export default Orders;
