/**
 * Comprehensive Outcome Classifier
 * Maps all three visit fields (VisitSuccessStatus, VisitResult, NextAction)
 * to standardized visit outcome categories with Arabic support
 */

// ============================================================================
// STANDARDIZED OUTCOME CATEGORIES
// ============================================================================

export const OUTCOME_CATEGORIES = {
  QUOTE_REQUEST: 'QUOTE_REQUEST',           // عرض سعر / Request for quote
  QUOTE_SENT: 'QUOTE_SENT',                 // إرسال عرض سعر / Quote sent
  SUCCESSFUL_MEETING: 'SUCCESSFUL_MEETING', // مقابلة ناجحة / Successful meeting
  DECISION_MAKER_CONTACT: 'DECISION_MAKER_CONTACT', // أخذ رقم مسؤول / Got decision maker contact
  SAMPLES_PROVIDED: 'SAMPLES_PROVIDED',     // تقديم عينات / Samples provided
  SAMPLES_LEFT: 'SAMPLES_LEFT',             // ترك عينات / Samples left
  PRELIMINARY_AGREEMENT: 'PRELIMINARY_AGREEMENT', // اتفاق مبدئي / Preliminary agreement
  SCHEDULED_FOLLOW_UP: 'SCHEDULED_FOLLOW_UP', // جدولة موعد / Scheduled follow-up
  AWAITING_RESPONSE: 'AWAITING_RESPONSE',   // انتظار رد / Awaiting response
  AWAITING_SAMPLES_EVALUATION: 'AWAITING_SAMPLES_EVALUATION', // انتظار تقييم العينات
  FOLLOW_UP_REQUIRED: 'FOLLOW_UP_REQUIRED', // متابعة / Follow-up required
  RESCHEDULED: 'RESCHEDULED',               // إعادة جدولة / Rescheduled
  PRICE_UNDER_REVIEW: 'PRICE_UNDER_REVIEW', // مراجعة أسعار / Price under review
  INVALID_PROSPECT: 'INVALID_PROSPECT',     // غير صالح / Invalid prospect
  UNSUCCESSFUL_VISIT: 'UNSUCCESSFUL_VISIT', // غير ناجحة / Unsuccessful visit
  VISIT_NOT_COMPLETED: 'VISIT_NOT_COMPLETED', // لم تتم / Visit not completed
  VISIT_POSTPONED: 'VISIT_POSTPONED',       // مؤجلة / Postponed
  INDIRECT_CONTACT: 'INDIRECT_CONTACT',     // تواصل غير مباشر / Indirect contact
  DECISION_MAKER_ABSENT: 'DECISION_MAKER_ABSENT', // المسؤول غير موجود
  LOCATION_CLOSED: 'LOCATION_CLOSED',       // المكان مغلق / Location closed
  DECISION_MAKER_ON_LEAVE: 'DECISION_MAKER_ON_LEAVE', // المسؤول في إجازة
  REFUSED_INFORMATION: 'REFUSED_INFORMATION', // رفض إعطاء بيانات / Refused info
  REJECTED_COOPERATION: 'REJECTED_COOPERATION', // رفض التعامل / Rejected cooperation
  NO_MEETING: 'NO_MEETING',                 // عدم مقابلة / No meeting
  FILE_CLOSED: 'FILE_CLOSED',               // إغلاق الملف / File closed
  REQUEST_TRANSFERRED: 'REQUEST_TRANSFERRED', // تحويل لطلب / Request transferred
};

// ============================================================================
// ARABIC KEYWORD MAPPINGS
// ============================================================================

const VisitSuccessStatus_MAPPING = {
  'ناجحة': OUTCOME_CATEGORIES.SUCCESSFUL_MEETING,
  'مقابلة ناجحة': OUTCOME_CATEGORIES.SUCCESSFUL_MEETING,
  'تواصل غير مباشر': OUTCOME_CATEGORIES.INDIRECT_CONTACT,
  'مؤجلة': OUTCOME_CATEGORIES.VISIT_POSTPONED,
  'غير ناجحة': OUTCOME_CATEGORIES.UNSUCCESSFUL_VISIT,
  'غير صالح': OUTCOME_CATEGORIES.INVALID_PROSPECT,
  'لم تتم': OUTCOME_CATEGORIES.VISIT_NOT_COMPLETED,
  'تحويل لطلب': OUTCOME_CATEGORIES.REQUEST_TRANSFERRED,
  'إغلاق الملف': OUTCOME_CATEGORIES.FILE_CLOSED,
};

