/**
 * Sentence-Level Context Matcher
 * نظام مطابقة سياقية يستخدم الجمل الكاملة والأقسام بدلاً من الكلمات المفردة
 */

// Full sentence patterns for product matching
const SENTENCE_PATTERNS = {
  // Wastebasket patterns
  'wastebasket': [
    {
      pattern: /foot-operated|pedal-operated|wastebasket|waste basket|سلة نفايات|قدم|بدال/i,
      productId: 'wastebasket_pedal',
      confidence: 0.95,
      reason: 'مطابقة كاملة: سلة نفايات تشغيل بالقدم'
    }
  ],
  
  // Toilet brush patterns
  'toilet_brush': [
    {
      pattern: /special brush.*bathroom.*cleaning.*toilet|brush.*bathroom.*toilet|فرشاة.*حمام.*مرحاض/i,
      productId: 'toilet_brush',
      confidence: 0.95,
      reason: 'مطابقة كاملة: فرشاة خاصة لتنظيف المرحاض'
    }
  ],
  
  // Hand bidet patterns
  'hand_bidet': [
    {
      pattern: /hand\s*bidet.*toilet|bidet.*each.*toilet|شطاف.*المرحاض/i,
      productId: 'bidet',
      confidence: 0.95,
      reason: 'مطابقة كاملة: شطاف في الحمام'
    }
  ],
  
  // Towels patterns
  'towels': [
    {
      pattern: /towel.*appropriate.*accommodation capacity|number of towels.*guest|مناشف.*عدد.*نزيل|منشفة.*يد|منشفة.*حمام/i,
      productId: 'hotel_towels',
      confidence: 0.90,
      reason: 'مطابقة كاملة: مناشف فندقية'
    }
  ],
  
  // Toilet paper patterns
  'toilet_paper': [
    {
      pattern: /at least.*rolls.*toilet paper|toilet paper.*bathroom|ورق تواليت|مناديل حمام/i,
      productId: 'toilet_paper',
      confidence: 0.95,
      reason: 'مطابقة كاملة: ورق تواليت'
    }
  ],
  
  // Shampoo patterns
  'shampoo': [
    {
      pattern: /shampoo.*provided.*unit|body care.*shampoo|شامبو.*وحدة|شامبو.*حمام/i,
      productId: 'shampoo_amenities',
      confidence: 0.90,
      reason: 'مطابقة كاملة: شامبو للحمامات'
    }
  ],
  
  // Soap patterns
  'soap': [
    {
      pattern: /soap.*provided.*unit|hand soap|personal hygiene.*soap|صابون.*يد|صابون.*حجم مناسب/i,
      productId: 'hand_soap',
      confidence: 0.90,
      reason: 'مطابقة كاملة: صابون اليدين'
    }
  ],
  
  // Body lotion patterns
  'body_lotion': [
    {
      pattern: /body lotion|lotion.*individually recyclable|كريم جسم|كريم مرطب/i,
      productId: 'body_lotion',
      confidence: 0.90,
      reason: 'مطابقة كاملة: كريم الجسم'
    }
  ],
  
  // Facial tissues patterns
  'facial_tissues': [
    {
      pattern: /facial tissues|soft facial tissues|available.*unit|مناديل وجه|مناديل ورقية/i,
      productId: 'facial_tissues',
      confidence: 0.90,
      reason: 'مطابقة كاملة: مناديل ورقية للوجه'
    }
  ],
  
  // Mattress patterns
  'mattress': [
    {
      pattern: /mattress.*thickness.*13 cm|mattress.*thickness.*18 cm|modern.*defect-free mattress|مرتبة.*سمك|مرتبة.*سم/i,
      productId: 'mattress',
      confidence: 0.95,
      reason: 'مطابقة كاملة: مرتبة بمواصفات محددة'
    }
  ],
  
  // Pillow patterns
  'pillow': [
    {
      pattern: /pillow.*guest.*cover.*protector|at least.*pillow.*guest|وسادة.*نزيل|مخدة.*غطاء/i,
      productId: 'pillow_case',
      confidence: 0.90,
      reason: 'مطابقة كاملة: وسائد للضيوف'
    }
  ],
  
  // Bed sheets patterns
  'bed_sheets': [
    {
      pattern: /mattress.*protected.*insulating cover|covers.*entire mattress|شرشف|مفارش|bed sheet/i,
      productId: 'bed_sheets',
      confidence: 0.90,
      reason: 'مطابقة كاملة: شراشف المفارش'
    }
  ],
  
  // Water bottles patterns
  'water_bottles': [
    {
      pattern: /330ml.*bottle.*water.*room|bottled water.*daily|مياه معبأة.*مل.*يومي/i,
      productId: 'bottled_water',
      confidence: 0.95,
      reason: 'مطابقة كاملة: مياه معبأة'
    }
  ],
  
  // Coffee maker patterns
  'coffee_maker': [
    {
      pattern: /coffee maker|capsule machine.*room|fresh coffee maker|ماكينة قهوة/i,
      productId: 'coffee_maker',
      confidence: 0.90,
      reason: 'مطابقة كاملة: ماكينة قهوة'
    }
  ],
  
  // TV patterns
  'tv': [
    {
      pattern: /TV.*suitable.*living room|television.*unit|≥40 inches|40 بوصة|تلفاز.*وحدة/i,
      productId: 'tv',
      confidence: 0.90,
      reason: 'مطابقة كاملة: أجهزة تلفاز'
    }
  ],
  
  // Mirror patterns
  'mirror': [
    {
      pattern: /mirror.*bathroom|magnifying.*mirror|vanity mirror|مرآة.*حمام|مرايا/i,
      productId: 'mirror',
      confidence: 0.90,
      reason: 'مطابقة كاملة: مرايا للغرف'
    }
  ],
  
  // Wardrobe patterns
  'wardrobe': [
    {
      pattern: /wardrobe.*hanging.*clothes|suitable size.*number.*beds|خزانة.*ملابس|خزائن/i,
      productId: 'wardrobe',
      confidence: 0.90,
      reason: 'مطابقة كاملة: خزائن ملابس'
    }
  ],
  
  // Safe patterns
  'safe': [
    {
      pattern: /safe.*deposit box.*room|safety deposit.*instructions|خزنة.*أمان|خزنات/i,
      productId: 'safe',
      confidence: 0.95,
      reason: 'مطابقة كاملة: خزنات الأمان'
    }
  ],
  
  // Iron patterns
  'iron': [
    {
      pattern: /iron.*ironing board.*available|iron.*board.*request|مكواة.*طاولة.*كي/i,
      productId: 'iron',
      confidence: 0.90,
      reason: 'مطابقة كاملة: مكواة وطاولة كي'
    }
  ],
  
  // Cups patterns
  'cups': [
    {
      pattern: /sufficient.*cups.*glassware.*guests|cups.*number.*guests|أكواب.*عدد/i,
      productId: 'cups',
      confidence: 0.85,
      reason: 'مطابقة كاملة: أكواب وكؤوس'
    }
  ]
};

