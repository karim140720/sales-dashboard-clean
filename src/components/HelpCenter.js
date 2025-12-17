import React, { useState } from 'react'
import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CAccordion,
  CAccordionItem,
  CAccordionHeader,
  CAccordionBody,
  CFormInput,
  CBadge,
  CButton,
  CNav,
  CNavItem,
  CNavLink,
} from '@coreui/react'
import './HelpCenter.css'
import '../styles/modern-page.css'; // Modern styling
import {
  cilSearch,
  cilBook,
  cilPeople,
  cilPhone,
  cilCode,
  cilTags,
  cilInfo,
  cilLightbulb,
  cilChartLine,
  cilFile,
  cilTask,
  cilMediaPlay,
  cilStar,
  cilCheckCircle,
  cilBullhorn,
  cilArrowRight,
  cilEducation,
  cilHeadphones,
  cilBarChart,
  cilSpeedometer,
  cilCenterFocus,
  cilFlagAlt,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { useNavigate } from 'react-router-dom'
import logo from '../views/pages/image.png'

const LANGS = {
  EN: 'en',
  AR: 'ar',
}

const translations = {
  en: {
    allTopics: 'All Topics',
    documentation: 'System Admin',
    training: 'Field Operations',
    scripts: 'Communication',
    management: 'Team Management',
    qa: 'Technical Support',
    searchPlaceholder: 'Search knowledge base...',
    howCanWeHelp: 'Internal Knowledge Base',
    popularTopics: 'Quick Access',
    gettingStarted: 'Getting Started',
    salesFundamentals: 'Sales Fundamentals',
    phoneScripts: 'Phone Scripts',
    performanceKPIs: 'Performance KPIs',
    searchResults: (count, term) => `Found ${count} results for "${term}"`,
    noResults: 'No results found',
    tryAdjusting: "Try adjusting your search terms or browse categories to find what you're looking for.",
    showAllTopics: 'Show All Topics',
    learnMore: 'Learn More',
    comingSoon: 'Coming Soon',
    stillNeedHelp: 'Need additional help?',
    supportText: "Contact your system administrator or refer to internal technical documentation for advanced issues.",
    contactSupport: 'Contact Admin',
    requestTraining: 'Request Training',
    helpArticles: 'Help Articles',
    categories: 'Categories',
    supportAvailable: 'Support Available',
    // Section titles and descriptions and items will be included by object-lookup below
    helpSections: [
      {
        id: 'documentation',
        title: 'System Administration',
        titleAr: 'إدارة النظام',
        description: 'Internal knowledge base for system administrators and operational workflows',
        descriptionAr: 'قاعدة المعرفة الداخلية لإداريي النظام وسير العمل التشغيلي',
        items: [
          {
            title: 'System Navigation Guide',
            titleAr: 'دليل التنقل في النظام',
            content: 'Master the admin dashboard interface, understand data flow, and learn efficient navigation patterns for daily operations.',
            contentAr: 'إتقان واجهة لوحة التحكم الإدارية، فهم تدفق البيانات، وتعلم أنماط التنقل الفعالة للعمليات اليومية.',
            badge: 'Essential',
            badgeAr: 'أساسي',
          },
          {
            title: 'Data Management Overview',
            titleAr: 'نظرة عامة على إدارة البيانات',
            content: 'Comprehensive guide to data structures, field definitions, and management workflows within the admin system.',
            contentAr: 'دليل شامل للبنية البيانات، تعريف الحقول، وسير عمل إدارة البيانات في النظام الإداري.',
            badge: 'Overview',
              path: '/help/visit-new-customer',
            badgeAr: 'نظرة عامة',
          },
          {
            title: 'Operational Best Practices',
            titleAr: 'أفضل الممارسات التشغيلية',
            content: 'Internal guidelines and proven methods for system administration, data integrity, and operational efficiency.',
            contentAr: 'الإرشادات الداخلية والطرق المثبتة لإدارة النظام، سلامة البيانات، والكفاءة التشغيلية.',
            badge: 'Pro Tips',
            badgeAr: 'نصائح',
          },
        ],
      },
      {
        id: 'sales-training',
        title: 'Field Operations Training',
        titleAr: 'تدريب العمليات الميدانية',
        description: 'Internal training materials for field representatives and sales team management',
        descriptionAr: 'مواد تدريبية داخلية للمندوبين الميدانيين وإدارة فريق المبيعات',
        items: [
          {
            title: 'Sales Fundamentals',
            titleAr: 'أساسيات البيع',
            content: 'Master the core principles of successful selling, prospect qualification, and closing techniques.',
            contentAr: 'إتقان المبادئ الجوهرية للبيع الناجح، تأهيل العملاء وإغلاق الصفقات.',
            badge: 'Core',
            badgeAr: 'أساسي',
          },
          {
            title: 'Customer Psychology',
            titleAr: 'فهم العميل',
            content: 'Understanding customer behavior, decision-making processes, and relationship building.',
            contentAr: 'فهم سلوك العملاء وآلية اتخاذ القرار وبناء العلاقات.',
            badge: 'Advanced',
            badgeAr: 'متقدم',
          },
          {
            title: 'Objection Handling',
            titleAr: 'معالجة الاعتراضات',
            content: 'Professional techniques for overcoming common objections and turning challenges into opportunities.',
            contentAr: 'طرق احترافية للتغلب على الاعتراضات وتحويل التحديات لفرص.',
            badge: 'Essential',
            badgeAr: 'أساسي',
          },
          {
            title: 'How to create and complete a visit — New customer',
            titleAr: 'كيفية إنشاء وإكمال زيارة - عميل جديد',
            content: 'Step-by-step guide for creating a new customer, starting a visit (check-in), capturing photos, and submitting the visit.',
            contentAr: 'دليل خطوة بخطوة لإنشاء عميل جديد، بدء الزيارة، التقاط الصور، وإرسال الزيارة.',
            badge: 'Visits',
            badgeAr: 'زيارات',
            
          },
        ],
      },
      {
        id: 'telesales-training',
        title: 'Customer Communication Training',
        titleAr: 'تدريب التواصل مع العملاء',
        description: 'Professional communication protocols and customer interaction guidelines',
        descriptionAr: 'بروتوكولات التواصل المهني وإرشادات التفاعل مع العملاء',
        items: [
          {
            title: 'Phone Etiquette & Communication',
            titleAr: 'آداب وأسلوب التواصل الهاتفي',
            content: 'Professional phone communication, voice modulation, and active listening techniques.',
            contentAr: 'أساليب احترافية للتواصل الهاتفي والتحكم بالصوت والاستماع الفعّال.',
            badge: 'Core',
            badgeAr: 'أساسي',
          },
          {
            title: 'Call Structure & Flow',
            titleAr: 'هيكلة المكالمة وتدفقها',
            content: 'Effective call scripting, conversation flow, and call management strategies.',
            contentAr: 'إعداد السكربت وتدفق الحوار واستراتيجيات إدارة المكالمات.',
            badge: 'Structure',
            badgeAr: 'الهيكل',
          },
          {
            title: 'Lead Qualification Process',
            titleAr: 'تأهيل العملاء المحتملين',
            content: 'Systematic approach to identifying high-quality prospects and qualification criteria.',
            contentAr: 'منهجية متكاملة لتحديد العملاء المؤهلين ومعايير التأهيل.',
            badge: 'Process',
            badgeAr: 'إجراءات',
          },
        ],
      },
      {
        id: 'scripts',
        title: 'Communication Templates',
        titleAr: 'قوالب التواصل',
        description: 'Standardized templates and scripts for consistent customer communications',
        descriptionAr: 'قوالب ونصوص موحدة للتواصل المتسق مع العملاء',
        items: [
          {
            title: 'Opening Scripts',
            titleAr: 'سكربتات البداية',
            content: 'Professional opening statements that grab attention and build rapport instantly.',
            contentAr: 'عبارات افتتاحية احترافية لجذب الانتباه وبناء الثقة بسرعة.',
            badge: 'Openers',
            badgeAr: 'افتتاحية',
          },
          {
            title: 'Closing Techniques',
            titleAr: 'تقنيات الإغلاق',
            content: 'Effective closing scripts and techniques to secure commitments and next steps.',
            contentAr: 'سكربتات وتقنيات فعّالة لإتمام الاتفاقات والخطوات التالية.',
            badge: 'Closers',
            badgeAr: 'إغلاق',
          },
          {
            title: 'Follow-up Templates',
            titleAr: 'قوالب المتابعة',
            content: 'Professional email and call templates for effective follow-up sequences.',
            contentAr: 'قوالب بريد إلكتروني ومكالمات للمتابعة الفعّالة.',
            badge: 'Templates',
            badgeAr: 'قوالب',
          },
        ],
      },
      {
        id: 'management',
        title: 'Team Management',
        titleAr: 'إدارة الفريق',
        description: 'Organizational roles, responsibilities, and performance management guidelines',
        descriptionAr: 'الأدوار التنظيمية والمسؤوليات وإرشادات إدارة الأداء',
        items: [
          {
            title: 'Role & Responsibilities',
            titleAr: 'الأدوار والمسؤوليات',
            content: 'Complete overview of category management roles, duties, and accountability areas.',
            contentAr: 'نظرة شاملة على مهام ومسؤوليات إدارة الفئات.',
            badge: 'Role',
            badgeAr: 'دور',
          },
          {
            title: 'Key Tasks & Activities',
            titleAr: 'المهام الرئيسية',
            content: 'Daily, weekly, and monthly tasks required for successful category management.',
            contentAr: 'مهام يومية وأسبوعية وشهرية لإدارة الفئات الناجحة.',
            badge: 'Tasks',
            badgeAr: 'مهام',
          },
          {
            title: 'Performance Metrics',
            titleAr: 'مؤشرات الأداء',
            content: 'Key performance indicators, targets, and success measurement criteria.',
            contentAr: 'المؤشرات الرئيسية، الأهداف ومعايير قياس النجاح.',
            badge: 'KPIs',
            badgeAr: 'مؤشرات',
          },
        ],
      },
      {
        id: 'qa',
        title: 'Technical Support & FAQ',
        titleAr: 'الدعم الفني والأسئلة الشائعة',
        description: 'Internal technical support resources and frequently encountered issues',
        descriptionAr: 'موارد الدعم الفني الداخلية والمشكلات المتكررة',
        items: [
          {
            title: 'Frequently Asked Questions',
            titleAr: 'الأسئلة الشائعة',
            content: 'Answers to the most common questions about system usage and business processes.',
            contentAr: 'أجوبة عن أكثر الأسئلة تكراراً حول استخدام النظام والعمليات.',
            badge: 'FAQ',
            badgeAr: 'أسئلة',
          },
          {
            title: 'Troubleshooting Guide',
            titleAr: 'دليل الحلول',
            content: 'Step-by-step solutions for common technical and business process issues.',
            contentAr: 'خطوات تفصيلية لحل المشكلات التقنية والعملية الشائعة.',
            badge: 'Solutions',
            badgeAr: 'حلول',
          },
          {
            title: 'Quick Fixes',
            titleAr: 'حلول سريعة',
            content: 'Fast solutions for urgent issues and common workarounds.',
            contentAr: 'حلول سريعة للمشكلات العاجلة والحلول المؤقتة.',
            badge: 'Quick',
            badgeAr: 'سريع',
          },
        ],
      },
    ],
  },
  ar: {
    allTopics: 'كل المواضيع',
    documentation: 'إدارة النظام',
    training: 'العمليات الميدانية',
    scripts: 'التواصل',
    management: 'إدارة الفريق',
    qa: 'الدعم الفني',
    searchPlaceholder: 'ابحث في قاعدة المعرفة...',
    howCanWeHelp: 'قاعدة المعرفة الداخلية',
    popularTopics: 'الوصول السريع',
    gettingStarted: 'البدء',
    salesFundamentals: 'أساسيات المبيعات',
    phoneScripts: 'سكربتات الهاتف',
    performanceKPIs: 'مؤشرات الأداء',
    searchResults: (count, term) => `تم العثور على ${count} نتيجة لـ "${term}"`,
    noResults: 'لم يتم العثور على نتائج',
    tryAdjusting:
      'حاول تعديل كلمات البحث أو تصفح الفئات للعثور على ما تبحث عنه.',
    showAllTopics: 'عرض كل المواضيع',
    learnMore: 'اعرف المزيد',
    comingSoon: 'قريباً',
    stillNeedHelp: 'تحتاج مساعدة إضافية؟',
    supportText: 'تواصل مع إداري النظام أو راجع التوثيق الفني الداخلي للمشكلات المتقدمة.',
    contactSupport: 'تواصل مع الإدارة',
    requestTraining: 'طلب تدريب',
    helpArticles: 'مقالات المساعدة',
    categories: 'الفئات',
    supportAvailable: 'دعم متوفر',
    // For Arabic, keep same structure as en for easier mapping
    helpSections: [], // Not used; actual content comes from "en", see code below.
  },
}

const iconsMap = {
  documentation: cilBook,
  'sales-training': cilChartLine,
  'telesales-training': cilPhone,
  scripts: cilCode,
  management: cilTags,
  qa: cilInfo,
}
const itemIconsMap = {
  'Getting Started Guide': cilMediaPlay,
  'User Interface Overview': cilLightbulb,
  'Visit - New Customer': cilArrowRight,
  'Best Practices': cilStar,
  'Sales Fundamentals': cilCheckCircle,
  'Customer Psychology': cilPeople,
  'Objection Handling': cilCenterFocus,
  'Phone Etiquette & Communication': cilHeadphones,
  'Call Structure & Flow': cilPhone,
  'Lead Qualification Process': cilCheckCircle,
  'Opening Scripts': cilBullhorn,
  'Closing Techniques': cilFlagAlt,
  'Follow-up Templates': cilFile,
  'Role & Responsibilities': cilPeople,
  'Key Tasks & Activities': cilTask,
  'Performance Metrics': cilBarChart,
  'Frequently Asked Questions': cilInfo,
  'Troubleshooting Guide': cilLightbulb,
  'Quick Fixes': cilSpeedometer,
  // Arabic Titles
  'دليل البدء': cilMediaPlay,
  'نظرة عامة على الواجهة': cilLightbulb,
  'أفضل الممارسات': cilStar,
  'أساسيات البيع': cilCheckCircle,
  'فهم العميل': cilPeople,
  'معالجة الاعتراضات': cilCenterFocus,
  'آداب وأسلوب التواصل الهاتفي': cilHeadphones,
  'هيكلة المكالمة وتدفقها': cilPhone,
  'تأهيل العملاء المحتملين': cilCheckCircle,
  'سكربتات البداية': cilBullhorn,
  'تقنيات الإغلاق': cilFlagAlt,
  'قوالب المتابعة': cilFile,
  'الأدوار والمسؤوليات': cilPeople,
  'المهام الرئيسية': cilTask,
  'مؤشرات الأداء': cilBarChart,
  'الأسئلة الشائعة': cilInfo,
  'دليل الحلول': cilLightbulb,
  'حلول سريعة': cilSpeedometer,
}

const getPopularTopics = (lang) =>
  lang === 'ar'
    ? [
        {
          title: translations[lang].gettingStarted,
          icon: cilMediaPlay,
          color: 'primary',
          section: 'documentation',
        },
        {
          title: translations[lang].salesFundamentals,
          icon: cilCheckCircle,
          color: 'primary',
          section: 'sales-training',
        },
        { title: translations[lang].phoneScripts, icon: cilPhone, color: 'primary', section: 'scripts' },
        {
          title: translations[lang].performanceKPIs,
          icon: cilChartLine,
          color: 'primary',
          section: 'management',
        },
      ]
    : [
        {
          title: translations[lang].gettingStarted,
          icon: cilMediaPlay,
          color: 'primary',
          section: 'documentation',
        },
        {
          title: translations[lang].salesFundamentals,
          icon: cilCheckCircle,
          color: 'primary',
          section: 'sales-training',
        },
        { title: translations[lang].phoneScripts, icon: cilPhone, color: 'primary', section: 'scripts' },
        {
          title: translations[lang].performanceKPIs,
          icon: cilChartLine,
          color: 'primary',
          section: 'management',
        },
      ]

const HelpCenter = () => {
  // Default to Arabic as the main language for help center
  const [lang, setLang] = useState(LANGS.AR)
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [expandedItems, setExpandedItems] = useState(new Set())

  // Prepare categories for tab navigation - add Arabic if Arabic selected
  const helpCategories = [
    { id: 'all', name: translations[lang].allTopics, icon: cilInfo, color: 'primary' },
    { id: 'documentation', name: translations[lang].documentation, icon: cilBook, color: 'primary' },
    { id: 'training', name: translations[lang].training, icon: cilEducation, color: 'primary' },
    { id: 'scripts', name: translations[lang].scripts, icon: cilCode, color: 'primary' },
    { id: 'management', name: translations[lang].management, icon: cilPeople, color: 'primary' },
    { id: 'qa', name: translations[lang].qa, icon: cilInfo, color: 'primary' },
  ]

  // Compose help sections (AR: swap titles/contents to Arabic, fallback to EN for everything else)
  const enHelpSections = translations.en.helpSections
  const isAr = lang === 'ar'
  const helpSections = enHelpSections.map((section) => ({
    ...section,
    title: isAr && section.titleAr ? section.titleAr : section.title,
    description: isAr && section.descriptionAr ? section.descriptionAr : section.description,
    icon: iconsMap[section.id],
    color: 'primary',
    items: section.items.map((item) => ({
      ...item,
      title: isAr && item.titleAr ? item.titleAr : item.title,
      content: isAr && item.contentAr ? item.contentAr : item.content,
      badge: isAr && item.badgeAr ? item.badgeAr : item.badge,
      icon: itemIconsMap[(isAr && item.titleAr) ? item.titleAr : item.title] || cilInfo,
      path: (() => {
        // Unified path assignment: keep paths as English for both langs unless you have Arabic pages
        const pathsList = {
          documentation: [
            '/help/getting-started',
            '/help/ui-overview',
            '/help/best-practices',
          ],
          'sales-training': [
            '/help/sales-fundamentals',
            '/help/customer-psychology',
            '/help/objection-handling',
            
          ],
          'telesales-training': [
            '/help/phone-etiquette',
            '/help/call-structure',
            '/help/lead-qualification',
            '/help/visit-new-customer',
            
          ],
          scripts: [
            '/help/opening-scripts',
            '/help/closing-techniques',
            '/help/followup-templates',
          ],
          management: [
            '/help/role-responsibilities',
            '/help/key-tasks',
            '/help/performance-metrics',
          ],
          qa: [
            '/help/faq',
            '/help/troubleshooting',
            '/help/quick-fixes',
          ],
        }
        const sectionId = section.id
        const idx = section.items.findIndex((itm) =>
          (isAr && itm.titleAr && itm.titleAr === (item.titleAr || item.title))
            || itm.title === (item.titleAr || item.title)
        )
        return pathsList[sectionId]?.[idx] || undefined
      })(),
    })),
  }))

  const filteredSections =
    activeCategory === 'all'
      ? helpSections
      : helpSections.filter((section) =>
          // Allow 'training' to include both 'sales-training' and 'telesales-training'
          activeCategory === 'training'
            ? section.id === 'sales-training' || section.id === 'telesales-training'
            : section.id === activeCategory,
        )

  const handleSearch = (term) => {
    setSearchTerm(term)
    if (term.trim()) {
      setActiveCategory('all')
    }
  }

  // Case insensitive search for EN/AR on both EN and AR fields.
  const getFilteredContent = () => {
    if (!searchTerm.trim()) {
      return filteredSections
    }
    const term = searchTerm.toLowerCase()
    return helpSections
      .map((section) => {
        return {
          ...section,
          items: section.items.filter((item) =>
            [item.title, item.content, item.badge]
              .some(val => (val || '').toLowerCase().includes(term))
          ),
        }
      })
      .filter((section) => section.items.length > 0)
  }

  const displaySections = searchTerm.trim() ? getFilteredContent() : filteredSections

  return (
    <CContainer fluid className={`help-center-container py-4 ${isAr ? 'text-end' : ''}`} dir={isAr ? 'rtl' : 'ltr'}>

      {/* Header Section */}
      <CRow className="mb-5">
        <CCol>
          <div className="help-center-header text-center">
            <div className="hero-icon mb-3">
              <img src={logo} alt={isAr ? 'مركز المساعدة' : 'Help Center'} style={{ height: 60, borderRadius: 20 }} />
            </div>
            <p className="lead text-muted mb-4">{translations[lang].howCanWeHelp}</p>
            {/* Search Bar */}
            <div className="search-container mb-4" style={isAr ? { direction: 'rtl' } : {}}>
              <CFormInput
                type="text"
                placeholder={translations[lang].searchPlaceholder}
                className="help-search-input"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                style={isAr ? { textAlign: 'right' } : undefined}
              />
              <CIcon icon={cilSearch} className="search-icon text-primary" />
            </div>
          </div>
        </CCol>
      </CRow>

      {/* Navigation Tabs */}
      <CRow className="mb-4">
        <CCol>
          <CNav variant="tabs" className="help-nav-tabs" style={isAr ? { direction: 'rtl' } : {}}>
            {helpCategories.map((category) => (
              <CNavItem key={category.id}>
                <CNavLink
                  active={activeCategory === category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className="help-nav-link"
                >
                  <CIcon icon={category.icon} className="me-2" />
                  {category.name}
                </CNavLink>
              </CNavItem>
            ))}
          </CNav>
        </CCol>
      </CRow>

      {/* Popular Topics - Quick Access */}
      {!searchTerm.trim() && (
        <CRow className="mb-4">
          <CCol>
            <div className="popular-topics-section">
              <h6 className="popular-topics-title mb-3">
                <CIcon icon={cilStar} className="me-2 text-primary" />
                {translations[lang].popularTopics}
              </h6>
              <div className="popular-topics-grid" style={isAr ? { direction: 'rtl' } : {}}>
                {getPopularTopics(lang).map((topic, index) => (
                  <CButton
                    key={index}
                    color={topic.color}
                    variant="outline"
                    className="popular-topic-btn"
                    onClick={() => setActiveCategory(topic.section)}
                  >
                    <CIcon icon={topic.icon} className="me-2" />
                    {topic.title}
                  </CButton>
                ))}
              </div>
            </div>
          </CCol>
        </CRow>
      )}

      {/* Search Results Info */}
      {searchTerm.trim() && (
        <CRow className="mb-3">
          <CCol>
            <div className="search-results-info">
              <CBadge color="primary" className="search-results-badge">
                <CIcon icon={cilSearch} className="me-1" />
                {translations[lang].searchResults(
                  displaySections.reduce((total, section) => total + section.items.length, 0),
                  searchTerm
                )}
              </CBadge>
            </div>
          </CCol>
        </CRow>
      )}

      {/* Help Sections */}
      <CRow>
        {displaySections.length === 0 && (
          <CCol>
            <div className="no-results-container text-center py-5">
              <CIcon icon={cilSearch} size="4xl" className="text-primary mb-3" />
              <h4 className="text-muted">{translations[lang].noResults}</h4>
              <p className="text-muted mb-4">{translations[lang].tryAdjusting}</p>
              <CButton
                color="primary"
                variant="outline"
                onClick={() => {
                  setSearchTerm('')
                  setActiveCategory('all')
                }}
                >
                <CIcon icon={cilArrowRight} className="ms-1" />
                {translations[lang].showAllTopics}
                </CButton>
              </div>
              </CCol>
            )}
            {displaySections.length > 0 &&
              displaySections.map((section, iSection) => (
              <CCol lg={6} className="mb-4" key={section.id + lang}>
                <CCard className="help-section-card h-100">
                <CCardHeader className="help-section-header">
                  <div className="d-flex align-items-center">
                  <div className={`section-icon-wrapper bg-${section.color} me-3`}>
                    <CIcon icon={section.icon} size="xl" className="text-white" />
                  </div>
                  <div>
                    <h5 className="mb-1">{section.title}</h5>
                    <p className="text-muted small mb-0">{section.description}</p>
                  </div>
                  </div>
                </CCardHeader>
                <CCardBody className="help-section-body">
                  <CAccordion flush>
                  {section.items.map((item, index) => (
                    <CAccordionItem key={index + lang} className="help-accordion-item">
                    <CAccordionHeader className="help-accordion-header">
                      <div className={`d-flex align-items-center justify-content-between w-100 ${isAr ? 'ms-3' : 'me-3'}`}>
                      <div className="d-flex align-items-center">
                        <CIcon icon={item.icon} className={`me-2 text-${section.color}`} />
                        <span>{item.title}</span>
                      </div>
                      <CBadge color={section.color} shape="rounded-pill" className={isAr ? 'me-2' : 'ms-2'}>
                        {item.badge}
                      </CBadge>
                      </div>
                    </CAccordionHeader>
                    <CAccordionBody className="help-accordion-body">
                      <p className="mb-3">{item.content}</p>
                      <CButton
                      color={item.path ? section.color : 'secondary'}
                      variant="outline"
                      size="sm"
                      className="learn-more-btn"
                      onClick={() => {
                        // Always clickable: navigate to the specific item path if available,
                        // otherwise navigate to the main help page as a fallback.
                        if (item.path) {
                        navigate(item.path)
                        } else {
                        navigate('/help')
                        }
                      }}
                      aria-label="اعرف المزيد"
                      >
                      {/* Always show Arabic label "اعرف المزيد" and the arrow icon for consistency */}
                      اعرف المزيد
                      <CIcon icon={cilArrowRight} className={isAr ? 'me-1' : 'ms-1'} />
                      </CButton>
                    </CAccordionBody>
                    </CAccordionItem>
                  ))}
                  </CAccordion>
                </CCardBody>
                </CCard>
              </CCol>
              ))}
            </CRow>
      <CRow className="mt-5">
        <CCol>
          <CCard className="quick-help-card">
            <CCardBody className="text-center">
              <h5 className="mb-3">{translations[lang].stillNeedHelp}</h5>
              <p className="text-muted mb-4">
                {translations[lang].supportText}
              </p>
              <div className="d-flex justify-content-center gap-3">
                <CButton color="primary" variant="outline">
                  <CIcon icon={cilHeadphones} className="me-2" />
                  {translations[lang].contactSupport}
                </CButton>
                <CButton color="primary" variant="outline">
                  <CIcon icon={cilBook} className="me-2" />
                  {translations[lang].requestTraining}
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* Stats Section */}
      {!searchTerm.trim() && (
        <CRow className="mt-4">
          <CCol>
            <div className="help-stats-section text-center">
              <CRow>
                <CCol md={4}>
                  <div className="stat-item">
                    <CIcon icon={cilBook} className="text-primary mb-2" size="xl" />
                    <h4 className="stat-number">50+</h4>
                    <p className="stat-label">{translations[lang].helpArticles}</p>
                  </div>
                </CCol>
                <CCol md={4}>
                  <div className="stat-item">
                    <CIcon icon={cilInfo} className="text-primary mb-2" size="xl" />
                    <h4 className="stat-number">6</h4>
                    <p className="stat-label">{translations[lang].categories}</p>
                  </div>
                </CCol>
                <CCol md={4}>
                  <div className="stat-item">
                    <CIcon icon={cilStar} className="text-primary mb-2" size="xl" />
                    <h4 className="stat-number">24/7</h4>
                    <p className="stat-label">{translations[lang].supportAvailable}</p>
                  </div>
                </CCol>
              </CRow>
            </div>
          </CCol>
        </CRow>
      )}
    </CContainer>
  )
}

export default HelpCenter