const VisitResult_MAPPING = {
  'إرسال عرض سعر': OUTCOME_CATEGORIES.QUOTE_SENT,
  'طلب عرض سعر': OUTCOME_CATEGORIES.QUOTE_REQUEST,
  'متابعة': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'مقابلة': OUTCOME_CATEGORIES.SUCCESSFUL_MEETING,
  'تقديم عينات': OUTCOME_CATEGORIES.SAMPLES_PROVIDED,
  'تحويل العرض للإدارة': OUTCOME_CATEGORIES.PRELIMINARY_AGREEMENT,
  'جدولة موعد': OUTCOME_CATEGORIES.SCHEDULED_FOLLOW_UP,
  'اتفاق مبدئي للتعاقد': OUTCOME_CATEGORIES.PRELIMINARY_AGREEMENT,
  'تحديد موعد لاحق': OUTCOME_CATEGORIES.SCHEDULED_FOLLOW_UP,
  'مراجعة أسعار': OUTCOME_CATEGORIES.PRICE_UNDER_REVIEW,
  'أخذ رقم مسؤول': OUTCOME_CATEGORIES.DECISION_MAKER_CONTACT,
  'عمارة سكنية': OUTCOME_CATEGORIES.INVALID_PROSPECT,
  'عدم مقابلة': OUTCOME_CATEGORIES.NO_MEETING,
  'المكان مغلق': OUTCOME_CATEGORIES.LOCATION_CLOSED,
  'شرح منصة': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'رفض إعطاء رقم المسؤول': OUTCOME_CATEGORIES.REFUSED_INFORMATION,
  'طلب منتجات محددة': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'إعادة زيارة مطلوبة': OUTCOME_CATEGORIES.SCHEDULED_FOLLOW_UP,
  'تأجيل قرار': OUTCOME_CATEGORIES.VISIT_POSTPONED,
  'طلب تأجيل': OUTCOME_CATEGORIES.VISIT_POSTPONED,
  'رفض التعامل': OUTCOME_CATEGORIES.REJECTED_COOPERATION,
  'استلام طلب فعلي': OUTCOME_CATEGORIES.QUOTE_REQUEST,
  'المسؤول غير موجود': OUTCOME_CATEGORIES.DECISION_MAKER_ABSENT,
  'ترك عينات بالاستقبال': OUTCOME_CATEGORIES.SAMPLES_LEFT,
  'استلام عرض سعر': OUTCOME_CATEGORIES.QUOTE_REQUEST,
  'تسعير منتجات': OUTCOME_CATEGORIES.QUOTE_SENT,
  'ترك عرض سعر بالاستقبال': OUTCOME_CATEGORIES.QUOTE_SENT,
  'توقيع عقد': OUTCOME_CATEGORIES.PRELIMINARY_AGREEMENT,
  'تحت التشطيب': OUTCOME_CATEGORIES.INVALID_PROSPECT,
  'المسؤول في إجازة': OUTCOME_CATEGORIES.DECISION_MAKER_ON_LEAVE,
  'تحصيل مبلغ': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'إغلاق الملف': OUTCOME_CATEGORIES.FILE_CLOSED,
  'رفض إعطاء بيانات': OUTCOME_CATEGORIES.REFUSED_INFORMATION,
};

const NextAction_MAPPING = {
  'انتظار رد': OUTCOME_CATEGORIES.AWAITING_RESPONSE,
  'متابعة': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'إرسال عرض سعر': OUTCOME_CATEGORIES.QUOTE_SENT,
  'إعادة جدولة': OUTCOME_CATEGORIES.RESCHEDULED,
  'متابعة مع الإدارة': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'انتظار طلب رسمي': OUTCOME_CATEGORIES.AWAITING_RESPONSE,
  'لا يوجد': OUTCOME_CATEGORIES.FILE_CLOSED,
  'إغلاق الملف': OUTCOME_CATEGORIES.FILE_CLOSED,
  'انتظار تقييم العينات': OUTCOME_CATEGORIES.AWAITING_SAMPLES_EVALUATION,
  'التواصل مع المسؤول': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'إرسال عينات': OUTCOME_CATEGORIES.SAMPLES_PROVIDED,
  'إعادة زيارة': OUTCOME_CATEGORIES.SCHEDULED_FOLLOW_UP,
  'متابعة رد': OUTCOME_CATEGORIES.AWAITING_RESPONSE,
  'متابعة واتس': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'متابعة مع المسؤول': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'تسليم': OUTCOME_CATEGORIES.PRELIMINARY_AGREEMENT,
  'متابعة التسجيل': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'توقيع عقد': OUTCOME_CATEGORIES.PRELIMINARY_AGREEMENT,
  'متابعة لاحقًا': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'إغلاق العملية': OUTCOME_CATEGORIES.FILE_CLOSED,
  'مراجعة الأسعار': OUTCOME_CATEGORIES.PRICE_UNDER_REVIEW,
  'متابعة مكالمة': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'لا متابعة': OUTCOME_CATEGORIES.FILE_CLOSED,
  'تحصيل': OUTCOME_CATEGORIES.FOLLOW_UP_REQUIRED,
  'إرسال تسعير': OUTCOME_CATEGORIES.QUOTE_SENT,
};

