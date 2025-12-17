// ============================================================================
// ENHANCED AUDIT LOG SEARCH INTERFACE
// ============================================================================
// Comprehensive search and filtering interface for audit logs
// Provides advanced filtering, categorization, and export capabilities
// ============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CForm,
  CFormLabel,
  CFormInput,
  CFormSelect,
  CButton,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CAlert,
  CSpinner,
  CPagination,
  CPaginationItem,
  CBadge,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormTextarea
} from '@coreui/react';
import { useAuth } from '../context/AuthContext';
import { searchAuditLogs, getAdminActionLogs, AUDIT_CATEGORIES, ACTION_TYPES, logDashboardAction, logError } from '../utils/audit';
import { parseTimestamp } from '../utils/dateUtils';
import '../styles/modern-page.css'; // Modern styling
// CORS proxy imports removed - now using audit utility functions

const EnhancedAuditLog = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useState({
    user_id: '',
    category: '',
    action_type: '',
    date_from: '',
    date_to: '',
    success: '',
    severity: '',
    page: 1,
    limit: 50
  });
  const [pagination, setPagination] = useState({
    total_count: 0,
    page: 1,
    limit: 50,
    total_pages: 0
  });
  const [selectedLog, setSelectedLog] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [adminLogs, setAdminLogs] = useState([]);
  const [summaryStats, setSummaryStats] = useState({
    totalEntries: 0,
    criticalEvents: 0,
    failedActions: 0,
    todayActivity: 0
  });

  // Memoize performSearch to avoid infinite loops
  const performSearch = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      // Log the search action
      if (user && user.username) {
        await logDashboardAction(user.username, 'AUDIT_LOG_SEARCH', {
          search_params: searchParams,
          timestamp: new Date().toISOString()
        });
      }

      // Use the audit utility which now uses CORS proxy
      const result = await searchAuditLogs(searchParams);
      
      // Check if we got real data (not mock data)
      if (result && result.results && Array.isArray(result.results)) {
        // Transform data to match expected format (backend uses snake_case headers)
        const transformedResults = result.results.map(log => {
          // Backend returns data with header names as keys (snake_case)
          // Ensure all required fields are present with fallbacks
          return {
            log_id: log.log_id || log.logId || log.id || '',
            user_id: log.user_id || log.userId || '',
            action_type: log.action_type || log.actionType || '',
            category: log.category || '',
            description: log.description || '',
            timestamp: log.timestamp || new Date().toISOString(),
            success: log.success !== undefined ? (log.success === true || log.success === 'true' || log.success === 'TRUE') : true,
            risk_level: log.risk_level || log.riskLevel || log.severity || 'LOW',
            resource_id: log.resource_id || log.resourceId || '',
            ip_address: log.ip_address || log.ipAddress || '',
            session_id: log.session_id || log.sessionId || '',
            page_name: log.page_name || log.pageName || '',
            error_message: log.error_message || log.errorMessage || '',
            parameters: typeof log.parameters === 'string' ? (() => {
              try {
                return JSON.parse(log.parameters || '{}');
              } catch {
                return {};
              }
            })() : (log.parameters || {}),
            old_values: typeof log.old_values === 'string' ? (() => {
              try {
                return JSON.parse(log.old_values || '{}');
              } catch {
                return {};
              }
            })() : (log.old_values || {}),
            new_values: typeof log.new_values === 'string' ? (() => {
              try {
                return JSON.parse(log.new_values || '{}');
              } catch {
                return {};
              }
            })() : (log.new_values || {})
          };
        });

        setLogs(transformedResults);
        setPagination({
          total_count: result.total_count || transformedResults.length,
          page: result.page || 1,
          limit: result.limit || 50,
          total_pages: result.total_pages || Math.ceil((result.total_count || transformedResults.length) / (result.limit || 50))
        });
        
        // Calculate summary stats
        calculateSummaryStats(transformedResults);

        // Clear error if we got real data
        if (!result.mock_data && !result.local_fallback) {
          setError('');
        } else if (result.local_fallback) {
          setError('Using local storage data (API unavailable)');
        } else if (result.mock_data) {
          setError('Using sample data (API unavailable). Please check your Google Apps Script deployment.');
        }
      } else if (result && result.results && result.results.length === 0) {
        // Empty results - not an error, just no data
        setLogs([]);
        setPagination({
          total_count: 0,
          page: 1,
          limit: 50,
          total_pages: 0
        });
        setSummaryStats({
          totalEntries: 0,
          criticalEvents: 0,
          failedActions: 0,
          todayActivity: 0
        });
        setError('');
      } else {
        throw new Error('Invalid response format from API');
      }

    } catch (error) {
      console.error('Search failed:', error);

      // Try to get data from localStorage as fallback
      try {
        const localLogs = JSON.parse(localStorage.getItem('enhanced_audit_log') || '[]');
        const fallbackLogs = JSON.parse(localStorage.getItem('audit_logs_fallback') || '[]');
        const allLocalLogs = [...localLogs, ...fallbackLogs];

        if (allLocalLogs.length > 0) {
          // Filter local logs based on search params
          let filteredLogs = allLocalLogs;
          
          if (searchParams.user_id) {
            filteredLogs = filteredLogs.filter(log => 
              (log.user_id || '').toLowerCase().includes(searchParams.user_id.toLowerCase())
            );
          }
          
          if (searchParams.category) {
            filteredLogs = filteredLogs.filter(log => log.category === searchParams.category);
          }

          // Sort by timestamp (newest first)
          filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

          // Apply pagination
          const page = searchParams.page || 1;
          const limit = searchParams.limit || 50;
          const startIndex = (page - 1) * limit;
          const endIndex = startIndex + limit;
          const paginatedLogs = filteredLogs.slice(startIndex, endIndex);

          setLogs(paginatedLogs);
          setPagination({
            total_count: filteredLogs.length,
            page: page,
            limit: limit,
            total_pages: Math.ceil(filteredLogs.length / limit)
          });
          calculateSummaryStats(paginatedLogs);
          setError('Using local storage data (API unavailable)');
        } else {
          // No local data either, use mock data
          console.warn('No local data found, using mock data');
          const mockData = generateMockAuditData();
          setLogs(mockData);
          setPagination({
            total_count: mockData.length,
            page: 1,
            limit: 50,
            total_pages: Math.ceil(mockData.length / 50)
          });
          calculateSummaryStats(mockData);
          setError('API unavailable - showing sample data. Please check your Google Apps Script deployment.');
        }
      } catch (localError) {
        console.error('Local storage fallback failed:', localError);
        // Last resort: mock data
        const mockData = generateMockAuditData();
        setLogs(mockData);
        setPagination({
          total_count: mockData.length,
          page: 1,
          limit: 50,
          total_pages: Math.ceil(mockData.length / 50)
        });
        calculateSummaryStats(mockData);
        setError('API unavailable - showing sample data. Please check your Google Apps Script deployment.');
      }

      // Log the error
      if (user && user.username) {
        await logError(user.username, {
          error_type: 'AUDIT_LOG_SEARCH_ERROR',
          error_message: error.message,
          component: 'EnhancedAuditLog',
          context: { search_params: searchParams }
        });
      }
    } finally {
      setLoading(false);
    }
  }, [user, searchParams]);

  // Load initial data on mount
  useEffect(() => {
    if (user) {
      performSearch();

      // Load admin logs if user has admin permissions
      if (hasAdminPermissions()) {
        loadAdminLogs();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]); // Only run on user change, not on searchParams change

  // Trigger search when pagination changes (but not on filter changes)
  useEffect(() => {
    if (user) {
      // Only trigger if page or limit changed (pagination)
      performSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.page, searchParams.limit]); // Only pagination triggers auto-search

  const hasAdminPermissions = () => {
    return user && ['admin', 'manager', 'supervisor'].includes(user.role);
  };

  const loadAdminLogs = async () => {
    try {
      const result = await getAdminActionLogs({
        page: 1,
        limit: 20
      });
      setAdminLogs(result.results || []);
    } catch (error) {
      console.error('Failed to load admin logs:', error);
      // Fallback to mock admin logs
      const mockAdminLogs = [
        {
          admin_log_id: 1,
          timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
          admin_user_id: 'admin@example.com',
          action_type: 'USER_ROLE_CHANGED',
          target_user: 'sales@example.com',
          risk_level: 'MEDIUM'
        },
        {
          admin_log_id: 2,
          timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
          admin_user_id: 'manager@example.com',
          action_type: 'PERMISSION_GRANTED',
          target_user: 'sales@example.com',
          risk_level: 'LOW'
        }
      ];
      setAdminLogs(mockAdminLogs);
    }
  };


  const generateMockAuditData = () => {
    const mockLogs = [
      {
        log_id: 1,
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        user_id: 'admin@example.com',
        action_type: 'LOGIN',
        category: 'AUTHENTICATION',
        description: 'User logged in successfully',
        success: true,
        risk_level: 'LOW',
        resource_id: 'auth_123',
        ip_address: '192.168.1.100',
        session_id: 'sess_123456'
      },
      {
        log_id: 2,
        timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        user_id: 'manager@example.com',
        action_type: 'UPDATE_CUSTOMER',
        category: 'CRM',
        description: 'Updated customer information',
        success: true,
        risk_level: 'MEDIUM',
        resource_id: 'CUST_001',
        ip_address: '192.168.1.101',
        session_id: 'sess_123457'
      },
      {
        log_id: 3,
        timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
        user_id: 'sales@example.com',
        action_type: 'CREATE_ORDER',
        category: 'SALES',
        description: 'Created new order',
        success: true,
        risk_level: 'MEDIUM',
        resource_id: 'ORD_001',
        ip_address: '192.168.1.102',
        session_id: 'sess_123458'
      },
      {
        log_id: 4,
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        user_id: 'admin@example.com',
        action_type: 'DELETE_USER',
        category: 'ADMIN_ACTIONS',
        description: 'Deleted user account',
        success: true,
        risk_level: 'HIGH',
        resource_id: 'USER_123',
        ip_address: '192.168.1.100',
        session_id: 'sess_123456'
      },
      {
        log_id: 5,
        timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
        user_id: 'unknown@example.com',
        action_type: 'LOGIN_ATTEMPT',
        category: 'SECURITY',
        description: 'Failed login attempt with invalid credentials',
        success: false,
        risk_level: 'HIGH',
        resource_id: 'auth_124',
        ip_address: '192.168.1.200',
        session_id: 'sess_123459'
      },
      {
        log_id: 6,
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        user_id: 'system',
        action_type: 'SYSTEM_BACKUP',
        category: 'SYSTEM',
        description: 'Automated system backup completed',
        success: true,
        risk_level: 'LOW',
        resource_id: 'DB_BACKUP_001',
        ip_address: '127.0.0.1',
        session_id: 'sess_system'
      },
      {
        log_id: 7,
        timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
        user_id: 'admin@example.com',
        action_type: 'EXPORT_DATA',
        category: 'DATA_EXPORT',
        description: 'Exported customer data to CSV',
        success: true,
        risk_level: 'MEDIUM',
        resource_id: 'EXPORT_001',
        ip_address: '192.168.1.100',
        session_id: 'sess_123456'
      },
      {
        log_id: 8,
        timestamp: new Date(Date.now() - 1000 * 30).toISOString(),
        user_id: 'manager@example.com',
        action_type: 'CHANGE_PERMISSIONS',
        category: 'ADMIN_ACTIONS',
        description: 'Changed user permissions',
        success: true,
        risk_level: 'HIGH',
        resource_id: 'PERM_001',
        ip_address: '192.168.1.101',
        session_id: 'sess_123457'
      }
    ];

    return mockLogs;
  };

  const calculateSummaryStats = (logs) => {
    const today = new Date().toDateString();
    const todayLogs = logs.filter(log => 
      new Date(log.timestamp).toDateString() === today
    );

    const criticalEvents = logs.filter(log => 
      log.risk_level === 'CRITICAL' || log.risk_level === 'HIGH'
    ).length;

    const failedActions = logs.filter(log => 
      log.success === false
    ).length;

    setSummaryStats({
      totalEntries: logs.length,
      criticalEvents,
      failedActions,
      todayActivity: todayLogs.length
    });
  };

  const handleSearchParamChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  const handlePageChange = (page) => {
    setSearchParams(prev => ({
      ...prev,
      page: page
    }));
  };

  const handleViewLogDetails = (log) => {
    setSelectedLog(log);
    setShowDetailModal(true);
  };

  const handleExportLogs = async () => {
    try {
      await logDashboardAction(user.username, 'AUDIT_LOG_EXPORT', {
        search_params: searchParams,
        export_count: logs.length
      });

      // Create CSV content
      const headers = [
        'Timestamp', 'User', 'Category', 'Action Type', 'Description',
        'Success', 'Risk Level', 'IP Address', 'Session ID'
      ];

      const csvRows = [
        headers.join(','),
        ...logs.map(log => [
          `"${log.timestamp || ''}"`,
          `"${log.user_id || ''}"`,
          `"${log.category || ''}"`,
          `"${log.action_type || ''}"`,
          `"${(log.description || '').replace(/"/g, '""')}"`,
          `"${log.success !== false ? 'Yes' : 'No'}"`,
          `"${log.risk_level || 'LOW'}"`,
          `"${log.ip_address || ''}"`,
          `"${log.session_id || ''}"`
        ].join(','))
      ];

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Export failed:', error);
      setError('Failed to export logs: ' + error.message);
    }
  };

  const renderSummaryStats = () => (
    <CRow className="mb-4">
      <CCol md={3} sm={6} className="mb-3">
        <CCard className="text-center border-primary">
          <CCardBody className="p-3">
            <div className="fs-4 fw-bold text-primary">{summaryStats.totalEntries}</div>
            <div className="small text-muted">All time entries</div>
          </CCardBody>
        </CCard>
      </CCol>
      <CCol md={3} sm={6} className="mb-3">
        <CCard className="text-center border-danger">
          <CCardBody className="p-3">
            <div className="fs-4 fw-bold text-danger">{summaryStats.criticalEvents}</div>
            <div className="small text-muted">High severity events</div>
          </CCardBody>
        </CCard>
      </CCol>
      <CCol md={3} sm={6} className="mb-3">
        <CCard className="text-center border-warning">
          <CCardBody className="p-3">
            <div className="fs-4 fw-bold text-warning">{summaryStats.failedActions}</div>
            <div className="small text-muted">Failed operations</div>
          </CCardBody>
        </CCard>
      </CCol>
      <CCol md={3} sm={6} className="mb-3">
        <CCard className="text-center border-info">
          <CCardBody className="p-3">
            <div className="fs-4 fw-bold text-info">{summaryStats.todayActivity}</div>
            <div className="small text-muted">Today's entries</div>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );

  const renderSearchFilters = () => (
    <CCard className="mb-4">
      <CCardHeader>
        <h6 className="mb-0">Filters</h6>
      </CCardHeader>
      <CCardBody>
        <CRow className="g-3">
          <CCol md={3}>
            <div>
              <CFormLabel htmlFor="search">Search audit log...</CFormLabel>
              <CFormInput
                id="search"
                type="text"
                placeholder="Search audit log..."
                value={searchParams.user_id}
                onChange={(e) => handleSearchParamChange('user_id', e.target.value)}
              />
            </div>
          </CCol>

          <CCol md={2}>
            <div>
              <CFormLabel htmlFor="user">User</CFormLabel>
              <CFormSelect
                id="user"
                value={searchParams.user_id}
                onChange={(e) => handleSearchParamChange('user_id', e.target.value)}
              >
                <option value="">All Users</option>
                {/* Add user options here */}
              </CFormSelect>
            </div>
          </CCol>

          <CCol md={2}>
            <div>
              <CFormLabel htmlFor="category">Category</CFormLabel>
              <CFormSelect
                id="category"
                value={searchParams.category}
                onChange={(e) => handleSearchParamChange('category', e.target.value)}
              >
                <option value="">All Categories</option>
                {Object.values(AUDIT_CATEGORIES).map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </CFormSelect>
            </div>
          </CCol>

          <CCol md={2}>
            <div>
              <CFormLabel htmlFor="severity">Severity</CFormLabel>
              <CFormSelect
                id="severity"
                value={searchParams.severity}
                onChange={(e) => handleSearchParamChange('severity', e.target.value)}
              >
                <option value="">All Severities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </CFormSelect>
            </div>
          </CCol>

          <CCol md={3}>
            <div className="d-flex align-items-end gap-2">
              <CButton
                color="primary"
                onClick={performSearch}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <CSpinner size="sm" className="me-2" />
                    Searching...
                  </>
                ) : (
                  <>
                    <i className="cil-magnifying-glass me-2"></i>
                    Search
                  </>
                )}
              </CButton>
              <CButton
                color="secondary"
                variant="outline"
                onClick={() => {
                  setSearchParams({
                    user_id: '',
                    category: '',
                    action_type: '',
                    date_from: '',
                    date_to: '',
                    success: '',
                    severity: '',
                    page: 1,
                    limit: 50
                  });
                }}
              >
                Reset
              </CButton>
            </div>
          </CCol>
        </CRow>
      </CCardBody>
    </CCard>
  );

  const renderAuditTable = () => (
    <CCard>
      <CCardHeader className="d-flex justify-content-between align-items-center">
        <div>
          <h6 className="mb-0">Audit Entries ({pagination.total_count})</h6>
          <small className="text-muted">System activity log with detailed information</small>
        </div>
      </CCardHeader>
      <CCardBody className="p-0">
        {error && error.includes('sample data') && (
          <CAlert color="warning" className="m-3">
            <strong>Note:</strong> {error}
          </CAlert>
        )}

        {error && error.includes('local storage') && (
          <CAlert color="info" className="m-3">
            <strong>Info:</strong> {error}
          </CAlert>
        )}

        {loading && (
          <div className="text-center p-4">
            <CSpinner />
            <p className="mt-2">Loading audit logs...</p>
          </div>
        )}

        {logs.length === 0 && !loading && !error && (
          <CAlert color="info" className="m-3">
            No audit logs found matching your criteria.
          </CAlert>
        )}

        {logs.length > 0 && (
          <CTable hover responsive className="mb-0">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>Timestamp</CTableHeaderCell>
                <CTableHeaderCell>User</CTableHeaderCell>
                <CTableHeaderCell>Action</CTableHeaderCell>
                <CTableHeaderCell>Resource</CTableHeaderCell>
                <CTableHeaderCell>Severity</CTableHeaderCell>
                <CTableHeaderCell>Status</CTableHeaderCell>
                <CTableHeaderCell>Actions</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {logs.map((log, index) => (
                <CTableRow key={log.log_id || index}>
                  <CTableDataCell>
                    <div className="d-flex align-items-center">
                      <i className="cil-clock me-2"></i>
                    <small>
                      {(() => {
                        // Try multiple timestamp field names
                        const timestamp = log.timestamp || log.Timestamp || log['timestamp'] || log['Timestamp'] || log.date || log.Date;
                        
                        if (!timestamp) {
                          return 'N/A';
                        }
                        
                        // Parse the timestamp using the utility function
                        const parsedDate = parseTimestamp(timestamp);
                        
                        if (!parsedDate || isNaN(parsedDate.getTime())) {
                          // If parsing fails, try to display the raw value
                          return String(timestamp).substring(0, 20);
                        }
                        
                        // Format the date
                        return parsedDate.toLocaleString();
                      })()}
                    </small>
                    </div>
                  </CTableDataCell>
                  <CTableDataCell>
                    <div className="d-flex align-items-center">
                      <i className="cil-user me-2"></i>
                      <strong>{log.user_id}</strong>
                    </div>
                  </CTableDataCell>
                  <CTableDataCell>
                    <div className="d-flex align-items-center">
                      <i className="cil-document me-2"></i>
                    <code className="small">
                      {log.action_type}
                    </code>
                    </div>
                  </CTableDataCell>
                  <CTableDataCell>
                    <div className="d-flex align-items-center">
                      <i className="cil-folder me-2"></i>
                      <span>{log.category}</span>
                      {log.resource_id && (
                        <div className="small text-muted">({log.resource_id})</div>
                      )}
                    </div>
                  </CTableDataCell>
                  <CTableDataCell>
                    <CBadge
                      color={
                        log.risk_level === 'CRITICAL' ? 'danger' :
                        log.risk_level === 'HIGH' ? 'warning' :
                        log.risk_level === 'MEDIUM' ? 'info' : 'secondary'
                      }
                    >
                      {log.risk_level?.toLowerCase() || 'low'}
                    </CBadge>
                  </CTableDataCell>
                  <CTableDataCell>
                    <CBadge color={log.success !== false ? 'success' : 'danger'}>
                      {log.success !== false ? 'success' : 'failure'}
                    </CBadge>
                  </CTableDataCell>
                  <CTableDataCell>
                    <CButton
                      size="sm"
                      color="primary"
                      variant="ghost"
                      onClick={() => handleViewLogDetails(log)}
                    >
                      <i className="cil-eye"></i>
                    </CButton>
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        )}
      </CCardBody>
    </CCard>
  );

  const renderPagination = () => {
    if (pagination.total_pages <= 1) return null;

    const pages = [];
    const currentPage = pagination.page;
    const totalPages = pagination.total_pages;

    // Generate page numbers
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
      pages.push(i);
    }

    return (
      <div className="d-flex justify-content-center mt-3">
        <CPagination>
          <CPaginationItem
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            Previous
          </CPaginationItem>

          {pages.map(page => (
            <CPaginationItem
              key={page}
              active={page === currentPage}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </CPaginationItem>
          ))}

          <CPaginationItem
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next
          </CPaginationItem>
        </CPagination>
      </div>
    );
  };

  const renderAdminActionsSection = () => {
    if (!hasAdminPermissions() || adminLogs.length === 0) return null;

    return (
      <CCard className="mt-4">
        <CCardHeader>
          <h6 className="mb-0">Recent Admin Actions</h6>
        </CCardHeader>
        <CCardBody>
          <CTable hover responsive size="sm">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>Time</CTableHeaderCell>
                <CTableHeaderCell>Admin</CTableHeaderCell>
                <CTableHeaderCell>Action</CTableHeaderCell>
                <CTableHeaderCell>Target</CTableHeaderCell>
                <CTableHeaderCell>Risk</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {adminLogs.map((log, index) => (
                <CTableRow key={log.admin_log_id || index}>
                  <CTableDataCell>
                    <small>
                      {new Date(log.timestamp).toLocaleString()}
                    </small>
                  </CTableDataCell>
                  <CTableDataCell>
                    <strong>{log.admin_user_id}</strong>
                  </CTableDataCell>
                  <CTableDataCell>
                    <code className="small">{log.action_type}</code>
                  </CTableDataCell>
                  <CTableDataCell>
                    {log.target_user || 'N/A'}
                  </CTableDataCell>
                  <CTableDataCell>
                    <CBadge
                      color={
                        log.risk_level === 'CRITICAL' ? 'danger' :
                        log.risk_level === 'HIGH' ? 'warning' : 'info'
                      }
                    >
                      {log.risk_level}
                    </CBadge>
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>
    );
  };

  const renderLogDetailModal = () => (
    <CModal
      visible={showDetailModal}
      onClose={() => setShowDetailModal(false)}
      size="lg"
    >
      <CModalHeader>
        <CModalTitle>Audit Entry Details</CModalTitle>
        <small className="text-muted">Complete information for audit entry {selectedLog?.log_id}</small>
      </CModalHeader>
      <CModalBody>
        {selectedLog && (
          <div>
            {/* Entry Information */}
            <div className="mb-4">
              <h6 className="mb-3">Entry Information</h6>
              <CRow className="mb-2">
              <CCol md={6}>
                  <strong>ID:</strong> {selectedLog.log_id}
              </CCol>
              <CCol md={6}>
                  <strong>Timestamp:</strong> {new Date(selectedLog.timestamp).toLocaleString()}
              </CCol>
            </CRow>
              <CRow className="mb-2">
              <CCol md={6}>
                <strong>User:</strong> {selectedLog.user_id}
              </CCol>
              <CCol md={6}>
                  <strong>Action:</strong> {selectedLog.action_type}
              </CCol>
            </CRow>
              <CRow>
              <CCol md={6}>
                  <strong>Resource:</strong> {selectedLog.category}
              </CCol>
              <CCol md={6}>
                  <strong>Resource ID:</strong> {selectedLog.resource_id || 'N/A'}
              </CCol>
            </CRow>
            </div>

            {/* Classification */}
            <div className="mb-4">
              <h6 className="mb-3">Classification</h6>
              <CRow className="mb-2">
              <CCol md={6}>
                  <strong>Severity:</strong>
                <CBadge
                  color={
                    selectedLog.risk_level === 'CRITICAL' ? 'danger' :
                    selectedLog.risk_level === 'HIGH' ? 'warning' :
                    selectedLog.risk_level === 'MEDIUM' ? 'info' : 'secondary'
                  }
                  className="ms-2"
                >
                    {selectedLog.risk_level?.toLowerCase() || 'low'}
                  </CBadge>
                </CCol>
                <CCol md={6}>
                  <strong>Status:</strong>
                  <CBadge
                    color={selectedLog.success !== false ? 'success' : 'danger'}
                    className="ms-2"
                  >
                    {selectedLog.success !== false ? 'success' : 'failure'}
                </CBadge>
              </CCol>
            </CRow>
              <CRow className="mb-2">
                <CCol md={6}>
                  <strong>Category:</strong> {selectedLog.category}
                </CCol>
                <CCol md={6}>
                  <strong>Duration:</strong> {selectedLog.execution_time || 'N/A'}ms
                </CCol>
              </CRow>
            </div>

            {/* Details */}
            {selectedLog.description && (
              <div className="mb-4">
                <h6 className="mb-3">Details</h6>
                <p>{selectedLog.description}</p>
              </div>
            )}

            {/* Value Changes */}
            {(selectedLog.old_values || selectedLog.new_values) && (
              <div className="mb-4">
                <h6 className="mb-3">Value Changes</h6>
                <CRow>
                  <CCol md={6}>
                    <strong>Old Value:</strong>
                    <div className="text-muted">{selectedLog.old_values || 'N/A'}</div>
                  </CCol>
                  <CCol md={6}>
                    <strong>New Value:</strong>
                    <div className="text-muted">{selectedLog.new_values || 'N/A'}</div>
                  </CCol>
                </CRow>
              </div>
            )}

            {/* Technical Information */}
            <div className="mb-4">
              <h6 className="mb-3">Technical Information</h6>
            <CRow>
              <CCol md={6}>
                <strong>IP Address:</strong> {selectedLog.ip_address || 'N/A'}
              </CCol>
              <CCol md={6}>
                  <strong>Session ID:</strong> {selectedLog.session_id || 'N/A'}
                </CCol>
              </CRow>
            </div>

            {/* Error Information */}
            {selectedLog.error_message && (
              <div className="mb-4">
                <h6 className="mb-3">Error Information</h6>
                <div className="alert alert-danger">
                  <strong>Error:</strong> {selectedLog.error_message}
                </div>
              </div>
            )}
          </div>
        )}
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={() => setShowDetailModal(false)}>
          Close
        </CButton>
      </CModalFooter>
    </CModal>
  );

  return (
    <div className="enhanced-audit-log">
      <div className="mb-4">
        <h4 className="mb-3">System Activity and Security Audit Trail</h4>
      </div>
      {renderSummaryStats()}
      {renderSearchFilters()}
      {renderAuditTable()}
      {renderPagination()}
      {renderAdminActionsSection()}
      {renderLogDetailModal()}
    </div>
  );
};

export default EnhancedAuditLog;
