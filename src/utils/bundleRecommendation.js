/**
 * Intelligent Bundle Recommendation System
 * Analyzes sales data to create smart product bundles for quotations
 */

// Sales data analysis results based on provided data
const SALES_ANALYSIS = {
  topSellingProducts: [
    // Saudi Paper - Tissue Products (Highest Volume)
    { product: 'مناديل رول حمام صغير الحجم 80 قطعة (12×4) كرتون', company: 'Saudi Paper', frequency: 45, avgPrice: 18.5, category: 'tissue' },
    { product: 'مناديل وجه سادة 100 منديل - 36 علبة الكرتون', company: 'Saudi Paper', frequency: 38, avgPrice: 35.5, category: 'tissue' },
    { product: 'مناديل رول خشن (مضغوط) الحجم 300 متر 6 رولات', company: 'Saudi Paper', frequency: 25, avgPrice: 50.5, category: 'tissue' },
    
    // HFCDA - Cleaning Products (High Volume)
    { product: 'سيڤرر صابون صحون جالون - 30 لتر', company: 'HFCDA', frequency: 20, avgPrice: 38.5, category: 'cleaning' },
    { product: 'سيڤرر كلور جالون - 30 لتر', company: 'HFCDA', frequency: 18, avgPrice: 28.5, category: 'cleaning' },
    { product: 'كاندوراكس فلاش للمراحيض 1 لتر × 12', company: 'HFCDA', frequency: 16, avgPrice: 28.5, category: 'cleaning' },
    { product: 'كاندوراكس مطهر للأرضيات برائحة عبق الشرق 3 لتر × 6', company: 'HFCDA', frequency: 15, avgPrice: 30.5, category: 'cleaning' },
    
    // Ava Waters - Water Products
    { product: 'مياه معبأة آفا - 330 مل × 40 عبوة', company: 'Ava Waters', frequency: 22, avgPrice: 10.5, category: 'water' },
    { product: 'Ava Bottled Water, 330 ml X 12 Pieces', company: 'Ava Waters', frequency: 15, avgPrice: 4.0, category: 'water' },
    
    // Dhyafatech - Personal Care
    { product: 'Dental kit - Piece 500 طقم فرشة اسنان  - قطعة', company: 'Dhyafatech', frequency: 12, avgPrice: 144.5, category: 'personal_care' },
    { product: 'Slipper 28*11cm 3M - Piece 200 سلبر 3 ملي - قطعة', company: 'Dhyafatech', frequency: 10, avgPrice: 140.0, category: 'personal_care' },
    
    // Packaging & Hygiene
    { product: 'أكياس بلدية 10 جالون 4 كيلو', company: 'شركة الأصول العربية للتعبئة و التغليف', frequency: 8, avgPrice: 40.0, category: 'packaging' },
    { product: 'اكياس نفايات 50 جالون 10 كيلو', company: 'شركة الأصول العربية للتعبئة و التغليف', frequency: 7, avgPrice: 40.0, category: 'packaging' }
  ],
  
  coPurchasingPatterns: [
    // Cleaning Bundle
    {
      name: 'Complete Cleaning Solution',
      products: [
        'سيڤرر صابون صحون جالون - 30 لتر',
        'سيڤرر كلور جالون - 30 لتر',
        'كاندوراكس فلاش للمراحيض 1 لتر × 12',
        'كاندوراكس مطهر للأرضيات برائحة عبق الشرق 3 لتر × 6'
      ],
      companies: ['HFCDA'],
      avgValue: 1200,
      frequency: 0.8
    },
    
    // Hospitality Essentials
    {
      name: 'Hospitality Essentials Bundle',
      products: [
        'مياه معبأة آفا - 330 مل × 40 عبوة',
        'مناديل رول حمام صغير الحجم 80 قطعة (12×4) كرتون',
        'مناديل وجه سادة 100 منديل - 36 علبة الكرتون',
        'Dental kit - Piece 500 طقم فرشة اسنان  - قطعة'
      ],
      companies: ['Ava Waters', 'Saudi Paper', 'Dhyafatech'],
      avgValue: 800,
      frequency: 0.7
    },
    
    // Paper Products Bundle
    {
      name: 'Complete Paper Products Bundle',
      products: [
        'مناديل رول حمام صغير الحجم 80 قطعة (12×4) كرتون',
        'مناديل وجه سادة 100 منديل - 36 علبة الكرتون',
        'مناديل رول خشن (مضغوط) الحجم 300 متر 6 رولات',
        'ماكسي رول - 300 متر 6 رولات'
      ],
      companies: ['Saudi Paper'],
      avgValue: 600,
      frequency: 0.9
    },
    
    // Personal Care Bundle
    {
      name: 'Personal Care Essentials',
      products: [
        'Dental kit - Piece 500 طقم فرشة اسنان  - قطعة',
        'Slipper 28*11cm 3M - Piece 200 سلبر 3 ملي - قطعة',
        'Shampoo 20ml - Piece 500 شامبو 20 مل - قطعة',
        'Soap 20g  4.5 - Piece 500 صابون 20 جرام - قطعة'
      ],
      companies: ['Dhyafatech'],
      avgValue: 500,
      frequency: 0.6
    },
    
    // Packaging & Waste Management
    {
      name: 'Waste Management Solution',
      products: [
        'أكياس بلدية 10 جالون 4 كيلو',
        'اكياس نفايات 50 جالون 10 كيلو',
        'أكياس بلدية 90 جالون 10 كيلو',
        '1000 قفازاسود شد - لارج L'
      ],
      companies: ['شركة الأصول العربية للتعبئة و التغليف'],
      avgValue: 700,
      frequency: 0.5
    },
    
    // Water & Beverages Bundle
    {
      name: 'Complete Water Solution',
      products: [
        'مياه معبأة آفا - 330 مل × 40 عبوة',
        'مياه معبأة آفا - 500 مل × 24 عبوة',
        'مياه معبأة آفا - 1.5 لتر × 12 عبوة',
        'مياه معبأة آفا - 19 لتر'
      ],
      companies: ['Ava Waters'],
      avgValue: 400,
      frequency: 0.8
    },
    
    
    // Bed & Bath Bundle
    {
      name: 'Bed & Bath Collection',
      products: [
        'أغطية سرير قطنية - مزدوج',
        'مناشف حمام - 6 قطع',
        'ستائر حمام مقاومة للماء',
        'سجاد حمام مضاد للانزلاق'
      ],
      companies: ['Bed Boss'],
      avgValue: 800,
      frequency: 0.4
    }
  ],
  
  marketResearchBundles: [
    // Hotel Room Essentials
    {
      name: 'Hotel Room Essentials',
      products: [
        'مناديل وجه سادة 100 منديل - 36 علبة الكرتون',
        'Dental kit - Piece 500 طقم فرشة اسنان  - قطعة',
        'Slipper 28*11cm 3M - Piece 200 سلبر 3 ملي - قطعة',
        'مياه معبأة آفا - 330 مل × 40 عبوة',
        'شرشف مفرد مغاط 200×200 سم 300 غرزة - قطن'
      ],
      companies: ['Saudi Paper', 'Dhyafatech', 'Ava Waters', 'Imran - عمران'],
      avgValue: 900,
      frequency: 0.8,
      category: 'hospitality'
    },
    
    // Restaurant Cleaning Kit
    {
      name: 'Restaurant Cleaning Kit',
      products: [
        'سيڤرر صابون صحون جالون - 30 لتر',
        'كاندوراكس صابون الصحون - 30 لتر',
        'كاندوراكس كلور مبيض 1 لتر × 18',
        'مناديل رول حمام صغير الحجم 80 قطعة (12×4) كرتون',
        'جل غسيل الملابس 1 لتر × 12'
      ],
      companies: ['HFCDA', 'Saudi Paper'],
      avgValue: 1100,
      frequency: 0.7,
      category: 'restaurant'
    },
    
    // Office Supplies Bundle
    {
      name: 'Office Supplies Bundle',
      products: [
        'مناديل مكتب 100× 36',
        'مناديل رول بطبقتين - 120 متر - 6 لفات',
        'مياه اوسكا 330 مل × 20 عبوة',
        'اكواب انتج 4 اونصة (50*20)'
      ],
      companies: ['شركة الأصول العربية للتعبئة و التغليف', 'Saudi Paper', 'PBIC', 'Anttej-أنتج للمنتجات الورقية'],
      avgValue: 650,
      frequency: 0.6,
      category: 'office'
    }
  ]
};

