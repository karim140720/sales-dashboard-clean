import { useMemo, useCallback } from 'react'
import visitsEngineV3 from '../data/visits-validation-engine-v3.json'
import { useGlobalLocation } from '../context/GlobalLocationContext'
import { matchRep, normalizeRep } from '../utils/filterUtils'
import { identifyGeographicClusters } from '../services/spatialAnalysis'
import { analyzeRouteEfficiency } from '../services/routeAnalysis'
import { classifyLeadQuality } from '../services/leadQualityAnalysis'
import { analyzeTemporalPatterns } from '../services/temporalAnalysis'
import { generatePunchlines } from '../services/punchlineGenerator'

/**
 * useVisitsValidation - Deep visits analysis with zero gaps
 * Analyzes Visits.json for patterns, repetitions, and suspicious behavior
 */
export function useVisitsValidation() {
  const { liveTrackingPoints } = useGlobalLocation()

  /**
   * Validate single visit for completeness (zero gaps)
   */
  const validateVisitCompleteness = useCallback((visit) => {
    const issues = []
    const requiredFields = visitsEngineV3.visitsDataValidation.requiredFields
    let missingCount = 0

    requiredFields.forEach(field => {
      if (!visit[field] || (typeof visit[field] === 'string' && visit[field].trim() === '')) {
        issues.push({
          field,
          severity: 'CRITICAL',
          message: `Missing required field: ${field}`,
          point: 15
        })
        missingCount++
      }
    })

    // Check field specifications
    const fieldSpecs = visitsEngineV3.visitsDataValidation.fieldSpecifications

    if (visit.VisitResult && !['Interested', 'Not Interested', 'Pending', 'Cancelled'].includes(visit.VisitResult)) {
      issues.push({
        field: 'VisitResult',
        severity: 'CRITICAL',
        message: `Invalid VisitResult: "${visit.VisitResult}". Must be one of: Interested, Not Interested, Pending, Cancelled`,
        point: 25
      })
    }

    if (visit.VisitNote && visit.VisitNote.length < 5) {
      issues.push({
        field: 'VisitNote',
        severity: 'HIGH',
        message: `VisitNote too short (${visit.VisitNote.length} chars). Minimum 5 characters required.`,
        point: 20
      })
    }

    if (!visit.VisitNote || visit.VisitNote.trim() === '') {
      issues.push({
        field: 'VisitNote',
        severity: 'CRITICAL',
        message: 'VisitNote cannot be empty',
        point: 30
      })
    }

    return {
      isComplete: issues.length === 0,
      issues,
      completenessScore: Math.max(0, 100 - issues.reduce((sum, i) => sum + i.point, 0))
    }
  }, [])

  /**
   * Check duration plausibility
   */
  const validateDuration = useCallback((visit) => {
    if (!visit.Duration) {
      return {
        valid: null,
        message: 'Duration not recorded',
        points: 0,
        severity: 'WARNING'
      }
    }

    const durationSec = parseInt(visit.Duration)
    const rules = visitsEngineV3.visitValidationRules.visitDurationAnalysis.rules

    if (durationSec < 10) {
      return {
        valid: false,
        message: 'Duration < 10 seconds - insufficient time for real visit',
        points: 25,
        severity: 'CRITICAL',
        convictionRate: 0.85
      }
    } else if (durationSec >= 10 && durationSec <= 120) {
      return {
        valid: true,
        message: 'Duration within normal range',
        points: 0,
        severity: 'OK'
      }
    } else if (durationSec > 120 && (!visit.VisitNote || visit.VisitNote.length < 20)) {
      return {
        valid: null,
        message: 'Long duration but insufficient notes for verification',
        points: 10,
        severity: 'MEDIUM'
      }
    }

    return {
      valid: true,
      message: 'Duration verified',
      points: -5,
      severity: 'OK'
    }
  }, [])

  /**
   * Detect repeated visits to same customer without progress
   */
  const detectRepetitionWithoutProgress = useCallback((visits, agentEmail) => {
    const agentVisits = agentEmail
      ? visits.filter(v => v.Assignee && matchRep(v.Assignee, agentEmail))
      : visits.filter(v => v.Assignee)
    const findings = []
    const customerVisitMap = {}

    // Group visits by customer
    agentVisits.forEach(visit => {
      const key = (visit.CustomerName || '').toLowerCase()
      if (!customerVisitMap[key]) {
        customerVisitMap[key] = []
      }
      customerVisitMap[key].push(visit)
    })

    // Check for repetition patterns
    Object.entries(customerVisitMap).forEach(([customer, customerVisits]) => {
      if (customerVisits.length >= 2) {
        // Check if results changed between visits
        const results = customerVisits.map(v => v.VisitResult)
        const uniqueResults = new Set(results)

        if (uniqueResults.size === 1) {
          // All same result
          findings.push({
            type: 'REPETITION_NO_PROGRESS',
            customer,
            visitCount: customerVisits.length,
            result: results[0],
            severity: customerVisits.length >= 3 ? 'HIGH' : 'MEDIUM',
            message: `Customer "${customer}" visited ${customerVisits.length} times with no progress (all: ${results[0]})`,
            points: customerVisits.length >= 3 ? 20 : 10,
            convictionRate: 0.75,
            fraudIndicator: 'Padding visits without follow-up action'
          })
        }
      }
    })

    return {
      findings,
      suspiciousCustomers: findings.length,
      totalReviewedCustomers: Object.keys(customerVisitMap).length
    }
  }, [])

  /**
   * Analyze daily visit sequence for patterns
   */
  const analyzeDailySequence = useCallback((visits, agentEmail, date) => {
    const dateStr = date instanceof Date ? date.toISOString().split('T')[0] : date

    const dayVisits = visits.filter(v => {
      const visitDate = v.timestamp instanceof Date ? v.timestamp.toISOString().split('T')[0] : String(v.timestamp).split('T')[0]
      const repMatch = agentEmail ? (v.Assignee && matchRep(v.Assignee, agentEmail)) : Boolean(v.Assignee)
      return repMatch && visitDate === dateStr
    })

    const sequence = dayVisits.map(v => v.VisitResult || 'UNKNOWN')
    const findings = []
    let fraudScore = 0

    // Check for repeating sequences
    if (sequence.length >= 6) {
      const seqStr = sequence.join('-')
      const patterns = checkRepeatingPattern(sequence)

      if (patterns.repeating) {
        findings.push({
          type: 'REPEATING_SEQUENCE',
          severity: 'CRITICAL',
          pattern: patterns.pattern,
          repetitions: patterns.repetitions,
          message: `Visit sequence repeats exactly: "${patterns.pattern}" appears ${patterns.repetitions} times`,
          points: 50,
          convictionRate: 0.95,
          fraudIndicator: 'Batch copy-paste of visits'
        })
        fraudScore += 50
      }
    }

    // Check for all identical results
    const uniqueResults = new Set(sequence)
    if (uniqueResults.size === 1 && sequence.length >= 5) {
      findings.push({
        type: 'IDENTICAL_RESULTS',
        severity: 'MEDIUM',
        result: sequence[0],
        count: sequence.length,
        message: `All ${sequence.length} visits today had identical result: "${sequence[0]}"`,
        points: 20,
        convictionRate: 0.6
      })
      fraudScore += 20
    }

    return {
      sequence,
      dailyVisitCount: dayVisits.length,
      findings,
      fraudScore,
      suspiciousDay: fraudScore >= 40
    }
  }, [])

  /**
   * Check for repeating pattern in array
   */
  const checkRepeatingPattern = (arr) => {
    if (arr.length < 3) return { repeating: false }

    // Try different pattern lengths
    for (let patternLen = 1; patternLen <= Math.floor(arr.length / 2); patternLen++) {
      const pattern = arr.slice(0, patternLen)
      let isRepeating = true
      let repetitions = 1

      for (let i = patternLen; i < arr.length; i += patternLen) {
        const segment = arr.slice(i, i + patternLen)
        if (segment.length === patternLen && segment.join('-') === pattern.join('-')) {
          repetitions++
        } else {
          isRepeating = false
          break
        }
      }

      if (isRepeating && repetitions >= 2) {
        return {
          repeating: true,
          pattern: pattern.join('→'),
          patternLength: patternLen,
          repetitions
        }
      }
    }

    return { repeating: false }
  }

  /**
   * Validate location consistency
   */
  const validateLocationConsistency = useCallback(
    (visit, timestamp) => {
      if (!liveTrackingPoints || liveTrackingPoints.length === 0) {
        return {
          verified: false,
          message: 'No location data available',
          points: 0
        }
      }

        const agentPoints = liveTrackingPoints.filter(p => p.Rep && matchRep(p.Rep, visit.Assignee || ''))

      if (agentPoints.length === 0) {
        return {
          verified: false,
          message: 'No location history for this agent',
          points: 35,
          severity: 'HIGH'
        }
      }

      // Find nearest point to visit timestamp
      const visitTime = timestamp instanceof Date ? timestamp : new Date(timestamp)
      const nearest = agentPoints.reduce((prev, curr) => {
        const prevDiff = Math.abs(new Date(prev.timestamp) - visitTime)
        const currDiff = Math.abs(new Date(curr.timestamp) - visitTime)
        return currDiff < prevDiff ? curr : prev
      })

      const timeDiffMin = Math.abs(new Date(nearest.timestamp) - visitTime) / 60000

      if (timeDiffMin > 30) {
        return {
          verified: false,
          message: `Location data is ${timeDiffMin.toFixed(0)} minutes old`,
          points: 15,
          severity: 'MEDIUM'
        }
      }

      return {
        verified: true,
        message: 'Location verified',
        nearestPoint: nearest,
        timeDiffMin,
        points: -10
      }
    },
    [liveTrackingPoints]
  )

  /**
   * Analyze note quality for authenticity
   */
  const analyzeNoteQuality = useCallback((visit) => {
    const note = visit.VisitNote || ''
    const findings = []
    let points = 0

    // Length check
    const wordCount = note.trim().split(/\s+/).length
    if (wordCount < 10) {
      findings.push({
        type: 'GENERIC_NOTE',
        severity: 'HIGH',
        message: `Note too short (${wordCount} words). Lacks detail.`,
        point: 15
      })
      points += 15
    } else if (wordCount > 20) {
      findings.push({
        type: 'DETAILED_NOTE',
        severity: 'POSITIVE',
        message: `Note is detailed (${wordCount} words)`,
        point: -5
      })
      points -= 5
    }

    // Generic phrase detection
    const genericPhrases = [
      'customer met',
      'discussed business',
      'follow up',
      'call back',
      'need more info'
    ]

    const hasGeneric = genericPhrases.some(phrase => note.toLowerCase().includes(phrase))
    if (hasGeneric && wordCount < 15) {
      findings.push({
        type: 'SUSPICIOUS_NOTE',
        severity: 'MEDIUM',
        message: 'Note contains generic template phrases',
        point: 12
      })
      points += 12
    }

    return {
      wordCount,
      findings,
      noteQuality: points === 0 ? 'GOOD' : points > 15 ? 'POOR' : 'ADEQUATE',
      suspiciousPoints: points
    }
  }, [])

  // Centralized utility to fetch rules from the JSON file
  function getRule(rulePath) {
    return rulePath.split('.').reduce((obj, key) => (obj && obj[key] !== undefined ? obj[key] : null), visitsEngineV3);
  }

  /**
   * Generate comprehensive visit insights with PUNCHLINES
   * Integrates spatial, route, quality, and temporal analyses
   */
  const generateInsights = useCallback(
    (visits, agentEmail, dateRange) => {
      // Helper for DD/MM/YYYY HH:mm:ss
      function parseDDMMYYYY(str) {
        if (!str) return null;
        const [datePart, timePart] = str.split(' ');
        if (!datePart) return null;
        const [d, m, y] = datePart.split('/').map(Number);
        if (!d || !m || !y) return null;
        let h = 0, min = 0, s = 0;
        if (timePart) [h, min, s] = timePart.split(':').map(Number);
        return new Date(y, m - 1, d, h, min, s);
      }

      const start = dateRange && dateRange.start ? new Date(dateRange.start) : null;
      const end = dateRange && dateRange.end ? new Date(dateRange.end) : null;

      // First filter by agent
      const agentVisits = visits.filter(v => {
        if (!v.Assignee) return false;
        const assigneeLower = v.Assignee.toLowerCase();
        const agentLower = agentEmail.toLowerCase();
        const isMatch = assigneeLower === agentLower || assigneeLower.includes(agentLower) || agentLower.includes(assigneeLower);
        if (!isMatch) return false;

        // Then apply date range filter
        if (start && end) {
          let visitDate = v._dt;
          if (typeof visitDate === 'string') {
            const tryParse = parseDDMMYYYY(visitDate);
            visitDate = tryParse && !isNaN(tryParse) ? tryParse : new Date(visitDate);
          }
          if (!visitDate || isNaN(visitDate)) return false;
          
          // Check if visit date is within range (inclusive)
          const visitStart = new Date(visitDate.getFullYear(), visitDate.getMonth(), visitDate.getDate(), 0, 0, 0);
          const visitEnd = new Date(visitDate.getFullYear(), visitDate.getMonth(), visitDate.getDate(), 23, 59, 59);
          
          const rangeStart = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, 0, 0);
          const rangeEnd = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59);
          
          return visitStart >= rangeStart && visitEnd <= rangeEnd;
        }
        
        return true;
      });

      if (agentVisits.length === 0) {
        console.log(`[generateInsights] ⚠️  No visits found for ${agentEmail} in the selected date range`);
        return [];
      }

      try {
        console.log(`[generateInsights] 📊 Running analyses on ${agentVisits.length} visits for ${agentEmail} (date range: ${start} to ${end})`);
        
        const clusterAnalysis = identifyGeographicClusters(agentVisits);
        console.log(`[generateInsights]   ✓ Clusters: ${JSON.stringify(clusterAnalysis, null, 2)}`);
        
        const routeAnalysis = analyzeRouteEfficiency(agentVisits, clusterAnalysis.clusters);
        console.log(`[generateInsights]   ✓ Route Analysis: ${JSON.stringify(routeAnalysis, null, 2)}`);
        
        const qualityAnalysis = classifyLeadQuality(agentVisits);
        console.log(`[generateInsights]   ✓ Quality Analysis: ${JSON.stringify(qualityAnalysis, null, 2)}`);
        
        const temporalAnalysis = analyzeTemporalPatterns(agentVisits, clusterAnalysis.clusters);
        console.log(`[generateInsights]   ✓ Temporal Analysis: ${JSON.stringify(temporalAnalysis, null, 2)}`);

        const punchlineTemplates = getRule('punchlineTemplates');
        const punchlineOutput = generatePunchlines({
          visits: agentVisits,
          clusters: clusterAnalysis.clusters,
          route: routeAnalysis,
          quality: qualityAnalysis,
          temporal: temporalAnalysis,
          agentEmail,
          templates: punchlineTemplates
        });

        console.log(`[generateInsights] 🎯 Punchline Generator returned: ${JSON.stringify(punchlineOutput, null, 2)}`);
        punchlineOutput.punchlines.forEach((p, i) => {
          console.log(`  [${i}] ${p.type} (${p.severity}) - confidence: ${p.confidence}`);
        });

        const punchlineInsights = punchlineOutput.punchlines.map(p => ({
          type: p.type,
          severity: p.severity,
          title: p.title,
          text: p.narrative,
          actionRequired: ['CRITICAL', 'HIGH'].includes(p.severity),
          punchlineRank: p.rank,
          data: {
            ...p.metrics,
            action: p.action,
            confidence: p.confidence
          }
        }));

        console.log(`[generateInsights] ✅ Converted to ${punchlineInsights.length} insight cards`);
        return punchlineInsights;
      } catch (error) {
        console.error('[generateInsights] Punchline generation error:', error);
        return [];
      }
    },
    []
  )

  /**
   * Generate punchlines data (without converting to insight format)
   * Returns raw punchline objects for external use
   */
  const generatePunchlineData = useCallback(
    (visits, agentEmail, dateRange) => {
      function parseDDMMYYYY(str) {
        if (!str) return null;
        const [datePart, timePart] = str.split(' ');
        if (!datePart) return null;
        const [d, m, y] = datePart.split('/').map(Number);
        if (!d || !m || !y) return null;
        let h = 0, min = 0, s = 0;
        if (timePart) [h, min, s] = timePart.split(':').map(Number);
        return new Date(y, m - 1, d, h, min, s);
      }

      const start = dateRange && dateRange.start ? new Date(dateRange.start) : null;
      const end = dateRange && dateRange.end ? new Date(dateRange.end) : null;

      const agentVisits = visits.filter(v => {
        if (!v.Assignee || v.Assignee.toLowerCase() !== agentEmail.toLowerCase()) return false;
        let visitDate = v._dt;
        if (typeof visitDate === 'string') {
          const tryParse = parseDDMMYYYY(visitDate);
          visitDate = tryParse && !isNaN(tryParse) ? tryParse : new Date(visitDate);
        }
        if (!visitDate || isNaN(visitDate)) return false;
        if (start && visitDate < start) return false;
        if (end) {
          const endOfDay = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999);
          if (visitDate > endOfDay) return false;
        }
        return true;
      });

      if (agentVisits.length === 0) return { punchlines: [], summary: {} };

      try {
        const clusterAnalysis = identifyGeographicClusters(agentVisits);
        const routeAnalysis = analyzeRouteEfficiency(agentVisits, clusterAnalysis.clusters);
        const qualityAnalysis = classifyLeadQuality(agentVisits);
        const temporalAnalysis = analyzeTemporalPatterns(agentVisits, clusterAnalysis.clusters);

        return generatePunchlines({
          visits: agentVisits,
          clusters: clusterAnalysis.clusters,
          route: routeAnalysis,
          quality: qualityAnalysis,
          temporal: temporalAnalysis,
          agentEmail
        });
      } catch (error) {
        console.error('[generatePunchlineData] Error:', error);
        return { punchlines: [], summary: {} };
      }
    },
    []
  )

  return {
    validateVisitCompleteness,
    validateDuration,
    detectRepetitionWithoutProgress,
    analyzeDailySequence,
    validateLocationConsistency,
    analyzeNoteQuality,
    generateInsights,
    generatePunchlineData,
    engineData: visitsEngineV3,
    // Export analysis functions for advanced usage
    identifyGeographicClusters,
    analyzeRouteEfficiency,
    classifyLeadQuality,
    analyzeTemporalPatterns,
    generatePunchlines
  }
}

export default useVisitsValidation
