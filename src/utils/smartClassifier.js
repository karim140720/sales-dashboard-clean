/**
 * Smart Classifier
 * تصنيف ذكي للتوصيات إلى "منتج" أو "خدمة"
 * مع تحليل سياقي متقدم
 */

import productsData from '../data/products.json';
import servicesData from '../data/services.json';
import { getContextualRecommendation, extractKeyPhrases } from './contextualMapper';
import { findBestProductMatch, findBestServiceMatch, extractSentenceContext } from './sentenceContextMatcher';

/**
 * Classify a recommendation as product, service, or other
 * @param {string} text - The recommendation text
 * @returns {Object} - Classification result with matched items
 */
export function classifyRecommendation(text) {
  const lower = text.toLowerCase();
  
  // Step 0: Try FULL SENTENCE matching first (NEW - most accurate)
  const sentenceProductMatch = findBestProductMatch(text);
  if (sentenceProductMatch && sentenceProductMatch.confidence >= 0.85) {
    // Find the actual product from data
    const products = productsData.products;
    const matchedProduct = products.find(p => p.id === sentenceProductMatch.productId);
    
    if (matchedProduct) {
      return {
        type: 'product',
        confidence: sentenceProductMatch.confidence,
        matchedItems: [matchedProduct],
        originalText: text,
        sentenceMatch: true,
        reason: sentenceProductMatch.reason,
        matchType: 'full_sentence',
        context: extractSentenceContext(text)
      };
    }
  }
  
  // Step 0.5: Try FULL SENTENCE matching for SERVICES (NEW - most accurate)
  const sentenceServiceMatch = findBestServiceMatch(text);
  if (sentenceServiceMatch && sentenceServiceMatch.confidence >= 0.85) {
    // Find the actual service from data
    const services = servicesData.services;
    const matchedService = services.find(s => s.id === sentenceServiceMatch.serviceId);
    
    if (matchedService) {
      return {
        type: 'service',
        confidence: sentenceServiceMatch.confidence,
        matchedItems: [matchedService],
        originalText: text,
        sentenceMatch: true,
        reason: sentenceServiceMatch.reason,
        matchType: 'full_sentence',
        context: extractSentenceContext(text)
      };
    }
  }
  
  // Step 1: Try contextual analysis (sentence-level analysis for services)
  const contextualMatch = getContextualRecommendation(text);
  
  // If contextual match found and not excluded, use it (lowered threshold to 0.5 for flexibility)
  if (contextualMatch && contextualMatch.service && contextualMatch.matchScore >= 0.5) {
    // Find the actual service/product from data
    const allServices = servicesData.services;
    const matchedService = allServices.find(s => s.id === contextualMatch.service);
    
    if (matchedService) {
      // Use matchScore as confidence (it's already calculated with flexibility)
      const confidence = Math.min(0.98, contextualMatch.matchScore);
      
      return {
        type: 'service',
        confidence: confidence,
        matchedItems: [matchedService],
        originalText: text,
        contextualMatch: true,
        reason: contextualMatch.reason || `مطابقة سياقية: ${contextualMatch.matchedWords?.join(', ') || 'سياق مناسب'}`,
        matchScore: contextualMatch.matchScore,
        matchedWords: contextualMatch.matchedWords || [],
        matchRatio: contextualMatch.matchRatio || 1.0
      };
    }
  } else if (contextualMatch && contextualMatch.excluded) {
    // This match was explicitly excluded, return empty
    return {
      type: 'other',
      confidence: 0,
      matchedItems: [],
      originalText: text,
      contextualMatch: true,
      excluded: true
    };
  }
  
  // Step 2: Fall back to keyword-based matching if no contextual match
  // Load products and services
  const products = productsData.products;
  const services = servicesData.services;
  
  // Find matching products with context checking
  const matchingProducts = products.filter(product => 
    matchWithContext(text, lower, product.keywords, product.excludeKeywords || [])
  );
  
  // Find matching services with context checking
  const matchingServices = services.filter(service =>
    matchWithContext(text, lower, service.keywords, service.excludeKeywords || [])
  );
  
  // Determine type based on matches with confidence scoring
  let type = 'other';
  let confidence = 0;
  let matchedItems = [];
  let reasoning = '';
  
  // Calculate confidence scores for products
  const productScores = matchingProducts.map(product => {
    const score = calculateMatchScore(text, lower, product.keywords, product.excludeKeywords || [], product);
    return { product, score };
  }).filter(item => item.score > 0) // Filter out excluded/zero scores
    .sort((a, b) => b.score - a.score);
  
  // Calculate confidence scores for services
  const serviceScores = matchingServices.map(service => {
    const score = calculateMatchScore(text, lower, service.keywords, service.excludeKeywords || [], service);
    return { service, score };
  }).filter(item => item.score > 0) // Filter out excluded/zero scores
    .sort((a, b) => b.score - a.score);
  
  // Minimum confidence threshold - reject matches below 40%
  const MIN_CONFIDENCE_THRESHOLD = 0.4;
  
  // If found matching products but no services, it's a product
  if (productScores.length > 0 && serviceScores.length === 0) {
    const bestMatch = productScores[0];
    
    if (bestMatch.score >= MIN_CONFIDENCE_THRESHOLD) {
      type = 'product';
      confidence = bestMatch.score;
      matchedItems = [bestMatch.product];
      reasoning = `مطابقة كلمات مفتاحية: ${bestMatch.product.name}`;
    } else {
      // Score too low, reject
      type = 'other';
      confidence = 0;
      matchedItems = [];
      reasoning = 'مطابقة ضعيفة - أقل من الحد الأدنى للثقة';
    }
  }
  // If found matching services but no products, it's a service
  else if (serviceScores.length > 0 && productScores.length === 0) {
    const bestMatch = serviceScores[0];
    
    if (bestMatch.score >= MIN_CONFIDENCE_THRESHOLD) {
      type = 'service';
      confidence = bestMatch.score;
      matchedItems = [bestMatch.service];
      reasoning = `مطابقة كلمات مفتاحية: ${bestMatch.service.name}`;
    } else {
      // Score too low, reject
      type = 'other';
      confidence = 0;
      matchedItems = [];
      reasoning = 'مطابقة ضعيفة - أقل من الحد الأدنى للثقة';
    }
  }
  // If found both, decide based on higher score
  else if (productScores.length > 0 && serviceScores.length > 0) {
    const bestProduct = productScores[0];
    const bestService = serviceScores[0];
    
    // Require minimum confidence threshold to avoid low-quality matches
    const minConfidence = 0.4;
    
    if (bestService.score >= minConfidence && bestService.score > bestProduct.score * 1.15) {
      // Service score is significantly higher
      type = 'service';
      confidence = bestService.score;
      matchedItems = [bestService.service];
      reasoning = `مطابقة خدمة أقوى: ${bestService.service.name}`;
    } else if (bestProduct.score >= minConfidence && bestProduct.score > bestService.score * 1.15) {
      // Product score is significantly higher
      type = 'product';
      confidence = bestProduct.score;
      matchedItems = [bestProduct.product];
      reasoning = `مطابقة منتج أقوى: ${bestProduct.product.name}`;
    } else if (bestService.score >= minConfidence || bestProduct.score >= minConfidence) {
      // Scores are close - use heuristics but still respect minimum threshold
      const serviceKeywords = ['تحسين', 'تطوير', 'تدريب', 'صيانة', 'cleaning', 'maintenance', 'training', 'service'];
      const hasServiceContext = serviceKeywords.some(kw => lower.includes(kw));
      
      if (hasServiceContext && bestService.score >= minConfidence) {
        type = 'service';
        confidence = bestService.score * 0.9; // Slight penalty for close scores
        matchedItems = [bestService.service];
        reasoning = `سياق خدمة: ${bestService.service.name}`;
      } else if (bestProduct.score >= minConfidence) {
        type = 'product';
        confidence = bestProduct.score * 0.9; // Slight penalty for close scores
        matchedItems = [bestProduct.product];
        reasoning = `سياق منتج: ${bestProduct.product.name}`;
      } else {
        // Both below threshold - return other
        type = 'other';
        confidence = 0;
        matchedItems = [];
        reasoning = 'لا توجد مطابقة قوية بدرجة كافية';
      }
    } else {
      // Both below minimum threshold
      type = 'other';
      confidence = 0;
      matchedItems = [];
      reasoning = 'لا توجد مطابقة قوية بدرجة كافية';
    }
  }
  // No matches - use keyword-based classification
  else {
    const classification = classifyByKeywords(text);
    type = classification.type;
    confidence = classification.confidence;
    reasoning = 'تصنيف بناءً على الأنماط العامة';
  }
  
  return {
    type,
    confidence: Math.round(confidence * 100) / 100, // Round to 2 decimals
    matchedItems,
    originalText: text,
    reasoning: reasoning || '',
    keyPhrases: extractKeyPhrases(text)
  };
}

