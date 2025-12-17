import React, { useState, useMemo } from 'react'
import {
  CCard,
  CCardHeader,
  CCardBody,
  CRow,
  CCol,
  CAlert,
  CBadge,
  CProgressBar,
  CListGroup,
  CListGroupItem
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilCheckCircle,
  cilWarning,
  cilDanger,
  cilLightbulb,
  cilTrendingUp,
  cilArrowRight,
  cilShieldAlt,
  cilInfoAlt
} from '@coreui/icons'
import useCRMResponseEngine from '../../hooks/useCRMResponseEngine-v2'
import './CRMResponseValidatorV2.css'

/**
 * CRMResponseValidatorV2
 * Enterprise fraud detection + intelligent recommendations
 * Uses behavioral patterns from 178K+ records
 */
const CRMResponseValidatorV2 = ({
  callOutcome = '',
  customerResponse = '',
  nextAction = '',
  callReason = '',
  agentEmail = '',
  onSuggestResponse = null,
  onSuggestAction = null,
  readOnly = false,
  showFraudDetection = true
}) => {
  const engine = useCRMResponseEngine()
  const [selectedResponseIndex, setSelectedResponseIndex] = useState(0)
  const [expandedSection, setExpandedSection] = useState('validation')

  // Real-time validation
  const validation = useMemo(() => {
    return engine.realTimeValidate(callOutcome, customerResponse, nextAction, {
      email: agentEmail
    })
  }, [callOutcome, customerResponse, nextAction, agentEmail, engine])

  // Get suggestions
  const responseSuggestions = useMemo(() => {
    return engine.suggestCustomerResponses(callOutcome, callReason)
  }, [callOutcome, callReason, engine])

  const actionSuggestions = useMemo(() => {
    return engine.suggestNextActions(customerResponse, callOutcome)
  }, [customerResponse, callOutcome, engine])

  const getStatusColor = status => {
    if (status === 'INVALID') return 'danger'
    if (status === 'REVIEW_REQUIRED') return 'warning'
    return 'success'
  }

  const getFraudLevelIcon = level => {
    if (level === 'CRITICAL') return cilDanger
    if (level === 'HIGH') return cilWarning
    if (level === 'MEDIUM') return cilInfoAlt
    return cilCheckCircle
  }

  return (
    <div className="crm-validator-v2">
      {/* Header Status */}
      <CCard className="mb-3">
        <CCardHeader className="d-flex justify-content-between align-items-center bg-gradient">
          <div className="d-flex align-items-center gap-2">
            <CIcon
              icon={getStatusIcon(validation.overallStatus)}
              size="lg"
              className={`text-${getStatusColor(validation.overallStatus)}`}
            />
            <div>
              <strong>Validation Status</strong>
              <br />
              <small className="text-muted">
                {validation.overallStatus === 'INVALID'
                  ? 'Logical contradiction detected'
                  : validation.overallStatus === 'REVIEW_REQUIRED'
                    ? 'Anomalies detected - review recommended'
                    : 'Valid response pattern'}
              </small>
            </div>
          </div>
          <div className="text-end">
            <div className="status-badge">
              <CBadge
                color={getStatusColor(validation.overallStatus)}
                className="p-2"
                style={{ fontSize: '0.95rem' }}
              >
                {validation.overallStatus}
              </CBadge>
            </div>
          </div>
        </CCardHeader>
      </CCard>

      {/* Logical Validation Issues */}
      {validation.logicalIssues.length > 0 && (
        <CCard className="mb-3">
          <CCardHeader className="bg-danger text-white">
            <CIcon icon={cilDanger} className="me-2" />
            Logical Inconsistencies Detected
          </CCardHeader>
          <CCardBody>
            {validation.logicalIssues.map((issue, idx) => (
              <CAlert color={issue.severity === 'CRITICAL' ? 'danger' : 'warning'} key={idx}>
                <strong>{issue.type}</strong>
                <br />
                {issue.message}
                {issue.convictionRate && (
                  <br />
                )}
                {issue.recommendation && (
                  <small className="text-muted">
                    💡 Recommendation: {issue.recommendation}
                  </small>
                )}
              </CAlert>
            ))}
          </CCardBody>
        </CCard>
      )}

      {/* Fraud Detection */}
      {showFraudDetection && (
        <CCard className="mb-3">
          <CCardHeader
            className="d-flex justify-content-between align-items-center cursor-pointer"
            onClick={() => setExpandedSection(expandedSection === 'fraud' ? '' : 'fraud')}
          >
            <div className="d-flex align-items-center gap-2">
              <CIcon icon={cilShieldAlt} size="lg" />
              <span>
                Fraud Detection Analysis
                <br />
                <small className="text-muted">
                  {validation.fraudScore} / 100 Risk Score
                </small>
              </span>
            </div>
            <CBadge
              color={
                validation.fraudRiskLevel === 'CRITICAL'
                  ? 'danger'
                  : validation.fraudRiskLevel === 'HIGH'
                    ? 'warning'
                    : validation.fraudRiskLevel === 'MEDIUM'
                      ? 'info'
                      : 'success'
              }
            >
              {validation.fraudRiskLevel}
            </CBadge>
          </CCardHeader>

          {expandedSection === 'fraud' && (
            <CCardBody>
              <CProgressBar
                color={
                  validation.fraudScore > 75
                    ? 'danger'
                    : validation.fraudScore > 60
                      ? 'warning'
                      : validation.fraudScore > 30
                        ? 'info'
                        : 'success'
                }
                value={validation.fraudScore}
                className="mb-3"
                style={{ height: '25px' }}
              />

              {validation.fraudFindings.length > 0 && (
                <div>
                  <strong>Findings:</strong>
                  <CListGroup className="mt-2">
                    {validation.fraudFindings.map((finding, idx) => (
                      <CListGroupItem key={idx} className="bg-light">
                        <div className="d-flex justify-content-between">
                          <div>
                            <strong>{finding.type}</strong>
                            <br />
                            <small>{finding.message}</small>
                          </div>
                          <CBadge
                            color={
                              finding.severity === 'CRITICAL'
                                ? 'danger'
                                : finding.severity === 'HIGH'
                                  ? 'warning'
                                  : 'info'
                            }
                          >
                            {finding.severity}
                          </CBadge>
                        </div>
                        {finding.convictionRate && (
                          <small className="text-muted d-block mt-2">
                            Conviction Rate: {(finding.convictionRate * 100).toFixed(0)}%
                          </small>
                        )}
                      </CListGroupItem>
                    ))}
                  </CListGroup>
                </div>
              )}

              {validation.fraudFindings.length === 0 && (
                <CAlert color="success">
                  <CIcon icon={cilCheckCircle} className="me-2" />
                  No fraud indicators detected
                </CAlert>
              )}
            </CCardBody>
          )}
        </CCard>
      )}

      {/* Response Suggestions */}
      {responseSuggestions.length > 0 && (
        <CCard className="mb-3">
          <CCardHeader className="d-flex align-items-center gap-2">
            <CIcon icon={cilLightbulb} />
            <span>Suggested Customer Responses</span>
            <CBadge color="info" className="ms-auto">
              {responseSuggestions.length}
            </CBadge>
          </CCardHeader>
          <CCardBody>
            <div className="suggestions-grid">
              {responseSuggestions.map((suggestion, idx) => (
                <div
                  key={idx}
                  className={`suggestion-card ${customerResponse === suggestion.response ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedResponseIndex(idx)
                    if (onSuggestResponse) onSuggestResponse(suggestion.response)
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="suggestion-title">{suggestion.response}</div>
                  <div className="suggestion-stats">
                    <small>
                      <strong>Confidence:</strong>{' '}
                      <CBadge color="success">{(suggestion.confidence * 100).toFixed(0)}%</CBadge>
                    </small>
                    {suggestion.expectedConversion && (
                      <small>
                        <strong>Conv. Rate:</strong>{' '}
                        <CBadge color="info">{(suggestion.expectedConversion * 100).toFixed(0)}%</CBadge>
                      </small>
                    )}
                  </div>
                  {suggestion.warning && (
                    <CAlert color="danger" className="small mt-2">
                      ⚠️ {suggestion.warning}
                    </CAlert>
                  )}
                  {suggestion.frequency && (
                    <small className="text-muted">From {suggestion.frequency} of similar calls</small>
                  )}
                </div>
              ))}
            </div>
          </CCardBody>
        </CCard>
      )}

      {/* Action Suggestions */}
      {actionSuggestions.length > 0 && (
        <CCard className="mb-3">
          <CCardHeader className="d-flex align-items-center gap-2">
            <CIcon icon={cilArrowRight} />
            <span>Recommended Next Actions</span>
            <CBadge color="info" className="ms-auto">
              {actionSuggestions.length}
            </CBadge>
          </CCardHeader>
          <CCardBody>
            <div className="suggestions-grid">
              {actionSuggestions.map((action, idx) => (
                <div
                  key={idx}
                  className={`suggestion-card action-card ${nextAction === action.action ? 'selected' : ''}`}
                  onClick={() => {
                    if (onSuggestAction) onSuggestAction(action.action)
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="suggestion-title">{action.action}</div>
                  <div className="suggestion-stats">
                    <small>
                      <strong>Confidence:</strong>{' '}
                      <CBadge color="success">{(action.confidence * 100).toFixed(0)}%</CBadge>
                    </small>
                    {action.conversion && (
                      <small>
                        <strong>Expected:</strong>{' '}
                        <CBadge color="info">{(action.conversion * 100).toFixed(0)}%</CBadge>
                      </small>
                    )}
                  </div>
                  {action.priority && (
                    <CBadge
                      color={
                        action.priority === 'CRITICAL' || action.priority === 'HIGH'
                          ? 'danger'
                          : 'warning'
                      }
                      className="mt-2"
                    >
                      {action.priority}
                    </CBadge>
                  )}
                </div>
              ))}
            </div>
          </CCardBody>
        </CCard>
      )}

      {/* Engine Info */}
      <div className="text-muted small mt-3">
        <CIcon icon={cilInfoAlt} className="me-1" />
        Engine v{engine.engineVersion} • Trained on 178K+ records • Last updated: 2025-12-08
      </div>
    </div>
  )
}

const getStatusIcon = status => {
  if (status === 'INVALID') return cilDanger
  if (status === 'REVIEW_REQUIRED') return cilWarning
  return cilCheckCircle
}

export default CRMResponseValidatorV2
