// ============================================================================
// APP KPI BLOCKER COMPONENT
// ============================================================================
// Blocks the entire app when KPIs are not met and reasons are not submitted
// Similar to location permission prompt - full app blocking
// 
// DISABLED: KPI gate is currently disabled - component now acts as pass-through
// To re-enable, uncomment the blocking logic below
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import limitationController from '../services/limitationController';
import KpiReasonModal from './KpiReasonModal';

const AppKpiBlocker = ({ children }) => {
  // DISABLED: KPI gate is disabled - component now acts as pass-through
  // All blocking logic is commented out below
  return <>{children}</>;

  /* DISABLED CODE - Uncomment to re-enable KPI blocking
  const { user } = useAuth();
  const [isBlocked, setIsBlocked] = useState(false);
  const [pendingReasons, setPendingReasons] = useState([]);
  const [selectedKpi, setSelectedKpi] = useState(null);
  const [isChecking, setIsChecking] = useState(true); // BLOCKING: Start with checking state
  const [error, setError] = useState('');
  const [hasShownModal, setHasShownModal] = useState(false); // Prevent multiple modal appearances

  useEffect(() => {
    // BLOCKING: Check KPIs before allowing app access
    const checkKpiCompliance = async () => {
      if (!user) {
        setIsChecking(false);
        return;
      }

      // Skip KPI blocking for admin users
      if (user.role?.toLowerCase() === 'admin' || user.role?.toLowerCase() === 'administrator') {
        console.log('👑 [AppKpiBlocker] Admin user detected - skipping KPI blocking');
        setIsChecking(false);
        setIsBlocked(false);
        return;
      }

      setIsChecking(true);
      setError('');

      try {
        // Get yesterday's date
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayDate = yesterday.toISOString().split('T')[0];

        console.log('🔒 [AppKpiBlocker] Checking KPIs for yesterday:', yesterdayDate);
        console.log('👤 User:', user.username, 'Role:', user.role);
        
        // BLOCKING: Wait for compliance check (no timeout that allows bypass)
        const compliance = await limitationController.getComplianceSummary(
          user.username,
          user.role,
          yesterdayDate
        );

        console.log('📊 [AppKpiBlocker] Compliance result:', compliance);

        // Ensure compliance has kpi_compliance array
        if (!compliance || !compliance.kpi_compliance || !Array.isArray(compliance.kpi_compliance)) {
          console.warn('⚠️ [AppKpiBlocker] Invalid compliance structure:', compliance);
          setIsBlocked(false);
          setIsChecking(false);
          return;
        }

        // Filter KPIs that need reasons (only Visits, Calls, Quotations)
        const kpisNeedingReasons = compliance.kpi_compliance.filter(
          (kpi) =>
            !kpi.compliant &&
            ['VISITS', 'CALLS', 'QUOTATIONS'].includes(kpi.kpi_type) &&
            !kpi.reason_submitted
        );

        console.log('🚫 [AppKpiBlocker] KPIs needing reasons:', kpisNeedingReasons.length);
        console.log('Details:', kpisNeedingReasons);

        if (kpisNeedingReasons.length > 0) {
          console.log('🔒 [AppKpiBlocker] BLOCKING APP - KPIs need reasons');
          setPendingReasons(kpisNeedingReasons);
          setIsBlocked(true);
          // Only set selectedKpi if modal hasn't been shown yet (prevent multiple renders)
          if (!hasShownModal) {
            setHasShownModal(true);
            const firstKpi = kpisNeedingReasons[0];
            setSelectedKpi({
              kpi_type: firstKpi.kpi_type,
              target_value: firstKpi.target_value,
              actual_value: firstKpi.actual_value,
              achievement_percentage: firstKpi.achievement_percentage
            });
          }
        } else {
          console.log('✅ [AppKpiBlocker] APP ALLOWED - All KPIs compliant or reasons submitted');
          setIsBlocked(false);
          setHasShownModal(false); // Reset when unblocked
        }

      } catch (error) {
        console.error('❌ [AppKpiBlocker] Error checking KPI compliance:', error);
        setError('Failed to check KPI status. Please try again.');
        // On error, still block to be safe (user can retry)
        setIsBlocked(true);
      } finally {
        setIsChecking(false);
      }
    };

    // Run check when user is available
    if (user) {
      checkKpiCompliance();
    } else {
      setIsChecking(false);
    }
  }, [user]);

  const handleReasonSubmitted = async (submissionResult) => {
    console.log('✅ [AppKpiBlocker] Combined reason submitted for ALL KPIs');
    
    // If submission actually failed, don't re-check - keep modal open
    if (submissionResult && !submissionResult.success) {
      console.log('❌ [AppKpiBlocker] Submission failed - keeping modal open');
      setError('فشل حفظ الأسباب. يرجى المحاولة مرة أخرى.');
      return;
    }
    
    console.log('🔄 [AppKpiBlocker] Re-checking compliance...');
    
    // Wait a bit for Google Sheets to process the save (especially if using cache)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Re-check compliance after submission
    setIsChecking(true);
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayDate = yesterday.toISOString().split('T')[0];

      const compliance = await limitationController.getComplianceSummary(
        user.username,
        user.role,
        yesterdayDate
      );

      const kpisNeedingReasons = compliance.kpi_compliance.filter(
        (kpi) =>
          !kpi.compliant &&
          ['VISITS', 'CALLS', 'QUOTATIONS'].includes(kpi.kpi_type) &&
          !kpi.reason_submitted
      );

      if (kpisNeedingReasons.length === 0) {
        console.log('🎉 [AppKpiBlocker] All reasons submitted - unblocking app access');
        setPendingReasons([]);
        setSelectedKpi(null);
        setIsBlocked(false);
        setHasShownModal(false); // Reset modal flag
      } else {
        console.log('⚠️ [AppKpiBlocker] Still have KPIs needing reasons:', kpisNeedingReasons.length);
        console.log('⚠️ [AppKpiBlocker] Details:', kpisNeedingReasons.map(k => ({
          kpi: k.kpi_type,
          compliant: k.compliant,
          reason_submitted: k.reason_submitted,
          reason_required: k.reason_required
        })));
        setPendingReasons(kpisNeedingReasons);
        // Don't show error if we're still checking - might be a timing issue
      }
    } catch (error) {
      console.error('❌ [AppKpiBlocker] Error re-checking compliance:', error);
      setError('Failed to verify submission. Please refresh the page.');
    } finally {
      setIsChecking(false);
    }
  };

  // Show loading state while checking (BLOCKING)
  if (isChecking) {
    return (
      <div className="vh-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: '#f8f9fa' }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <h6>Checking yesterday's performance...</h6>
          <p className="text-muted">Please wait</p>
        </div>
      </div>
    );
  }

  // If blocked, show modal overlay (BLOCKING - prevents app interaction)
  if (isBlocked) {
    return (
      <div style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%', 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        zIndex: 0,
        overflow: 'auto'
      }}>
        <div style={{ width: '100%', maxWidth: '900px' }}>
          {error && (
            <div className="alert alert-danger mb-3" role="alert">
              {error}
            </div>
          )}
          <KpiReasonModal
            visible={true}
            onClose={() => {}} // Prevent closing - must submit reasons
            onReasonSubmitted={handleReasonSubmitted}
            pendingKpis={pendingReasons}  // Pass ALL KPIs at once
            key="combined-kpi-reason"
          />
        </div>
      </div>
    );
  }

  // No blocking - render children normally
  return <>{children}</>;
  END DISABLED CODE */
};

export default AppKpiBlocker;

