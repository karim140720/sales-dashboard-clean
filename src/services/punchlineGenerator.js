/**
 * Punchline Generator - Creates 5 narrative insights from all analyses
 * Transforms raw data + analyses into actionable "punchline" stories
 */

/**
 * Build narrative from template and values
 */
function buildNarrative(spec) {
  let text = spec.template;
  Object.entries(spec.values || {}).forEach(([key, value]) => {
    text = text.replace(`{${key}}`, value);
  });
  return text;
}

/**
 * Detect anomalies in visits
 */
function detectAnomalies(visits) {
  const anomalies = [];

  for (let i = 1; i < visits.length; i++) {
    const current = visits[i];
    const previous = visits[i - 1];

    // Duplicate location check
    if (
      current.lat &&
      previous.lat &&
      Math.abs(current.lat - previous.lat) < 0.001 &&
      Math.abs(current.lng - previous.lng) < 0.001
    ) {
      anomalies.push({
        type: 'duplicate',
        customerName: current.CustomerName || `Visit ${i + 1}`,
        time: extractTime(current.VisitDate) || '00:00',
        index: i,
        duplicateIndex: i - 1
      });
    }
  }

  return anomalies;
}

/**
 * Extract time from date string
 */
function extractTime(dateStr) {
  if (!dateStr) return '00:00';

  if (dateStr.includes(' ')) {
    const parts = dateStr.split(' ');
    if (parts[1]) return parts[1].substring(0, 5);
  }

  if (dateStr.includes('T')) {
    return dateStr.split('T')[1].substring(0, 5);
  }

  return '00:00';
}

/**
 * Generate punchlines from all analyses
 * @param {Object} input - Contains visits, clusters, route, quality, temporal analyses
 * @returns {Object} Punchlines array with summary
 */