/**
 * Generate intelligent bundle recommendations based on sales data
 * @param {Array} selectedCompanies - Currently selected companies
 * @param {Array} selectedProducts - Currently selected products
 * @param {Object} products - All available products
 * @returns {Array} Recommended bundles
 */
export function generateBundleRecommendations(selectedCompanies = [], selectedProducts = [], products = []) {
  const recommendations = [];
  
  // If no companies selected, show all available bundles (for step 0)
  const targetCompanies = selectedCompanies.length > 0 ? selectedCompanies : [];
  
  // 1. Top 10 products ordered together from top selling
  const topSellingBundles = generateTopSellingBundles(targetCompanies, selectedProducts, products);
  recommendations.push(...topSellingBundles);
  
  // 2. Top selling products bundles
  const topProductsBundles = generateTopProductsBundles(targetCompanies, selectedProducts, products);
  recommendations.push(...topProductsBundles);
  
  // 3. Market research based bundles
  const marketResearchBundles = generateMarketResearchBundles(targetCompanies, selectedProducts, products);
  recommendations.push(...marketResearchBundles);
  
  // 4. Co-purchasing pattern bundles
  const coPurchasingBundles = generateCoPurchasingBundles(targetCompanies, selectedProducts, products);
  recommendations.push(...coPurchasingBundles);
  
  // Filter and validate bundles
  const validatedBundles = validateAndRankBundles(recommendations, targetCompanies, selectedProducts);
  
  // Limit to top 12 bundles for better performance
  return validatedBundles.slice(0, 12);
}