/**
 * Calculate match score based on keyword matches and context
 * Improved scoring system with better confidence calculation
 */
function calculateMatchScore(text, lowerText, keywords, excludeKeywords, item = null) {
  let score = 0;
  let matchedKeywords = 0;
  const matchedKeywordList = [];
  
  // Check exclusion keywords first - STRICT exclusion
  if (excludeKeywords && excludeKeywords.length > 0) {
    const hasExclusion = excludeKeywords.some(exclude => 
      lowerText.includes(exclude.toLowerCase())
    );
    if (hasExclusion) {
      return 0; // Excluded
    }
  }
  
  // Context-based exclusion checks (hard-coded for problematic cases)
  if (item) {
    // Exclusion for "safe" when context is "safely" (adverb)
    if (item.id === 'safe_deposit' && lowerText.includes('safely') && !lowerText.includes('safe') && !lowerText.includes('deposit')) {
      return 0;
    }
    
    // Exclusion for "sign" when context is about signing documents, not signage
    if (item.id === 'signage_installation' && (lowerText.includes('sign document') || lowerText.includes('signature'))) {
      return 0;
    }
    
    // Exclusion for "cleaning" when it's "cleaning the toilet" (not carpet cleaning)
    if (item.id === 'carpet_cleaning' && lowerText.includes('cleaning the toilet') && !lowerText.includes('carpet') && !lowerText.includes('rug')) {
      return 0;
    }
    
    // Exclusion for "cover" when it's "toilet seat cover" (not bed sheets)
    if (item.id === 'bed_sheets' && lowerText.includes('toilet seat') && lowerText.includes('cover')) {
      return 0;
    }
    
    // Exclusion for "phone" when it's "phone numbers" (not phone device)
    if (item.id === 'phone' && (lowerText.includes('phone number') || lowerText.includes('phone numbers')) && 
        !lowerText.includes('device') && !lowerText.includes('telephone') && !lowerText.includes('landline')) {
      return 0;
    }
    
    // Exclusion for "sign" when context is work/break rooms (not signage)
    if (item.id === 'signage_installation' && (lowerText.includes('work room') || lowerText.includes('break room') || 
        lowerText.includes('designated work')) && !lowerText.includes('building name') && !lowerText.includes('exterior')) {
      return 0;
    }
  }
  
  // Prioritize longer, more specific keywords first
  const sortedKeywords = [...keywords].sort((a, b) => b.length - a.length);
  
  // Count keyword matches with better weighting
  sortedKeywords.forEach(keyword => {
    const keywordLower = keyword.toLowerCase();
    
    // Check for exact word match (better) vs substring match
    const exactMatch = new RegExp(`\\b${keywordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lowerText);
    const substringMatch = lowerText.includes(keywordLower);
    
    if (exactMatch || substringMatch) {
      matchedKeywords++;
      matchedKeywordList.push(keyword);
      
      // Better scoring based on match type and keyword importance
      let keywordScore = 0;
      
      if (exactMatch) {
        // Exact word match is much better
        keywordScore = 0.25;
      } else {
        // Substring match is less certain
        keywordScore = 0.15;
      }
      
      // Boost for longer, more specific keywords
      if (keyword.length > 8) {
        keywordScore *= 1.5; // More specific keywords get higher weight
      } else if (keyword.length > 5) {
        keywordScore *= 1.2;
      }
      
      // Boost for multi-word keywords (phrases)
      if (keyword.includes(' ') || keyword.includes('_')) {
        keywordScore *= 1.4; // Phrase matches are very specific
      }
      
      score += keywordScore;
    }
  });
  
  // Base score calculation - normalize by number of keywords
  const totalKeywords = keywords.length;
  const matchRatio = matchedKeywords / totalKeywords;
  
  // Only accept if at least one keyword matches
  if (matchedKeywords === 0) {
    return 0;
  }
  
  // Base score should reflect how many keywords matched
  // Single keyword match = lower confidence
  if (matchedKeywords === 1) {
    // Single match: check if it's a strong keyword
    const matchedKw = matchedKeywordList[0];
    const isStrongMatch = matchedKw.length > 8 || matchedKw.includes(' ') || matchedKw.includes('_');
    
    if (isStrongMatch) {
      score = 0.65; // Strong single keyword
    } else {
      score = 0.45; // Weak single keyword - needs more context
    }
  } else {
    // Multiple matches - much higher confidence
    // Calculate based on ratio of matches
    if (matchRatio >= 0.7) {
      score = 0.9; // Most keywords matched
    } else if (matchRatio >= 0.5) {
      score = 0.75; // Half keywords matched
    } else {
      score = 0.6; // Some keywords matched
    }
    
    // Bonus for multiple exact matches
    score += (matchedKeywords - 1) * 0.1;
  }
  
  // Penalty for very short text (might be noise)
  if (text.length < 30) {
    score *= 0.9;
  }
  
  // Bonus for exact phrase matches in keywords
  const phraseKeywords = keywords.filter(kw => kw.includes(' ') && kw.length > 8);
  const matchedPhrases = phraseKeywords.filter(kw => lowerText.includes(kw.toLowerCase()));
  if (matchedPhrases.length > 0) {
    score = Math.min(0.95, score + 0.15); // Strong phrase match boost
  }
  
  return Math.min(score, 0.95); // Cap at 95%
}

/**
 * Classify by keywords when no exact match found
 */
function classifyByKeywords(text) {
  const lower = text.toLowerCase();
  
  // Service indicators
  const serviceKeywords = [
    // Arabic
    'تنظيف', 'صيانة', 'تدريب', 'تشغيل', 'إدارة', 'عمليات', 'عاملين', 'موظفين',
    'طاقم', 'استقبال', 'غسيل', 'كي', 'عاملة', 'حارس', 'حراس',
    // English
    'service', 'training', 'maintenance', 'cleaning', 'staff', 'employees',
    'management', 'operation', 'reception', 'security', 'guard', 'housekeeping'
  ];
  
  // Product indicators
  const productKeywords = [
    // Arabic
    'شراء', 'شراءها', 'شراءهم', 'توفير', 'توفيرها', 'جهاز', 'أجهزة',
    'أداة', 'أدوات', 'قطع', 'منتج', 'منتجات', 'معدات', 'مواد',
    // English
    'buy', 'purchase', 'provide', 'install', 'equipment', 'device', 'devices',
    'product', 'products', 'item', 'items', 'supply', 'materials', 'units'
  ];
  
  let serviceScore = 0;
  let productScore = 0;
  
  serviceKeywords.forEach(keyword => {
    if (lower.includes(keyword)) serviceScore++;
  });
  
  productKeywords.forEach(keyword => {
    if (lower.includes(keyword)) productScore++;
  });
  
  if (serviceScore > productScore) {
    return { type: 'service', confidence: 0.3 };
  } else if (productScore > serviceScore) {
    return { type: 'product', confidence: 0.3 };
  } else {
    return { type: 'other', confidence: 0.1 };
  }
}

/**
 * Classify multiple recommendations
 */
export function classifyRecommendations(recommendations) {
  return recommendations.map(rec => {
    const classification = classifyRecommendation(rec.originalText);
    return {
      ...rec,
      type: classification.type,
      confidence: classification.confidence,
      matchedItems: classification.matchedItems
    };
  });
}

/**
 * Get summary statistics
 */
export function getClassificationSummary(classifications) {
  const products = classifications.filter(c => c.type === 'product');
  const services = classifications.filter(c => c.type === 'service');
  const others = classifications.filter(c => c.type === 'other');
  
  return {
    total: classifications.length,
    products: products.length,
    services: services.length,
    others: others.length,
    productRecommendations: products,
    serviceRecommendations: services
  };
}

/**
 * Match keywords with context awareness
 * Checks for positive keywords and excludes matches if negative keywords are present
 */
function matchWithContext(text, lowerText, keywords, excludeKeywords) {
  // Check if any positive keyword matches
  const hasMatch = keywords.some(keyword => {
    const keywordLower = keyword.toLowerCase();
    
    // Simple substring match
    if (lowerText.includes(keywordLower)) {
      // If exclusion keywords exist, check them
      if (excludeKeywords && excludeKeywords.length > 0) {
        const hasExclusion = excludeKeywords.some(exclude => 
          lowerText.includes(exclude.toLowerCase())
        );
        
        // If exclusion found, this match is invalid
        if (hasExclusion) {
          return false;
        }
      }
      
      // Additional context checks for specific problematic keywords
      if (keywordLower === 'control') {
        // "control" should be "pest control" or "pest" related, not "control switch"
        if (lowerText.includes('switch') || lowerText.includes('button') || 
            lowerText.includes('panel') || lowerText.includes('lighting')) {
          return false; // Not pest control
        }
        // Should have pest-related context
        if (!lowerText.includes('pest') && !lowerText.includes('حشرات') && 
            !lowerText.includes('مكافحة')) {
          return false;
        }
      }
      
      if (keywordLower === 'cap') {
        // "cap" should be "shower cap" or "hair cap", not "capsule"
        if (lowerText.includes('capsule') || lowerText.includes('machine') || 
            lowerText.includes('coffee maker')) {
          return false; // Not a hair cap
        }
        // Should have shower/bath/hair context
        if (!lowerText.includes('shower') && !lowerText.includes('bath') && 
            !lowerText.includes('hair') && !lowerText.includes('shampoo')) {
          return false;
        }
      }
      
      if (keywordLower === 'sign' || keywordLower === 'لوحة') {
        // "sign" in parking context should check for building/signboard context
        if (lowerText.includes('parking') && !lowerText.includes('signboard') && 
            !lowerText.includes('building') && !lowerText.includes('name')) {
          // Parking signs are usually regulatory, not business signage
          // Check if it's about accessibility signs specifically
          if (!lowerText.includes('accessibility') && !lowerText.includes('special needs')) {
            return false;
          }
        }
      }
      
      if (keywordLower === 'bed') {
        // "bed" should be about mattress/bed itself, not just "next to bed"
        if (lowerText.includes('mattress') || lowerText.includes('مرتبة')) {
          return true; // This is definitely about mattress
        }
        // If just "bed" without mattress context, be more strict
        if (lowerText.includes('next to the bed') || lowerText.includes('beside the bed') ||
            lowerText.includes('near the bed')) {
          // These are spatial references, not about the bed itself
          return false;
        }
        // Check for bed-related context (bed size, bed comfort, etc.)
        if (lowerText.includes('bed') && 
            (lowerText.includes('size') || lowerText.includes('comfort') || 
             lowerText.includes('sleeping') || lowerText.includes('room'))) {
          return true;
        }
      }
      
      if (keywordLower === 'shampoo') {
        // "shampoo" should be in bathroom context
        if (lowerText.includes('shower') || lowerText.includes('bathroom') || 
            lowerText.includes('bath') || lowerText.includes('حمام')) {
          return true;
        }
        return false;
      }
      
      return true; // Match found and passed all checks
    }
    
    return false;
  });
  
  return hasMatch;
}

export default classifyRecommendation;