export function generatePunchlines(input) {
  console.log('[generatePunchlines] 📥 Input:', {
    visitsCount: (input.visits || []).length,
    clustersCount: (input.clusters || []).length,
    hasRoute: !!input.route,
    hasQuality: !!input.quality,
    hasTemporal: !!input.temporal
  });

  if (input.route) {
    console.log('[generatePunchlines] 🛣️ Route data:', {
      hasEfficiency: !!input.route.efficiency,
      wastedDistance: input.route.efficiency?.wastedDistance,
      backtracks: input.route.efficiency?.backtracks?.length,
      efficiencyRatio: input.route.efficiency?.efficiencyRatio
    });
  }

  if (input.quality) {
    console.log('[generatePunchlines] 👥 Quality data:', {
      hasAnalysis: !!input.quality.analysis,
      gatekeeperRate: input.quality.analysis?.gatekeeperRate,
      hasSummary: !!input.quality.summary,
      totalVisits: input.quality.summary?.totalVisits,
      quotesRequested: input.quality.summary?.quotesRequested
    });
  }

  if (input.clusters) {
    console.log('[generatePunchlines] 📍 Clusters data:', {
      count: (input.clusters || []).length,
      firstCluster: input.clusters?.[0]?.name,
      efficiency: input.clusters?.[0]?.efficiency?.score
    });
  }

  const { visits, clusters = [], route = {}, quality = {}, temporal = {} } = input;

  const punchlines = [];

  // =========== PUNCHLINE 1: Route Efficiency / Territory Fragmentation ===========
  if (
    route.efficiency &&
    (parseFloat(route.efficiency.wastedDistance || 0) > 5 ||
      (route.efficiency.backtracks || []).length > 1)
  ) {
    const backtracks = route.efficiency.backtracks || [];
    const firstBacktrack = backtracks[0] || {};

    punchlines.push({
      rank: 1,
      type: 'SPLIT_PERSONALITY_DAY',
      severity: 'CRITICAL',
      title: 'SPLIT PERSONALITY DAY: TERRITORY FRAGMENTATION',

      narrative: buildNarrative({
        template:
          'Started in {firstCluster}, jumped {distance}km to {secondCluster}, then backtracked {backtrack}km. Wasted minimum {timeWasted} minutes on redundant driving between {clusterCount} distinct clusters.',
        values: {
          firstCluster: (clusters[0] && clusters[0].name) || 'Zone A',
          distance: (firstBacktrack.distance || 15).toFixed(0),
          secondCluster: (clusters[1] && clusters[1].name) || 'Zone B',
          backtrack: (firstBacktrack.distance || 8).toFixed(0),
          timeWasted: Math.ceil(route.efficiency.totalTimeWasted || 45),
          clusterCount: clusters.length
        }
      }),

      metrics: {
        territories: clusters.length,
        backtracks: backtracks.length,
        wastedDistance: parseFloat(route.efficiency.wastedDistance || 0),
        timeWasted: Math.round(route.efficiency.totalTimeWasted || 0),
        routeEfficiency: Math.round(parseFloat(route.efficiency.efficiencyRatio || 0) * 100)
      },

      action: 'Next visit: Focus on one territory per day. Plan route before starting.',
      confidence: 0.95
    });
  }

  // =========== PUNCHLINE 2: Decision-Maker Gap / Gatekeeper Issue ===========
  if (quality.analysis && parseFloat(quality.analysis.gatekeeperRate || 0) > 70) {
    const totalVisits = quality.summary?.totalVisits || visits.length;
    const gatekeeperCount = quality.summary?.gatekeeperLevel || 0;
    
    // gatekeeperRate is already a percentage (0-100), don't multiply by 100
    const gatekeeperPercent = parseFloat(quality.analysis.gatekeeperRate || 0);

    punchlines.push({
      rank: 2,
      type: 'DECISION_MAKER_GAP',
      severity: 'HIGH',
      title: `${totalVisits} VISITS, ${gatekeeperCount} RECEPTIONISTS, ZERO CLOSERS`,

      narrative: buildNarrative({
        template:
          "Not a single direct decision-maker meeting. {percent}% of visits ended at reception with 'we'll forward to management.' Every opportunity is now in someone else's hands.",
        values: {
          percent: Math.round(gatekeeperPercent)
        }
      }),

      metrics: {
        totalVisits: totalVisits,
        gatekeeperLevel: gatekeeperCount,
        decisionMakerLevel: quality.summary?.decisionMakerLevel || 0,
        gatekeeperRate: Math.round(gatekeeperPercent),
        lostOpportunities: gatekeeperCount
      },

      action: 'Request decision-maker contact before visiting. Call ahead first.',
      confidence: 0.92
    });
  }

  // =========== PUNCHLINE 3: Cluster Efficiency Win ===========
  if (clusters && clusters.length > 0) {
    const bestCluster = clusters.reduce((best, curr) =>
      (curr.efficiency?.score || 0) > (best.efficiency?.score || 0)
        ? curr
        : best
    );

    if (
      bestCluster &&
      (bestCluster.efficiency?.score || 0) > 0.75 &&
      (bestCluster.visitCount || 0) >= 5
    ) {
      punchlines.push({
        rank: 3,
        type: 'CLUSTER_EFFICIENCY',
        severity: 'POSITIVE',
        title: `THE ${(bestCluster.name || 'MAIN').toUpperCase()} CLUSTER WORKED (${bestCluster.visitCount} VISITS, ONE ZONE)`,

        narrative: buildNarrative({
          template:
            'Visits in {clusterName} were tight: {visitCount} properties within {radius}km radius between {timeStart}-{timeEnd}. This was your efficiency sweet spot.',
          values: {
            clusterName: bestCluster.name || 'Zone',
            visitCount: bestCluster.visitCount,
            radius: (bestCluster.radius || 2).toFixed(1),
            timeStart: bestCluster.timeWindow?.earliest || '10:00',
            timeEnd: bestCluster.timeWindow?.latest || '13:00'
          }
        }),

        metrics: {
          clusterName: bestCluster.name,
          visitCount: bestCluster.visitCount,
          radius: bestCluster.radius,
          timeWindow: `${bestCluster.timeWindow?.earliest || '10:00'}-${bestCluster.timeWindow?.latest || '13:00'}`,
          efficiency: Math.round((bestCluster.efficiency?.score || 0) * 100)
        },

        action:
          'Replicate this pattern: Find dense zones, work them completely before moving.',
        confidence: 0.93
      });
    }
  }

  // =========== PUNCHLINE 4: Lead Qualification ===========
  if (
    quality.summary &&
    quality.summary.quotesRequested > 0 &&
    quality.summary.quotesRequested <
      (quality.summary.totalVisits || visits.length) * 0.5
  ) {
    const topLeads = (quality.leadQuality?.confirmed || [])
      .slice(0, 4)
      .map(l => l.customerName);

    punchlines.push({
      rank: 4,
      type: 'LEAD_QUALIFICATION',
      severity: 'MEDIUM',
      title: `ONLY ${quality.summary.quotesRequested} OUT OF ${quality.summary.totalVisits} GOT DIRECT PRICE QUOTES`,

      narrative: buildNarrative({
        template:
          "Most visits resulted in vague 'forward to management' promises. Just {quoteCount} properties ({topLeads}) explicitly requested pricing - these are your only real leads.",
        values: {
          quoteCount: quality.summary.quotesRequested,
          topLeads: topLeads.join(', ') || 'top prospects'
        }
      }),

      metrics: {
        totalVisits: quality.summary.totalVisits,
        quotesRequested: quality.summary.quotesRequested,
        quoteRate: Math.round(
          (quality.summary.quotesRequested / quality.summary.totalVisits) * 100
        ),
        realLeads: topLeads,
        followUpPriority: 1
      },

      action: 'Focus on the real leads. Schedule follow-ups immediately.',
      confidence: 0.90
    });
  }

  // =========== PUNCHLINE 5: Data Quality / Anomalies ===========
  const anomalies = detectAnomalies(visits || []);

  if (anomalies.length > 0) {
    const firstAnomaly = anomalies[0];

    punchlines.push({
      rank: 5,
      type: 'DATA_QUALITY',
      severity: 'CRITICAL',
      title: 'DATA ANOMALIES DETECTED',

      narrative: buildNarrative({
        template:
          'Last visit ({customerName}, {time}) has identical GPS to visit #{prevIndex} - either a data error or you revisited the same location. Your tracking system may have broken.',
        values: {
          customerName: firstAnomaly.customerName,
          time: firstAnomaly.time,
          prevIndex: firstAnomaly.duplicateIndex + 1
        }
      }),

      metrics: {
        anomalyCount: anomalies.length,
        duplicateLocations: anomalies.filter(a => a.type === 'duplicate').length
      },

      action: 'Verify: Are these duplicate entries or actual revisits?',
      confidence: 0.85
    });
  }

  // =========== PUNCHLINE 6: Temporal Opportunities ===========
  if (temporal.optimalTiming) {
    const bestTime = temporal.optimalTiming.bestTime;
    const bestDay = temporal.optimalTiming.bestDay;

    if (bestTime && bestTime !== 'UNKNOWN') {
      punchlines.push({
        rank: 6,
        type: 'OPTIMAL_TIMING',
        severity: 'MEDIUM',
        title: `YOUR POWER HOURS: ${bestTime.toUpperCase()} ON ${(bestDay || 'WEEKDAYS').toUpperCase()}`,

        narrative: buildNarrative({
          template:
            'Your highest success rate occurs during {bestTime} on {bestDay}. Schedule premium prospects for these windows.',
          values: {
            bestTime: bestTime,
            bestDay: bestDay || 'peak days'
          }
        }),

        metrics: {
          bestTimeWindow: bestTime,
          bestDay: bestDay,
          recommendation: 'Schedule top prospects during these hours'
        },

        action: 'Block optimal hours for high-value prospects.',
        confidence: 0.80
      });
    }
  }

  // =========== PUNCHLINE 7: Coverage Analysis ===========
  if (clusters && clusters.length > 1) {
    const worstCluster = clusters.reduce((worst, curr) =>
      (curr.efficiency?.score || 0) < (worst.efficiency?.score || 0)
        ? curr
        : worst
    );

    if (worstCluster && (worstCluster.visitCount || 0) >= 3) {
      punchlines.push({
        rank: 7,
        type: 'COVERAGE_IMBALANCE',
        severity: 'MEDIUM',
        title: `COVERAGE GAPS: ${(worstCluster.name || 'Secondary Area').toUpperCase()} UNDERPERFORMED`,

        narrative: buildNarrative({
          template:
            '{clusterName} had {visitCount} visits but low efficiency score ({efficiency}%). Need better sequencing or skip this area on off-days.',
          values: {
            clusterName: worstCluster.name || 'Zone',
            visitCount: worstCluster.visitCount,
            efficiency: Math.round((worstCluster.efficiency?.score || 0) * 100)
          }
        }),

        metrics: {
          underperformingArea: worstCluster.name,
          visitCount: worstCluster.visitCount,
          efficiency: Math.round((worstCluster.efficiency?.score || 0) * 100),
          radius: worstCluster.radius
        },

        action: 'Consolidate visits in this area or deprioritize for better ROI.',
        confidence: 0.75
      });
    }
  }

  // =========== PUNCHLINE 8: High Volume Days ===========
  if ((visits || []).length > 15) {
    punchlines.push({
      rank: 8,
      type: 'HIGH_VOLUME',
      severity: 'LOW',
      title: `HIGH VOLUME DAY: {visitCount} VISITS IN ONE SHIFT`.replace('{visitCount}', (visits || []).length),

      narrative: buildNarrative({
        template:
          'Executed {visitCount} visits in a single day. Consider fatigue-related errors toward end of day. Quality check on final {lastCount} visits.',
        values: {
          visitCount: (visits || []).length,
          lastCount: Math.ceil((visits || []).length * 0.3)
        }
      }),

      metrics: {
        totalVisits: (visits || []).length,
        visitsPerHour: ((visits || []).length / 8).toFixed(1),
        fatigueRisk: 'MEDIUM'
      },

      action: 'Review last 30% of visits for accuracy. Consider splitting high-volume days.',
      confidence: 0.70
    });
  }

  // =========== PUNCHLINE 9: Lead Conversion Potential ===========
  if (quality.leadQuality?.confirmed && quality.leadQuality.confirmed.length > 0) {
    const potentialRevenue = quality.leadQuality.confirmed.length;

    punchlines.push({
      rank: 9,
      type: 'CONVERSION_POTENTIAL',
      severity: 'POSITIVE',
      title: `${potentialRevenue} HIGH-CONFIDENCE LEADS IDENTIFIED`,

      narrative: buildNarrative({
        template:
          '{leadCount} prospects showed strong buying signals. These contacts requested pricing or spoke directly with decision-makers. Conversion likelihood: {conversionRate}%.',
        values: {
          leadCount: potentialRevenue,
          conversionRate: Math.round((quality.analysis?.conversionLikelihood || 0.5) * 100)
        }
      }),

      metrics: {
        confirmedLeads: potentialRevenue,
        conversionLikelihood: (quality.analysis?.conversionLikelihood || 0.5),
        topLeadNames: (quality.leadQuality.confirmed || [])
          .slice(0, 3)
          .map(l => l.customerName)
      },

      action: 'Create follow-up schedule for these ' + potentialRevenue + ' leads within 48 hours.',
      confidence: 0.88
    });
  }

  // =========== PUNCHLINE 10: Route Optimization Potential ===========
  if (
    route.efficiency &&
    parseFloat(route.efficiency.efficiencyRatio || 0) < 0.85
  ) {
    const potentialSavings = parseFloat(route.efficiency.wastedDistance || 0);

    punchlines.push({
      rank: 10,
      type: 'ROUTE_OPTIMIZATION',
      severity: 'MEDIUM',
      title: `OPTIMIZE ROUTE: SAVE ${Math.round(potentialSavings)}KM AND ${Math.round((potentialSavings / 30) * 60)} MINUTES`,

      narrative: buildNarrative({
        template:
          'Current route efficiency is {efficiency}%. By reordering visits, you could save {distance}km and gain {time} minutes for additional visits or breaks.',
        values: {
          efficiency: Math.round(parseFloat(route.efficiency.efficiencyRatio) * 100),
          distance: Math.round(potentialSavings),
          time: Math.round((potentialSavings / 30) * 60)
        }
      }),

      metrics: {
        currentEfficiency: Math.round(parseFloat(route.efficiency.efficiencyRatio) * 100),
        potentialDistance: Math.round(potentialSavings),
        potentialTime: Math.round((potentialSavings / 30) * 60),
        visits: (visits || []).length
      },

      action: 'Use GPS routing app to plan tomorrow. Visit nearby customers in clusters.',
      confidence: 0.85
    });
  }

  // =========== PUNCHLINE 11: Note Quality Issues ===========
  const poorNoteCount = (visits || []).filter(
    v => (v.VisitNote || '').length < 10
  ).length;

  if (poorNoteCount > (visits || []).length * 0.2) {
    punchlines.push({
      rank: 11,
      type: 'DOCUMENTATION_QUALITY',
      severity: 'HIGH',
      title: `${poorNoteCount} VISITS LACK DOCUMENTATION`,

      narrative: buildNarrative({
        template:
          '{poorCount} visits ({percent}%) have incomplete or missing notes. These become useless for follow-up and CRM analysis. Document immediately while memory is fresh.',
        values: {
          poorCount: poorNoteCount,
          percent: Math.round((poorNoteCount / (visits || []).length) * 100)
        }
      }),

      metrics: {
        poorDocumentation: poorNoteCount,
        percentage: Math.round((poorNoteCount / (visits || []).length) * 100),
        avgNoteLength: Math.round(
          (visits || []).reduce((sum, v) => sum + (v.VisitNote || '').length, 0) /
            (visits || []).length
        )
      },

      action: 'Complete notes now. Add customer objections, next steps, and decision-maker names.',
      confidence: 0.92
    });
  }

  // =========== PUNCHLINE 12: Cluster Performance Ranking ===========
  if (clusters && clusters.length > 2) {
    const topPerformer = clusters
      .sort((a, b) => (b.efficiency?.score || 0) - (a.efficiency?.score || 0))[0];
    const underperformer = clusters[clusters.length - 1];

    punchlines.push({
      rank: 12,
      type: 'CLUSTER_RANKING',
      severity: 'MEDIUM',
      title: `TERRITORY RANKING: {best} LEADS, {worst} LAGS`.replace('{best}', topPerformer?.name || 'Zone A').replace('{worst}', underperformer?.name || 'Zone B'),

      narrative: buildNarrative({
        template:
          '{bestZone} ({bestScore}% efficiency) is your powerhouse. {worstZone} ({worstScore}% efficiency) needs attention. Compare strategies.',
        values: {
          bestZone: topPerformer?.name || 'Top Zone',
          bestScore: Math.round((topPerformer?.efficiency?.score || 0) * 100),
          worstZone: underperformer?.name || 'Bottom Zone',
          worstScore: Math.round((underperformer?.efficiency?.score || 0) * 100)
        }
      }),

      metrics: {
        topCluster: topPerformer?.name,
        topEfficiency: Math.round((topPerformer?.efficiency?.score || 0) * 100),
        bottomCluster: underperformer?.name,
        bottomEfficiency: Math.round((underperformer?.efficiency?.score || 0) * 100)
      },

      action: 'Export top zone strategy. Apply to underperforming territories.',
      confidence: 0.80
    });
  }

  // =========== RETURN ALL PUNCHLINES (NOT LIMITED TO 5) ==========
  // Sort by importance: CRITICAL > HIGH > MEDIUM > POSITIVE > LOW
  const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, POSITIVE: 3, LOW: 4 };

  console.log('[generatePunchlines] 🔍 Pre-filter count:', punchlines.length, 'punchlines generated');
  console.log('[generatePunchlines] 📊 By type:', {
    SPLIT_PERSONALITY_DAY: punchlines.filter(p => p.type === 'SPLIT_PERSONALITY_DAY').length,
    DECISION_MAKER_GAP: punchlines.filter(p => p.type === 'DECISION_MAKER_GAP').length,
    CLUSTER_EFFICIENCY: punchlines.filter(p => p.type === 'CLUSTER_EFFICIENCY').length,
    LEAD_QUALIFICATION: punchlines.filter(p => p.type === 'LEAD_QUALIFICATION').length,
    DATA_QUALITY: punchlines.filter(p => p.type === 'DATA_QUALITY').length,
    OPTIMAL_TIMING: punchlines.filter(p => p.type === 'OPTIMAL_TIMING').length,
    COVERAGE_IMBALANCE: punchlines.filter(p => p.type === 'COVERAGE_IMBALANCE').length,
    HIGH_VOLUME: punchlines.filter(p => p.type === 'HIGH_VOLUME').length,
    CONVERSION_POTENTIAL: punchlines.filter(p => p.type === 'CONVERSION_POTENTIAL').length,
    ROUTE_OPTIMIZATION: punchlines.filter(p => p.type === 'ROUTE_OPTIMIZATION').length,
    DOCUMENTATION_QUALITY: punchlines.filter(p => p.type === 'DOCUMENTATION_QUALITY').length,
    CLUSTER_RANKING: punchlines.filter(p => p.type === 'CLUSTER_RANKING').length
  });

  const allPunchlines = punchlines
    .filter(p => p.confidence > 0.65) // Lower threshold to include more
    .sort((a, b) => {
      const severityDiff = (severityOrder[a.severity] || 5) - (severityOrder[b.severity] || 5);
      if (severityDiff !== 0) return severityDiff;
      return b.confidence - a.confidence; // Then by confidence
    });

  console.log('[generatePunchlines] ✅ Post-filter count:', allPunchlines.length, 'punchlines returned');

  return {
    punchlines: allPunchlines, // NO SLICE LIMIT - return all insights
    totalGenerated: allPunchlines.length,
    summary: {
      totalPunchlines: allPunchlines.length,
      criticalCount: allPunchlines.filter(p => p.severity === 'CRITICAL').length,
      highCount: allPunchlines.filter(p => p.severity === 'HIGH').length,
      mediumCount: allPunchlines.filter(p => p.severity === 'MEDIUM').length,
      positiveCount: allPunchlines.filter(p => p.severity === 'POSITIVE').length,
      lowCount: allPunchlines.filter(p => p.severity === 'LOW').length,
      recommendedActions: allPunchlines.map(p => p.action)
    }
  };
}

export default {
  generatePunchlines
};
