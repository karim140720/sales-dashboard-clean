/**
 * Product Inventory Mapper
 * Maps generic product IDs from analysis to actual inventory products with images and names
 */

// Mapping from generic product IDs to inventory product keywords/patterns
const PRODUCT_ID_TO_INVENTORY_MAPPING = {
  // Shampoo
  'shampoo': {
    keywords: ['shampoo', 'شامبو', 'Shampoo'],
    priority: ['20ml', '30ml']
  },
  'shampoo_amenities': {
    keywords: ['shampoo', 'شامبو', 'Shampoo'],
    priority: ['20ml', '30ml']
  },
  
  // Shower Gel
  'shower_gel': {
    keywords: ['shower gel', 'جل استحمام', 'جيل الاستحمام'],
    priority: ['20ml', '30ml']
  },
  
  // Body Lotion
  'body_lotion': {
    keywords: ['body lotion', 'كريم جسم', 'مرطب', 'lotion'],
    priority: ['20ml', '30ml']
  },
  
  // Soap
  'soap': {
    keywords: ['soap', 'صابون', 'صابون يد', 'hand soap'],
    priority: ['20g', '360 مل']
  },
  'hand_soap': {
    keywords: ['hand soap', 'صابون يد', 'صابون اليدين'],
    priority: ['20g', '360 مل']
  },
  
  // Toilet Paper
  'toilet_paper': {
    keywords: ['toilet paper', 'ورق تواليت', 'toilet tissue', 'مناديل رول حمام'],
    priority: ['260', '430', 'قطعة']
  },
  
  // Paper Towels
  'paper_towels': {
    keywords: ['paper towels', 'مناديل ورق', 'tissue', 'napkins', 'roll'],
    priority: ['متر', 'رول']
  },
  
  // Facial Tissues
  'facial_tissues': {
    keywords: ['facial tissue', 'مناديل وجه', 'منديل', 'tissue paper'],
    priority: ['وجه', 'facial']
  },
  
  // Bottled Water
  'bottled_water': {
    keywords: ['water', 'مياه', 'ava', 'ايفال', 'اوسكا', 'Ival', 'Oska'],
    priority: ['200', '330', '500', '600', 'مل', 'لتر']
  },
  
  // Coffee
  'coffee': {
    keywords: ['coffee', 'قهوة'],
    priority: []
  },
  'coffee_maker': {
    keywords: ['coffee maker', 'ماكينة قهوة', 'capsule'],
    priority: []
  },
  
  // Cleaning Products
  'bleach_detergent': {
    keywords: ['bleach', 'كلور', 'chlorine', 'Candorax', 'كاندوراكس'],
    priority: ['كلور', 'bleach']
  },
  'floor_cleaner': {
    keywords: ['floor', 'أرضيات', 'مطهر', 'disinfectant', 'Candorax'],
    priority: ['أرضيات', 'floor']
  },
  'glass_cleaner': {
    keywords: ['glass', 'زجاج', 'ملمع', 'Candorax'],
    priority: ['زجاج', 'glass']
  },
  'dish_soap': {
    keywords: ['dish soap', 'صابون صحون', 'صحون', 'Candorax'],
    priority: ['صحون', 'dish']
  },
  'hand_wash': {
    keywords: ['hand wash', 'غسول يد', 'handwash', 'Candorax'],
    priority: ['غسول', 'handwash']
  },
  'air_freshener': {
    keywords: ['air freshener', 'معطر', 'fragrance', 'معطر جو'],
    priority: ['معطر', 'freshener']
  },
  'laundry_detergent': {
    keywords: ['laundry', 'غسيل', 'detergent', 'جل', 'Saverr', 'سيڤرر'],
    priority: ['غسيل', 'laundry', 'جل']
  },
  'waste_bags': {
    keywords: ['waste bag', 'أكياس نفايات', 'garbage', 'trash'],
    priority: ['أكياس', 'bag', 'جالون']
  },
  'sanitizer': {
    keywords: ['sanitizer', 'معقم', 'antiseptic', 'مطهر'],
    priority: ['معقم', 'antiseptic']
  },
  'gloves': {
    keywords: ['gloves', 'قفاز', 'قفازاسود'],
    priority: ['قفاز', 'gloves']
  },
  
  // Bedding
  'mattress': {
    keywords: ['mattress', 'مرتبة', 'Boss', 'platinum', 'gold', 'balenciaga', 'blue magic'],
    priority: ['platinum', 'gold', 'balenciaga']
  },
  'pillow_case': {
    keywords: ['pillow case', 'كيس مخدة', 'مخدة', 'وسادة'],
    priority: ['كيس مخدة', 'pillow case']
  },
  'bed_sheets': {
    keywords: ['sheet', 'شرشف', 'مفرد', 'مغاط'],
    priority: ['شرشف', 'sheet']
  },
  'duvet_cover': {
    keywords: ['duvet', 'لحاف', 'كيس لحاف'],
    priority: ['كيس لحاف', 'duvet']
  },
  'mattress_protector': {
    keywords: ['mattress protector', 'واقي مرتبة', 'واقي'],
    priority: ['واقي مرتبة', 'protector']
  },
  
  // Towels
  'towel': {
    keywords: ['towel', 'منشفة', 'مناشف'],
    priority: ['حمام', 'يد', 'وجه', 'bath', 'hand', 'face']
  },
  'hotel_towels': {
    keywords: ['towel', 'منشفة', 'مناشف', 'فندقية'],
    priority: ['فندقية', 'حمام', 'يد']
  },
  
  // Amenities
  'slippers': {
    keywords: ['slipper', 'سلبر', 'نعال'],
    priority: ['سلبر', 'slipper']
  },
  'dental_kit': {
    keywords: ['dental', 'toothbrush', 'فرشة اسنان', 'teeth'],
    priority: ['dental', 'فرشة', 'teeth']
  },
  'shaving_kit': {
    keywords: ['shaving', 'حلاقة', 'razor'],
    priority: ['حلاقة', 'shaving']
  },
  'hair_cap': {
    keywords: ['hair cap', 'غطاء راس', 'shower cap'],
    priority: ['غطاء راس', 'cap']
  },
  
  // Disposables
  'disposable_cups': {
    keywords: ['cups', 'أكواب', 'disposable', 'paper cups'],
    priority: ['أكواب', 'اونصة', 'cups']
  },
  'cups': {
    keywords: ['cups', 'أكواب', 'glassware', 'كؤوس'],
    priority: ['أكواب', 'cups']
  },
  
  // Bathroom
  'wastebasket_pedal': {
    keywords: ['wastebasket', 'سلة نفايات', 'pedal'],
    priority: ['سلة', 'wastebasket']
  },
  'toilet_brush': {
    keywords: ['toilet brush', 'فرشاة مرحاض', 'brush'],
    priority: ['فرشاة', 'brush']
  },
  
  // Electronics
  'tv': {
    keywords: ['tv', 'television', 'تلفاز', 'شاشة'],
    priority: ['tv', 'television']
  },
  'phone': {
    keywords: ['phone', 'telephone', 'هاتف'],
    priority: ['phone', 'telephone']
  },
  
  // Appliances
  'iron_board': {
    keywords: ['iron', 'مكواة', 'ironing'],
    priority: ['iron', 'مكواة']
  },
  'fridge': {
    keywords: ['fridge', 'refrigerator', 'ثلاجة', 'mini bar'],
    priority: ['fridge', 'ثلاجة']
  },
  'hvac': {
    keywords: ['air conditioning', 'تكييف', 'hvac', 'cooling'],
    priority: ['تكييف', 'air conditioning']
  },
  
  // Furniture
  'wardrobe': {
    keywords: ['wardrobe', 'خزانة', 'closet'],
    priority: ['wardrobe', 'خزانة']
  },
  'mirror': {
    keywords: ['mirror', 'مرآة'],
    priority: ['mirror', 'مرآة']
  },
  'curtains': {
    keywords: ['curtain', 'ستارة', 'blinds'],
    priority: ['curtain', 'ستارة']
  },
  
  // Security
  'safe': {
    keywords: ['safe', 'خزنة', 'deposit box', 'security box'],
    priority: ['safe', 'خزنة']
  },
  
  // Air Fresheners
  'room_amenities': {
    keywords: ['amenities', 'تجهيزات', 'essentials'],
    priority: ['amenities']
  }
};

