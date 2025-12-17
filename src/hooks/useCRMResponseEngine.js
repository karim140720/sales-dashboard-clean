import { useMemo, useCallback } from 'react'
import crmEngineData from '../data/crm-response-engine.json'

/**
 * useCRMResponseEngine
 * Hook for accessing and using the CRM response validation engine
 */
export function useCRMResponseEngine() {
  // Get suggested responses based on call outcome
  const getSuggestedResponses = useCallback((callOutcome, callReason = null) => {
    if (!callOutcome) return []

    const rule = crmEngineData.responseRules.callOutcomeToResponse[callOutcome]
    if (!rule) return []

    return rule.suggestedResponses.map(resp => ({
      text: resp,
      confidence: rule.confidence,
      conversionRate: rule.avgConversionRate
    }))
  }, [])

  // Get recommended next actions based on customer response
  const getRecommendedActions = useCallback(customerResponse => {
    if (!customerResponse) return []

    const rule = crmEngineData.responseRules.responseToNextAction[customerResponse]
    if (!rule) return []

    return rule.suggestedActions.map(action => ({
      text: action,
      confidence: rule.confidence,
      priority: rule.priority,
      conversionProbability: rule.conversionProbability
    }))
  }, [])

  // Validate response combination
  const validateResponse = useCallback(
    (callOutcome, customerResponse, nextAction) => {
      const issues = []
      let isValid = true

      // Check logical consistency
      if (callOutcome === 'No Answer' && customerResponse) {
        issues.push({
          type: 'LOGICAL_ERROR',
          severity: 'high',
          message: 'Cannot have customer response if call was not answered'
        })
        isValid = false
      }

      if (callOutcome === 'Wrong Number' && customerResponse) {
        issues.push({
          type: 'LOGICAL_ERROR',
          severity: 'high',
          message: 'Wrong number means no customer interaction possible'
        })
        isValid = false
      }

      if (callOutcome === 'Wrong Number' && nextAction && nextAction !== 'No Further Action') {
        issues.push({
          type: 'INCONSISTENCY',
          severity: 'medium',
          message: 'Wrong number should result in "No Further Action"'
        })
      }

      // Check missed opportunities
      if (
        customerResponse === 'Requested the price list.' &&
        nextAction &&
        !['Send Info', 'Quote', 'Send Proposal'].includes(nextAction)
      ) {
        issues.push({
          type: 'MISSED_OPPORTUNITY',
          severity: 'high',
          message: 'Price request should be followed by sending information'
        })
      }

      if (customerResponse === 'Quote Accepted.' && nextAction === 'No Further Action') {
        issues.push({
          type: 'CRITICAL',
          severity: 'high',
          message: 'Accepted quote is high-priority - should follow up'
        })
        isValid = false
      }

      if (customerResponse === 'Need a visit.' && !nextAction) {
        issues.push({
          type: 'INCOMPLETE',
          severity: 'medium',
          message: 'Visit request should have a follow-up action'
        })
      }

      return {
        isValid,
        issues,
        riskLevel: issues.filter(i => i.severity === 'high').length > 0 ? 'high' : 'low'
      }
    },
    []
  )

  // Get conversion metrics for a response
  const getConversionMetrics = useCallback(customerResponse => {
    const rule = crmEngineData.responseRules.responseToNextAction[customerResponse]
    if (!rule) {
      return {
        conversionProbability: 0,
        confidence: 0,
        priority: 'low'
      }
    }

    return {
      conversionProbability: rule.conversionProbability,
      confidence: rule.confidence,
      priority: rule.priority
    }
  }, [])

  // Get all possible responses
  const getAllResponses = useCallback(() => {
    return crmEngineData.customerResponses.common
  }, [])

  // Get all possible actions
  const getAllActions = useCallback(() => {
    return crmEngineData.nextActions.values
  }, [])

  // Get all possible call outcomes
  const getAllCallOutcomes = useCallback(() => {
    return crmEngineData.callOutcomes.values
  }, [])

  // Get distribution/stats
  const getStatistics = useCallback(() => {
    return {
      callOutcomes: crmEngineData.callOutcomes.distribution,
      nextActions: crmEngineData.nextActions.distribution,
      callReasons: crmEngineData.callReasons.distribution,
      conversionFunnels: crmEngineData.analytics.conversionFunnels
    }
  }, [])

  // Get validation rules
  const getValidationRules = useCallback(() => {
    return crmEngineData.validationRules
  }, [])

  // Get AI insights for a specific scenario
  const getAIInsights = useCallback((callOutcome, customerResponse, nextAction) => {
    const insights = []

    // Response consistency check
    if (customerResponse) {
      const metrics = getConversionMetrics(customerResponse)
      insights.push({
        type: 'conversion_potential',
        value: metrics.conversionProbability,
        message: `This response has a ${Math.round(metrics.conversionProbability * 100)}% historical conversion rate`,
        icon: 'trending-up'
      })
    }

    // Action recommendation
    if (customerResponse) {
      const actions = getRecommendedActions(customerResponse)
      if (actions.length > 0 && nextAction !== actions[0].text) {
        insights.push({
          type: 'action_recommendation',
          value: actions[0].text,
          message: `Based on response "${customerResponse}", "${actions[0].text}" is the most common next step (${Math.round(actions[0].confidence * 100)}% confidence)`,
          icon: 'arrow-right'
        })
      }
    }

    // Validation status
    const validation = validateResponse(callOutcome, customerResponse, nextAction)
    if (!validation.isValid) {
      insights.push({
        type: 'validation_warning',
        value: validation.riskLevel,
        message: `${validation.issues.length} issues detected in this response combination`,
        icon: 'warning'
      })
    }

    return insights
  }, [getConversionMetrics, getRecommendedActions, validateResponse])

  return {
    getSuggestedResponses,
    getRecommendedActions,
    validateResponse,
    getConversionMetrics,
    getAllResponses,
    getAllActions,
    getAllCallOutcomes,
    getStatistics,
    getValidationRules,
    getAIInsights,
    engineData: crmEngineData
  }
}

export default useCRMResponseEngine