/**
 * Match full sentence against product patterns
 * @param {string} sentence - Full sentence from recommendation
 * @returns {Array} - Array of matched products with scores
 */
export function matchSentenceToProducts(sentence) {
  const matches = [];
  const lowerSentence = sentence.toLowerCase();
  
  // Try each pattern category
  Object.entries(SENTENCE_PATTERNS).forEach(([category, patterns]) => {
    patterns.forEach(patternRule => {
      if (patternRule.pattern.test(sentence)) {
        matches.push({
          productId: patternRule.productId,
          category: category,
          confidence: patternRule.confidence,
          reason: patternRule.reason,
          matchedPattern: patternRule.pattern.toString(),
          matchType: 'full_sentence'
        });
      }
    });
  });
  
  return matches;
}

/**
 * Find best product match using sentence-level analysis
 * @param {string} sentence - Full sentence
 * @returns {Object|null} - Best match or null
 */
export function findBestProductMatch(sentence) {
  const matches = matchSentenceToProducts(sentence);
  
  if (matches.length === 0) {
    return null;
  }
  
  // Return highest confidence match
  matches.sort((a, b) => b.confidence - a.confidence);
  return matches[0];
}

/**
 * Extract semantic context from sentence
 * @param {string} sentence - Full sentence
 * @returns {Object} - Context object
 */