/**
 * Find matching inventory products for a generic product ID
 * @param {string} productId - Generic product ID from products.json
 * @param {Array} inventoryProducts - All products from inventory (Google Sheets)
 * @param {number} maxResults - Maximum number of results to return
 * @returns {Array} - Array of matching inventory products
 */
export function findInventoryMatches(productId, inventoryProducts, maxResults = 5) {
  if (!productId || !inventoryProducts || inventoryProducts.length === 0) {
    return [];
  }
  
  const mapping = PRODUCT_ID_TO_INVENTORY_MAPPING[productId];
  if (!mapping) {
    console.warn(`No inventory mapping found for product ID: ${productId}`);
    return [];
  }
  
  const matches = [];
  
  // Search inventory for matching products
  inventoryProducts.forEach(invProduct => {
    const productName = (invProduct.product || invProduct.name || '').toLowerCase();
    const productNameAr = (invProduct.name_ar || '').toLowerCase();
    const searchText = `${productName} ${productNameAr}`.toLowerCase();
    
    // Check if any keyword matches
    let matchScore = 0;
    let hasKeywordMatch = false;
    
    mapping.keywords.forEach(keyword => {
      if (searchText.includes(keyword.toLowerCase())) {
        hasKeywordMatch = true;
        matchScore += 1;
        
        // Bonus points for priority keywords
        mapping.priority.forEach(priorityKeyword => {
          if (searchText.includes(priorityKeyword.toLowerCase())) {
            matchScore += 2;
          }
        });
      }
    });
    
    if (hasKeywordMatch) {
      matches.push({
        ...invProduct,
        matchScore: matchScore,
        originalProductId: productId
      });
    }
  });
  
  // Sort by match score (highest first) and return top results
  matches.sort((a, b) => b.matchScore - a.matchScore);
  return matches.slice(0, maxResults);
}

