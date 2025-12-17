/**
 * Contextual Keyword Mapper
 * نظام ذكي للربط بين الكلمات المفتاحية والسياق لتوليد توصيات دقيقة
 */

// Context-Aware Mapping Table
const CONTEXTUAL_MAPPINGS = {
  // Installation contexts
  installation: {
    'camera security peephole surveillance': {
      service: 'cctv_installation',
      confidence: 0.95,
      reason: 'تثبيت كاميرات أمنية للمراقبة'
    },
    'furniture bed room mattress': {
      service: 'furniture_installation',
      confidence: 0.95,
      reason: 'تثبيت أثاث في الغرف'
    },
    'sign board building name exterior': {
      service: 'signage_installation',
      confidence: 0.95,
      reason: 'تثبيت لوحات إعلانية للمبنى'
    },
    'ramp accessibility wheelchair special needs': {
      service: 'accessibility_improvements',
      confidence: 0.95,
      reason: 'تحسينات إتاحة لذوي الاحتياجات'
    }
  },
  
  // Cleaning contexts
  cleaning: {
    'facade exterior building wall': {
      service: 'facade_cleaning',
      confidence: 0.95,
      reason: 'تنظيف الواجهة الخارجية للمبنى'
    },
    'carpet rug floor': {
      service: 'carpet_cleaning',
      confidence: 0.95,
      reason: 'تنظيف السجاد والأرضيات'
    },
    'room linen bed sheet': {
      service: 'room_service',
      confidence: 0.90,
      reason: 'تنظيف الغرف والمفروشات'
    },
    'storage cleaning designated': {
      service: 'room_service',
      confidence: 0.85,
      reason: 'تنظيف غرف التخزين'
    }
  },
  
  // Sign contexts
  sign: {
    'building name hotel apartments exterior illuminated': {
      service: 'signage_installation',
      confidence: 0.95,
      reason: 'لافتة اسم المبنى الخارجية'
    },
    'parking accessibility special needs wheelchair': {
      service: 'parking_maintenance',
      confidence: 0.90,
      reason: 'علامات مواقف لذوي الاحتياجات'
    },
    'parking valet': {
      service: 'parking_maintenance',
      confidence: 0.85,
      reason: 'خدمة مواقف السيارات'
    }
  },
  
  // Training contexts
  training: {
    'reception front desk staff counter guests': {
      service: 'reception_training',
      confidence: 0.95,
      reason: 'تدريب طاقم الاستقبال'
    },
    'staff employees workers': {
      service: 'staff_training',
      confidence: 0.90,
      reason: 'تدريب عام للموظفين'
    }
  },
  
  // Maintenance contexts
  maintenance: {
    'parking lot space car vehicle': {
      service: 'parking_maintenance',
      confidence: 0.95,
      reason: 'صيانة مواقف السيارات'
    },
    'elevator lift': {
      service: 'elevator_maintenance',
      confidence: 0.95,
      reason: 'صيانة المصاعد'
    }
  },
  
  // Compliance contexts
  compliance: {
    'license certificate permit standards regulations': {
      service: 'compliance_consulting',
      confidence: 0.95,
      reason: 'استشارات للتراخيص والشهادات'
    }
  },
  
  // Control contexts (to avoid false matches)
  control: {
    'pest insect bug cockroach': {
      service: 'pest_control',
      confidence: 0.95,
      reason: 'مكافحة الحشرات'
    },
    'switch lighting light button panel': {
      service: null, // Exclude - not pest control
      confidence: 0,
      reason: null
    }
  },
  
  // Security contexts
  security: {
    'camera cctv surveillance peephole monitor': {
      service: 'cctv_installation',
      confidence: 0.95,
      reason: 'نظام كاميرات مراقبة'
    },
    'safety fire emergency': {
      service: 'fire_safety_inspection',
      confidence: 0.90,
      reason: 'فحص أنظمة السلامة'
    }
  }
};

/**
 * Analyze sentence context and return best match
 * Uses flexible matching - doesn't require ALL words, but calculates confidence based on matches
 * @param {string} sentence - Full sentence to analyze
 * @param {string} mainKeyword - Primary keyword found
 * @returns {Object} - Best match with confidence score
 */
