/**
 * Suggestion Generator
 * توليد قائمة التر上يات النهائية للعميل
 */

/**
 * Generate final suggestions for the client
 * @param {Object} classifiedData - The classified recommendations
 * @returns {Object} - Formatted suggestions report
 */
export function generateSuggestions(classifiedData) {
  const {
    productRecommendations,
    serviceRecommendations
  } = classifiedData;
  
  // Extract unique product suggestions
  const productSuggestions = extractUniqueItems(productRecommendations, 'product');
  
  // Extract unique service suggestions
  const serviceSuggestions = extractUniqueItems(serviceRecommendations, 'service');
  
  return {
    products: formatProductSuggestions(productSuggestions),
    services: formatServiceSuggestions(serviceSuggestions),
    summary: {
      totalProducts: productSuggestions.length,
      totalServices: serviceSuggestions.length,
      totalItems: productSuggestions.length + serviceSuggestions.length
    }
  };
}

/**
 * Extract unique items from recommendations
 */
function extractUniqueItems(recommendations, type) {
  const itemsMap = new Map();
  
  recommendations.forEach(rec => {
    if (rec.matchedItems && rec.matchedItems.length > 0) {
      rec.matchedItems.forEach(item => {
        if (!itemsMap.has(item.id)) {
          itemsMap.set(item.id, {
            id: item.id,
            name: item.name,
            description: item.description,
            category: item.category,
            frequency: item.frequency,
            count: 1,
            originalRecommendations: [{
              text: rec.originalText || rec.text || '',
              context: rec.context || '',
              reason: generateReason(rec.originalText || rec.text || '', item, rec),
              confidence: rec.confidence || 0.7,
              reasoning: rec.reasoning || ''
            }]
          });
        } else {
          const existing = itemsMap.get(item.id);
          existing.count++;
          existing.originalRecommendations.push({
            text: rec.originalText || rec.text || '',
            context: rec.context || '',
            reason: generateReason(rec.originalText || rec.text || '', item, rec),
            confidence: rec.confidence || 0.7,
            reasoning: rec.reasoning || ''
          });
        }
      });
    }
  });
  
  return Array.from(itemsMap.values());
}

/**
 * Generate a short reason for why this item was selected
 */
function generateReason(originalText, item, classificationData = null) {
  // Simply return a professional, non-literal translation of the recommendation text.
  // For the code, provide a placeholder for the translation process.
  // In production, you would replace this with a call to a translation library/service or domain knowledge rules.

  // Example: Use a mapping or professional paraphrasing here for demo.
  // Here we'll simulate the "professional translation" by just returning the text as-is,
  // but in real code, you'd integrate with actual translation logic:
  
  // Placeholder: Just returning the cleaned recommendation text.
  // You might want to plug in a translation module here.
  return professionalTranslate(originalText);
}

// Dummy translation function: replace with real translation logic or API
function professionalTranslate(text) {
  // Detect if input is Arabic (contains Arabic unicode codepoints)
  if (/[\u0600-\u06FF]/.test(text)) return text;
  // Very basic English → Arabic mapping (expand as desired)
  const phraseMap = [
    ['must', 'يجب'],
    ['should', 'ينبغي'],
    ['there should be', 'يجب أن يكون هناك'],
    ['provide', 'توفير'],
    ['required', 'مطلوب'],
    ['recommend', 'توصية'],
    ['modern', 'حديث'],
    ['bed', 'سرير'],
    ['mattress', 'مرتبة'],
    ['clean', 'نظيف'],
    ['with', 'مع'],
    ['no less than', 'لا يقل عن'],
    ['every', 'كل'],
    ['each', 'كل'],
    ['guest', 'ضيف'],
    ['unit', 'وحدة'],
    ['service', 'خدمة'],
    ['maintenance', 'صيانة'],
    ['apartment', 'شقة'],
    ['and', 'و'],
  ];
  let translated = text;
  phraseMap.forEach(([en, ar]) => {
    const pattern = new RegExp(`\\b${en}\\b`, 'gi');
    translated = translated.replace(pattern, ar);
  });
  return translated;
}

