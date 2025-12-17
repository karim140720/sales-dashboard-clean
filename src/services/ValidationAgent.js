/**
 * ValidationAgent.js
 * 🎯 BEST-IN-CLASS MODEL VALIDATION ORCHESTRATOR
 * 
 * This is the central validation engine that coordinates all analysis layers:
 * - Spatial analysis (geographic clustering)
 * - Route optimization (efficiency & backtracking)
 * - Lead quality classification (decision-maker analysis)
 * - Temporal patterns (time-based insights)
 * - Punchline generation (narrative storytelling)
 * 
 * Acts as the single source of truth for intelligent insights generation
 */

import { identifyGeographicClusters } from './spatialAnalysis';
import { analyzeRouteEfficiency } from './routeAnalysis';
import { classifyLeadQuality } from './leadQualityAnalysis';
import { analyzeTemporalPatterns } from './temporalAnalysis';
import { generatePunchlines } from './punchlineGenerator';

/**
 * ValidationAgent Configuration
 * Controls validation behavior and thresholds
 */
export const ValidationAgentConfig = {
  // Spatial clustering parameters
  spatial: {
    maxRadiusKm: 2,
    minVisitsPerCluster: 3,
    enableTerritoryClustering: true
  },
  
  // Route analysis parameters
  routing: {
    maxSpeedKmH: 120,
    backtrackThresholdKm: 5,
    analyzeSequencing: true,
    calculateWastedDistance: true
  },
  
  // Lead quality parameters
  quality: {
    identifyDecisionMakers: true,
    classifyGatekeepers: true,
    parseNoteContent: true,
    scoreLeadQuality: true,
    quoteKeywords: ['quote', 'price', 'offer', 'cost', 'تسعير', 'سعر', 'عرض']
  },
  
  // Temporal analysis parameters
  temporal: {
    groupByTimeWindow: true,
    identifyPeakHours: true,
    analyzeDecisionMakerAvailability: true,
    minVisitsForPattern: 2
  },
  
  // Punchline generation parameters
  punchlines: {
    maxPunchlines: 5,
    rankByImpact: true,
    includeActions: true,
    narrativeStyle: 'storytelling' // or 'technical'
  },
  
  // Validation thresholds
  thresholds: {
    criticalFraudScore: 80,
    highFraudScore: 60,
    mediumFraudScore: 40,
    routeEfficiencyMinimum: 0.70,
    gateKeeperRateHigh: 0.80,
    decisionMakerGapCritical: 1.0 // 100% gatekeepers
  }
};

/**
 * ValidationAgent Class
 * Central orchestrator for all validation operations
 */
export class ValidationAgent {
  constructor(config = {}) {
    this.config = { ...ValidationAgentConfig, ...config };
    this.lastAnalysisResult = null;
    this.cache = new Map();
    this.enableCaching = true;
  }