/**
 * Enrich products from PDF analysis with actual inventory data
 * @param {Array} analyzedProducts - Products from PDF analysis with generic IDs
 * @param {Array} inventoryProducts - All products from inventory (Google Sheets)
 * @returns {Array} - Enriched products with inventory details
 */
export function enrichProductsWithInventory(analyzedProducts, inventoryProducts) {
  if (!analyzedProducts || analyzedProducts.length === 0) {
    return [];
  }
  
  if (!inventoryProducts || inventoryProducts.length === 0) {
    console.warn('No inventory products available for enrichment');
    return analyzedProducts; // Return as-is if no inventory
  }
  
  const enrichedProducts = [];
  
  analyzedProducts.forEach(analyzed => {
    // Find inventory matches for this product
    const inventoryMatches = findInventoryMatches(
      analyzed.id, 
      inventoryProducts, 
      3 // Get top 3 matches
    );
    
    if (inventoryMatches.length > 0) {
      // Add all matches as separate product cards
      inventoryMatches.forEach((match, index) => {
        enrichedProducts.push({
          // Keep original analysis data
          ...analyzed,
          
          // Override with actual inventory data
          product: match.product || match.name || analyzed.name,
          name: match.product || match.name || analyzed.name,
          product_code: match.product_code || match.code || analyzed.product_code,
          company: match.company || match.brand,
          price: match.price || match.rate,
          img: match.image_url || match.img,
          image: match.image_url || match.img,
          
          // Keep analysis metadata
          genericId: analyzed.id,
          genericName: analyzed.name,
          primaryText: analyzed.primaryText,
          primaryReason: analyzed.primaryReason,
          confidence: analyzed.confidence,
          count: analyzed.count,
          
          // Add match metadata
          matchScore: match.matchScore,
          inventoryMatch: true,
          matchRank: index + 1
        });
      });
    } else {
      // No inventory match found, keep original
      enrichedProducts.push({
        ...analyzed,
        inventoryMatch: false
      });
    }
  });
  
  return enrichedProducts;
}

/**
 * Group products by generic ID
 * @param {Array} products - Products array
 * @returns {Object} - Grouped products by generic ID
 */
export function groupProductsByGenericId(products) {
  const grouped = {};
  
  products.forEach(product => {
    const genericId = product.genericId || product.id;
    if (!grouped[genericId]) {
      grouped[genericId] = [];
    }
    grouped[genericId].push(product);
  });
  
  return grouped;
}

export default {
  findInventoryMatches,
  enrichProductsWithInventory,
  groupProductsByGenericId
};

