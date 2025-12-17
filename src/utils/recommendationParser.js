/**
 * Recommendation Parser
 * استخراج التوصيات من النصوص (PDF/Text)
 */

/**
 * Parse text and extract recommendations
 * @param {string} content - Text content from file
 * @returns {Array} - Array of recommendation objects
 */
export function parseRecommendations(content) {
  const lines = content.split('\n').filter(line => line.trim());
  const recommendations = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines or very short lines
    if (line.length < 10) continue;
    
    // Check if this line contains a recommendation
    const isRecommendation = checkIfRecommendation(line);
    
    if (isRecommendation) {
      // Extract context from previous line if available
      let context = '';
      if (i > 0 && lines[i - 1].trim().length > 10) {
        context = lines[i - 1].trim();
      }
      
      recommendations.push({
        id: recommendations.length + 1,
        originalText: line,
        context: context,
        type: null // Will be filled by classifier
      });
    }
  }
  
  return recommendations;
}

/**
 * Check if a line contains a recommendation
 */
function checkIfRecommendation(line) {
  const lower = line.toLowerCase();
  
  // Arabic indicators
  const arabicPatterns = [
    'يجب',
    'ينبغي',
    'يُرجى',
    'لازم',
    'ضروري',
    'يُنصح',
    'يُفضل',
    'يُطلب'
  ];
  
  // English indicators
  const englishPatterns = [
    'should',
    'must',
    'need to',
    'required to',
    'expected to',
    'recommended',
    'needed',
    'there should',
    'there must',
    'it should',
    'he should',
    'she should'
  ];
  
  // Check for Arabic patterns
  const hasArabicPattern = arabicPatterns.some(pattern => line.includes(pattern));
  
  // Check for English patterns
  const hasEnglishPattern = englishPatterns.some(pattern => lower.includes(pattern));
  
  return hasArabicPattern || hasEnglishPattern;
}

/**
 * Parse numbered recommendations format
 * Format: "1\tQuestion text here"
 */
export function parseNumberedRecommendations(content) {
  const lines = content.split('\n');
  const recommendations = [];
  
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    
    // Look for lines starting with a number
    const match = trimmed.match(/^(\d+)[\t\s]+(.+)/);
    
    if (match && trimmed.length > 10) {
      recommendations.push({
        id: parseInt(match[1]),
        originalText: match[2],
        context: '',
        type: null
      });
    }
  });
  
  return recommendations;
}

/**
 * Detect language of text
 */
export function detectLanguage(text) {
  const arabicRegex = /[\u0600-\u06FF]/;
  const englishRegex = /[a-zA-Z]/;
  
  const arabicMatches = (text.match(arabicRegex) || []).length;
  const englishMatches = (text.match(englishRegex) || []).length;
  
  return arabicMatches > englishMatches ? 'ar' : 'en';
}

export default parseRecommendations;