export function extractSentenceContext(sentence) {
  const context = {
    location: null,
    action: null,
    object: null,
    specifications: [],
    quantity: null
  };
  
  const lower = sentence.toLowerCase();
  
  // Extract location
  const locationPatterns = [
    /in the (bathroom|room|unit|kitchen|lobby|reception)/i,
    /بجانب|في|داخل|خارج/i
  ];
  
  locationPatterns.forEach(pattern => {
    const match = sentence.match(pattern);
    if (match) {
      context.location = match[1] || match[0];
    }
  });
  
  // Extract specifications (dimensions, sizes, etc.)
  const specPatterns = [
    /(\d+)\s*(cm|سم|m²|م²|ml|مل|inches|بوصة)/gi,
    /at least|minimum|maximum|أقل|أكثر|على الأقل/gi
  ];
  
  let specMatch;
  while ((specMatch = specPatterns[0].exec(sentence)) !== null) {
    context.specifications.push({
      value: specMatch[1],
      unit: specMatch[2]
    });
  }
  
  return context;
}

// Full sentence patterns for SERVICE matching based on actual recommendation context
const SERVICE_PATTERNS = {
  // Facade cleaning patterns
  'facade_cleaning': [
    {
      pattern: /facade.*hotel apartment.*clean.*free.*visible defects|facade.*building.*clean.*maintenance.*cleaning records|واجهة.*المبنى.*نظيفة|تنظيف.*واجهة/i,
      serviceId: 'facade_cleaning',
      confidence: 0.95,
      reason: 'مطابقة كاملة: تنظيف الواجهات الخارجية للمبنى'
    }
  ],
  
  // Laundry service patterns
  'laundry_service': [
    {
      pattern: /laundry.*ironing service.*clothes.*received.*9 am|ironing service.*clothes.*returned.*one hour|غسيل.*كوي.*ملابس|خدمة غسيل/i,
      serviceId: 'laundry_service',
      confidence: 0.95,
      reason: 'مطابقة كاملة: خدمات الغسيل والكوي'
    }
  ],
  
  // Room cleaning service patterns
  'room_service': [
    {
      pattern: /storage room.*designated.*cleaning materials.*bed linens|separate storage room.*cleaning|غرفة تخزين.*مواد تنظيف|نظافة.*غرف/i,
      serviceId: 'room_service',
      confidence: 0.90,
      reason: 'مطابقة كاملة: خدمة النظافة اليومية للغرف'
    }
  ],
  
  // Parking maintenance patterns
  'parking_maintenance': [
    {
      pattern: /parking spaces.*covering.*80%|parking spaces.*special needs.*designed.*standards|parking.*accessibility|مواقف.*سيارات|موقف.*سعة/i,
      serviceId: 'parking_maintenance',
      confidence: 0.90,
      reason: 'مطابقة كاملة: صيانة مواقف السيارات'
    }
  ],
  
  // Reception training patterns
  'reception_training': [
    {
      pattern: /reception area.*counter.*serving.*special needs|reception.*guests.*special needs|استقبال.*نزلاء.*احتياجات|تدريب.*استقبال/i,
      serviceId: 'reception_training',
      confidence: 0.90,
      reason: 'مطابقة كاملة: تدريب طاقم الاستقبال'
    }
  ],
  
  // Signage installation patterns
  'signage_installation': [
    {
      pattern: /clear sign.*exterior.*building.*name.*hotel apartments.*Arabic.*English.*illuminated|sign.*prominent location.*exterior|لوحة.*اسم.*المبنى|لوحة.*عربية.*إنجليزية/i,
      serviceId: 'signage_installation',
      confidence: 0.95,
      reason: 'مطابقة كاملة: تركيب لوحات إعلانية للمبنى'
    }
  ],
  
  // CCTV installation patterns
  'cctv_installation': [
    {
      pattern: /peephole.*camera.*entrance door.*unit.*ensure security|peephole.*camera.*installed.*unit.*security|كاميرا.*باب.*وحدة.*أمن|مراقبة.*أمنية/i,
      serviceId: 'cctv_installation',
      confidence: 0.95,
      reason: 'مطابقة كاملة: تركيب كاميرات المراقبة'
    }
  ],
  
  // Accessibility improvements patterns
  'accessibility_improvements': [
    {
      pattern: /ramps.*designed.*standards.*specifications.*width.*120 cm|ramp.*slope.*6 degrees|accessible entrance.*special needs|منحدر.*إتاحة|كرسي.*معاقين/i,
      serviceId: 'accessibility_improvements',
      confidence: 0.95,
      reason: 'مطابقة كاملة: تحسينات الإتاحة لذوي الاحتياجات'
    }
  ],
  
  // Furniture installation patterns
  'furniture_installation': [
    {
      pattern: /allocation.*housing unit.*people.*disabilities|housing unit.*special needs|وحدة.*إسكان.*احتياجات|تركيب.*أثاث/i,
      serviceId: 'furniture_installation',
      confidence: 0.85,
      reason: 'مطابقة كاملة: تركيب الأثاث'
    },
    {
      pattern: /installation.*recommended.*meet.*needs.*families|separate additional toilet.*installation|تركيب.*مرحاض.*إضافي/i,
      serviceId: 'furniture_installation',
      confidence: 0.80,
      reason: 'مطابقة كاملة: تركيب وتجهيزات'
    }
  ],
  
  // WiFi/Internet setup patterns
  'wifi_setup': [
    {
      pattern: /area.*internet service.*public places|internet access.*public areas.*printer|WiFi.*business center|شبكة.*إنترنت.*أماكن.*عامة|واي فاي.*مرفق/i,
      serviceId: 'wifi_setup',
      confidence: 0.90,
      reason: 'مطابقة كاملة: إعداد شبكة الإنترنت'
    }
  ],
  
  // Compliance consulting patterns
  'compliance_consulting': [
    {
      pattern: /adjustments.*required.*achieve.*full compliance|Mustadam.*certification.*sustainability|ISO.*certification|امتثال.*شهادة|تراخيص.*شهادات/i,
      serviceId: 'compliance_consulting',
      confidence: 0.90,
      reason: 'مطابقة كاملة: خدمات استشارية للامتثال'
    }
  ],
  
  // Fire safety inspection patterns
  'fire_safety_inspection': [
    {
      pattern: /safety standards.*water equipment|fire safety.*review|emergency.*evacuation.*procedures|سلامة.*مياه|فحص.*أنظمة.*إطفاء/i,
      serviceId: 'fire_safety_inspection',
      confidence: 0.85,
      reason: 'مطابقة كاملة: فحص أنظمة السلامة من الحرائق'
    }
  ],
  
  // HVAC maintenance patterns
  'hvac_maintenance': [
    {
      pattern: /air conditioning systems.*public spaces|temperature.*20.*24.*Celsius|window air conditioners.*not.*used|تكييف.*أماكن.*عامة|درجة.*20.*24/i,
      serviceId: 'hvac_maintenance',
      confidence: 0.90,
      reason: 'مطابقة كاملة: صيانة أنظمة التكييف'
    }
  ]
};

