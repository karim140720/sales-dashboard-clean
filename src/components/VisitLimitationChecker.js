// ============================================================================
// VISIT LIMITATION CHECKER COMPONENT
// ============================================================================
// Component for checking visit limitations before allowing visit creation
// Integrates with limitation controller to enforce visit rules
// ============================================================================

import React, { useState, useEffect } from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CAlert,
  CSpinner,
  CRow,
  CCol,
  CBadge,
  CListGroup,
  CListGroupItem
} from '@coreui/react';
import { useAuth } from '../context/AuthContext';
import limitationController from '../services/limitationController';
import { logVisitAction, logError } from '../utils/audit';

const VisitLimitationChecker = ({
  visible,
  onClose,
  onProceed,
  onCancel,
  customerId,
  proposedVisitDate
}) => {
  const { user } = useAuth();
  const [checkResult, setCheckResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userVisitHistory, setUserVisitHistory] = useState([]);

  useEffect(() => {
    if (visible && user && customerId && proposedVisitDate) {
      checkLimitations();
    }
  }, [visible, user, customerId, proposedVisitDate]);

  const checkLimitations = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await limitationController.checkVisitLimitations(
        user.username,
        customerId,
        proposedVisitDate
      );

      setCheckResult(result);

      // Load visit history for context
      const history = await limitationController.getUserVisitHistory(user.username, customerId);
      setUserVisitHistory(history);

      // Log the limitation check
      await logVisitAction(user.username, 'LIMITATION_CHECK', {
        customer_id: customerId,
        visit_date: proposedVisitDate,
        allowed: result.allowed,
        violations_count: result.violations ? result.violations.length : 0,
        warnings_count: result.warnings ? result.warnings.length : 0
      });

    } catch (error) {
      console.error('Limitation check failed:', error);

      // Log the error
      await logError(user.username, {
        error_type: 'LIMITATION_CHECK_ERROR',
        error_message: error.message,
        component: 'VisitLimitationChecker',
        context: {
          customer_id: customerId,
          proposed_visit_date: proposedVisitDate
        }
      });

      setError('Failed to check visit limitations: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProceed = async () => {
    if (checkResult && checkResult.allowed) {
      // Log successful visit creation
      await logVisitAction(user.username, 'VISIT_CREATED', {
        customer_id: customerId,
        visit_date: proposedVisitDate,
        limitation_check_passed: true
      });

      if (onProceed) {
        onProceed(checkResult);
      }
    }
  };

  const handleCancel = () => {
    // Log cancellation
    logVisitAction(user.username, 'VISIT_CANCELLED', {
      customer_id: customerId,
      visit_date: proposedVisitDate,
      reason: 'Limitation violation'
    });

    if (onCancel) {
      onCancel(checkResult);
    }
  };

  const renderVisitHistory = () => {
    if (userVisitHistory.length === 0) {
      return (
        <CAlert color="info">
          No previous visits found for this customer.
        </CAlert>
      );
    }

    return (
      <div className="mb-4">
        <h6>Recent Visit History</h6>
        <CListGroup>
          {userVisitHistory.slice(0, 5).map((visit, index) => (
            <CListGroupItem key={visit.visit_id || index} className="d-flex justify-content-between align-items-center">
              <div>
                <strong>{new Date(visit.visit_date).toLocaleDateString()}</strong>
                {visit.visit_outcome && (
                  <div>
                    <small className="text-muted">Outcome: {visit.visit_outcome}</small>
                  </div>
                )}
                {visit.notes && (
                  <div>
                    <small className="text-muted">{visit.notes}</small>
                  </div>
                )}
              </div>
              <CBadge
                color={
                  visit.visit_outcome === 'Order Placed' ? 'success' :
                  visit.visit_outcome === 'Follow-up Required' ? 'warning' : 'secondary'
                }
              >
                {visit.visit_outcome || 'No Outcome'}
              </CBadge>
            </CListGroupItem>
          ))}
        </CListGroup>
      </div>
    );
  };

  const renderViolations = () => {
    if (!checkResult || !checkResult.violations) return null;

    return (
      <div className="mb-4">
        <h6 className="text-danger">Limitation Violations</h6>
        <CAlert color="danger">
          {checkResult.violations.map((violation, index) => (
            <div key={index} className="mb-2">
              • {violation.reason}
            </div>
          ))}
        </CAlert>
      </div>
    );
  };

  const renderWarnings = () => {
    if (!checkResult || !checkResult.warnings) return null;

    return (
      <div className="mb-4">
        <h6 className="text-warning">Warnings</h6>
        <CAlert color="warning">
          {checkResult.warnings.map((warning, index) => (
            <div key={index} className="mb-2">
              • {warning.reason}
            </div>
          ))}
          {checkResult.requiresApproval && (
            <div className="mt-2">
              <strong>Manager approval required to proceed.</strong>
            </div>
          )}
        </CAlert>
      </div>
    );
  };

  const renderLoading = () => (
    <CModalBody>
      <div className="text-center p-4">
        <CSpinner color="primary" className="mb-3" />
        <h6>Checking Visit Limitations...</h6>
        <p className="text-muted">Please wait while we verify visit constraints</p>
      </div>
    </CModalBody>
  );

  const renderError = () => (
    <CModalBody>
      <CAlert color="danger" className="mb-3">
        <strong>Error:</strong> {error}
      </CAlert>
      <div className="text-center">
        <CButton color="secondary" onClick={onClose}>
          Close
        </CButton>
        <CButton color="primary" className="ms-2" onClick={checkLimitations}>
          Retry
        </CButton>
      </div>
    </CModalBody>
  );

  const renderContent = () => (
    <CModalBody>
      {/* Customer and Visit Info */}
      <CRow className="mb-4">
        <CCol md={6}>
          <div>
            <strong>Customer ID:</strong> {customerId}
          </div>
        </CCol>
        <CCol md={6}>
          <div>
            <strong>Proposed Visit:</strong> {new Date(proposedVisitDate).toLocaleDateString()}
          </div>
        </CCol>
      </CRow>

      {/* Visit History */}
      {renderVisitHistory()}

      {/* Violations */}
      {renderViolations()}

      {/* Warnings */}
      {renderWarnings()}

      {/* Result Summary */}
      <CAlert color={checkResult.allowed ? "success" : "danger"}>
        <h6 className="mb-2">
          {checkResult.allowed ? "✓ Visit Allowed" : "✗ Visit Restricted"}
        </h6>
        <p className="mb-0">
          {checkResult.allowed
            ? "No limitation violations found. You can proceed with the visit."
            : checkResult.reasonRequired
              ? "Reason required before proceeding. Please provide justification."
              : "Visit cannot proceed due to limitation violations."
          }
        </p>
      </CAlert>
    </CModalBody>
  );

  const renderFooter = () => (
    <CModalFooter>
      <CButton color="secondary" onClick={handleCancel}>
        Cancel Visit
      </CButton>

      {checkResult && checkResult.allowed && (
        <CButton color="primary" onClick={handleProceed}>
          Proceed with Visit
        </CButton>
      )}

      {checkResult && !checkResult.allowed && checkResult.requiresApproval && (
        <CButton color="warning" onClick={handleProceed}>
          Request Approval
        </CButton>
      )}
    </CModalFooter>
  );

  return (
    <CModal
      visible={visible}
      onClose={onClose}
      size="lg"
      backdrop="static"
      keyboard={false}
    >
      <CModalHeader>
        <CModalTitle>Visit Limitation Check</CModalTitle>
      </CModalHeader>

      {loading && renderLoading()}
      {error && renderError()}
      {checkResult && !loading && !error && renderContent()}
      {checkResult && !loading && !error && renderFooter()}
    </CModal>
  );
};

export default VisitLimitationChecker;
