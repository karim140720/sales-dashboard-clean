// ============================================================================
// INTEGRATED DASHBOARD EXAMPLE
// ============================================================================
// Example showing how to integrate the new limitation controller and audit
// logging system with your existing dashboard
// ============================================================================

import React, { useState, useEffect } from 'react';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CAlert,
  CButton,
  CSpinner,
  CBadge
} from '@coreui/react';
import { useAuth } from '../context/AuthContext';
import DashboardAccessController from './DashboardAccessController';
import KpiReasonModal from './KpiReasonModal';
import { logDashboardAction, logError } from '../utils/audit';
import limitationController from '../services/limitationController';

const IntegratedDashboardExample = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [kpiCompliance, setKpiCompliance] = useState(null);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [selectedKpiForReason, setSelectedKpiForReason] = useState(null);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError('');

    try {
      // Log dashboard access
      await logDashboardAction(user.username, 'DASHBOARD_VIEWED', {
        timestamp: new Date().toISOString(),
        user_role: user.role
      });

      // Load your existing dashboard data
      // This is your existing data loading logic
      const data = await loadYourExistingDashboardData();

      setDashboardData(data);

    } catch (error) {
      console.error('Dashboard data loading failed:', error);

      await logError(user.username, {
        error_type: 'DASHBOARD_LOAD_ERROR',
        error_message: error.message,
        component: 'IntegratedDashboardExample',
        context: { user_role: user.role }
      });

      setError('Failed to load dashboard data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAccessGranted = async (accessResult) => {
    console.log('Dashboard access granted:', accessResult);

    // Check KPI compliance for additional insights
    if (accessResult.compliance_checks) {
      setKpiCompliance(accessResult.compliance_checks);

      // Check for any KPIs that need attention
      const needsAttention = accessResult.compliance_checks.filter(
        check => !check.compliant && check.reasonRequired && !check.reasonSubmitted
      );

      if (needsAttention.length > 0) {
        console.log('KPIs requiring attention:', needsAttention);
      }
    }
  };

  const handleAccessDenied = async (accessResult) => {
    console.log('Dashboard access denied:', accessResult);

    // Check which KPIs need reasons
    const reasonRequired = accessResult.reason_required_for || [];

    if (reasonRequired.length > 0) {
      // Show the first KPI that needs a reason
      const firstKpi = accessResult.compliance_checks?.find(
        check => reasonRequired.includes(check.kpi_type)
      );

      if (firstKpi) {
        setSelectedKpiForReason(firstKpi);
        setShowReasonModal(true);
      }
    }
  };

  const handleKpiReasonSubmitted = async (result) => {
    console.log('KPI reason submitted:', result);

    // Refresh dashboard access
    await loadDashboardData();
    setShowReasonModal(false);
    setSelectedKpiForReason(null);
  };

  const renderKpiComplianceStatus = () => {
    if (!kpiCompliance || kpiCompliance.length === 0) return null;

    return (
      <CCard className="mb-4">
        <CCardHeader>
          <h6 className="mb-0">KPI Compliance Status</h6>
        </CCardHeader>
        <CCardBody>
          <div className="row">
            {kpiCompliance.map((kpi, index) => (
              <div key={index} className="col-md-6 col-lg-4 mb-3">
                <div className={`card border-${kpi.compliant ? 'success' : 'warning'}`}>
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="mb-0">{kpi.kpi_type}</h6>
                      <CBadge color={kpi.compliant ? 'success' : 'warning'}>
                        {kpi.compliant ? 'Compliant' : 'Action Required'}
                      </CBadge>
                    </div>

                    <div className="mb-2">
                      <small className="text-muted">
                        Target: {kpi.target_value} | Actual: {kpi.actual_value}
                      </small>
                    </div>

                    <div className="progress mb-2" style={{ height: '6px' }}>
                      <div
                        className={`progress-bar bg-${kpi.compliant ? 'success' : 'warning'}`}
                        style={{ width: `${Math.min(kpi.achievement_percentage, 100)}%` }}
                      />
                    </div>

                    <div className="d-flex justify-content-between align-items-center">
                      <small className={kpi.compliant ? 'text-success' : 'text-warning'}>
                        {kpi.achievement_percentage.toFixed(1)}%
                      </small>

                      {!kpi.compliant && kpi.reason_required && !kpi.reason_submitted && (
                        <CButton
                          size="sm"
                          color="warning"
                          variant="outline"
                          onClick={() => {
                            setSelectedKpiForReason(kpi);
                            setShowReasonModal(true);
                          }}
                        >
                          Submit Reason
                        </CButton>
                      )}

                      {!kpi.compliant && kpi.reason_submitted && (
                        <small className="text-info">Reason Pending</small>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CCardBody>
      </CCard>
    );
  };

  const renderYourExistingDashboardContent = () => {
    // This is where you put your existing dashboard content
    // Replace this with your actual dashboard implementation

    if (loading) {
      return (
        <div className="text-center p-5">
          <CSpinner color="primary" className="mb-3" />
          <h6>Loading Dashboard Data...</h6>
        </div>
      );
    }

    if (error) {
      return (
        <CAlert color="danger" className="mb-4">
          <h6>Error Loading Dashboard</h6>
          <p>{error}</p>
          <CButton color="primary" onClick={loadDashboardData}>
            Retry
          </CButton>
        </CAlert>
      );
    }

    if (!dashboardData) {
      return (
        <CAlert color="info">
          No dashboard data available
        </CAlert>
      );
    }

    // Replace this with your actual dashboard content
    return (
      <div>
        {/* Your existing dashboard widgets and content go here */}
        <CCard className="mb-4">
          <CCardHeader>
            <h6>Dashboard Overview</h6>
          </CCardHeader>
          <CCardBody>
            <p>Your existing dashboard content would go here...</p>
            {/* Example: <WidgetsDropdown stats={yourStats} /> */}
            {/* Example: <MainChart data={yourChartData} /> */}
          </CCardBody>
        </CCard>
      </div>
    );
  };

  return (
    <div className="integrated-dashboard">
      <DashboardAccessController
        onAccessGranted={handleAccessGranted}
        onAccessDenied={handleAccessDenied}
      >
        {renderKpiComplianceStatus()}
        {renderYourExistingDashboardContent()}
      </DashboardAccessController>

      {/* KPI Reason Modal */}
      {selectedKpiForReason && (
        <KpiReasonModal
          visible={showReasonModal}
          onClose={() => {
            setShowReasonModal(false);
            setSelectedKpiForReason(null);
          }}
          onReasonSubmitted={handleKpiReasonSubmitted}
          kpiType={selectedKpiForReason.kpi_type}
          targetValue={selectedKpiForReason.target_value}
          actualValue={selectedKpiForReason.actual_value}
          achievementPercentage={selectedKpiForReason.achievement_percentage}
        />
      )}
    </div>
  );
};

export default IntegratedDashboardExample;

// ============================================================================
// INTEGRATION INSTRUCTIONS
// ============================================================================

/**
 * To integrate this with your existing Dashboard.js:
 *
 * 1. Replace your existing Dashboard component with this enhanced version
 * 2. Replace the placeholder functions with your actual data loading logic
 * 3. Customize the KPI compliance display to match your existing UI
 * 4. Add any additional features specific to your dashboard
 *
 * Example replacement in src/views/dashboard/Dashboard.js:
 *
 * // OLD:
 * const Dashboard = () => {
 *   // your existing dashboard code
 * }
 *
 * // NEW:
 * const Dashboard = () => {
 *   return <IntegratedDashboardExample />;
 * }
 *
 * Or integrate the components individually:
 *
 * // In your existing Dashboard component:
 * import DashboardAccessController from '../components/DashboardAccessController';
 * import KpiReasonModal from '../components/KpiReasonModal';
 * import { useAuditLogger } from '../utils/audit';
 *
 * const Dashboard = () => {
 *   const { logDashboardAction } = useAuditLogger();
 *
 *   // Your existing dashboard logic...
 *
 *   return (
 *     <DashboardAccessController>
 *       {/* Your existing dashboard content */}
 *     </DashboardAccessController>
 *   );
 * }
 */
