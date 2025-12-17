// General configuration constants
export const PAGE_SIZE = 20;

// Online order users list
export const onlineOrderUsers = [
  'd.saud@dhyafatech.com',
  's.mursi@dhyafatech.com',
  'm.shaaban@dhyafatech.com',
  'm.abdallah@dhyafatech.com',
  'a.albatea@horizonsventure.com',
];

// Project start date: July 10, 2025 - all valid data should be on or after this date
export const PROJECT_START_DATE = new Date(2025, 6, 10, 0, 0, 0); // Month is 0-indexed, so 6 = July

// Generic Arabic words used for customer name matching to improve duplicate detection
export const GENERIC_ARABIC_WORDS = [
  'شقق', 'شقة', 'مفروشة', 'مفروشه', 'المفروشة', 'المفروشه',
  'فاخرة', 'الفاخرة', 'للشقق', 'المخدومة', 'المخدومه',
  'سكنية', 'سكنيه', 'للوحدات', 'للوحدات السكنية', 'للوحدات السكنيه',
  'السكنية', 'السكنيه', 'شهري', 'سنوي', 'شهري وسنوي', 'شهري و سنوي',
  'فندقية', 'الفندقية', 'فندقيه', 'الفندقيه',
  'عمارة',
  'شركة', 'مؤسسة', 'مكتب', 'منتجع', 'شاليهات',
  'بلازا', 'فيلا', 'فلل', 'سويتس', 'سويت', 'ريزيدنس',
  'للأجنحة', 'للأجنحه', 'للإيجار', 'للايجار',
  'العقارية', 'للعقارات', 'الماسية', 'الذهبي', 'الذهبيه',
  'المميزة', 'المميز', 'المشرق', 'الشرق', 'الغربية', 'الجنوب', 'الشمال', 'الشرقية', 'العليا', 'السفلى',
  'رقم', 'رقم1', 'رقم2', 'رقم3', 'رقم4', 'رقم5',
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
];

// Sorting order for customer statuses  
export const STATUS_SORT_ORDER = {
  'high-engagement': 0,
  'active': 1,
  'potential': 2,
  'regular': 3,
  'new': 4,
  'idle': 5
};
