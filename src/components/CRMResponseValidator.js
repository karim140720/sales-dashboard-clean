import React, { useState, useMemo } from 'react'
import {
  CCard,
  CCardHeader,
  CCardBody,
  CRow,
  CCol,
  CAlert,
  CButton,
  CButtonGroup,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CBadge,
  CProgressBar,
  CTooltip
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilCheckCircle,
  cilWarning,
  cilBan,
  cilLightbulb,
  cilTrendingUp,
  cilArrowRight,
  cilCommentSquare,
  cilStar
} from '@coreui/icons'
import crmEngineData from '../../data/crm-response-engine.json'
import './CRMResponseValidator.css'

/**
 * CRMResponseValidator
 * AI-powered component that validates CRM responses and suggests improvements
 * Based on historical team response patterns
 */
const CRMResponseValidator = ({
  callOutcome = '',
  customerResponse = '',
  nextAction = '',
  callReason = '',
  onSuggestResponse = null,
  onSuggestAction = null,
  readOnly = false
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0)

  // Validate current response combination
  const validation = useMemo(() => {
    if (!callOutcome) return null

    const flags = []
    let isValid = true

    // Check logical consistency
    if (callOutcome === 'No Answer' && customerResponse) {
      flags.push({
        type: 'LOGICAL_INCONSISTENCY',
        severity: 'high',
        message: 'Cannot have customer response if call was not answered',
        icon: cilBan
      })
      isValid = false
    }

    if (callOutcome === 'Wrong Number' && customerResponse) {
      flags.push({
        type: 'LOGICAL_INCONSISTENCY',
        severity: 'high',
        message: 'Wrong number means no customer interaction possible',
        icon: cilBan
      })
      isValid = false
    }

    if (callOutcome === 'Wrong Number' && nextAction !== 'No Further Action') {
      flags.push({
        type: 'MISSING_FOLLOWUP',
        severity: 'medium',
        message: 'Wrong number should result in "No Further Action"',
        icon: cilWarning
      })
    }

    if (customerResponse === 'Requested the price list.' && 
        nextAction && 
        !['Send Info', 'Quote', 'Send Proposal'].includes(nextAction)) {
      flags.push({
        type: 'MISSED_OPPORTUNITY',
        severity: 'high',
        message: 'Price request should be followed by sending information',
        icon: cilWarning
      })
    }

    if (customerResponse === 'Quote Accepted.' && nextAction === 'No Further Action') {
      flags.push({
        type: 'MISSED_OPPORTUNITY',
        severity: 'high',
        message: 'Accepted quote is a high-priority opportunity - should follow up',
        icon: cilWarning
      })
      isValid = false
    }

    return { isValid, flags }
  }, [callOutcome, customerResponse, nextAction])

  // Get suggested responses
  const suggestedResponses = useMemo(() => {
    if (!callOutcome) return []

    const rule = crmEngineData.responseRules.callOutcomeToResponse[callOutcome]
    if (!rule) return []

    return rule.suggestedResponses.map((resp, idx) => ({
      text: resp,
      confidence: rule.confidence,
      index: idx
    }))
  }, [callOutcome])

  // Get suggested next actions
  const suggestedActions = useMemo(() => {
    if (!customerResponse) return []

    const rule = crmEngineData.responseRules.responseToNextAction[customerResponse]
    if (!rule) return []

    return rule.suggestedActions.map((action, idx) => ({
      text: action,
      confidence: rule.confidence,
      priority: rule.priority,
      conversion: rule.conversionProbability,
      index: idx
    }))
  }, [customerResponse])

  // Calculate overall health score
  const healthScore = useMemo(() => {
    let score = 100
    if (!validation) return score

    validation.flags.forEach(flag => {
      if (flag.severity === 'high') score -= 25
      if (flag.severity === 'medium') score -= 10
    })

    return Math.max(0, score)
  }, [validation])

  const healthStatus = healthScore >= 80 ? 'success' : healthScore >= 50 ? 'warning' : 'danger'

  return (
    <div className="crm-response-validator">
      {/* Health Score Card */}
      <CCard className="mb-3">
        <CCardHeader className="d-flex justify-content-between align-items-center">
          <span>Response Validation</span>
          <div className="health-score">
            <div className={`score-badge badge-${healthStatus}`}>
              {healthScore}%
            </div>
          </div>
        </CCardHeader>
        <CCardBody>
          <CProgressBar
            color={healthStatus}
            value={healthScore}
            className="mb-3"
          />

          {/* Validation Flags */}
          {validation && validation.flags.length > 0 && (
            <div className="validation-flags mb-3">
              {validation.flags.map((flag, idx) => (
                <CAlert
                  color={flag.severity === 'high' ? 'danger' : 'warning'}
                  dismissible={false}
                  key={idx}
                  className="d-flex align-items-center mb-2"
                >
                  <CIcon icon={flag.icon} className="me-2" />
                  <div className="flex-grow-1">
                    <strong>{flag.type}:</strong> {flag.message}
                  </div>
                </CAlert>
              ))}
            </div>
          )}

          {validation && validation.isValid && (
            <CAlert color="success" dismissible={false} className="d-flex align-items-center">
              <CIcon icon={cilCheckCircle} className="me-2" />
              Response combination is valid and logical
            </CAlert>
          )}
        </CCardBody>
      </CCard>

      {/* Suggestions Section */}
      <CRow className="g-3">
        {suggestedResponses.length > 0 && (
          <CCol md={6}>
            <CCard>
              <CCardHeader className="d-flex align-items-center">
                <CIcon icon={cilLightbulb} className="me-2" />
                <span>Suggested Responses</span>
                <CBadge color="info" className="ms-auto">
                  {suggestedResponses.length}
                </CBadge>
              </CCardHeader>
              <CCardBody>
                <div className="suggestions-list">
                  {suggestedResponses.map((suggestion, idx) => (
                    <div
                      key={idx}
                      className={`suggestion-item ${
                        customerResponse === suggestion.text ? 'selected' : ''
                      }`}
                      onClick={() => {
                        setSelectedSuggestionIndex(idx)
                        if (onSuggestResponse) onSuggestResponse(suggestion.text)
                      }}
                    >
                      <div className="suggestion-text">{suggestion.text}</div>
                      <div className="suggestion-meta">
                        <CBadge color="success">
                          {Math.round(suggestion.confidence * 100)}% confidence
                        </CBadge>
                      </div>
                    </div>
                  ))}
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        )}

        {suggestedActions.length > 0 && (
          <CCol md={6}>
            <CCard>
              <CCardHeader className="d-flex align-items-center">
                <CIcon icon={cilArrowRight} className="me-2" />
                <span>Recommended Actions</span>
                <CBadge color="info" className="ms-auto">
                  {suggestedActions.length}
                </CBadge>
              </CCardHeader>
              <CCardBody>
                <div className="suggestions-list">
                  {suggestedActions.map((action, idx) => (
                    <div
                      key={idx}
                      className={`suggestion-item action-item ${
                        nextAction === action.text ? 'selected' : ''
                      } priority-${action.priority}`}
                      onClick={() => {
                        if (onSuggestAction) onSuggestAction(action.text)
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="suggestion-text">{action.text}</div>
                        <CBadge color="warning" className="ms-2">
                          {action.priority.toUpperCase()}
                        </CBadge>
                      </div>
                      <div className="suggestion-meta mt-2">
                        <small>
                          Confidence:{' '}
                          <CBadge color="success">
                            {Math.round(action.confidence * 100)}%
                          </CBadge>
                          {' • '}Expected Conversion:{' '}
                          <CBadge color="info">
                            {Math.round(action.conversion * 100)}%
                          </CBadge>
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        )}
      </CRow>

      {/* Quick Stats */}
      <CCard className="mt-3">
        <CCardHeader>Pattern Analysis</CCardHeader>
        <CCardBody>
          <CRow>
            <CCol md={4} className="text-center">
              <div className="stat-box">
                <div className="stat-icon">
                  <CIcon icon={cilTrendingUp} size="xl" className="text-success" />
                </div>
                <div className="stat-value">
                  {callOutcome
                    ? Math.round(
                        (crmEngineData.responseRules.callOutcomeToResponse[callOutcome]
                          ?.avgConversionRate || 0) * 100
                      )
                    : 0}
                  %
                </div>
                <div className="stat-label">Avg Conversion Rate</div>
              </div>
            </CCol>
            <CCol md={4} className="text-center">
              <div className="stat-box">
                <div className="stat-icon">
                  <CIcon icon={cilStar} size="xl" className="text-warning" />
                </div>
                <div className="stat-value">
                  {(crmEngineData.responseRules.callOutcomeToResponse[callOutcome]
                    ?.avgConversionRate || 0) > 0.5
                    ? 'High'
                    : 'Low'}
                </div>
                <div className="stat-label">Opportunity Level</div>
              </div>
            </CCol>
            <CCol md={4} className="text-center">
              <div className="stat-box">
                <div className="stat-icon">
                  <CIcon icon={cilCommentSquare} size="xl" className="text-info" />
                </div>
                <div className="stat-value">
                  {crmEngineData.responseRules.callOutcomeToResponse[callOutcome]
                    ?.suggestedResponses?.length || 0}
                </div>
                <div className="stat-label">Common Responses</div>
              </div>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>
    </div>
  )
}

export default CRMResponseValidator