// ============================================================================
// PRIORITY RULES FOR MULTI-FIELD CLASSIFICATION
// ============================================================================

/**
 * Determines outcome priority when multiple fields indicate different categories
 * Higher numbers = higher priority
 */
const OUTCOME_PRIORITY = {
  QUOTE_REQUEST: 100,
  QUOTE_SENT: 95,
  PRELIMINARY_AGREEMENT: 90,
  SUCCESSFUL_MEETING: 85,
  SAMPLES_PROVIDED: 80,
  SAMPLES_LEFT: 78,
  SCHEDULED_FOLLOW_UP: 70,
  RESCHEDULED: 68,
  AWAITING_RESPONSE: 65,
  AWAITING_SAMPLES_EVALUATION: 63,
  DECISION_MAKER_CONTACT: 60,
  FOLLOW_UP_REQUIRED: 55,
  PRICE_UNDER_REVIEW: 50,
  INDIRECT_CONTACT: 45,
  DECISION_MAKER_ABSENT: 40,
  DECISION_MAKER_ON_LEAVE: 38,
  VISIT_POSTPONED: 35,
  VISIT_NOT_COMPLETED: 30,
  UNSUCCESSFUL_VISIT: 25,
  REJECTED_COOPERATION: 20,
  NO_MEETING: 15,
  REFUSED_INFORMATION: 10,
  LOCATION_CLOSED: 8,
  INVALID_PROSPECT: 5,
  REQUEST_TRANSFERRED: 3,
  FILE_CLOSED: 2,
};

// ============================================================================
// MAIN CLASSIFICATION LOGIC
// ============================================================================

/**
 * Comprehensive outcome classification
 * Considers all three fields with priority scoring
 * @param {string} visitSuccessStatus - From backup VisitSuccessStatus field
 * @param {string} visitResult - From backup VisitResult field
 * @param {string} nextAction - From backup NextAction field
 * @returns {Object} { outcome, confidence, sources }
 */
export function classifyOutcome(visitSuccessStatus, visitResult, nextAction) {
  const outcomes = [];
  const sources = [];

  // Map each field to its outcome category
  if (visitSuccessStatus) {
    const mapped = VisitSuccessStatus_MAPPING[visitSuccessStatus.trim()];
    if (mapped) {
      outcomes.push({
        category: mapped,
        priority: OUTCOME_PRIORITY[mapped] || 0,
        source: 'VisitSuccessStatus',
      });
      sources.push(`VisitSuccessStatus: ${visitSuccessStatus}`);
    }
  }

  if (visitResult) {
    const mapped = VisitResult_MAPPING[visitResult.trim()];
    if (mapped) {
      outcomes.push({
        category: mapped,
        priority: OUTCOME_PRIORITY[mapped] || 0,
        source: 'VisitResult',
      });
      sources.push(`VisitResult: ${visitResult}`);
    }
  }

  if (nextAction) {
    const mapped = NextAction_MAPPING[nextAction.trim()];
    if (mapped) {
      outcomes.push({
        category: mapped,
        priority: OUTCOME_PRIORITY[mapped] || 0,
        source: 'NextAction',
      });
      sources.push(`NextAction: ${nextAction}`);
    }
  }

  // If no outcomes mapped, return unknown
  if (outcomes.length === 0) {
    return {
      outcome: 'UNKNOWN',
      confidence: 0,
      sources,
      raw: {
        visitSuccessStatus,
        visitResult,
        nextAction,
      },
    };
  }

  // Sort by priority (highest first)
  outcomes.sort((a, b) => b.priority - a.priority);

  // Check if all fields agree (high confidence)
  const uniqueOutcomes = new Set(outcomes.map(o => o.category));
  let confidence;
  
  if (uniqueOutcomes.size === 1) {
    // All fields agree - high confidence
    confidence = 100;
  } else {
    // Multiple outcomes - use priority-weighted confidence
    // If top two are close in priority, medium confidence
    // If top one is much higher, higher confidence
    const topPriority = outcomes[0].priority;
    const secondPriority = outcomes.length > 1 ? outcomes[1].priority : 0;
    const diff = topPriority - secondPriority;
    
    if (diff > 30) {
      confidence = 85; // Clear winner
    } else if (diff > 10) {
      confidence = 70; // Moderate preference
    } else {
      confidence = 50; // Close call
    }
  }

  return {
    outcome: outcomes[0].category,
    confidence,
    agreementFields: uniqueOutcomes.size,
    totalFields: outcomes.length,
    sources,
    raw: {
      visitSuccessStatus,
      visitResult,
      nextAction,
    },
  };
}