export function analyzeContextualMatch(sentence, mainKeyword) {
  const lowerSentence = sentence.toLowerCase();
  const keywordLower = mainKeyword.toLowerCase();
  
  // Get mappings for this keyword
  const keywordMappings = CONTEXTUAL_MAPPINGS[keywordLower];
  
  if (!keywordMappings) {
    return null;
  }
  
  // Score each context pattern
  let bestMatch = null;
  let bestScore = 0;
  
  for (const [contextPattern, mapping] of Object.entries(keywordMappings)) {
    // Skip exclusion mappings
    if (mapping.service === null) {
      // Check if exclusion pattern matches - if so, return exclusion
      const contextWords = contextPattern.split(' ').filter(w => w.length > 2);
      const matches = contextWords.filter(word => lowerSentence.includes(word)).length;
      
      // More flexible exclusion - if majority of exclusion words match, exclude
      const exclusionThreshold = Math.max(2, Math.ceil(contextWords.length * 0.5));
      
      if (matches >= exclusionThreshold) {
        return {
          service: null,
          confidence: 0,
          reason: 'تم استبعاد هذه المطابقة بناءً على السياق',
          excluded: true
        };
      }
    } else {
      // Flexible matching: split words and check how many match
      const contextWords = contextPattern.split(' ').filter(w => w.length > 2);
      
      if (contextWords.length === 0) continue;
      
      // Find matching words (including partial matches for compound words)
      const matchedWords = [];
      const matchedIndices = [];
      
      contextWords.forEach((word, index) => {
        // Exact match
        if (lowerSentence.includes(word)) {
          matchedWords.push(word);
          matchedIndices.push(index);
        } else {
          // Try partial match (for compound words or variations)
          // e.g., "camera" should match "cameras", "security" matches "secure"
          const wordVariations = [
            word + 's',      // plural
            word + 'es',     // plural variant
            word.slice(0, -1) + 'ing', // gerund
            word.slice(0, -1), // singular from plural
          ];
          
          // Also check if word is part of a compound term
          const found = wordVariations.some(variant => lowerSentence.includes(variant)) ||
                       lowerSentence.split(/\s+/).some(sentenceWord => 
                         sentenceWord.includes(word) || word.includes(sentenceWord)
                       );
          
          if (found) {
            matchedWords.push(word);
            matchedIndices.push(index);
          }
        }
      });
      
      // Calculate flexible match ratio
      // Don't require ALL words - use percentage threshold
      const matchRatio = matchedWords.length / contextWords.length;
      
      // Minimum threshold: at least 30% of words must match
      // Optimal: 60%+ matches gets high confidence
      if (matchRatio >= 0.3) {
        // Boost score if key words match (first words are usually most important)
        let keyWordBonus = 0;
        const keyWordCount = Math.min(3, contextWords.length);
        const matchedKeyWords = matchedIndices.filter(idx => idx < keyWordCount).length;
        keyWordBonus = (matchedKeyWords / keyWordCount) * 0.2; // Up to 20% bonus
        
        // Calculate base score
        let baseScore = matchRatio * mapping.confidence;
        
        // Bonus for high match ratio
        if (matchRatio >= 0.8) {
          baseScore = mapping.confidence; // Full confidence
        } else if (matchRatio >= 0.6) {
          baseScore = mapping.confidence * 0.9; // 90% confidence
        } else if (matchRatio >= 0.5) {
          baseScore = mapping.confidence * 0.75; // 75% confidence
        } else {
          baseScore = mapping.confidence * 0.6; // 60% confidence
        }
        
        // Add key word bonus
        const score = Math.min(0.98, baseScore + keyWordBonus);
        
        if (score > bestScore) {
          bestScore = score;
          bestMatch = {
            ...mapping,
            matchScore: score,
            matchedWords: matchedWords,
            matchRatio: matchRatio,
            totalContextWords: contextWords.length
          };
        }
      }
    }
  }
  
  // Only return if score is above minimum threshold (0.5)
  if (bestMatch && bestScore >= 0.5) {
    return bestMatch;
  }
  
  return null;
}

/**
 * Extract key phrases from sentence for better matching
 * @param {string} sentence - Sentence to analyze
 * @returns {Array} - Array of key phrases
 */
export function extractKeyPhrases(sentence) {
  const lower = sentence.toLowerCase();
  const phrases = [];
  
  // Multi-word phrases that are important
  const importantPhrases = [
    'special needs',
    'wheelchair accessible',
    'fire safety',
    'air conditioning',
    'coffee maker',
    'security camera',
    'building name',
    'exterior sign',
    'parking space',
    'front desk',
    'reception area',
    'bathroom amenities',
    'bed linen',
    'carpet cleaning',
    'pest control',
    'laundry service'
  ];
  
  importantPhrases.forEach(phrase => {
    if (lower.includes(phrase)) {
      phrases.push(phrase);
    }
  });
  
  return phrases;
}

/**
 * Get context-aware recommendation based on full sentence analysis
 * Now checks ALL keywords and picks the best match across all contexts
 * @param {string} sentence - Full sentence from PDF
 * @returns {Object} - Recommendation with context
 */
export function getContextualRecommendation(sentence) {
  const lowerSentence = sentence.toLowerCase();
  const keyPhrases = extractKeyPhrases(sentence);
  
  // Check for primary keywords - try ALL of them and pick the best
  const primaryKeywords = Object.keys(CONTEXTUAL_MAPPINGS);
  let bestMatch = null;
  let bestScore = 0;
  let bestKeyword = null;
  
  for (const keyword of primaryKeywords) {
    // Check if keyword or its variations exist
    const keywordLower = keyword.toLowerCase();
    const keywordVariations = [
      keywordLower,
      keywordLower + 'ed',    // installed
      keywordLower + 'ing',    // installing
      keywordLower + 's',      // installations
      keywordLower + 'ion'     // installation
    ];
    
    const hasKeyword = keywordVariations.some(variant => lowerSentence.includes(variant));
    
    if (hasKeyword) {
      const match = analyzeContextualMatch(sentence, keyword);
      
      if (match && !match.excluded && match.matchScore > bestScore) {
        bestScore = match.matchScore;
        bestMatch = match;
        bestKeyword = keyword;
      } else if (match && match.excluded) {
        // If explicitly excluded, return exclusion immediately
        return {
          ...match,
          sourceKeyword: keyword,
          keyPhrases: keyPhrases
        };
      }
    }
  }
  
  // Return best match if found
  if (bestMatch && bestScore >= 0.5) {
    return {
      ...bestMatch,
      sourceKeyword: bestKeyword,
      keyPhrases: keyPhrases
    };
  }
  
  return null;
}

export default {
  analyzeContextualMatch,
  extractKeyPhrases,
  getContextualRecommendation,
  CONTEXTUAL_MAPPINGS
};