  /**
   * 🎯 PRIMARY METHOD: Comprehensive validation with all analysis layers
   * This is your entry point for intelligent insights
   */
  async validateAndAnalyzeVisits(visits, agentEmail, dateRange = null) {
    const startTime = Date.now();
    const cacheKey = `${agentEmail}_${dateRange?.start || ''}_${dateRange?.end || ''}`;

    // Check cache
    if (this.enableCaching && this.cache.has(cacheKey)) {
      console.log('[ValidationAgent] ✓ Returning cached analysis');
      return this.cache.get(cacheKey);
    }

    console.log('[ValidationAgent] 🚀 Starting comprehensive validation...');

    try {
      // Filter visits for agent and date range
      const agentVisits = this._filterVisitsByAgentAndDate(visits, agentEmail, dateRange);

      if (agentVisits.length === 0) {
        return this._emptyResult(agentEmail);
      }

      // LAYER 1: Spatial Analysis
      console.log('[ValidationAgent] 📍 Layer 1: Geographic Clustering');
      const spatialAnalysis = identifyGeographicClusters(
        agentVisits,
        this.config.spatial.maxRadiusKm,
        this.config.spatial.minVisitsPerCluster
      );

      // LAYER 2: Route Analysis
      console.log('[ValidationAgent] 🛣️  Layer 2: Route Optimization');
      const routeAnalysis = analyzeRouteEfficiency(
        agentVisits,
        spatialAnalysis.clusters
      );

      // LAYER 3: Lead Quality Analysis
      console.log('[ValidationAgent] 👥 Layer 3: Lead Quality Classification');
      const qualityAnalysis = classifyLeadQuality(
        agentVisits,
        this.config.quality
      );

      // LAYER 4: Temporal Analysis
      console.log('[ValidationAgent] ⏰ Layer 4: Temporal Patterns');
      const temporalAnalysis = analyzeTemporalPatterns(
        agentVisits,
        spatialAnalysis.clusters
      );

      // LAYER 5: Punchline Generation
      console.log('[ValidationAgent] 🎯 Layer 5: Narrative Insight Generation');
      const punchlineAnalysis = generatePunchlines({
        visits: agentVisits,
        clusters: spatialAnalysis.clusters,
        route: routeAnalysis,
        quality: qualityAnalysis,
        temporal: temporalAnalysis,
        agentEmail,
        templates: this._getPunchlineTemplates()
      });

      // AGGREGATION: Calculate severity buckets
      const severityBuckets = this._aggregateSeverities(punchlineAnalysis);

      // BUILD RESULT
      const result = {
        status: 'SUCCESS',
        timestamp: new Date().toISOString(),
        agentEmail,
        visitCount: agentVisits.length,
        dateRange,
        
        // Full analysis layers
        analysis: {
          spatial: spatialAnalysis,
          route: routeAnalysis,
          quality: qualityAnalysis,
          temporal: temporalAnalysis,
          punchlines: punchlineAnalysis
        },
        
        // Summary metrics
        summary: {
          totalVisits: agentVisits.length,
          clustersIdentified: spatialAnalysis.clusters.length,
          routeEfficiency: routeAnalysis.efficiency || 0,
          wastedDistance: routeAnalysis.wastedDistance || 0,
          wastedTime: routeAnalysis.wastedTimeMinutes || 0,
          decisionMakerRate: qualityAnalysis.decisionMakerRate || 0,
          gateKeeperRate: qualityAnalysis.gateKeeperRate || 0,
          quoteRequestRate: qualityAnalysis.quoteRequestRate || 0,
          bestTimeWindow: temporalAnalysis.bestTimeWindow || null,
          peakHour: temporalAnalysis.peakHour || null
        },
        
        // Severity summary for UI
        severityBuckets,
        
        // Actionable insights (converted from punchlines)
        insights: this._convertPunchlinesToInsights(punchlineAnalysis),
        
        // Performance metrics
        performance: {
          executionTimeMs: Date.now() - startTime,
          analysisLayers: 5,
          punchlinesGenerated: punchlineAnalysis.punchlines?.length || 0
        }
      };

      // Cache result
      if (this.enableCaching) {
        this.cache.set(cacheKey, result);
      }

      this.lastAnalysisResult = result;
      console.log(`[ValidationAgent] ✅ Analysis complete (${result.performance.executionTimeMs}ms)`);
      
      return result;
    } catch (error) {
      console.error('[ValidationAgent] ❌ Analysis failed:', error);
      return this._errorResult(agentEmail, error);
    }
  }

  /**
   * Get specific analysis layer without full validation
   */
  async getAnalysisLayer(layerName, visits, agentEmail, options = {}) {
    const agentVisits = this._filterVisitsByAgentAndDate(visits, agentEmail, options.dateRange);

    switch (layerName.toLowerCase()) {
      case 'spatial':
        return identifyGeographicClusters(agentVisits, options.maxRadiusKm || 2);
      case 'route':
        const spatial = identifyGeographicClusters(agentVisits);
        return analyzeRouteEfficiency(agentVisits, spatial.clusters);
      case 'quality':
        return classifyLeadQuality(agentVisits, options.qualityConfig || {});
      case 'temporal':
        const spatialForTemporal = identifyGeographicClusters(agentVisits);
        return analyzeTemporalPatterns(agentVisits, spatialForTemporal.clusters);
      case 'punchlines':
        return await this.validateAndAnalyzeVisits(visits, agentEmail, options.dateRange)
          .then(result => result.analysis.punchlines);
      default:
        throw new Error(`Unknown analysis layer: ${layerName}`);
    }
  }

  /**
   * Real-time validation for single visit entry
   */
  validateSingleVisit(visit, agentEmail) {
    const validations = {
      dataCompleteness: this._validateDataCompleteness(visit),
      locationValidity: this._validateLocationData(visit),
      timeValidity: this._validateTimeData(visit),
      noteQuality: this._validateNoteQuality(visit),
      customerContact: this._validateCustomerContact(visit)
    };

    const issues = [
      ...validations.dataCompleteness.issues,
      ...validations.locationValidity.issues,
      ...validations.timeValidity.issues,
      ...validations.noteQuality.issues,
      ...validations.customerContact.issues
    ];

    return {
      visitId: visit.id,
      isValid: issues.length === 0,
      severity: this._determineSeverity(issues),
      issueCount: issues.length,
      issues,
      validations
    };
  }