/**
 * Extract a relevant quote from the text that mentions the keyword
 */
function extractRelevantQuote(text, keyword) {  
  const sentences = text.split(/[.!?。]/);  
  const relevantSentence = sentences.find(s => 
    s.toLowerCase().includes(keyword.toLowerCase())
  );
  return relevantSentence ? relevantSentence.trim().substring(0, 100) : '';
} 
  
/**
 * Get requirement text from recommendation
 */
function getRequirementText(text) {
  const lower = text.toLowerCase();
  
  // Arabic patterns
  if (text.includes('يجب') || text.includes('ينبغي')) {
    return 'متطلب ضروري';
  }
  if (text.includes('يُفضل') || text.includes('من المستحسن')) {
    return 'توصية';
  }
  if (text.includes('مطلوب')) {
    return 'متطلب إلزامي';
  }
  
  // English patterns
  if (lower.includes('must') || lower.includes('required')) {
    return 'required item';
  }
  if (lower.includes('should') || lower.includes('recommended')) {
    return 'recommended item';
  }
  if (lower.includes('need')) {
    return 'needed item';
  }
  
  return 'element mentioned in report';
}

/**
 * Format product suggestions for display
 */
function formatProductSuggestions(items) {
  return items.map(item => ({
    id: item.id,
    name: item.name,
    description: item.description,
    category: item.category,
    count: item.count,
    recommendations: item.originalRecommendations,
    // Get primary source text (first recommendation)
    primaryText: item.originalRecommendations[0]?.text || '',
    primaryReason: item.originalRecommendations[0]?.reason || '',
    confidence: item.originalRecommendations[0]?.confidence || 0.7,
    reasoning: item.originalRecommendations[0]?.reasoning || ''
  }));
}

/**
 * Format service suggestions for display
 */
function formatServiceSuggestions(items) {
  return items.map(item => ({
    id: item.id,
    name: item.name,
    description: item.description,
    category: item.category,
    frequency: item.frequency || 'as_needed',
    count: item.count,
    recommendations: item.originalRecommendations,
    // Get primary source text (first recommendation)
    primaryText: item.originalRecommendations[0]?.text || '',
    primaryReason: item.originalRecommendations[0]?.reason || '',
    confidence: item.originalRecommendations[0]?.confidence || 0.7,
    reasoning: item.originalRecommendations[0]?.reasoning || ''
  }));
}

/**
 * Generate human-readable report
 */
export function generateTextReport(suggestions) {
  let report = '📋 التقرير النهائي\n';
  report += '='.repeat(50) + '\n\n';
  
  // Services section
  report += '🧰 الخدمات المقترحة:\n';
  report += '-'.repeat(50) + '\n';
  
  if (suggestions.services.length > 0) {
    suggestions.services.forEach((service, index) => {
      report += `${index + 1}. ${service.name}\n`;
      report += `   ${service.description}\n`;
      report += `   (ذُكرت في ${service.count} توصية)\n`;
      report += '\n';
    });
  } else {
    report += 'لا توجد خدمات مقترحة\n';
  }
  
  report += '\n';
  
  // Products section
  report += '🛍️ المنتجات المقترحة:\n';
  report += '-'.repeat(50) + '\n';
  
  if (suggestions.products.length > 0) {
    suggestions.products.forEach((product, index) => {
      report += `${index + 1}. ${product.name}\n`;
      report += `   ${product.description}\n`;
      report += `   (ذُكرت في ${product.count} توصية)\n`;
      report += '\n';
    });
  } else {
    report += 'لا توجد منتجات مقترحة\n';
  }
  
  report += '\n';
  report += `📊 الملخص:\n`;
  report += `   - إجمالي الخدمات: ${suggestions.summary.totalServices}\n`;
  report += `   - إجمالي المنتجات: ${suggestions.summary.totalProducts}\n`;
  report += `   - المجموع: ${suggestions.summary.totalItems}\n`;
  
  return report;
}

/**
 * Export suggestions to JSON format
 */
export function exportToJSON(suggestions) {
  return JSON.stringify(suggestions, null, 2);
}

export default generateSuggestions;