/**
 * Get human-readable outcome label
 */
export function getOutcomeLabel(outcome) {
  const labels = {
    QUOTE_REQUEST: 'عرض سعر مطلوب',
    QUOTE_SENT: 'تم إرسال عرض سعر',
    SUCCESSFUL_MEETING: 'مقابلة ناجحة',
    DECISION_MAKER_CONTACT: 'تم الاتصال برقم المسؤول',
    SAMPLES_PROVIDED: 'تم تقديم عينات',
    SAMPLES_LEFT: 'تم ترك عينات',
    PRELIMINARY_AGREEMENT: 'اتفاق مبدئي',
    SCHEDULED_FOLLOW_UP: 'جدولة متابعة',
    AWAITING_RESPONSE: 'في انتظار الرد',
    AWAITING_SAMPLES_EVALUATION: 'في انتظار تقييم العينات',
    FOLLOW_UP_REQUIRED: 'متابعة مطلوبة',
    RESCHEDULED: 'إعادة جدولة',
    PRICE_UNDER_REVIEW: 'الأسعار قيد المراجعة',
    INVALID_PROSPECT: 'عميل غير صالح',
    UNSUCCESSFUL_VISIT: 'زيارة غير ناجحة',
    VISIT_NOT_COMPLETED: 'الزيارة لم تتم',
    VISIT_POSTPONED: 'الزيارة مؤجلة',
    INDIRECT_CONTACT: 'تواصل غير مباشر',
    DECISION_MAKER_ABSENT: 'المسؤول غير موجود',
    LOCATION_CLOSED: 'المكان مغلق',
    DECISION_MAKER_ON_LEAVE: 'المسؤول في إجازة',
    REFUSED_INFORMATION: 'رفض تقديم المعلومات',
    REJECTED_COOPERATION: 'رفض التعاون',
    NO_MEETING: 'عدم حدوث مقابلة',
    FILE_CLOSED: 'إغلاق الملف',
    REQUEST_TRANSFERRED: 'تحويل الطلب',
  };
  return labels[outcome] || outcome;
}

/**
 * Get outcome category color for UI display (tailwind classes)
 */
export function getOutcomeColor(outcome) {
  const colors = {
    QUOTE_REQUEST: 'bg-yellow-100 text-yellow-800',
    QUOTE_SENT: 'bg-green-100 text-green-800',
    SUCCESSFUL_MEETING: 'bg-emerald-100 text-emerald-800',
    DECISION_MAKER_CONTACT: 'bg-blue-100 text-blue-800',
    SAMPLES_PROVIDED: 'bg-cyan-100 text-cyan-800',
    PRELIMINARY_AGREEMENT: 'bg-lime-100 text-lime-800',
    SCHEDULED_FOLLOW_UP: 'bg-indigo-100 text-indigo-800',
    AWAITING_RESPONSE: 'bg-amber-100 text-amber-800',
    FOLLOW_UP_REQUIRED: 'bg-orange-100 text-orange-800',
    VISIT_POSTPONED: 'bg-purple-100 text-purple-800',
    INVALID_PROSPECT: 'bg-red-100 text-red-800',
    FILE_CLOSED: 'bg-gray-100 text-gray-800',
    REJECTED_COOPERATION: 'bg-red-100 text-red-800',
  };
  return colors[outcome] || 'bg-gray-100 text-gray-800';
}

export default {
  OUTCOME_CATEGORIES,
  classifyOutcome,
  getOutcomeLabel,
  getOutcomeColor,
};
