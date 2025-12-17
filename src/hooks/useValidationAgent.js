/**
 * useValidationAgent.js
 * React Hook for the Best-Model Validation Agent
 * 
 * Integrates ValidationAgent into React components with:
 * - Real-time validation
 * - Caching & performance optimization
 * - Error handling
 * - Result transformation for UI
 */

import { useMemo, useCallback, useState, useEffect } from 'react';
import { ValidationAgent, ValidationAgentConfig, getValidationAgent } from '../services/ValidationAgent';

/**
 * Main React Hook for validation agent
 * @param {Object} config - Override ValidationAgent config
 * @returns {Object} Hook API with all validation methods
 */
export function useValidationAgent(config = {}) {
  const agent = useMemo(() => {
    return getValidationAgent(config);
  }, [config]);

  // State management
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastError, setLastError] = useState(null);
  const [analysisHistory, setAnalysisHistory] = useState([]);

  /**
   * Run comprehensive validation and analysis
   */
  const validateAndAnalyze = useCallback(
    async (visits, agentEmail, dateRange = null) => {
      setIsAnalyzing(true);
      setLastError(null);

      try {
        const result = await agent.validateAndAnalyzeVisits(visits, agentEmail, dateRange);
        
        // Add to history
        setAnalysisHistory(prev => [...prev, {
          timestamp: new Date(),
          agentEmail,
          result
        }].slice(-10)); // Keep last 10

        return result;
      } catch (error) {
        setLastError(error);
        console.error('[useValidationAgent] Error:', error);
        throw error;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [agent]
  );

  /**
   * Get single analysis layer
   */
  const getAnalysisLayer = useCallback(
    async (layerName, visits, agentEmail, options = {}) => {
      try {
        return await agent.getAnalysisLayer(layerName, visits, agentEmail, options);
      } catch (error) {
        setLastError(error);
        throw error;
      }
    },
    [agent]
  );

  /**
   * Validate single visit
   */
  const validateSingleVisit = useCallback(
    (visit, agentEmail) => {
      try {
        return agent.validateSingleVisit(visit, agentEmail);
      } catch (error) {
        setLastError(error);
        throw error;
      }
    },
    [agent]
  );

  /**
   * Compare patterns across agents
   */
  const compareAgentPatterns = useCallback(
    (visits, agentEmails = null) => {
      try {
        return agent.compareAgentPatterns(visits, agentEmails);
      } catch (error) {
        setLastError(error);
        throw error;
      }
    },
    [agent]
  );

  /**
   * Get insights in UI-ready format
   */
  const getInsightsForUI = useCallback(
    (analysisResult) => {
      if (!analysisResult || !analysisResult.insights) return [];

      return analysisResult.insights.map(insight => ({
        ...insight,
        id: `${insight.type}_${Math.random().toString(36).substr(2, 9)}`,
        displayPriority: calculateDisplayPriority(insight),
        actionButtons: generateActionButtons(insight),
        backgroundColor: getSeverityColor(insight.severity),
        iconName: getSeverityIcon(insight.severity)
      }));
    },
    []
  );

  /**
   * Get summary metrics for dashboard
   */
  const getSummaryMetrics = useCallback(
    (analysisResult) => {
      if (!analysisResult) return null;

      const { summary, severityBuckets } = analysisResult;

      return {
        totalVisits: summary.totalVisits,
        clusters: summary.clustersIdentified,
        routeEfficiency: `${(summary.routeEfficiency * 100).toFixed(0)}%`,
        wastedTime: `${summary.wastedTime} min`,
        decisionMakers: `${(summary.decisionMakerRate * 100).toFixed(0)}%`,
        gatekeepers: `${(summary.gateKeeperRate * 100).toFixed(0)}%`,
        quoteRate: `${(summary.quoteRequestRate * 100).toFixed(0)}%`,
        severityBuckets,
        bestTime: summary.bestTimeWindow || 'N/A'
      };
    },
    []
  );

  /**
   * Export analysis as JSON
   */
  const exportAsJSON = useCallback(
    (analysisResult, filename = null) => {
      const data = JSON.stringify(analysisResult, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `validation_${new Date().getTime()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    []
  );

  /**
   * Export analysis as CSV
   */
  const exportAsCSV = useCallback(
    (analysisResult, filename = null) => {
      const { insights, summary } = analysisResult;
      
      let csv = 'Type,Severity,Title,ActionRequired,VisitCount\n';
      
      insights.forEach(insight => {
        csv += `"${insight.type}","${insight.severity}","${insight.title}",${insight.actionRequired},${summary.totalVisits}\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `validation_${new Date().getTime()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    },
    []
  );

  /**
   * Clear cache
   */
  const clearCache = useCallback(() => {
    agent.clearCache();
  }, [agent]);

  return {
    // Core methods
    validateAndAnalyze,
    getAnalysisLayer,
    validateSingleVisit,
    compareAgentPatterns,

    // UI helpers
    getInsightsForUI,
    getSummaryMetrics,
    
    // Export
    exportAsJSON,
    exportAsCSV,

    // State
    isAnalyzing,
    lastError,
    analysisHistory,

    // Utilities
    clearCache,
    
    // Configuration
    config: agent.config,
    DefaultConfig: ValidationAgentConfig
  };
}

/**
 * Helper: Calculate display priority
 */
function calculateDisplayPriority(insight) {
  const severityPriority = {
    CRITICAL: 0,
    HIGH: 1,
    MEDIUM: 2,
    POSITIVE: 3,
    ACTION_REQUIRED: 0.5
  };
  return severityPriority[insight.severity] || 999;
}

/**
 * Helper: Generate action buttons
 */
function generateActionButtons(insight) {
  const actions = [];

  if (insight.actionRequired) {
    actions.push({
      label: 'Review',
      action: 'review',
      variant: 'primary'
    });
  }

  if (insight.data?.action) {
    actions.push({
      label: 'Follow Recommendation',
      action: 'followAction',
      variant: 'success'
    });
  }

  actions.push({
    label: 'Dismiss',
    action: 'dismiss',
    variant: 'secondary'
  });

  return actions;
}

/**
 * Helper: Get color by severity
 */
function getSeverityColor(severity) {
  const colors = {
    CRITICAL: '#ff4444',
    HIGH: '#ff9900',
    MEDIUM: '#ffcc00',
    POSITIVE: '#00cc44',
    ACTION_REQUIRED: '#ff4444'
  };
  return colors[severity] || '#cccccc';
}

/**
 * Helper: Get icon by severity
 */
function getSeverityIcon(severity) {
  const icons = {
    CRITICAL: 'alert-circle',
    HIGH: 'alert-triangle',
    MEDIUM: 'alert-square',
    POSITIVE: 'check-circle',
    ACTION_REQUIRED: 'flag'
  };
  return icons[severity] || 'info-circle';
}

/**
 * Advanced hook for real-time validation of individual visits
 */
export function useRealtimeValidation() {
  const agent = useMemo(() => new ValidationAgent(), []);
  const [validations, setValidations] = useState({});

  const validateVisit = useCallback(
    (visit, agentEmail) => {
      const result = agent.validateSingleVisit(visit, agentEmail);
      setValidations(prev => ({
        ...prev,
        [visit.id]: result
      }));
      return result;
    },
    [agent]
  );

  const clearValidation = useCallback(
    (visitId) => {
      setValidations(prev => {
        const copy = { ...prev };
        delete copy[visitId];
        return copy;
      });
    },
    []
  );

  const getValidationStatus = useCallback(
    (visitId) => {
      return validations[visitId] || null;
    },
    [validations]
  );

  return {
    validateVisit,
    clearValidation,
    getValidationStatus,
    validations,
    allValid: Object.values(validations).every(v => v.isValid)
  };
}

/**
 * Hook for batch validation
 */
export function useBatchValidation() {
  const agent = useMemo(() => new ValidationAgent(), []);
  const [results, setResults] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const validateBatch = useCallback(
    async (visits, agentEmail, dateRange = null) => {
      setIsProcessing(true);
      try {
        const result = await agent.validateAndAnalyzeVisits(visits, agentEmail, dateRange);
        setResults(prev => [...prev, result]);
        return result;
      } finally {
        setIsProcessing(false);
      }
    },
    [agent]
  );

  const compareBatch = useCallback(
    (visits, agentEmails) => {
      return agent.compareAgentPatterns(visits, agentEmails);
    },
    [agent]
  );

  const clearResults = useCallback(() => {
    setResults([]);
  }, []);

  return {
    validateBatch,
    compareBatch,
    results,
    isProcessing,
    clearResults
  };
}

export default useValidationAgent;