/**
 * Match full sentence against service patterns
 * @param {string} sentence - Full sentence from recommendation
 * @returns {Array} - Array of matched services with scores
 */
export function matchSentenceToServices(sentence) {
  const matches = [];
  
  // Try each service pattern category
  Object.entries(SERVICE_PATTERNS).forEach(([category, patterns]) => {
    patterns.forEach(patternRule => {
      if (patternRule.pattern.test(sentence)) {
        matches.push({
          serviceId: patternRule.serviceId,
          category: category,
          confidence: patternRule.confidence,
          reason: patternRule.reason,
          matchedPattern: patternRule.pattern.toString(),
          matchType: 'full_sentence'
        });
      }
    });
  });
  
  return matches;
}

/**
 * Find best service match using sentence-level analysis
 * @param {string} sentence - Full sentence
 * @returns {Object|null} - Best match or null
 */
export function findBestServiceMatch(sentence) {
  const matches = matchSentenceToServices(sentence);
  
  if (matches.length === 0) {
    return null;
  }
  
  // Return highest confidence match
  matches.sort((a, b) => b.confidence - a.confidence);
  return matches[0];
}

export default {
  matchSentenceToProducts,
  findBestProductMatch,
  matchSentenceToServices,
  findBestServiceMatch,
  extractSentenceContext
};

