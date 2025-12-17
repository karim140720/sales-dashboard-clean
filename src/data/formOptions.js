export const regions = [
  { value: 'central', label: 'المنطقة الوسطى' },
  { value: 'western', label: 'المنطقة الغربية' },
  { value: 'eastern', label: 'المنطقة الشرقية' },
  { value: 'northern', label: 'المنطقة الشمالية' },
  { value: 'southern', label: 'المنطقة الجنوبية' },
];

export const clientClassification = [
  { value: 'new_not_registered', label: 'عميل جديد (غير مسجل)' },
  { value: 'new_registered', label: 'عميل جديد (مسجل، لم يطلب)' },
  { value: 'existing_active', label: 'عميل حالي (نشط)' },
  { value: 'existing_stopped', label: 'عميل حالي (متوقف)' },
  { value: 'existing_scheduled', label: 'عميل حالي (زيارة مجدولة)' },
  { value: 'existing_unscheduled', label: 'عميل حالي (زيارة غير مجدولة)' },
  { value: 'prospect', label: 'عميل محتمل (مستهدف، لم يتم التواصل)' },
];

export const businessTypes = [
  { value: 'restaurant', label: 'مطعم' },
  { value: 'cafe', label: 'مقهى' },
  { value: 'restaurant_cafe', label: 'مطعم ومقهى' },
  { value: 'hotel', label: 'فندق' },
  { value: 'club', label: 'نادي' },
  { value: 'hospital', label: 'مستشفى / عيادة' },
  { value: 'educational', label: 'مؤسسة تعليمية (جامعة / مدرسة)' },
  { value: 'bakery', label: 'مخبز / محل حلويات' },
  { value: 'catering', label: 'شركة تموين' },
];

export const productCategories = {
  restaurant: [
    { value: 'meat_poultry', label: 'لحوم ودواجن (دجاج، لحم بقر، غنم، كبد، مأكولات بحرية)' },
    { value: 'dairy_cheese', label: 'ألبان وأجبان (موزاريلا، شيدر، كريمة، حليب، زبدة)' },
    { value: 'vegetables_fruits', label: 'خضروات وفواكه' },
    { value: 'bread_bakery', label: 'خبز ومخبوزات' },
    { value: 'oils_fats', label: 'زيوت ودهون' },
    { value: 'canned_products', label: 'معلبات (معجون طماطم، صلصات)' },
    { value: 'spices_condiments', label: 'بهارات وتوابل' },
    { value: 'beverages', label: 'مشروبات (مياه، عصائر، مشروبات غازية)' },
  ],
  cafe: [
    { value: 'coffee', label: 'قهوة (حبوب محمصة، كبسولات)' },
    { value: 'tea_hot_drinks', label: 'شاي ومشروبات ساخنة' },
    { value: 'chocolate_powder', label: 'مسحوق شوكولاتة / خلطات مشروبات' },
    { value: 'dairy', label: 'منتجات ألبان (حليب، كريمة)' },
    { value: 'pastries_desserts', label: 'معجنات وحلويات' },
    { value: 'sugar_sweeteners', label: 'سكر ومحليات' },
    { value: 'water_juices', label: 'مياه معدنية وعصائر' },
    { value: 'cups_materials', label: 'أكواب ومواد تقديم' },
  ],
  hotel: [
    { value: 'all_restaurant_cafe', label: 'جميع منتجات المطعم والمقهى' },
    { value: 'breakfast_supplies', label: 'مستلزمات الإفطار (بيض، زبدة، مربى، عسل)' },
    { value: 'bulk_supplies', label: 'مواد بالجملة (أرز، معكرونة، طحين، زيت)' },
    { value: 'premium_beverages', label: 'مشروبات فاخرة' },
  ],
  // ... other categories follow the same pattern
};

export const contactRoles = [
  { value: 'owner', label: 'مالك' },
  { value: 'purchase_manager', label: 'مدير مشتريات' },
  { value: 'executive_chef', label: 'شيف تنفيذي' },
  { value: 'other', label: 'أخرى' },
];

export const communicationStatus = [
  { value: 'contacted', label: 'تم التواصل' },
  { value: 'negotiating', label: 'في مرحلة التفاوض' },
  { value: 'not_responding', label: 'لا يستجيب' },
  { value: 'trial_order', label: 'طلب تجريبي' },
  { value: 'active_client', label: 'عميل نشط' },
];

// City data structure (example)
export const cityHierarchy = {
  'المنطقة الوسطى': {
    'الرياض': {
      districts: ['النخيل', 'الملز', 'العليا', 'السليمانية'],
      zones: {
        'النخيل': ['شمال النخيل', 'جنوب النخيل'],
        'الملز': ['شرق الملز', 'غرب الملز'],
        // ... other districts and their zones
      }
    },
    // ... other cities
  },
  // ... other regions
};