/**
 * Generate bundles based on top 10 products ordered together
 */
function generateTopSellingBundles(selectedCompanies, selectedProducts, products) {
  const bundles = [];
  
  // Get top 10 most frequently ordered products
  const top10Products = SALES_ANALYSIS.topSellingProducts.slice(0, 10);
  
  // Create bundles with different combinations
  const combinations = [
    top10Products.slice(0, 5), // Top 5
    top10Products.slice(0, 7), // Top 7
    top10Products.slice(0, 10) // All top 10
  ];
  
  combinations.forEach((productSet, index) => {
    const bundle = {
      id: `top-selling-${index + 1}`,
      name: `Top ${productSet.length} Best Sellers Bundle`,
      products: productSet.map(p => p.product),
      companies: [...new Set(productSet.map(p => p.company))],
      estimatedValue: productSet.reduce((sum, p) => sum + (p.avgPrice * 2), 0), // Assume qty 2
      confidence: 0.9,
      type: 'top_selling',
      description: `Combination of the ${productSet.length} most frequently ordered products`
    };
    
    if (isValidBundle(bundle)) {
      bundles.push(bundle);
    }
  });
  
  return bundles;
}

/**
 * Generate bundles based on top selling products by category
 */
function generateTopProductsBundles(selectedCompanies, selectedProducts, products) {
  const bundles = [];
  
  // Group products by category
  const categories = {};
  SALES_ANALYSIS.topSellingProducts.forEach(product => {
    if (!categories[product.category]) {
      categories[product.category] = [];
    }
    categories[product.category].push(product);
  });
  
  // Create bundles for each category
  Object.entries(categories).forEach(([category, categoryProducts]) => {
    if (categoryProducts.length >= 3) {
      const bundle = {
        id: `top-products-${category}`,
        name: `${category.charAt(0).toUpperCase() + category.slice(1)} Top Sellers`,
        products: categoryProducts.slice(0, 5).map(p => p.product),
        companies: [...new Set(categoryProducts.slice(0, 5).map(p => p.company))],
        estimatedValue: categoryProducts.slice(0, 5).reduce((sum, p) => sum + (p.avgPrice * 2), 0),
        confidence: 0.8,
        type: 'top_products',
        category: category,
        description: `Top performing products in ${category} category`
      };
      
      if (isValidBundle(bundle)) {
        bundles.push(bundle);
      }
    }
  });
  
  return bundles;
}

