// ============================================================================
// DASHBOARD ACCESS CONTROLLER COMPONENT
// ============================================================================
// Controls access to dashboard based on KPI compliance
// Shows compliance status and enforces reason submission requirements
// ============================================================================

import React, { useState, useEffect } from 'react';
import {
  CAlert,
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CSpinner,
  CRow,
  CCol,
  CProgress,
  CBadge
} from '@coreui/react';
import { useAuth } from '../context/AuthContext';
import limitationController from '../services/limitationController';
import KpiReasonModal from './KpiReasonModal';
import { logDashboardAction, logError } from '../utils/audit';

const DashboardAccessController = ({ children, onAccessGranted, onAccessDenied }) => {
  const { user } = useAuth();
  const [accessStatus, setAccessStatus] = useState('checking');
  const [complianceSummary, setComplianceSummary] = useState(null);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [selectedKpiForReason, setSelectedKpiForReason] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalAutoOpened, setModalAutoOpened] = useState(false);

  useEffect(() => {
    if (user) {
      checkDashboardAccess();
    }
  }, [user]);

  // Auto-open modal if access is denied and there are pending reasons
  useEffect(() => {
    if (accessStatus === 'denied' && complianceSummary && complianceSummary.length > 0 && !modalAutoOpened) {
      const pendingReasons = complianceSummary.filter(
        check => !check.compliant && check.reason_required && !check.reason_submitted
      );
      
      if (pendingReasons.length > 0) {
        // Auto-open modal for first pending KPI
        handleSubmitReason(
          pendingReasons[0].kpi_type,
          pendingReasons[0].target_value,
          pendingReasons[0].actual_value,
          pendingReasons[0].achievement_percentage
        );
        setModalAutoOpened(true);
      }
    }
    
    // Reset when access status changes
    if (accessStatus !== 'denied') {
      setModalAutoOpened(false);
    }
  }, [accessStatus, complianceSummary, modalAutoOpened]);

  const checkDashboardAccess = async () => {
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      // Get yesterday's date for KPI compliance check
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayDate = yesterday.toISOString().split('T')[0];

      // Log dashboard access attempt
      await logDashboardAction(user.username, 'DASHBOARD_ACCESS_ATTEMPT', {
        user_role: user.role,
        timestamp: new Date().toISOString()
      });

      const result = await limitationController.checkDashboardAccess(user.username, user.role, yesterdayDate);

      if (result.allowed) {
        setAccessStatus('granted');
        setComplianceSummary(result.compliance_checks || []);

        // Log successful access
        await logDashboardAction(user.username, 'DASHBOARD_ACCESS_GRANTED', {
          reason: result.reason,
          compliance_count: result.compliance_checks?.length || 0
        });

        if (onAccessGranted) {
          onAccessGranted(result);
        }

      } else {
        setAccessStatus('denied');
        setComplianceSummary(result.compliance_checks || []);

        // Log access denial
        await logDashboardAction(user.username, 'DASHBOARD_ACCESS_DENIED', {
          reason: result.reason,
          reason_required_for: result.reason_required_for,
          compliance_count: result.compliance_checks?.length || 0
        });

        if (onAccessDenied) {
          onAccessDenied(result);
        }
      }

    } catch (error) {
      console.error('Dashboard access check failed:', error);

      // Log the error
      await logError(user.username, {
        error_type: 'DASHBOARD_ACCESS_CHECK_ERROR',
        error_message: error.message,
        component: 'DashboardAccessController',
        context: { user_role: user.role }
      });

      setError('Failed to check dashboard access. Please contact administrator.');
      setAccessStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const handleReasonSubmitted = async (result) => {
    console.log('✅ [handleReasonSubmitted] Reason submitted, checking for next KPI...');
    
    // Refresh access check after reason submission
    await checkDashboardAccess();
    
    // Auto-open next pending KPI if there are more
    const pendingReasons = getPendingReasons();
    console.log('🔍 [handleReasonSubmitted] Pending reasons after submission:', pendingReasons.length);
    
    if (pendingReasons.length > 0) {
      // Auto-open next pending KPI
      handleSubmitReason(
        pendingReasons[0].kpi_type,
        pendingReasons[0].target_value,
        pendingReasons[0].actual_value,
        pendingReasons[0].achievement_percentage
      );
      console.log('🔄 [handleReasonSubmitted] Opened next KPI:', pendingReasons[0].kpi_type);
    } else {
      // All done! Close modal and grant access
      setShowReasonModal(false);
      setSelectedKpiForReason(null);
      setModalAutoOpened(false);
      console.log('🎉 [handleReasonSubmitted] All reasons submitted!');
    }
  };

  const handleSubmitReason = (kpiType, targetValue, actualValue, achievementPercentage) => {
    console.log('🎯 [handleSubmitReason] Opening modal for KPI:', kpiType);
    setSelectedKpiForReason({
      kpi_type: kpiType,
      target_value: targetValue,
      actual_value: actualValue,
      achievement_percentage: achievementPercentage
    });
    setShowReasonModal(true);
    setModalAutoOpened(true);
  };

  const renderComplianceStatus = () => {
    if (!complianceSummary) return null;

    return (
      <div className="mb-4">
        <h6 className="mb-3">KPI Compliance Status - {new Date().toLocaleDateString()}</h6>
        <CRow>
          {complianceSummary.map((check, index) => (
            <CCol md={6} key={index} className="mb-3">
              <CCard className={`border-${check.compliant ? 'success' : 'warning'}`}>
                <CCardBody className="p-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="mb-0">{check.kpi_type}</h6>
                    <CBadge color={check.compliant ? 'success' : 'warning'}>
                      {check.compliant ? 'Compliant' : 'Action Required'}
                    </CBadge>
                  </div>

                  <div className="mb-2">
                    <small className="text-muted">
                      Target: {check.target_value} | Actual: {check.actual_value}
                    </small>
                  </div>

                  <CProgress
                    value={Math.min(check.achievement_percentage, 100)}
                    color={check.compliant ? 'success' : 'warning'}
                    size="sm"
                    className="mb-2"
                  />

                  <div className="d-flex justify-content-between align-items-center">
                    <small className={check.compliant ? 'text-success' : 'text-warning'}>
                      {check.achievement_percentage.toFixed(1)}%
                    </small>

                    {!check.compliant && check.reason_required && !check.reason_submitted && (
                      <CButton
                        size="sm"
                        color="warning"
                        variant="outline"
                        onClick={() => handleSubmitReason(
                          check.kpi_type,
                          check.target_value,
                          check.actual_value,
                          check.achievement_percentage
                        )}
                      >
                        Submit Reason
                      </CButton>
                    )}

                    {!check.compliant && check.reason_submitted && (
                      <small className="text-info">Reason Pending Approval</small>
                    )}
                  </div>
                </CCardBody>
              </CCard>
            </CCol>
          ))}
        </CRow>
      </div>
    );
  };

  const getPendingReasons = () => {
    if (!complianceSummary) return [];
    return complianceSummary.filter(
      check => !check.compliant && check.reason_required && !check.reason_submitted
    );
  };

  const openFirstPendingModal = () => {
    const pendingReasons = getPendingReasons();
    if (pendingReasons.length > 0) {
      handleSubmitReason(
        pendingReasons[0].kpi_type,
        pendingReasons[0].target_value,
        pendingReasons[0].actual_value,
        pendingReasons[0].achievement_percentage
      );
    }
  };

  const renderAccessDenied = () => {
    const pendingReasons = getPendingReasons();

    return (
      <div className="text-center p-5">
        <CAlert color="warning" className="mb-4">
          <h5 className="mb-2">Dashboard Access Restricted</h5>
          <p className="mb-0">
            You need to submit reasons for not meeting your KPI targets before accessing the dashboard.
          </p>
        </CAlert>

        {/* Button to reopen modal if there are pending reasons */}
        {pendingReasons.length > 0 && !showReasonModal && (
          <div className="mb-3">
            <CButton
              color="warning"
              size="lg"
              onClick={openFirstPendingModal}
            >
              Submit KPI Reasons ({pendingReasons.length})
            </CButton>
          </div>
        )}

        {renderComplianceStatus()}

        <div className="mt-4">
          <CButton
            color="primary"
            onClick={checkDashboardAccess}
            disabled={loading}
          >
            {loading ? (
              <>
                <CSpinner size="sm" className="me-2" />
                Checking...
              </>
            ) : (
              'Refresh Status'
            )}
          </CButton>
        </div>
      </div>
    );
  };

  const renderAccessError = () => (
    <div className="text-center p-5">
      <CAlert color="danger" className="mb-4">
        <h5 className="mb-2">Access Check Failed</h5>
        <p className="mb-0">{error}</p>
      </CAlert>

      <CButton
        color="primary"
        onClick={checkDashboardAccess}
        disabled={loading}
      >
        {loading ? (
          <>
            <CSpinner size="sm" className="me-2" />
            Retrying...
          </>
        ) : (
          'Retry'
        )}
      </CButton>
    </div>
  );

  const renderAccessChecking = () => (
    <div className="text-center p-5">
      <CSpinner color="primary" className="mb-3" />
      <h6>Checking Dashboard Access...</h6>
      <p className="text-muted">Verifying KPI compliance status</p>
    </div>
  );

  // Show loading state while checking access
  if (loading && accessStatus === 'checking') {
    return renderAccessChecking();
  }

  // Show error state
  if (accessStatus === 'error') {
    return renderAccessError();
  }

  // Show access denied with reason submission interface
  if (accessStatus === 'denied') {
    return (
      <div style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%', 
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999
      }}>
        {/* Only show the modal, no background content */}
        {selectedKpiForReason && (
          <KpiReasonModal
            key={`${selectedKpiForReason.kpi_type}-${Date.now()}`}
            visible={showReasonModal}
            onClose={() => {
              // DO NOT ALLOW CLOSING - only close after successful submission
              // Modal stays open until all reasons are submitted
              console.warn('Modal cannot be closed until reasons are submitted');
            }}
            onReasonSubmitted={handleReasonSubmitted}
            kpiType={selectedKpiForReason.kpi_type}
            targetValue={selectedKpiForReason.target_value}
            actualValue={selectedKpiForReason.actual_value}
            achievementPercentage={selectedKpiForReason.achievement_percentage}
          />
        )}
        {!showReasonModal && (
          <div style={{ 
            backgroundColor: 'white', 
            padding: '2rem', 
            borderRadius: '8px',
            maxWidth: '600px',
            textAlign: 'center'
          }}>
            <h4 className="mb-3">Submission in Progress...</h4>
            <CSpinner color="primary" />
          </div>
        )}
      </div>
    );
  }

  // Show access granted with compliance status
  if (accessStatus === 'granted') {
    return (
      <div>
        {/* Optional: Show compliance status even when access is granted */}
        {complianceSummary && complianceSummary.length > 0 && (
          <CAlert color="success" className="mb-4">
            <h6 className="mb-2">Dashboard Access Granted</h6>
            <small>{complianceSummary.length} KPI targets checked successfully</small>
          </CAlert>
        )}

        {/* Render the actual dashboard content */}
        {children}
      </div>
    );
  }

  // Default fallback
  return renderAccessChecking();
};

export default DashboardAccessController;