  /**
   * Compare visits across agents for pattern detection
   */
  compareAgentPatterns(visits, agentEmails = null) {
    const agents = agentEmails || [...new Set(visits.map(v => v.Assignee))];
    const patterns = {};

    agents.forEach(agent => {
      const agentVisits = this._filterVisitsByAgentAndDate(visits, agent);
      if (agentVisits.length > 0) {
        patterns[agent] = {
          visitCount: agentVisits.length,
          spatial: identifyGeographicClusters(agentVisits),
          temporal: analyzeTemporalPatterns(agentVisits, []),
          quality: classifyLeadQuality(agentVisits)
        };
      }
    });

    return {
      agentCount: agents.length,
      patterns,
      anomalies: this._detectCrossAgentAnomalies(patterns)
    };
  }

  /**
   * Helper: Filter visits by agent and date range
   */
  _filterVisitsByAgentAndDate(visits, agentEmail, dateRange = null) {
    return visits.filter(v => {
      // Match agent
      if (agentEmail && v.Assignee?.toLowerCase() !== agentEmail.toLowerCase()) {
        return false;
      }

      // Match date range
      if (dateRange) {
        const visitDate = this._parseVisitDate(v._dt);
        if (visitDate < dateRange.start || visitDate > dateRange.end) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Helper: Parse visit date
   */
  _parseVisitDate(dateStr) {
    if (!dateStr) return new Date();
    if (dateStr instanceof Date) return dateStr;
    
    // DD/MM/YYYY format
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return new Date(parts[2], parts[1] - 1, parts[0]);
    }
    
    return new Date(dateStr);
  }

  /**
   * Helper: Aggregate severity counts
   */
  _aggregateSeverities(punchlineAnalysis) {
    const buckets = {
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      POSITIVE: 0,
      ACTION_REQUIRED: 0
    };

    if (punchlineAnalysis.punchlines) {
      punchlineAnalysis.punchlines.forEach(p => {
        const severity = p.severity?.toUpperCase() || 'MEDIUM';
        if (buckets.hasOwnProperty(severity)) {
          buckets[severity]++;
        }
        if (p.actionRequired) {
          buckets.ACTION_REQUIRED++;
        }
      });
    }

    return buckets;
  }

  /**
   * Helper: Convert punchlines to insight format
   */
  _convertPunchlinesToInsights(punchlineAnalysis) {
    if (!punchlineAnalysis.punchlines) return [];

    return punchlineAnalysis.punchlines.map(p => ({
      type: p.type,
      severity: p.severity,
      title: p.title,
      text: p.narrative,
      actionRequired: p.actionRequired,
      punchlineRank: p.rank,
      data: {
        ...p.metrics,
        action: p.action,
        confidence: p.confidence
      }
    }));
  }

  /**
   * Helper: Get punchline templates
   */
  _getPunchlineTemplates() {
    return {
      splitPersonality: {
        title: 'SPLIT PERSONALITY DAY: {clusterCount} TERRITORIES, {unsynergy}',
        narrative: 'Started in {cluster1} ({lat1}, {lon1}), jumped {distance}km to {cluster2} ({lat2}, {lon2}), then backtracked {backtrack}km. Wasted minimum {wastedTime} minutes.',
        severity: 'CRITICAL'
      },
      decisionMakerGap: {
        title: '{visitCount} VISITS, {gatekeeperCount} RECEPTIONISTS, ZERO CLOSERS',
        narrative: '{gateKeeperRate}% of visits ended at reception level. Every opportunity is in someone else\'s hands.',
        severity: 'HIGH'
      },
      clusterEfficiency: {
        title: 'THE {clusterName} CLUSTER WORKED ({visitCount} VISITS, ONE ZONE)',
        narrative: '{visitCount} properties in {clusterName} within {radius}km between {timeStart}-{timeEnd}. Your efficiency sweet spot.',
        severity: 'POSITIVE'
      },
      leadQualification: {
        title: 'ONLY {quoteCount} OUT OF {totalVisits} GOT DIRECT PRICE QUOTES REQUESTED',
        narrative: 'Most visits resulted in vague promises. Just {quoteCount} properties explicitly requested pricing - these are your real leads.',
        severity: 'MEDIUM'
      },
      locationAnomaly: {
        title: 'GHOST VISIT: IDENTICAL GPS AT {time}',
        narrative: 'Last visit ({customer}) has identical GPS to visit #{prevNum} - either a data error or revisit.',
        severity: 'CRITICAL'
      }
    };
  }

  /**
   * Validation helpers
   */
  _validateDataCompleteness(visit) {
    const requiredFields = ['CustomerName', 'Assignee', '_dt', '_tm', 'VisitResult'];
    const issues = [];

    requiredFields.forEach(field => {
      if (!visit[field] || (typeof visit[field] === 'string' && visit[field].trim() === '')) {
        issues.push({
          field,
          severity: 'CRITICAL',
          message: `Missing required field: ${field}`
        });
      }
    });

    return { isComplete: issues.length === 0, issues };
  }

  _validateLocationData(visit) {
    const issues = [];
    if (visit.Latitude && visit.Longitude) {
      if (isNaN(visit.Latitude) || isNaN(visit.Longitude)) {
        issues.push({
          field: 'GPS',
          severity: 'HIGH',
          message: 'Invalid GPS coordinates'
        });
      }
      if (Math.abs(visit.Latitude) > 90 || Math.abs(visit.Longitude) > 180) {
        issues.push({
          field: 'GPS',
          severity: 'CRITICAL',
          message: 'GPS coordinates out of valid range'
        });
      }
    }
    return { isValid: issues.length === 0, issues };
  }

  _validateTimeData(visit) {
    const issues = [];
    if (visit._tm) {
      const timeMatch = visit._tm.match(/(\d{1,2}):(\d{2})/);
      if (!timeMatch) {
        issues.push({
          field: 'time',
          severity: 'MEDIUM',
          message: 'Invalid time format'
        });
      }
    }
    return { isValid: issues.length === 0, issues };
  }

  _validateNoteQuality(visit) {
    const issues = [];
    const noteLength = (visit.Notes || '').length;
    if (noteLength < 10) {
      issues.push({
        field: 'notes',
        severity: 'MEDIUM',
        message: 'Notes too short for meaningful analysis'
      });
    }
    return { isValid: issues.length === 0, issues };
  }

  _validateCustomerContact(visit) {
    const issues = [];
    if (!visit.CustomerContact || visit.CustomerContact.trim() === '') {
      issues.push({
        field: 'contact',
        severity: 'HIGH',
        message: 'No customer contact information recorded'
      });
    }
    return { isValid: issues.length === 0, issues };
  }

  _determineSeverity(issues) {
    if (issues.some(i => i.severity === 'CRITICAL')) return 'CRITICAL';
    if (issues.some(i => i.severity === 'HIGH')) return 'HIGH';
    if (issues.some(i => i.severity === 'MEDIUM')) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * Helper: Detect cross-agent anomalies
   */
  _detectCrossAgentAnomalies(patterns) {
    const anomalies = [];

    // Compare quality metrics
    const qualityScores = Object.entries(patterns).map(([agent, data]) => ({
      agent,
      score: data.quality?.overallScore || 0
    }));

    const avgScore = qualityScores.reduce((sum, q) => sum + q.score, 0) / qualityScores.length;
    qualityScores.forEach(q => {
      if (Math.abs(q.score - avgScore) > avgScore * 0.5) {
        anomalies.push({
          type: 'QUALITY_OUTLIER',
          agent: q.agent,
          severity: q.score < avgScore ? 'HIGH' : 'LOW',
          message: `Agent ${q.agent} is ${q.score > avgScore ? 'underperforming' : 'outperforming'}`
        });
      }
    });

    return anomalies;
  }

  /**
   * Result builders
   */
  _emptyResult(agentEmail) {
    return {
      status: 'SUCCESS',
      agentEmail,
      visitCount: 0,
      analysis: {
        spatial: { clusters: [], totalClusters: 0 },
        route: { efficiency: 0 },
        quality: { decisionMakerRate: 0, gateKeeperRate: 0 },
        temporal: {},
        punchlines: { punchlines: [] }
      },
      insights: [],
      severityBuckets: { CRITICAL: 0, HIGH: 0, MEDIUM: 0, POSITIVE: 0, ACTION_REQUIRED: 0 }
    };
  }

  _errorResult(agentEmail, error) {
    return {
      status: 'ERROR',
      agentEmail,
      error: error.message,
      insights: [
        {
          type: 'SYSTEM_ERROR',
          severity: 'CRITICAL',
          title: 'Analysis Failed',
          text: `Validation agent encountered an error: ${error.message}`,
          actionRequired: true
        }
      ]
    };
  }

  /**
   * Utility: Clear cache
   */
  clearCache() {
    this.cache.clear();
    console.log('[ValidationAgent] ✓ Cache cleared');
  }

  /**
   * Utility: Get last analysis
   */
  getLastAnalysis() {
    return this.lastAnalysisResult;
  }
}

/**
 * Export singleton instance for React hooks
 */
let agentInstance = null;

export function getValidationAgent(config = {}) {
  if (!agentInstance) {
    agentInstance = new ValidationAgent(config);
  }
  return agentInstance;
}

export default ValidationAgent;
