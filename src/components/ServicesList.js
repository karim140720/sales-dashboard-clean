import React from 'react';
import { CCard, CCardBody, CCardHeader, CBadge, CRow, CCol } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilCheckCircle, cilSettings, cilShieldAlt, cilTrash, cilHome, cilLockLocked, cilChart, cilMoney, cilBullhorn, cilBook } from '@coreui/icons';

// Service category icons mapping
const serviceCategoryIcons = {
  'maintenance': cilSettings,
  'cleaning': cilTrash,
  'interior': cilHome,
  'security': cilShieldAlt,
  'it': cilChart,
  'financial': cilMoney,
  'marketing': cilBullhorn,
  'consulting': cilBook,
  'к': null
};

// Service category colors
const serviceCategoryColors = {
  'maintenance': 'info',
  'cleaning': 'success',
  'interior': 'warning',
  'security': 'danger',
  'it': 'primary',
  'financial': 'secondary',
  'marketing': 'dark',
  'consulting': 'info'
};

const ServicesList = ({ services }) => {
  if (!services || services.length === 0) {
    return (
      <CCard className="modern-empty-card">
        <CCardBody className="text-center py-5">
          <div className="empty-icon-wrapper mb-3">
            <CIcon icon={cilSettings} size="xxl" />
          </div>
          <h5 className="text-muted mb-2">لا توجد خدمات مقترحة</h5>
          <p className="text-muted small mb-0">لم يتم العثور على أي خدمات تتطابق مع المعايير المحددة</p>
        </CCardBody>
      </CCard>
    );
  }

  // Standard service catalog (exact names) and keyword mapping per your spec
  const STANDARD_SERVICES = [
    // 1) Maintenance and operations services
    { key: 'hvac_systems', name: 'HVAC systems', category: 'maintenance', keywords: ['hvac','ac','air condition','air-conditioning','تبريد','تكييف'] },
    { key: 'facade_roof_maintenance', name: 'Facade and roof maintenance', category: 'maintenance', keywords: ['facade','roof','واجهة','سطح'] },
    { key: 'carpentry_metal', name: 'Carpentry, aluminum, and metal works', category: 'maintenance', keywords: ['carpentry','aluminum','metal','نجارة','ألمنيوم','معدن'] },
    { key: 'electrical_power', name: 'Electrical power systems', category: 'maintenance', keywords: ['electrical','power','كهرب','قوة','لوحات'] },

    // 2) Cleaning Services
    { key: 'housekeeping', name: 'Hotel room cleaning (Housekeeping)', category: 'cleaning', keywords: ['housekeeping','hotel room','guest room','تنظيف الغرف','الفندقية'] },
    { key: 'deep_cleaning', name: 'Deep cleaning of rooms and buildings', category: 'cleaning', keywords: ['deep cleaning','تعقيم','تنظيف عميق','مباني'] },
    { key: 'public_areas', name: 'Cleaning of public areas', category: 'cleaning', keywords: ['public areas','lobby','corridor','مناطق عامة','بهو'] },
    { key: 'fnb_cleaning', name: 'Cleaning of food and beverage facilities', category: 'cleaning', keywords: ['food','beverage','kitchen','مطعم','مطبخ','أغذية'] },

    // 3) Interior Design & Furnishing Services
    { key: 'interior_design', name: 'Interior design', category: 'interior', keywords: ['interior design','تصميم داخلي'] },
    { key: 'luxury_furnishing', name: 'Luxury hotel furnishing', category: 'interior', keywords: ['luxury furnish','فندقي فاخر','تأثيث'] },
    { key: 'smart_furniture', name: 'Smart furniture and storage solutions', category: 'interior', keywords: ['smart furniture','storage','أثاث ذكي','تخزين'] },
    { key: 'furniture_maintenance', name: 'Furniture maintenance and replacement', category: 'interior', keywords: ['furniture maintenance','replacement','صيانة الأثاث','استبدال'] },

    // 4) Safety & Security Services
    { key: 'surveillance_access', name: 'Surveillance and access control systems', category: 'security', keywords: ['surveillance','cctv','access control','مراقبة','تحكم دخول'] },
    { key: 'firefighting_early_warning', name: 'Firefighting and early warning systems', category: 'security', keywords: ['firefighting','early warning','إنذار مبكر','إطفاء'] },
    { key: 'fire_suppression', name: 'Fire suppression systems', category: 'security', keywords: ['fire suppression','اطفاء','غاز'] },
    { key: 'ohs_periodic', name: 'Periodic occupational health and safety', category: 'security', keywords: ['occupational','health and safety','السلامة المهنية','دورية'] },

    // 5) Specialized Technical & IT Systems
    { key: 'loyalty_programs', name: 'Loyalty programs', category: 'it', keywords: ['loyalty','برنامج ولاء'] },
    { key: 'crm', name: 'Customer Relationship Management', category: 'it', keywords: ['crm','customer relationship','إدارة علاقات العملاء'] },
    { key: 'erp', name: 'Enterprise Resource Planning System', category: 'it', keywords: ['erp','enterprise resource','تخطيط موارد المؤسسة'] },
    { key: 'energy_management', name: 'Energy Management System', category: 'it', keywords: ['energy management','ems','إدارة الطاقة'] },

    // 6) Financial & Administrative Services
    { key: 'workforce_recruitment', name: 'Recruitment of specialized workforce', category: 'financial', keywords: ['recruitment','workforce','توظيف','كوادر'] },
    { key: 'integrated_operations', name: 'Provision of integrated operations', category: 'financial', keywords: ['integrated operations','تشغيل متكامل'] },
    { key: 'flexible_contracts', name: 'Flexible operation contracts', category: 'financial', keywords: ['flexible','operation contracts','عقود مرنة','تشغيل'] },
    { key: 'hr_policies', name: 'Development of HR policies and systems', category: 'financial', keywords: ['hr policies','human resources','سياسات الموارد','أنظمة الموارد'] },

    // 7) Marketing Services
    { key: 'social_media_mgmt', name: 'Social Media Account Management', category: 'marketing', keywords: ['social media','account management','إدارة حسابات','سوشيال'] },
    { key: 'google_ads', name: 'Google Ads', category: 'marketing', keywords: ['google ads','إعلانات جوجل'] },
    { key: 'content_marketing', name: 'Content Marketing', category: 'marketing', keywords: ['content marketing','تسويق المحتوى'] },
    { key: 'seo', name: 'Search Engine Optimization', category: 'marketing', keywords: ['seo','search engine','تحسين محركات','السيو'] },

    // 8) Consulting & Professional Services
    { key: 'consulting_prof', name: 'Consulting & Professional Services', category: 'consulting', keywords: ['consulting','professional services','استشارات','خدمات مهنية'] },
  ];

  const toArabicCategoryName = (category) => ({
    maintenance: 'صيانة وتشغيل',
    cleaning: 'خدمات التنظيف',
    interior: 'التصميم الداخلي والأثاث',
    security: 'السلامة والأمن',
    it: 'النظم التقنية والذكية',
    financial: 'الخدمات المالية والإدارية',
    marketing: 'خدمات التسويق',
    consulting: 'الاستشارات والخدمات المهنية'
  })[category] || category;

  const normalizeService = (service) => {
    const src = `${service?.name || ''} ${service?.description || ''} ${service?.primaryReason || ''}`.toLowerCase();
    for (const std of STANDARD_SERVICES) {
      if (std.keywords.some(k => src.includes(k))) {
        return {
          ...service,
          name: std.name,
          category: std.category
        };
      }
    }
    return service;
  };

  // Apply normalization and merge duplicates by standard name
  const normalizedMap = new Map();
  services.map(normalizeService).forEach(s => {
    const key = `${s.category}::${s.name}`;
    const existing = normalizedMap.get(key);
    if (!existing) {
      normalizedMap.set(key, { ...s });
    } else {
      // merge: keep highest confidence and concatenate reasons lightly
      existing.confidence = Math.max(existing.confidence || 0, s.confidence || 0);
      if (s.primaryReason && !existing.primaryReason) existing.primaryReason = s.primaryReason;
    }
  });
  const normalizedServices = Array.from(normalizedMap.values());

  // Map service categories to display names
  const getCategoryDisplayName = (category) => {
    const categoryMap = {
      'maintenance': 'صيانة وتشغيل',
      'cleaning': 'خدمات التنظيف',
      'interior': 'التصميم الداخلي والأثاث',
      'security': 'السلامة والأمن',
      'it': 'النظم التقنية والذكية',
      'financial': 'الخدمات المالية والإدارية',
      'marketing': 'خدمات التسويق',
      'consulting': 'الاستشارات والخدمات المهنية'
    };
    return categoryMap[category] || category || 'خدمات عامة';
  };

  // Get icon for category
  const getCategoryIcon = (category) => {
    const iconKey = Object.keys(serviceCategoryIcons).find(key => 
      category && category.toLowerCase().includes(key.toLowerCase())
    );
    return iconKey ? serviceCategoryIcons[iconKey] : cilSettings;
  };

  // Get color for category
  const getCategoryColor = (category) => {
    const colorKey = Object.keys(serviceCategoryColors).find(key => 
      category && category.toLowerCase().includes(key.toLowerCase())
    );
    return colorKey ? serviceCategoryColors[colorKey] : 'info';
  };

  // Get translated frequency text
  const getFrequencyText = (frequency) => {
    const frequencyMap = {
      'monthly': 'شهري',
      'quarterly': 'ربع سنوي',
      'daily': 'يومي',
      'one_time': 'مرة واحدة',
      'as_needed': 'حسب الحاجة'
    };
    
    if (frequencyMap[frequency]) {
      return frequencyMap[frequency];
    }
    
    // If not in map, return as-is for translation
    return frequency;
  };

  return (
    <CCard className="modern-results-card">
      <CCardHeader className="modern-header services-header">
        <div className="d-flex align-items-center">
          <div className="header-icon-wrapper me-3">
            <CIcon icon={cilSettings} size="lg" />
          </div>
          <div>
            <h4 className="mb-0 fw-bold">الخدمات المقترحة</h4>
            <small className="text-white-50">{services.length} خدمة متاحة</small>
          </div>
        </div>
      </CCardHeader>
      <CCardBody className="modern-body">
        <CRow className="g-4">
          {normalizedServices.map((service, index) => {
            const CategoryIcon = getCategoryIcon(service.category);
            const categoryColor = getCategoryColor(service.category);
            
            return (
              <CCol key={service.id || index} xs={12} sm={6} md={4} lg={3}>
                <div className="modern-service-card">
                  {/* Service Icon Header */}
                  <div className={`service-icon-header bg-${categoryColor}`}>
                    <div className="service-icon-circle">
                      <CIcon icon={CategoryIcon} size="xl" />
                    </div>
                    
                    {/* Confidence Badge - Floating */}
                    {service.confidence !== undefined && (
                      <div className="confidence-badge-floating">
                        <CBadge 
                          color={
                            service.confidence >= 0.9 ? 'success' : 
                            service.confidence >= 0.75 ? 'info' : 
                            service.confidence >= 0.6 ? 'warning' : 'secondary'
                          }
                          className="px-2 py-1"
                        >
                          {Math.round(service.confidence * 100)}%
                        </CBadge>
                      </div>
                    )}
                  </div>

                  {/* Service Content */}
                  <div className="service-content">
                    {/* Service Name */}
                    <h5 className="service-title">{service.name}</h5>

                    {/* Category and Frequency Badges */}
                    <div className="service-badges mb-3">
                      <CBadge color={categoryColor} className="category-badge">
                        {getCategoryDisplayName(service.category)}
                      </CBadge>
                      {service.frequency && (
                        <CBadge color="secondary" className="frequency-badge">
                          {getFrequencyText(service.frequency)}
                        </CBadge>
                      )}
                    </div>

                    <p className="service-description">
                      {service.primaryReason}
                    </p>
                  </div>
                </div>
              </CCol>
            );
          })}
        </CRow>
      </CCardBody>

      <style>{`
        /* Modern Card Styling */
        .modern-results-card {
          border: none;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          overflow: hidden;
          margin-bottom: 2rem;
        }

        .modern-empty-card {
          border: none;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          margin-bottom: 2rem;
        }

        .empty-icon-wrapper {
          width: 80px;
          height: 80px;
          margin: 0 auto;
          border-radius: 50%;
          background: linear-gradient(135deg, #634e9b 0%, #4d3d7a 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 8px 25px rgba(99, 78, 155, 0.25);
        }

        .modern-header {
          background: linear-gradient(135deg, #634e9b 0%, #8b7bb8 100%);
          border: none;
          padding: 1.5rem 2rem;
          color: white;
        }

        .services-header {
          background: linear-gradient(135deg, #634e9b 0%, #4d3d7a 100%);
        }

        .header-icon-wrapper {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        }

        .modern-body {
          padding: 2rem;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        }

        /* Service Card */
        .modern-service-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          height: 100%;
          display: flex;
          flex-direction: column;
          border: 2px solid transparent;
        }

        .modern-service-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 40px rgba(99, 78, 155, 0.2);
          border-color: #634e9b;
        }

        /* Service Icon Header */
        .service-icon-header {
          position: relative;
          width: 100%;
          height: 140px;
          background: linear-gradient(135deg, rgba(23, 162, 184, 0.1) 0%, rgba(32, 201, 151, 0.1) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .service-icon-header.bg-info {
          background: linear-gradient(135deg, rgba(23, 162, 184, 0.9) 0%, rgba(32, 201, 151, 0.9) 100%);
        }

        .service-icon-header.bg-success {
          background: linear-gradient(135deg, rgba(46, 184, 92, 0.9) 0%, rgba(40, 167, 69, 0.9) 100%);
        }

        .service-icon-header.bg-warning {
          background: linear-gradient(135deg, rgba(255, 193, 7, 0.9) 0%, rgba(255, 171, 0, 0.9) 100%);
        }

        .service-icon-header.bg-danger {
          background: linear-gradient(135deg, rgba(229, 83, 83, 0.9) 0%, rgba(220, 53, 69, 0.9) 100%);
        }

        .service-icon-header.bg-primary {
          direction: rtl;
          background: linear-gradient(135deg, rgba(99, 78, 155, 0.9) 0%, rgba(139, 123, 184, 0.9) 100%);
        }

        .service-icon-header.bg-secondary {
          direction: rtl;
          background: linear-gradient(135deg, rgba(108, 117, 125, 0.9) 0%, rgba(73, 80, 87, 0.9) 100%);
        }

        .service-icon-header.bg-dark {
          background: linear-gradient(135deg, rgba(52, 58, 64, 0.9) 0%, rgba(33, 37, 41, 0.9) 100%);
        }

        .service-icon-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          color: inherit;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          transition: all 0.3s ease;
        }

        .modern-service-card:hover .service-icon-circle {
          transform: scale(1.1) rotate(5deg);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.2);
        }

        .confidence-badge-floating {
          position: absolute;
          top: 12px;
          left: 12px;
          z-index: 10;
        }

        .confidence-badge-floating .badge {
          backdrop-filter: blur(10px);
          font-weight: 600;
          font-size: 0.75rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        /* Service Content */
        .service-content {
          padding: 1.5rem;
          flex-grow: 1;
          display: flex;
          flex-direction: column;
        }

        .service-title {
          font-size: 1.1rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 0.75rem;
          line-height: 1.4;
          min-height: 2.8rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .service-badges {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .category-badge,
        .frequency-badge {
          font-size: 0.75rem;
          padding: 0.4rem 0.8rem;
          border-radius: 20px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .service-description {
          color: #6c757d;
          font-size: 0.875rem;
          line-height: 1.6;
          margin-bottom: 1rem;
          flex-grow: 1;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        /* Modern Details/Expandable */
        .service-details {
          border-top: 1px solid #e9ecef;
          padding-top: 1rem;
          margin-top: auto;
        }

        .modern-details {
          margin-bottom: 0.5rem;
        }

        .modern-details:last-of-type {
          margin-bottom: 0;
        }

        .details-summary {
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          font-size: 0.813rem;
          font-weight: 600;
          color: #634e9b;
          background: rgba(99, 78, 155, 0.05);
          transition: all 0.2s ease;
          user-select: none;
          list-style: none;
          display: flex;
          align-items: center;
        }

        .details-summary::-webkit-details-marker {
          display: none;
        }

        .details-summary::before {
          content: '◀';
          margin-left: 8px;
          font-size: 0.75rem;
          transition: transform 0.2s ease;
          display: inline-block;
        }

        .modern-details[open] .details-summary::before {
          transform: rotate(-90deg);
        }

        .details-summary:hover {
          background: rgba(99, 78, 155, 0.1);
          transform: translateX(-2px);
        }

        .details-summary.analysis {
          color: #2eb85c;
          background: rgba(46, 184, 92, 0.05);
        }

        .details-summary.analysis:hover {
          background: rgba(46, 184, 92, 0.1);
        }

        .details-content {
          margin-top: 0.5rem;
          padding: 0.75rem;
          border-radius: 8px;
          font-size: 0.813rem;
          line-height: 1.6;
          animation: slideDown 0.2s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .primary-text {
          background: rgba(99, 78, 155, 0.05);
          border-right: 3px solid #634e9b;
          color: #495057;
        }

        .analysis-text {
          background: rgba(46, 184, 92, 0.05);
          border-right: 3px solid #2eb85c;
          color: #495057;
        }

        .count-badge {
          margin-top: 0.75rem;
          padding: 0.5rem;
          background: rgba(99, 78, 155, 0.05);
          border-radius: 8px;
          text-align: center;
          color: #634e9b;
          font-weight: 600;
        }

        /* Mini Insight */
        .mini-insight { border:1px solid #eef0f2; border-radius:12px; padding:.75rem 1rem; background:#fff; box-shadow:0 2px 10px rgba(0,0,0,.04); }
        .mini-header { font-weight:800; font-size:.95rem; color:#2eb85c; margin-bottom:.5rem; }
        .mini-list { margin:0; padding-inline-start:1rem; }
        .mini-list li {  direction: rtl; margin-bottom:.35rem; font-size:.92rem; color:#495057; }
        .mini-list strong { color:#2c3e50; }

        /* Responsive Design - Mobile First Approach */
        @media (max-width: 768px) {
          .modern-results-card {
            border-radius: 16px;
            margin-bottom: 1.5rem;
          }

          .modern-empty-card {
            border-radius: 16px;
            margin-bottom: 1.5rem;
          }

          .modern-header {
            padding: 1rem 1.25rem;
          }

          .modern-body {
            padding: 1rem;
          }

          .service-content {
            padding: 1rem;
          }

          .service-title {
            font-size: 1rem;
            min-height: 2.4rem;
          }

          .service-icon-header {
            height: 100px;
          }

          .service-icon-circle {
            width: 60px;
            height: 60px;
          }

          .empty-icon-wrapper {
            width: 60px;
            height: 60px;
          }

          .header-icon-wrapper {
            width: 40px;
            height: 40px;
          }

          .service-description {
            font-size: 0.8rem;
          }

          .category-badge,
          .frequency-badge {
            font-size: 0.7rem;
            padding: 0.35rem 0.7rem;
          }

          .confidence-badge-floating {
            top: 8px;
            left: 8px;
          }

          .confidence-badge-floating .badge {
            font-size: 0.65rem;
            padding: 0.25rem 0.5rem;
          }
        }

        @media (max-width: 480px) {
          .modern-header {
            padding: 0.875rem 1rem;
          }

          .modern-body {
            padding: 0.875rem;
          }

          .service-content {
            padding: 0.875rem;
          }

          .service-title {
            font-size: 0.9rem;
            min-height: 2.2rem;
          }

          .service-icon-header {
            height: 90px;
          }

          .service-icon-circle {
            width: 50px;
            height: 50px;
          }

          .empty-icon-wrapper {
            width: 50px;
            height: 50px;
          }

          .service-description {
            font-size: 0.75rem;
            line-height: 1.5;
          }

          .category-badge,
          .frequency-badge {
            font-size: 0.65rem;
            padding: 0.3rem 0.6rem;
          }

          .details-summary {
            font-size: 0.75rem;
            padding: 0.4rem;
          }

          .modern-service-card:hover {
            transform: translateY(-4px);
          }
        }
      `}</style>
    </CCard>
  );
};

export default ServicesList;
