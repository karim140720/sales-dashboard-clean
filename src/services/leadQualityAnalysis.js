/**
 * Lead Quality Classification Engine
 * Parses visit notes and results to classify lead quality and decision-maker accessibility
 * Enhanced with comprehensive three-field outcome classification
 */

import { classifyOutcome, getOutcomeLabel, OUTCOME_CATEGORIES } from './comprehensiveOutcomeClassifier.js';

/**
 * Classify lead quality from visit data
 * Supports both original and backup data formats with comprehensive three-field outcome classification
 * @param {Array} visits - Array of visit objects (supports VisitNote/Notes + VisitResult/VisitSuccessStatus/NextAction)
 * @param {string} agentEmail - Email of agent (optional)
 * @returns {Object} Lead quality analysis result
 */
export function classifyLeadQuality(visits, agentEmail = null) {
  // Define keywords for classification
  const keywords = {
    quoteIndicators: [
      'price',
      'quote',
      'cost',
      'quotation',
      'pricing',
      'عرض سعر',
      'سعر',
      'تسعير',
      'عرض',
      'تسعيرة'
    ],
    decisionMakerIndicators: [
      'manager',
      'owner',
      'director',
      'ceo',
      'decision',
      'decides',
      'مدير',
      'صاحب',
      'مسؤول',
      'قرار',
      'يقرر'
    ],
    gatekeeperIndicators: [
      'receptionist',
      'forward',
      'secretary',
      'admin',
      'later',
      'back',
      'موظفة',
      'استقبال',
      'سكرتيرة',
      'إدارة',
      'لاحقا',
      'لاحقاً',
      'will forward',
      'forward to',
      'management'
    ],
    rejectionIndicators: [
      'not interested',
      'refused',
      'not suitable',
      'no thanks',
      'غير مهتم',
      'برفض',
      'لا شكراً',
      'ليس مهتم',
      'declined'
    ]
  };

  /**
   * Classify single visit
   */
  const classifyVisit = (visit, idx) => {
    // Support both VisitNote and Notes fields; check both English and Arabic text
    const noteEng = (visit.VisitNote || visit.Notes || '').toLowerCase();
    const noteArab = (visit.VisitNote || visit.Notes || '');
    const note = noteEng + ' ' + noteArab;
    const result = visit.VisitResult || '';

    // Try comprehensive three-field classification first
    const outcomeResult = classifyOutcome(
      visit.VisitSuccessStatus,
      visit.VisitResult,
      visit.NextAction
    );
    const primaryOutcome = outcomeResult.outcome;

    // Check for quote request
    const quoteRequested = keywords.quoteIndicators.some(kw =>
      note.includes(kw.toLowerCase()) || noteArab.includes(kw)
    ) || primaryOutcome === OUTCOME_CATEGORIES.QUOTE_REQUEST || 
        primaryOutcome === OUTCOME_CATEGORIES.QUOTE_SENT;

    // Check for decision-maker
    const hasDecisionMaker = keywords.decisionMakerIndicators.some(kw =>
      note.includes(kw.toLowerCase()) || noteArab.includes(kw)
    ) || primaryOutcome === OUTCOME_CATEGORIES.DECISION_MAKER_CONTACT;

    // Check for gatekeeper
    const isGatekeeper = keywords.gatekeeperIndicators.some(kw =>
      note.includes(kw.toLowerCase()) || noteArab.includes(kw)
    );

    // Check for rejection
    const isRejected = keywords.rejectionIndicators.some(kw =>
      note.includes(kw.toLowerCase()) || noteArab.includes(kw)
    ) || primaryOutcome === OUTCOME_CATEGORIES.INVALID_PROSPECT;

    // Calculate confidence (0-1)
    let confidence = 0;
    
    // Use outcome classification confidence if available
    if (outcomeResult.confidence > 0) {
      confidence = outcomeResult.confidence / 100;
    } else {
      if (result === 'Interested' && quoteRequested) {
        confidence = 0.95;
      } else if (result === 'Interested' && hasDecisionMaker) {
        confidence = 0.80;
      } else if (result === 'Pending' && quoteRequested) {
        confidence = 0.75;
      } else if (result === 'Cancelled' || isRejected) {
        confidence = 0.05;
      } else if (result === 'Interested') {
        confidence = 0.50;
      } else {
        confidence = 0.20;
      }
    }

    // Classify level
    let level = 'UNKNOWN';
    if (primaryOutcome === OUTCOME_CATEGORIES.SUCCESSFUL_MEETING) {
      level = 'SUCCESSFUL_MEETING';
    } else if (primaryOutcome === OUTCOME_CATEGORIES.PRELIMINARY_AGREEMENT) {
      level = 'PRELIMINARY_AGREEMENT';
    } else if (hasDecisionMaker) {
      level = 'DECISION_MAKER';
    } else if (isGatekeeper) {
      level = 'GATEKEEPER';
    } else if (isRejected) {
      level = 'REJECTION';
    } else if (quoteRequested) {
      level = 'QUALIFIED_LEAD';
    } else if (result === 'Interested') {
      level = 'INTERESTED';
    }

    return {
      index: idx,
      customerName: visit.CustomerName || `Customer ${idx + 1}`,
      visitResult: result,
      level,
      quoteRequested,
      hasDecisionMaker,
      isGatekeeper,
      isRejected,
      confidence,
      noteLength: visit.VisitNote ? visit.VisitNote.length : 0,
      notePreview: (visit.VisitNote || visit.Notes || '').substring(0, 100),
      outcome: primaryOutcome,
      outcomeLabel: getOutcomeLabel(primaryOutcome),
      outcomeConfidence: outcomeResult.confidence,
    };
  };

  // Classify each visit
  const classified = (visits || []).map((v, idx) => classifyVisit(v, idx));

  // Calculate metrics
  const decisionMakerCount = classified.filter(c => c.hasDecisionMaker).length;
  const gatekeeperCount = classified.filter(c => c.isGatekeeper).length;
  const quotesCount = classified.filter(c => c.quoteRequested).length;
  const rejectionCount = classified.filter(c => c.isRejected).length;
  const realLeads = classified.filter(c => c.confidence > 0.7);

  // Group by quality
  const confirmed = classified.filter(c => c.confidence > 0.8);
  const potential = classified.filter(
    c => c.confidence > 0.5 && c.confidence <= 0.8
  );
  const unlikely = classified.filter(c => c.confidence <= 0.5);

  // Extract top leads
  const topLeads = confirmed
    .filter(c => c.quoteRequested)
    .map(c => c.customerName);

  // Calculate rates
  const totalVisits = visits.length;
  const gatekeeperRate = totalVisits > 0 ? gatekeeperCount / totalVisits : 0;
  const decisionMakerRate =
    totalVisits > 0 ? decisionMakerCount / totalVisits : 0;
  const quotePenetration = totalVisits > 0 ? quotesCount / totalVisits : 0;
  const rejectionRate = totalVisits > 0 ? rejectionCount / totalVisits : 0;

  // Determine accessibility
  let decisionMakerAccessibility = 'LOW';
  if (decisionMakerRate > 0.5) {
    decisionMakerAccessibility = 'HIGH';
  } else if (decisionMakerRate > 0.2) {
    decisionMakerAccessibility = 'MEDIUM';
  }

  // Conversion likelihood estimate
  const conversionLikelihood = (
    decisionMakerRate * 0.4 +
    quotePenetration * 0.4 +
    (1 - rejectionRate) * 0.2
  ).toFixed(2);

  // Extract keywords found
  const quotesRequestedCustomers = classified
    .filter(c => c.quoteRequested)
    .map(c => c.customerName);

  const rejectionsCustomers = classified
    .filter(c => c.isRejected)
    .map(c => c.customerName);

  const pendingCustomers = classified
    .filter(c => c.visitResult === 'Pending')
    .map(c => c.customerName);

  const gatekeepersCustomers = classified
    .filter(c => c.isGatekeeper)
    .map(c => c.customerName);

  return {
    summary: {
      totalVisits,
      decisionMakerLevel: decisionMakerCount,
      gatekeeperLevel: gatekeeperCount,
      wrongContact: 0,
      quotesRequested: quotesCount,
      quotesAccepted: confirmed.length,
      realLeadsCount: realLeads.length,
      rejections: rejectionCount
    },

    outcomeDistribution: computeOutcomeDistribution(classified),

    decisionMakerMetrics: {
      rate: decisionMakerRate.toFixed(2),
      quality:
        decisionMakerRate > 0.5
          ? 'EXCELLENT'
          : decisionMakerRate > 0.2
            ? 'GOOD'
            : 'POOR',
      count: decisionMakerCount
    },

    leadQuality: {
      confirmed: confirmed.map(c => ({
        customerName: c.customerName,
        confidence: c.confidence,
        quoteRequested: c.quoteRequested,
        notes: c.notePreview,
        recommendation: c.confidence > 0.9 ? 'HIGH PRIORITY' : 'FOLLOW-UP'
      })),
      potential: potential.map(c => ({
        customerName: c.customerName,
        confidence: c.confidence,
        level: c.level,
        recommendation: 'NURTURE'
      })),
      unlikely: unlikely.slice(0, 3).map(c => ({
        customerName: c.customerName,
        confidence: c.confidence,
        reason: c.isRejected ? 'REJECTED' : 'LOW_INTEREST'
      }))
    },

    keywords: {
      quotesRequested: quotesRequestedCustomers,
      rejections: rejectionsCustomers,
      pending: pendingCustomers,
      gatekeepers: gatekeepersCustomers
    },

    analysis: {
      gatekeeperRate: (gatekeeperRate * 100).toFixed(0),
      decisionMakerRate: (decisionMakerRate * 100).toFixed(0),
      decisionMakerAccessibility,
      quotePenetration: (quotePenetration * 100).toFixed(0),
      conversionLikelihood: conversionLikelihood,
      topLeads: topLeads,
      nextActionNeeded:
        quotesCount > 0
          ? 'Follow-up on ' + quotesCount + ' quote requests'
          : gatekeeperRate > 0.7
            ? 'Reach out to decision-makers directly'
            : 'Continue nurturing leads'
    },

    classified
  };
}

/**
 * Compute outcome distribution from classified visits
 */
function computeOutcomeDistribution(classified) {
  const distribution = {};
  
  (classified || []).forEach(visit => {
    if (visit.outcome) {
      distribution[visit.outcome] = (distribution[visit.outcome] || 0) + 1;
    }
  });
  
  // Sort by count descending
  const sorted = Object.entries(distribution)
    .sort(([, countA], [, countB]) => countB - countA)
    .reduce((acc, [outcome, count]) => {
      acc[outcome] = count;
      return acc;
    }, {});
  
  return sorted;
}

export default {
  classifyLeadQuality
};