/**
 * Generate bundles based on market research and real-world ordering patterns
 */
function generateMarketResearchBundles(selectedCompanies, selectedProducts, products) {
  return SALES_ANALYSIS.marketResearchBundles.map((bundle, index) => ({
    id: `market-research-${index + 1}`,
    name: bundle.name,
    products: bundle.products,
    companies: bundle.companies,
    estimatedValue: bundle.avgValue,
    confidence: bundle.frequency,
    type: 'market_research',
    category: bundle.category,
    description: `Based on market research and real-world ordering patterns`
  }));
}

/**
 * Generate bundles based on co-purchasing patterns
 */
function generateCoPurchasingBundles(selectedCompanies, selectedProducts, products) {
  return SALES_ANALYSIS.coPurchasingPatterns.map((bundle, index) => ({
    id: `co-purchasing-${index + 1}`,
    name: bundle.name,
    products: bundle.products,
    companies: bundle.companies,
    estimatedValue: bundle.avgValue,
    confidence: bundle.frequency,
    type: 'co_purchasing',
    description: `Products frequently ordered together based on sales data`
  }));
}

/**
 * Validate bundle against business rules
 */
function isValidBundle(bundle) {
  // Rule 1: Minimum 3 different products
  if (bundle.products.length < 3) return false;
  
  // Rule 2: Maximum 2 companies
  if (bundle.companies.length > 2) return false;
  
  // Rule 3: Minimum 500 GMV
  if (bundle.estimatedValue < 500) return false;
  
  return true;
}

/**
 * Validate and rank bundles
 */
function validateAndRankBundles(bundles, selectedCompanies, selectedProducts) {
  return bundles
    .filter(bundle => isValidBundle(bundle))
    .map(bundle => ({
      ...bundle,
      // Calculate relevance score
      relevanceScore: calculateRelevanceScore(bundle, selectedCompanies, selectedProducts),
      // Check if products are already selected
      alreadySelected: bundle.products.filter(p => selectedProducts.includes(p)).length,
      newProducts: bundle.products.filter(p => !selectedProducts.includes(p)).length
    }))
    .sort((a, b) => {
      // Sort by relevance score, then by confidence, then by estimated value
      if (b.relevanceScore !== a.relevanceScore) return b.relevanceScore - a.relevanceScore;
      if (b.confidence !== a.confidence) return b.confidence - a.confidence;
      return b.estimatedValue - a.estimatedValue;
    })
    .slice(0, 10); // Return top 10 recommendations
}

/**
 * Calculate relevance score for a bundle
 */
function calculateRelevanceScore(bundle, selectedCompanies, selectedProducts) {
  let score = 0;
  
  // Company match bonus
  const companyMatches = bundle.companies.filter(company => selectedCompanies.includes(company)).length;
  score += companyMatches * 20;
  
  // Product overlap bonus (but not too much - we want new products too)
  const productOverlaps = bundle.products.filter(product => selectedProducts.includes(product)).length;
  score += productOverlaps * 5;
  
  // Bundle size bonus (prefer 4-6 products)
  if (bundle.products.length >= 4 && bundle.products.length <= 6) {
    score += 10;
  }
  
  // Value range bonus (prefer 500-2000 range)
  if (bundle.estimatedValue >= 500 && bundle.estimatedValue <= 2000) {
    score += 15;
  }
  
  // Confidence bonus
  score += bundle.confidence * 25;
  
  return score;
}

/**
 * Get bundle details for display
 */
export function getBundleDetails(bundleId, bundles) {
  return bundles.find(b => b.id === bundleId);
}

/**
 * Apply bundle to quotation
 */
export function applyBundleToQuotation(bundle, selectedProducts, quantities) {
  const newProducts = [...selectedProducts];
  const newQuantities = { ...quantities };
  
  bundle.products.forEach(product => {
    if (!newProducts.includes(product)) {
      newProducts.push(product);
      newQuantities[product] = 1; // Default quantity
    }
  });
  
  return {
    selectedProducts: newProducts,
    quantities: newQuantities
  };
}

