// ============================================================================
// DAILY KPI REASON GATE COMPONENT
// ============================================================================
// Blocks entire app if user didn't submit reasons for yesterday's unmet KPIs
// Similar to location permission blocking
// ============================================================================

import React, { useState, useEffect } from 'react';
import {
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CButton,
  CInputGroup,
  CInputGroupText,
  CFormInput,
  CAlert,
  CSpinner,
  CBadge,
  CProgress
} from '@coreui/react';
import { useAuth } from '../context/AuthContext';
import limitationController from '../services/limitationController';

const DailyKpiReasonGate = ({ children }) => {
  const { user } = useAuth();
  const [isChecking, setIsChecking] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [unmetKpis, setUnmetKpis] = useState([]);
  const [reasons, setReasons] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      checkYesterdayKpis();
    }
  }, [user]);

  const getYesterdayDate = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0];
  };

  const checkYesterdayKpis = async () => {
    if (!user) return;

    // Skip KPI blocking for admin users
    if (user.role && (user.role.toLowerCase() === 'admin' || user.role.toLowerCase() === 'administrator')) {
      console.log('👑 Admin user detected - skipping KPI blocking');
      setIsChecking(false);
      setIsBlocked(false);
      return;
    }

    setIsChecking(true);
    setError('');

    try {
      const yesterdayDate = getYesterdayDate();
      
      console.log('🔍 Checking KPIs for yesterday:', yesterdayDate);
      console.log('👤 User:', user.username, 'Role:', user.role);
      
      // Get compliance summary for yesterday
      const compliance = await limitationController.getComplianceSummary(
        user.username,
        user.role,
        yesterdayDate
      );

      console.log('📊 Compliance summary:', compliance);

      // Ensure compliance has kpi_compliance array
      if (!compliance || !compliance.kpi_compliance || !Array.isArray(compliance.kpi_compliance)) {
        console.warn('⚠️ [DailyKpiReasonGate] Invalid compliance structure:', compliance);
        setIsChecking(false);
        setIsBlocked(false);
        return;
      }

      // Filter KPIs that need reasons (only Visits, Calls, Quotations)
      const kpisNeedingReasons = compliance.kpi_compliance.filter(
        (kpi) => 
          ['VISITS', 'CALLS', 'QUOTATIONS'].includes(kpi.kpi_type) && 
          !kpi.compliant && 
          !kpi.reason_submitted
      );

      console.log('🚫 KPIs needing reasons:', kpisNeedingReasons.length);
      console.log('Details:', kpisNeedingReasons);

      if (kpisNeedingReasons.length > 0) {
        console.log('🔒 BLOCKING APP - KPIs need reasons');
        setIsBlocked(true);
        setUnmetKpis(kpisNeedingReasons);
        
        // Initialize reasons object with empty strings
        const reasonsObj = {};
        kpisNeedingReasons.forEach(kpi => {
          reasonsObj[kpi.kpi_type] = '';
        });
        setReasons(reasonsObj);
      } else {
        console.log('✅ APP ALLOWED - All KPIs compliant or reasons submitted');
        setIsBlocked(false);
      }

    } catch (error) {
      console.error('Failed to check yesterday KPIs:', error);
      setError('Failed to check KPI status. Please try again.');
    } finally {
      setIsChecking(false);
    }
  };

  const handleReasonChange = (kpiType, value) => {
    setReasons(prev => ({
      ...prev,
      [kpiType]: value
    }));
  };

  const handleSubmit = async () => {
    // Validate all reasons are filled
    const unfilledKpis = unmetKpis.filter(kpi => !reasons[kpi.kpi_type] || reasons[kpi.kpi_type].trim() === '');
    
    if (unfilledKpis.length > 0) {
      setError('Please provide reasons for all KPIs below.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const yesterdayDate = getYesterdayDate();
      
      // Detect if mobile device for logging
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      console.log(`📱 [DailyKpiReasonGate] Device: ${isMobile ? 'MOBILE' : 'DESKTOP'}`);
      console.log(`📤 [DailyKpiReasonGate] Submitting ${unmetKpis.length} reason(s) to Google Sheets...`);
      
      // Submit reasons for all KPIs
      const submitPromises = unmetKpis.map(async (kpi, index) => {
        console.log(`📤 [DailyKpiReasonGate] Submitting reason ${index + 1}/${unmetKpis.length} for ${kpi.kpi_type}...`);
        const result = await limitationController.submitKpiReason(
          user.username,
          kpi.kpi_type,
          yesterdayDate,
          {
            reason: reasons[kpi.kpi_type],
            target_value: kpi.target_value,
            actual_value: kpi.actual_value,
            achievement_percentage: kpi.achievement_percentage
          }
        );
        console.log(`📊 [DailyKpiReasonGate] Result for ${kpi.kpi_type}:`, {
          success: result?.success,
          source: result?.source,
          reason_id: result?.reason_id
        });
        return result;
      });

      const results = await Promise.all(submitPromises);
      
      // Check if all submissions were successful
      const allSuccess = results.every(r => r && r.success);
      const successCount = results.filter(r => r && r.success).length;
      
      console.log(`📊 [DailyKpiReasonGate] Submission summary: ${successCount}/${unmetKpis.length} successful`);
      results.forEach((result, index) => {
        const kpi = unmetKpis[index];
        if (result && result.success) {
          console.log(`  ✅ ${kpi.kpi_type}: Saved to ${result.source || 'Google Sheets'} (ID: ${result.reason_id || 'N/A'})`);
        } else {
          console.error(`  ❌ ${kpi.kpi_type}: FAILED - ${result?.message || 'Unknown error'}`);
        }
      });
      
      if (!allSuccess) {
        const failedKpis = unmetKpis.filter((kpi, index) => !results[index] || !results[index].success);
        throw new Error(`Failed to submit reasons for: ${failedKpis.map(k => k.kpi_type).join(', ')}. Please try again.`);
      }

      console.log('✅ [DailyKpiReasonGate] All reasons submitted successfully to Google Sheets');
      
      // Clear cache to ensure fresh data
      if (limitationController.clearExpiredCache) {
        limitationController.clearExpiredCache();
      }
      
      // Clear all cache entries related to compliance
      if (limitationController.cache) {
        const cacheKeys = Array.from(limitationController.cache.keys());
        cacheKeys.forEach(key => {
          if (key.includes('compliance') || key.includes('kpi') || key.includes('target')) {
            limitationController.cache.delete(key);
          }
        });
      }
      
      // Wait for database to commit
      const delay = 1500;
      console.log(`⏳ [DailyKpiReasonGate] Waiting ${delay}ms for database commit...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      
      // Re-check after submission with fresh data (single check only)
      console.log('🔍 [DailyKpiReasonGate] Re-checking compliance after submission...');
      await checkYesterdayKpis();

    } catch (error) {
      console.error('Failed to submit reasons:', error);
      setError('Failed to submit reasons. Please try again.');
      setSubmitting(false);
    }
  };

  // Show loading state while checking
  if (isChecking) {
    return (
      <div className="vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <CSpinner className="mb-3" />
          <h6>Checking yesterday's performance...</h6>
          <p className="text-muted">Please wait</p>
        </div>
      </div>
    );
  }

  // Admin users always allowed through
  if (user && user.role && (user.role.toLowerCase() === 'admin' || user.role.toLowerCase() === 'administrator')) {
    return <>{children}</>;
  }

  // Show blocking modal if KPIs need reasons
  if (isBlocked) {
    return (
      <>
        {/* Render children but keep them blocked by the modal */}
        <div style={{ opacity: 0.3, pointerEvents: 'none' }}>
          {children}
        </div>

        {/* Blocking Modal */}
        <CModal
          visible={true}
          backdrop="static"
          keyboard={false}
          className="modal-dialog-centered"
          size="lg"
        >
          <CModalHeader className="bg-warning">
            <h4 className="mb-0">Action Required: Yesterday's KPIs</h4>
          </CModalHeader>
          
          <CModalBody>
            <CAlert color="warning" className="mb-4">
              <strong>You cannot use the app until you provide reasons for yesterday's unmet targets.</strong>
            </CAlert>

            <div className="mb-3">
              <h6>For yesterday ({getYesterdayDate()}):</h6>
            </div>

            {unmetKpis.map((kpi, index) => (
              <div key={index} className="mb-4 p-3 border rounded">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="mb-0">{kpi.kpi_type}</h6>
                  <CBadge color="danger">
                    {kpi.achievement_percentage.toFixed(1)}% Achieved
                  </CBadge>
                </div>

                <div className="mb-2">
                  <small className="text-muted">
                    Target: {kpi.target_value} | Actual: {kpi.actual_value}
                  </small>
                </div>

                <CProgress
                  value={Math.min(kpi.achievement_percentage, 100)}
                  color="danger"
                  size="sm"
                  className="mb-3"
                />

                <CInputGroup>
                  <CInputGroupText>
                    Reason:
                  </CInputGroupText>
                  <CFormInput
                    type="text"
                    placeholder={`Please explain why ${kpi.kpi_type} target was not achieved...`}
                    value={reasons[kpi.kpi_type] || ''}
                    onChange={(e) => handleReasonChange(kpi.kpi_type, e.target.value)}
                    disabled={submitting}
                  />
                </CInputGroup>
              </div>
            ))}

            {error && (
              <CAlert color="danger" className="mt-3">
                {error}
              </CAlert>
            )}
          </CModalBody>

          <CModalFooter style={{ 
            display: 'flex', 
            flexDirection: 'column',
            gap: '10px',
            padding: '15px'
          }}>
            <CButton
              color="primary"
              onClick={handleSubmit}
              disabled={submitting || unmetKpis.some(kpi => !reasons[kpi.kpi_type] || reasons[kpi.kpi_type].trim() === '')}
              style={{
                width: '100%',
                minHeight: '44px', // Minimum touch target size for mobile
                fontSize: '16px',
                fontWeight: 'bold',
                touchAction: 'manipulation', // Improve touch responsiveness
                WebkitTapHighlightColor: 'transparent',
                cursor: (submitting || unmetKpis.some(kpi => !reasons[kpi.kpi_type] || reasons[kpi.kpi_type].trim() === '')) ? 'not-allowed' : 'pointer'
              }}
              onTouchStart={(e) => {
                // Ensure touch events work on mobile
                if (!submitting && !unmetKpis.some(kpi => !reasons[kpi.kpi_type] || reasons[kpi.kpi_type].trim() === '')) {
                  e.currentTarget.style.opacity = '0.8';
                }
              }}
              onTouchEnd={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              {submitting ? (
                <>
                  <CSpinner size="sm" className="me-2" />
                  Submitting...
                </>
              ) : (
                'Submit Reasons'
              )}
            </CButton>
            <small className="text-muted text-center" style={{ width: '100%' }}>
              All fields are required
            </small>
          </CModalFooter>
        </CModal>
      </>
    );
  }

  // No blocking needed, render children normally
  return <>{children}</>;
};

export default DailyKpiReasonGate;

