"""
Intelligent Text Analysis Service
Extracts keywords, detects languages, and identifies recommendations
Uses pattern matching and NLP techniques
"""
import logging
import re
from typing import Dict, List, Set
import asyncio

logger = logging.getLogger(__name__)

class TextAnalyzer:
    """
    Advanced text analyzer for recommendation extraction
    Handles Arabic and English text with intelligent pattern matching
    """
    
    def __init__(self):
        # Arabic keywords for recommendations
        self.arabic_keywords = {
            'يجب': ['يجب', 'ينبغي', 'يُطلب', 'مطلوب'],
            'recommendation': ['يجب توفير', 'ينبغي أن يكون', 'يُفضل', 'من المستحسن'],
            'requirement': ['مطلوب', 'ضروري', 'إلزامي', 'واجب'],
            'should': ['يجب أن', 'يُفضل أن', 'من الأفضل'],
            'must': ['يجب أن يكون', 'يُشترط', 'إلزامي']
        }
        
        # English keywords for recommendations
        self.english_keywords = {
            'should': ['should', 'must', 'need to', 'required to', 'ought to'],
            'recommendation': ['recommended', 'suggested', 'advisable', 'preferred'],
            'requirement': ['required', 'mandatory', 'necessary', 'essential'],
            'he_should': ['He should', 'There should', 'There must', 'There needs to be']
        }
        
        # Common recommendation patterns
        self.recommendation_patterns = [
            # Arabic patterns
            r'يجب\s+(?:أن\s+)?(?:يكون|توفر|توفير|وجود)\s+.*',
            r'ينبغي\s+(?:أن\s+)?(?:يكون|توفر|توفير)\s+.*',
            r'He should\s+.*',
            r'There should\s+(?:be\s+)?.*',
            r'There must\s+(?:be\s+)?.*',
            r'There needs to be\s+.*',
            r'\d+\s+.*should.*',
            r'\d+\s+.*must.*',
            r'\d+\s+.*يجب.*',
        ]
    
    async def extract_keywords(self, text: str) -> List[Dict]:
        """
        Extract important keywords from text
        
        Args:
            text: Input text to analyze
            
        Returns:
            List of keywords with context
        """
        keywords = []
        
        # Find Arabic keywords
        for category, words in self.arabic_keywords.items():
            for word in words:
                matches = re.finditer(
                    rf'\b{re.escape(word)}\b',
                    text,
                    re.IGNORECASE | re.UNICODE
                )
                for match in matches:
                    start = max(0, match.start() - 50)
                    end = min(len(text), match.end() + 50)
                    context = text[start:end].strip()
                    
                    keywords.append({
                        'keyword': word,
                        'category': category,
                        'language': 'arabic',
                        'context': context
                    })
        
        # Find English keywords
        for category, words in self.english_keywords.items():
            for word in words:
                matches = re.finditer(
                    rf'\b{re.escape(word)}\b',
                    text,
                    re.IGNORECASE
                )
                for match in matches:
                    start = max(0, match.start() - 50)
                    end = min(len(text), match.end() + 50)
                    context = text[start:end].strip()
                    
                    keywords.append({
                        'keyword': word,
                        'category': category,
                        'language': 'english',
                        'context': context
                    })
        
        return keywords
    
    async def detect_languages(self, text: str) -> List[Dict]:
        """
        Detect languages present in text
        
        Args:
            text: Input text
            
        Returns:
            List of detected languages with confidence
        """
        languages = []
        
        # Detect Arabic
        arabic_pattern = r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+'
        arabic_matches = len(re.findall(arabic_pattern, text))
        if arabic_matches > 0:
            total_chars = len(re.findall(r'[a-zA-Z\u0600-\u06FF]', text))
            if total_chars > 0:
                arabic_ratio = arabic_matches / total_chars
                languages.append({
                    'language': 'arabic',
                    'confidence': min(arabic_ratio, 1.0),
                    'sample': re.findall(arabic_pattern, text)[:3]
                })
        
        # Detect English
        english_pattern = r'[a-zA-Z]+'
        english_matches = len(re.findall(english_pattern, text))
        if english_matches > 0:
            total_chars = len(re.findall(r'[a-zA-Z\u0600-\u06FF]', text))
            if total_chars > 0:
                english_ratio = english_matches / total_chars
                languages.append({
                    'language': 'english',
                    'confidence': min(english_ratio, 1.0),
                    'sample': re.findall(english_pattern, text)[:3]
                })
        
        return languages
    
    async def extract_recommendations(self, text: str) -> List[Dict]:
        """
        Extract recommendations from text using pattern matching
        
        Args:
            text: Input text containing recommendations
            
        Returns:
            List of extracted recommendations with metadata
        """
        recommendations = []
        
        # Split text into lines for processing
        lines = text.split('\n')
        
        current_item = None
        current_number = None
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            # Look for numbered items (1, 2, 3...)
            number_match = re.match(r'^(\d+)[\.\)]\s*(.+)$', line)
            if number_match:
                if current_item:
                    recommendations.append(current_item)
                
                current_number = number_match.group(1)
                current_item = {
                    'number': current_number,
                    'question': number_match.group(2),
                    'recommendation': '',
                    'language': 'mixed'
                }
                continue
            
            # Look for "He should" or "يجب" patterns
            for pattern in self.recommendation_patterns:
                match = re.search(pattern, line, re.IGNORECASE | re.UNICODE)
                if match:
                    if current_item:
                        current_item['recommendation'] = line
                    else:
                        # Standalone recommendation
                        recommendations.append({
                            'number': None,
                            'question': '',
                            'recommendation': line,
                            'language': self._detect_line_language(line)
                        })
                    break
            
            # If we have a current item and this line looks like a recommendation
            if current_item and not current_item['recommendation']:
                # Check if line contains recommendation keywords
                if any(keyword in line for keyword in ['should', 'must', 'يجب', 'ينبغي']):
                    current_item['recommendation'] = line
                    current_item['language'] = self._detect_line_language(line)
        
        # Add last item if exists
        if current_item:
            recommendations.append(current_item)
        
        # Also try to extract standalone recommendations
        for pattern in self.recommendation_patterns:
            matches = re.finditer(pattern, text, re.MULTILINE | re.IGNORECASE | re.UNICODE)
            for match in matches:
                rec_text = match.group(0).strip()
                
                # Check if already included
                already_included = any(
                    rec.get('recommendation', '').strip() == rec_text
                    for rec in recommendations
                )
                
                if not already_included:
                    recommendations.append({
                        'number': None,
                        'question': '',
                        'recommendation': rec_text,
                        'language': self._detect_line_language(rec_text)
                    })
        
        return recommendations
    
    def _detect_line_language(self, text: str) -> str:
        """Detect if line is Arabic, English, or mixed"""
        arabic_chars = len(re.findall(r'[\u0600-\u06FF]', text))
        english_chars = len(re.findall(r'[a-zA-Z]', text))
        
        total = arabic_chars + english_chars
        if total == 0:
            return 'unknown'
        
        arabic_ratio = arabic_chars / total
        if arabic_ratio > 0.7:
            return 'arabic'
        elif arabic_ratio < 0.3:
            return 'english'
        else:
            return 'mixed'