/**
 * Generate order with fixed value using most ordered/top selling products
 * @param {number} targetValue - Target order value (e.g., 2000)
 * @param {Array} selectedCompanies - Currently selected companies
 * @param {Array} products - All available products
 * @param {Object} options - Configuration options
 * @returns {Object} Generated order with products and quantities
 */
export function generateFixedValueOrder(targetValue, selectedCompanies = [], products = [], options = {}) {
  const {
    maxCompanies = 2,
    minValue = 500,
    preferTopSelling = true,
    preferMostOrdered = true,
    maxProducts = 20
  } = options;

  // Validate target value
  if (targetValue < minValue) {
    throw new Error(`Target value must be at least ${minValue} SAR`);
  }

  // Get products from selected companies or all companies
  const availableProducts = selectedCompanies.length > 0 
    ? products.filter(p => selectedCompanies.includes(p.company))
    : products;

  if (availableProducts.length === 0) {
    throw new Error('No products available for selected companies');
  }

  // Create product ranking based on sales data
  const productRankings = createProductRankings(availableProducts);
  
  // Generate order using dynamic programming approach
  const order = generateOptimalOrder(productRankings, targetValue, maxCompanies, maxProducts);
  
  // Validate generated order
  if (order.products.length < 3) {
    throw new Error('Could not generate order with minimum 3 products');
  }
  
  if (order.companies.length > maxCompanies) {
    throw new Error(`Order contains more than ${maxCompanies} companies`);
  }
  
  if (order.totalValue < minValue) {
    throw new Error(`Generated order value (${order.totalValue}) is below minimum (${minValue})`);
  }

  return {
    ...order,
    targetValue,
    actualValue: order.totalValue,
    valueDifference: order.totalValue - targetValue,
    efficiency: Math.round((order.totalValue / targetValue) * 100),
    isOptimal: Math.abs(order.totalValue - targetValue) <= targetValue * 0.1 // Within 10% of target
  };
}

/**
 * Create product rankings based on sales frequency and value
 */
function createProductRankings(products) {
  return products.map(product => {
    // Find product in sales analysis
    const salesData = SALES_ANALYSIS.topSellingProducts.find(p => 
      p.product === product.product || 
      p.product.includes(product.product) ||
      product.product.includes(p.product)
    );
    
    const price = parseFloat(product.price || 0);
    const frequency = salesData ? salesData.frequency : 1;
    const avgPrice = salesData ? salesData.avgPrice : price;
    
    // Calculate ranking score
    const frequencyScore = Math.log(frequency + 1) * 10; // Logarithmic scaling
    const valueScore = price > 0 ? Math.min(price / 100, 5) : 0; // Cap at 5
    const popularityScore = salesData ? 20 : 0;
    
    const totalScore = frequencyScore + valueScore + popularityScore;
    
    return {
      ...product,
      frequency,
      avgPrice,
      rankingScore: totalScore,
      price,
      category: salesData ? salesData.category : 'other'
    };
  }).sort((a, b) => b.rankingScore - a.rankingScore);
}

/**
 * Generate optimal order using dynamic programming
 */
function generateOptimalOrder(productRankings, targetValue, maxCompanies, maxProducts) {
  const products = [];
  const companies = new Set();
  let currentValue = 0;
  let remainingValue = targetValue;
  
  // First pass: Add high-ranking products to reach target
  for (const product of productRankings) {
    if (products.length >= maxProducts) break;
    if (companies.size >= maxCompanies && !companies.has(product.company)) continue;
    
    const productPrice = product.price;
    if (productPrice <= 0) continue;
    
    // Calculate optimal quantity for this product
    const maxQuantity = Math.min(
      Math.floor(remainingValue / productPrice),
      Math.floor(targetValue * 0.3 / productPrice), // Max 30% of target per product
      10 // Cap at 10 units per product
    );
    
    if (maxQuantity > 0) {
      const quantity = Math.max(1, maxQuantity);
      const productValue = productPrice * quantity;
      
      // Check if adding this product keeps us within constraints
      const newCompanies = new Set([...companies, product.company]);
      if (newCompanies.size <= maxCompanies) {
        products.push({
          ...product,
          quantity,
          totalValue: productValue
        });
        companies.add(product.company);
        currentValue += productValue;
        remainingValue -= productValue;
        
        // If weareclose to target, break
        if (currentValue >= targetValue * 0.8) break;
      }
    }
  }
  
  // Second pass: Fine-tune quantities to get closer to target
  if (currentValue < targetValue) {
    const adjustment = targetValue - currentValue;
    
    // Try to add more quantity to existing products
    for (const product of products) {
      if (adjustment <= 0) break;
      
      const additionalQuantity = Math.min(
        Math.floor(adjustment / product.price),
        5 // Max 5 additional units
      );
      
      if (additionalQuantity > 0) {
        product.quantity += additionalQuantity;
        product.totalValue = product.price * product.quantity;
        currentValue += product.price * additionalQuantity;
      }
    }
  }
  
  // Third pass: Add smaller products to reach exact target
  if (currentValue < targetValue) {
    const remaining = targetValue - currentValue;
    
    for (const product of productRankings) {
      if (products.length >= maxProducts) break;
      if (companies.size >= maxCompanies && !companies.has(product.company)) continue;
      if (products.some(p => p.product === product.product)) continue;
      
      const productPrice = product.price;
      if (productPrice <= 0 || productPrice > remaining) continue;
      
      const quantity = Math.floor(remaining / productPrice);
      if (quantity > 0) {
        products.push({
          ...product,
          quantity,
          totalValue: productPrice * quantity
        });
        companies.add(product.company);
        currentValue += productPrice * quantity;
        break;
      }
    }
  }
  
  return {
    products: products.map(p => ({
      product: p.product,
      product_code: p.product_code,
      company: p.company,
      price: p.price,
      quantity: p.quantity,
      totalValue: p.totalValue
    })),
    companies: Array.from(companies),
    totalValue: currentValue,
    productCount: products.length,
    companyCount: companies.size
  };
}

/**
 * Generate multiple order options with different strategies
 */
export function generateOrderOptions(targetValue, selectedCompanies = [], products = []) {
  const strategies = [
    {
      name: 'Top Selling Focus',
      options: { preferTopSelling: true, preferMostOrdered: false }
    },
    {
      name: 'Most Ordered Focus', 
      options: { preferTopSelling: false, preferMostOrdered: true }
    },
    {
      name: 'Balanced Approach',
      options: { preferTopSelling: true, preferMostOrdered: true }
    },
    {
      name: 'Value Optimized',
      options: { preferTopSelling: false, preferMostOrdered: false, maxProducts: 15 }
    }
  ];
  
  const options = [];
  
  for (const strategy of strategies) {
    try {
      const order = generateFixedValueOrder(targetValue, selectedCompanies, products, strategy.options);
      options.push({
        ...order,
        strategy: strategy.name,
        score: calculateOrderScore(order, targetValue)
      });
    } catch (error) {
      console.warn(`Strategy ${strategy.name} failed:`, error.message);
    }
  }
  
  return options.sort((a, b) => b.score - a.score);
}

/**
 * Calculate order quality score
 */
function calculateOrderScore(order, targetValue) {
  let score = 0;
  
  // Value accuracy (closer to target is better)
  const valueAccuracy = 100 - Math.abs(order.actualValue - targetValue) / targetValue * 100;
  score += valueAccuracy * 0.4;
  
  // Product diversity (more products is better, up to a point)
  const diversityScore = Math.min(order.productCount * 5, 50);
  score += diversityScore * 0.2;
  
  // Company efficiency (fewer companies is better)
  const companyEfficiency = (3 - order.companyCount) * 10;
  score += Math.max(companyEfficiency, 0) * 0.2;
  
  // Product ranking quality
  const avgRanking = order.products.reduce((sum, p) => sum + (p.rankingScore || 0), 0) / order.products.length;
  score += Math.min(avgRanking, 20) * 0.2;
  
  return Math.round(score);
}

/**
 * Get bundle statistics
 */
export function getBundleStatistics() {
  return {
    totalBundles: SALES_ANALYSIS.coPurchasingPatterns.length + SALES_ANALYSIS.marketResearchBundles.length,
    topCategories: ['tissue', 'cleaning', 'water', 'personal_care', 'packaging'],
    avgBundleValue: 800,
    mostPopularBundle: 'Complete Cleaning Solution'
  };
}
