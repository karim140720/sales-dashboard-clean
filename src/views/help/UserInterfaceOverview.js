import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowRight,
  cilArrowTop,
  cilCloudDownload,
  cilDelete,
  cilInfo,
  cilLightbulb,
  cilMediaPlay,
  cilPencil,
  cilPlus,
  cilSearch,
  cilStar,
  cilViewStream,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const UserInterfaceOverview = ({ language = "ar" }) => {
  // English and Arabic translation objects for static texts
  const translations = {
    en: {
      pageTitle: "User Interface Overview",
      pageSubtitle:
        "Complete guide to the DhyafaTech interface - navigation, components, shortcuts, and best practices for maximum efficiency",
      difficulty: "Beginner",
      estimatedTime: "12 min",
      lastUpdated: "2024",
      breadcrumbs: ["User Interface"],
      relatedTopics: [
        {
          title: 'Getting Started Guide',
          path: '/help/getting-started',
          icon: cilMediaPlay,
        },
        {
          title: 'Best Practices',
          path: '/help/best-practices',
          icon: cilStar,
        },
        {
          title: 'Troubleshooting Guide',
          path: '/help/troubleshooting',
          icon: cilInfo,
        },
      ],
    },
    ar: {
      pageTitle: "نظرة عامة على واجهة المستخدم",
      pageSubtitle:
        "دليل شامل لواجهة ضيافة تك - التنقل والمكونات والاختصارات وأفضل الممارسات لتحقيق أقصى كفاءة",
      difficulty: "مبتدئ",
      estimatedTime: "١٢ دقيقة",
      lastUpdated: "٢٠٢٤",
      breadcrumbs: ["واجهة المستخدم"],
      relatedTopics: [
        {
          title: 'دليل البدء السريع',
          path: '/help/getting-started',
          icon: cilMediaPlay,
        },
        {
          title: 'أفضل الممارسات',
          path: '/help/best-practices',
          icon: cilStar,
        },
        {
          title: 'دليل استكشاف الأخطاء',
          path: '/help/troubleshooting',
          icon: cilInfo,
        },
      ],
    },
  }

  // Dual-language sections array. Each section gets both en/ar content.
  const sections = [
    {
      title: {
        en: 'Dashboard & Navigation Overview',
        ar: 'نظرة عامة على لوحة القيادة والتنقل',
      },
      description: {
        en: 'Understanding the main interface and navigation structure',
        ar: 'فهم الواجهة الرئيسية وهيكل التنقل',
      },
      type: 'text',
      content: {
        en: `
          <div class="ui-overview-section">
            <h3>🏠 Main Dashboard</h3>
            <p>The dashboard is your command center, providing a comprehensive overview of your daily activities, performance metrics, and quick access to essential functions. The interface is designed with a clean, modern layout that prioritizes usability and efficiency.</p>

            <h4>Key Dashboard Components:</h4>

            <div class="component-grid">
              <div class="component-card">
                <h5>📊 Performance Widgets</h5>
                <p>Real-time KPI displays showing your targets, achievements, and progress indicators.</p>
                <ul>
                  <li>Daily/Weekly/Monthly targets</li>
                  <li>Completion percentages</li>
                  <li>Trend indicators</li>
                  <li>Performance alerts</li>
                </ul>
              </div>

              <div class="component-card">
                <h5>📅 Activity Timeline</h5>
                <p>Chronological view of your scheduled activities, completed tasks, and upcoming appointments.</p>
                <ul>
                  <li>Today's schedule</li>
                  <li>Recent activities</li>
                  <li>Upcoming reminders</li>
                  <li>Quick actions</li>
                </ul>
              </div>

              <div class="component-card">
                <h5>🔔 Notification Center</h5>
                <p>Centralized notifications and alerts for important updates, messages, and system notifications.</p>
                <ul>
                  <li>Customer messages</li>
                  <li>System alerts</li>
                  <li>Team communications</li>
                  <li>Performance milestones</li>
                </ul>
              </div>

              <div class="component-card">
                <h5>🔍 Quick Search</h5>
                <p>Instant search functionality to find customers, orders, reports, and other data quickly.</p>
                <ul>
                  <li>Global search bar</li>
                  <li>Filter options</li>
                  <li>Recent searches</li>
                  <li>Keyboard shortcuts</li>
                </ul>
              </div>
            </div>
          </div>
        `,
        ar: `
          <div class="ui-overview-section" dir="rtl">
            <h3>🏠 لوحة القيادة الرئيسية</h3>
            <p>تعتبر لوحة القيادة مركز الأوامر الخاص بك، تقدم لك نظرة شاملة على أنشطتك اليومية ومقاييس الأداء والوصول السريع للوظائف الأساسية. تم تصميم الواجهة بشكل عصري ونظيف مع التركيز على سهولة الاستخدام والكفاءة.</p>

            <h4>المكونات الرئيسية للوحة القيادة:</h4>

            <div class="component-grid">
              <div class="component-card">
                <h5>📊 عناصر مؤشرات الأداء</h5>
                <p>عرض لمؤشرات الأداء الرئيسية في الوقت الفعلي يوضح أهدافك وإنجازاتك ومؤشرات التقدم.</p>
                <ul>
                  <li>أهداف يومية/أسبوعية/شهرية</li>
                  <li>نسب الإنجاز</li>
                  <li>مؤشرات الاتجاه</li>
                  <li>تنبيهات الأداء</li>
                </ul>
              </div>

              <div class="component-card">
                <h5>📅 الجدول الزمني للأنشطة</h5>
                <p>عرض زمني لأنشطتك المجدولة والمهام المنجزة والمواعيد القادمة.</p>
                <ul>
                  <li>جدول اليوم</li>
                  <li>الأنشطة الأخيرة</li>
                  <li>التذكيرات القادمة</li>
                  <li>إجراءات سريعة</li>
                </ul>
              </div>

              <div class="component-card">
                <h5>🔔 مركز الإشعارات</h5>
                <p>مكان مركزي للإشعارات والتنبيهات للمستجدات والرسائل والتنبيهات النظامية.</p>
                <ul>
                  <li>رسائل العملاء</li>
                  <li>تنبيهات النظام</li>
                  <li>اتصالات الفريق</li>
                  <li>معالم الأداء</li>
                </ul>
              </div>

              <div class="component-card">
                <h5>🔍 البحث السريع</h5>
                <p>وظيفة بحث فوري للعثور بسرعة على العملاء أو الطلبات أو التقارير أو البيانات الأخرى.</p>
                <ul>
                  <li>شريط البحث الشامل</li>
                  <li>خيارات التصفية</li>
                  <li>عمليات البحث الأخيرة</li>
                  <li>اختصارات لوحة المفاتيح</li>
                </ul>
              </div>
            </div>
          </div>
        `,
      },
    },
    {
      title: {
        en: 'Navigation Structure',
        ar: 'هيكل التنقل',
      },
      description: {
        en: 'Complete guide to the sidebar navigation and menu system',
        ar: 'دليل كامل لشريط التنقل الجانبي ونظام القوائم',
      },
      type: 'accordion',
      items: [
        {
          title: {
            en: 'Main Navigation Menu',
            ar: 'القائمة الرئيسية للتنقل',
          },
          content: {
            en: `
              <div class="nav-structure">
                <h5>🧭 Primary Navigation Sections</h5>

                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th>Section</th>
                      <th>Purpose</th>
                      <th>Key Features</th>
                      <th>Access Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Overview</strong></td>
                      <td>Performance summary and key metrics</td>
                      <td>KPIs, charts, recent activities</td>
                      <td>All users</td>
                    </tr>
                    <tr>
                      <td><strong>Customer Check-in</strong></td>
                      <td>Customer visit management</td>
                      <td>Visit logging, customer profiles, interactions</td>
                      <td>Sales roles</td>
                    </tr>
                    <tr>
                      <td><strong>User Management</strong></td>
                      <td>Team and user administration</td>
                      <td>User creation, role assignment, permissions</td>
                      <td>Administrators</td>
                    </tr>
                    <tr>
                      <td><strong>Plan Routing Assignment</strong></td>
                      <td>Route planning and optimization</td>
                      <td>Map interface, route creation, scheduling</td>
                      <td>Managers</td>
                    </tr>
                    <tr>
                      <td><strong>Orders</strong></td>
                      <td>Order management and tracking</td>
                      <td>Order entry, status tracking, fulfillment</td>
                      <td>Sales roles</td>
                    </tr>
                    <tr>
                      <td><strong>Performance</strong></td>
                      <td>Detailed analytics and reporting</td>
                      <td>Advanced reports, trend analysis, insights</td>
                      <td>All users</td>
                    </tr>
                    <tr>
                      <td><strong>Customer Management</strong></td>
                      <td>Comprehensive CRM functionality</td>
                      <td>Customer database, profiles, segmentation</td>
                      <td>All users</td>
                    </tr>
                    <tr>
                      <td><strong>Help Center</strong></td>
                      <td>Documentation and support</td>
                      <td>Guides, tutorials, knowledge base</td>
                      <td>All users</td>
                    </tr>
                  </tbody>
                </table>

                <div class="alert alert-info">
                  <strong>💡 Navigation Tip:</strong> Use the search functionality in the sidebar to quickly find any section or feature. The system remembers your frequently accessed areas for faster navigation.
                </div>
              </div>
            `,
            ar: `
              <div class="nav-structure" dir="rtl">
                <h5>🧭 أقسام التنقل الرئيسية</h5>
                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th>القسم</th>
                      <th>الغرض</th>
                      <th>الميزات الرئيسية</th>
                      <th>مستوى الوصول</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>نظرة عامة</strong></td>
                      <td>ملخص الأداء والمؤشرات الرئيسية</td>
                      <td>مؤشرات الأداء، الرسوم البيانية، الأنشطة الأخيرة</td>
                      <td>جميع المستخدمين</td>
                    </tr>
                    <tr>
                      <td><strong>تسجيل زيارة عميل</strong></td>
                      <td>إدارة زيارات العملاء</td>
                      <td>تسجيل الزيارة، ملفات العملاء، التفاعلات</td>
                      <td>المبيعات</td>
                    </tr>
                    <tr>
                      <td><strong>إدارة المستخدمين</strong></td>
                      <td>إدارة الفريق والمستخدمين</td>
                      <td>إنشاء مستخدم، تعيين أدوار، الصلاحيات</td>
                      <td>المدراء</td>
                    </tr>
                    <tr>
                      <td><strong>تخطيط وتعيين المسار</strong></td>
                      <td>تخطيط وتحسين المسارات</td>
                      <td>واجهة الخرائط، إنشاء المسارات، الجدولة</td>
                      <td>المدراء</td>
                    </tr>
                    <tr>
                      <td><strong>الطلبات</strong></td>
                      <td>إدارة وتتبع الطلبات</td>
                      <td>إدخال الطلبات، تتبع الحالة، التنفيذ</td>
                      <td>المبيعات</td>
                    </tr>
                    <tr>
                      <td><strong>الأداء</strong></td>
                      <td>تحليلات وتقارير متقدمة</td>
                      <td>تقارير متقدمة، تحليل الاتجاهات، رؤى</td>
                      <td>جميع المستخدمين</td>
                    </tr>
                    <tr>
                      <td><strong>إدارة العملاء</strong></td>
                      <td>نظام إدارة علاقات العملاء الشامل</td>
                      <td>قاعدة بيانات العملاء، الملفات الشخصية، التصنيفات</td>
                      <td>جميع المستخدمين</td>
                    </tr>
                    <tr>
                      <td><strong>مركز المساعدة</strong></td>
                      <td>الوثائق والدعم</td>
                      <td>أدلة، شروحات، قاعدة المعرفة</td>
                      <td>جميع المستخدمين</td>
                    </tr>
                  </tbody>
                </table>

                <div class="alert alert-info">
                  <strong>💡 نصيحة التنقل:</strong> استخدم البحث الجانبي للعثور بسرعة على أي قسم أو ميزة. النظام يتذكر الأماكن الأكثر وصولاً لديك للتنقل الأسرع.
                </div>
              </div>
            `,
          },
        },
        {
          title: {
            en: 'Mobile Navigation',
            ar: 'التنقل عبر الجوال',
          },
          content: {
            en: `
              <div class="mobile-nav">
                <h5>📱 Mobile Interface</h5>
                <p>The mobile interface is optimized for touch interactions and small screens while maintaining full functionality.</p>

                <h6>Bottom Navigation (Mobile)</h6>
                <ul>
                  <li><strong>Home:</strong> Dashboard and main overview</li>
                  <li><strong>Check-in:</strong> Quick customer visit logging</li>
                  <li><strong>Map:</strong> Route navigation and location services</li>
                  <li><strong>Profile:</strong> Personal settings and preferences</li>
                  <li><strong>More:</strong> Additional features and tools</li>
                </ul>

                <h6>Mobile-Specific Features:</h6>
                <ul>
                  <li>Swipe gestures for quick actions</li>
                  <li>Voice commands for hands-free operation</li>
                  <li>Offline mode for areas with poor connectivity</li>
                  <li>Quick access camera for photo documentation</li>
                  <li>GPS integration for automatic location tracking</li>
                </ul>
              </div>
            `,
            ar: `
              <div class="mobile-nav" dir="rtl">
                <h5>📱 واجهة الجوال</h5>
                <p>واجهة الجوال مُحسّنة لتفاعل اللمس والشاشات الصغيرة مع الحفاظ على نفس الوظائف الكاملة.</p>

                <h6>شريط التنقل السفلي (الهاتف)</h6>
                <ul>
                  <li><strong>الرئيسية:</strong> لوحة القيادة والنظرة العامة</li>
                  <li><strong>تسجيل الحضور:</strong> تسجيل زيارة العملاء بسرعة</li>
                  <li><strong>الخريطة:</strong> تنقل المسارات والخدمات المكانية</li>
                  <li><strong>الملف الشخصي:</strong> الإعدادات الشخصية والتفضيلات</li>
                  <li><strong>المزيد:</strong> ميزات وأدوات إضافية</li>
                </ul>
                <h6>ميزات خاصة بالجوال:</h6>
                <ul>
                  <li>إيماءات المسح لإجراءات سريعة</li>
                  <li>أوامر صوتية للتشغيل بدون استخدام اليدين</li>
                  <li>وضع عدم الاتصال لمناطق ضعف الاتصال</li>
                  <li>وصول سريع للكاميرا لتوثيق الصور</li>
                  <li>تكامل GPS لتتبع المواقع تلقائيًا</li>
                </ul>
              </div>
            `,
          },
        },
      ],
    },
    {
      title: {
        en: 'Interactive Elements Guide',
        ar: 'دليل العناصر التفاعلية',
      },
      description: {
        en: 'Understanding buttons, forms, tables, and other UI components',
        ar: 'فهم الأزرار والنماذج والجداول وغيرها من مكونات الواجهة',
      },
      type: 'steps',
      items: [
        {
          title: {
            en: 'Action Buttons & Icons',
            ar: 'أزرار الإجراءات والرموز',
          },
          description: {
            en: 'Learn the meaning and functionality of different button types and icons throughout the interface.',
            ar: 'تعرّف على معنى ووظائف أنواع الأزرار والرموز المختلفة في كل الواجهة.',
          },
          image: '/src/assets/images/buttons-icons.png',
        },
        {
          title: {
            en: 'Data Tables & Filtering',
            ar: 'الجداول وتصفية البيانات',
          },
          description: {
            en: 'Master the table interface with sorting, filtering, pagination, and bulk operations.',
            ar: 'اتقن واجهة الجداول مع الفرز والتصفية وتنقل الصفحات والعمليات المجمعة.',
          },
          image: '/src/assets/images/tables-filtering.png',
        },
        {
          title: {
            en: 'Forms & Data Entry',
            ar: 'النماذج وإدخال البيانات',
          },
          description: {
            en: 'Understand form layouts, validation, auto-save functionality, and data entry best practices.',
            ar: 'فهم تخطيط النماذج، والتحقق التلقائي، والميزات مثل الحفظ التلقائي، وأفضل ممارسات إدخال البيانات.',
          },
          image: '/src/assets/images/forms-data-entry.png',
        },
        {
          title: {
            en: 'Charts & Visualizations',
            ar: 'المخططات والتصورات',
          },
          description: {
            en: 'Interpret different chart types, interact with data visualizations, and export reports.',
            ar: 'فهم أنواع المخططات، والتفاعل مع التصورات البيانية، وتصدير التقارير.',
          },
          image: '/src/assets/images/charts-visualizations.png',
        },
      ],
    },
    {
      title: {
        en: 'Common Interface Patterns',
        ar: 'أنماط الواجهة الشائعة',
      },
      description: {
        en: 'Standardized UI patterns used throughout the application',
        ar: 'أنماط واجهة مستخدم موحدة مستخدمة في جميع أنحاء التطبيق',
      },
      type: 'list',
      items: [
        {
          icon: cilPlus,
          title: {
            en: 'Create/Add Actions',
            ar: 'إجراءات الإنشاء / الإضافة',
          },
          description: {
            en: 'Blue primary buttons with plus icons are used for creating new records, adding items, or starting new processes.',
            ar: 'تُستخدم الأزرار الزرقاء مع رمز الإضافة (+) لإنشاء سجلات أو عناصر جديدة أو بدء عمليات جديدة.',
          },
        },
        {
          icon: cilPencil,
          title: {
            en: 'Edit Actions',
            ar: 'إجراءات التحرير',
          },
          description: {
            en: 'Yellow or orange edit icons allow modification of existing data. Always check permissions before attempting edits.',
            ar: 'تسمح رموز التحرير الصفراء أو البرتقالية بتعديل البيانات الحالية. تحقق من الصلاحيات قبل التعديل.',
          },
        },
        {
          icon: cilViewStream,
          title: {
            en: 'View/Read Actions',
            ar: 'إجراءات العرض / القراءة',
          },
          description: {
            en: 'Eye icons or blue view buttons provide read-only access to detailed information without editing capabilities.',
            ar: 'رموز العين أو أزرار العرض الزرقاء تتيح الوصول للقراءة فقط للمعلومات بدون إمكانية التعديل.',
          },
        },
        {
          icon: cilDelete,
          title: {
            en: 'Delete Actions',
            ar: 'إجراءات الحذف',
          },
          description: {
            en: 'Red delete buttons or trash icons remove records. Most deletions require confirmation and some are restricted.',
            ar: 'الأزرار الحمراء أو رموز سلة المهملات تُستخدم للحذف. معظم عمليات الحذف تتطلب تأكيداً وبعضها مقيد.',
          },
        },
        {
          icon: cilCloudDownload,
          title: {
            en: 'Export/Download',
            ar: 'التصدير / التنزيل',
          },
          description: {
            en: 'Download icons allow data export in various formats (PDF, Excel, CSV). Check export permissions for large datasets.',
            ar: 'رموز التنزيل تتيح تصدير البيانات في عدة صيغ (PDF, Excel, CSV). تحقق من الصلاحيات عند تصدير بيانات كبيرة.',
          },
        },
        {
          icon: cilSearch,
          title: {
            en: 'Filter & Search',
            ar: 'التصفية والبحث',
          },
          description: {
            en: 'Filter icons open advanced filtering options. Search bars provide instant results with auto-complete suggestions.',
            ar: 'رموز الفلترة تفتح خيارات تصفية متقدمة. شريط البحث يعطي نتائج فورية مع اقتراحات تلقائية.',
          },
        },
        {
          icon: cilArrowTop,
          title: {
            en: 'Sort & Order',
            ar: 'الفرز والترتيب',
          },
          description: {
            en: 'Sort indicators show current ordering. Click column headers to change sort direction in tables and lists.',
            ar: 'مؤشرات الفرز تعرض الوضع الحالي. انقر عناوين الأعمدة لتغيير اتجاه الفرز بالجداول والقوائم.',
          },
        },
        {
          icon: cilArrowRight,
          title: {
            en: 'Navigation Arrows',
            ar: 'أسهم التنقل',
          },
          description: {
            en: 'Arrow icons indicate navigation paths, next steps, or expandable sections. Direction shows flow of process.',
            ar: 'أسهم التنقل تدل على المسارات أو الخطوات التالية أو الأقسام القابلة للتمديد. الاتجاه يوضح تسلسل العمل.',
          },
        },
      ],
    },
    {
      title: {
        en: 'Status Indicators & Badges',
        ar: 'مؤشرات الحالة والشارات',
      },
      description: {
        en: 'Understanding color-coded status systems and progress indicators',
        ar: 'فهم أنظمة الحالة المرمزة بالألوان ومؤشرات التقدم',
      },
      type: 'text',
      content: {
        en: `
          <div class="status-indicators">
            <h4>🎨 Color-Coded Status System</h4>

            <div class="status-grid">
              <div class="status-item">
                <div class="status-badge success">🟢 Active / Completed</div>
                <p>Green indicates successful completion, active status, or positive outcomes</p>
              </div>

              <div class="status-item">
                <div class="status-badge warning">🟡 Pending / In Progress</div>
                <p>Yellow/orange shows items requiring attention or currently being processed</p>
              </div>

              <div class="status-item">
                <div class="status-badge danger">🔴 Overdue / Failed</div>
                <p>Red indicates problems, overdue items, or failed processes requiring immediate action</p>
              </div>

              <div class="status-item">
                <div class="status-badge info">🔵 Information / Neutral</div>
                <p>Blue provides general information or neutral status updates</p>
              </div>

              <div class="status-item">
                <div class="status-badge secondary">⚫ Inactive / Disabled</div>
                <p>Gray indicates inactive, disabled, or archived items</p>
              </div>

              <div class="status-item">
                <div class="status-badge primary">🟣 System / Primary</div>
                <p>Purple represents system actions, primary functions, or default states</p>
              </div>
            </div>

            <h4>📊 Progress Indicators</h4>
            <ul>
              <li><strong>Progress Bars:</strong> Show completion percentage with color coding</li>
              <li><strong>Spinners:</strong> Indicate loading states and background processes</li>
              <li><strong>Steps:</strong> Multi-step processes with current position highlighting</li>
              <li><strong>Checkmarks:</strong> Completed tasks and verified actions</li>
            </ul>
          </div>
        `,
        ar: `
          <div class="status-indicators" dir="rtl">
            <h4>🎨 نظام الحالة بالألوان</h4>
            <div class="status-grid">
              <div class="status-item">
                <div class="status-badge success">🟢 نشط / مكتمل</div>
                <p>تشير الدائرة الخضراء إلى الإنجاز الناجح أو الحالة النشطة أو النتائج الإيجابية.</p>
              </div>
              <div class="status-item">
                <div class="status-badge warning">🟡 قيد الانتظار / جاري التنفيذ</div>
                <p>الأصفر/البرتقالي تعني أن العنصر يتطلب اهتماماً أو تحت المعالجة.</p>
              </div>
              <div class="status-item">
                <div class="status-badge danger">🔴 متأخر / فشل</div>
                <p>الأحمر يشير إلى مشاكل أو عناصر متأخرة أو عمليات فاشلة تتطلب إجراء عاجل.</p>
              </div>
              <div class="status-item">
                <div class="status-badge info">🔵 معلومات / حيادي</div>
                <p>الأزرق للمعلومات العامة أو تحديثات الحالة الحيادية.</p>
              </div>
              <div class="status-item">
                <div class="status-badge secondary">⚫ غير نشط / معطل</div>
                <p>الرمادي يدل على عناصر غير مفعلة أو معطلة أو مؤرشفة.</p>
              </div>
              <div class="status-item">
                <div class="status-badge primary">🟣 النظام / أساسي</div>
                <p>البنفسجي يمثل الإجراءات النظامية أو الوظائف الأساسية أو الحالات الافتراضية.</p>
              </div>
            </div>

            <h4>📊 مؤشرات التقدم</h4>
            <ul>
              <li><strong>شريط التقدم:</strong> يعرض نسبة الانتهاء بألوان مختلفة</li>
              <li><strong>عجلة الدوران:</strong> تدل على التحميل أو العمليات في الخلفية</li>
              <li><strong>الخطوات:</strong> للعمليات متعددة المراحل مع تمييز المرحلة الحالية</li>
              <li><strong>علامة الصح:</strong> للمهام المكتملة أو الإجراءات المؤكدة</li>
            </ul>
          </div>
        `,
      },
    },
    {
      title: {
        en: 'Keyboard Shortcuts & Efficiency Tips',
        ar: 'اختصارات لوحة المفاتيح ونصائح الكفاءة',
      },
      description: {
        en: 'Speed up your workflow with keyboard shortcuts and productivity tips',
        ar: 'سرع من سير عملك باستخدام الاختصارات ونصائح الإنتاجية',
      },
      type: 'accordion',
      items: [
        {
          title: {
            en: 'Global Shortcuts',
            ar: 'اختصارات عامة',
          },
          content: {
            en: `
              <div class="shortcuts-grid">
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + K</kbd>
                  <span>Global search</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + N</kbd>
                  <span>New record (context-dependent)</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + S</kbd>
                  <span>Save current form</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + F</kbd>
                  <span>Find in current page</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Esc</kbd>
                  <span>Close modal/dropdown</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + Shift + F</kbd>
                  <span>Full screen mode</span>
                </div>
              </div>
            `,
            ar: `
              <div class="shortcuts-grid" dir="rtl">
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + K</kbd>
                  <span>بحث شامل</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + N</kbd>
                  <span>سجل جديد (حسب السياق)</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + S</kbd>
                  <span>حفظ النموذج الحالي</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + F</kbd>
                  <span>بحث في الصفحة الحالية</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Esc</kbd>
                  <span>إغلاق النافذة المنبثقة/القائمة</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + Shift + F</kbd>
                  <span>وضع ملء الشاشة</span>
                </div>
              </div>
            `,
          },
        },
        {
          title: {
            en: 'Navigation Shortcuts',
            ar: 'اختصارات التنقل',
          },
          content: {
            en: `
              <div class="shortcuts-grid">
                <div class="shortcut-item">
                  <kbd>Alt + 1-9</kbd>
                  <span>Quick navigation to numbered menu items</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + ←→</kbd>
                  <span>Navigate between tabs</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + [ ]</kbd>
                  <span>Browser history navigation</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + R</kbd>
                  <span>Refresh current page</span>
                </div>
              </div>
            `,
            ar: `
              <div class="shortcuts-grid" dir="rtl">
                <div class="shortcut-item">
                  <kbd>Alt + ١-٩</kbd>
                  <span>تنقل سريع لأقسام القائمة المرقمة</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + ←→</kbd>
                  <span>التنقل بين علامات التبويب</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + [ ]</kbd>
                  <span>التنقل في سجل المتصفح</span>
                </div>
                <div class="shortcut-item">
                  <kbd>Ctrl/Cmd + R</kbd>
                  <span>تحديث الصفحة الحالية</span>
                </div>
              </div>
            `,
          },
        },
        {
          title: {
            en: 'Productivity Tips',
            ar: 'نصائح الإنتاجية',
          },
          content: {
            en: `
              <div class="tips-section">
                <h5>💡 Efficiency Boosters</h5>
                <ul>
                  <li><strong>Customize Your Dashboard:</strong> Rearrange widgets based on your daily workflow</li>
                  <li><strong>Use Quick Actions:</strong> Most pages have context-sensitive quick action menus</li>
                  <li><strong>Master Search:</strong> Use specific keywords and filters for faster results</li>
                  <li><strong>Set Up Templates:</strong> Create reusable templates for common tasks</li>
                  <li><strong>Keyboard Navigation:</strong> Use Tab and arrow keys to navigate forms quickly</li>
                  <li><strong>Batch Operations:</strong> Select multiple items for bulk actions when available</li>
                </ul>

                <h5>⚠️ Common Time Savers</h5>
                <ul>
                  <li>Auto-save prevents data loss during form completion</li>
                  <li>Recent items are prioritized in search results</li>
                  <li>Favorites system for frequently accessed records</li>
                  <li>Copy functionality between similar records</li>
                  <li>Quick duplicate feature for similar entries</li>
                </ul>
              </div>
            `,
            ar: `
              <div class="tips-section" dir="rtl">
                <h5>💡 معززات الكفاءة</h5>
                <ul>
                  <li><strong>تخصيص لوحة القيادة:</strong> أعد ترتيب الأدوات حسب جدول عملك اليومي</li>
                  <li><strong>استخدم الإجراءات السريعة:</strong> معظم الصفحات بها قوائم إجراءات سريعة حسب السياق</li>
                  <li><strong>إتقان البحث:</strong> استخدم كلمات مفتاحية محددة وفلاتر للوصول الأسرع</li>
                  <li><strong>إعداد القوالب:</strong> أنشئ قوالب قابلة لإعادة الاستخدام للمهام المتكررة</li>
                  <li><strong>التنقل بلوحة المفاتيح:</strong> استخدم Tab والأسهم للتنقل السريع في النماذج</li>
                  <li><strong>عمليات الدُفعات:</strong> حدد عدة عناصر لتنفيذ إجراءات مجمعة عند الإمكان</li>
                </ul>

                <h5>⚠️ أدوات توفير الوقت</h5>
                <ul>
                  <li>الحفظ التلقائي يمنع فقدان البيانات أثناء ملء النماذج</li>
                  <li>العناصر الأخيرة لها أولوية في نتائج البحث</li>
                  <li>نظام المفضلة للوصول السريع للسجلات المهمة</li>
                  <li>إمكانية النسخ بين السجلات المتشابهة</li>
                  <li>ميزة النسخ السريع للإدخالات المتشابهة</li>
                </ul>
              </div>
            `,
          },
        },
      ],
    },
    {
      title: {
        en: 'Accessibility & Inclusive Design',
        ar: 'دعم الوصول والتصميم الشامل',
      },
      description: {
        en: 'How the interface supports users with different abilities and preferences',
        ar: 'كيف تدعم الواجهة ذوي الاحتياجات المختلفة والتفضيلات',
      },
      type: 'tips',
      content: {
        en: `
          <h4>♿ Accessibility Features</h4>
          <ul>
            <li><strong>Keyboard Navigation:</strong> Full keyboard support for all functions</li>
            <li><strong>Screen Reader Support:</strong> ARIA labels and semantic HTML structure</li>
            <li><strong>High Contrast Mode:</strong> Enhanced visibility for low vision users</li>
            <li><strong>Large Text Option:</strong> Scalable font sizes up to 200%</li>
            <li><strong>Color Blind Support:</strong> Icons and patterns supplement color coding</li>
            <li><strong>Voice Commands:</strong> Speech-to-text input capabilities</li>
          </ul>

          <h4>🌍 Multi-Language Support</h4>
          <ul>
            <li><strong>RTL Support:</strong> Right-to-left text direction for Arabic</li>
            <li><strong>Unicode Compliance:</strong> Full support for international characters</li>
            <li><strong>Language Switching:</strong> Seamless English/Arabic toggle</li>
            <li><strong>Cultural Formatting:</strong> Date, number, and currency localization</li>
            <li><strong>Context Preservation:</strong> Language preference maintained across sessions</li>
          </ul>

          <h4>📱 Responsive Design</h4>
          <ul>
            <li><strong>Mobile Optimized:</strong> Touch-friendly interface for all screen sizes</li>
            <li><strong>Adaptive Layout:</strong> Content reflows based on available space</li>
            <li><strong>Gesture Support:</strong> Swipe, pinch, and tap gestures</li>
            <li><strong>Offline Capability:</strong> Core functionality works without internet</li>
            <li><strong>Progressive Enhancement:</strong> Enhanced features for capable devices</li>
          </ul>
        `,
        ar: `
          <h4 dir="rtl">♿ ميزات سهولة الوصول</h4>
          <ul dir="rtl">
            <li><strong>التنقل بلوحة المفاتيح:</strong> دعم كامل لجميع الوظائف</li>
            <li><strong>دعم قارئ الشاشة:</strong> استخدام ARIA وهيكل HTML دلالي</li>
            <li><strong>وضع التباين العالي:</strong> وضوح متزايد لضعاف البصر</li>
            <li><strong>خيارات تكبير الخط:</strong> أحجام خطوط قابلة للتكبير حتى ٢٠٠٪</li>
            <li><strong>دعم مصابي الألوان:</strong> رموز نقوش بجانب الترميز اللوني</li>
            <li><strong>الأوامر الصوتية:</strong> إمكانيات الإدخال بالصوت</li>
          </ul>
  
          <h4 dir="rtl">🌍 دعم متعدد اللغات</h4>
          <ul dir="rtl">
            <li><strong>دعم الكتابة من اليمين لليسار:</strong> للغة العربية</li>
            <li><strong>توافق Unicode:</strong> دعم كامل لجميع الرموز الدولية</li>
            <li><strong>تبديل اللغة:</strong> التبديل بين العربية والإنجليزية بسلاسة</li>
            <li><strong>تنسيق حسب الثقافة:</strong> تواريخ وأرقام وعملات حسب الإعدادات المحلية</li>
            <li><strong>حفظ التفضيلات:</strong> تذكر اللغة المختارة بين الجلسات</li>
          </ul>
  
          <h4 dir="rtl">📱 تصميم متجاوب</h4>
          <ul dir="rtl">
            <li><strong>واجهة متوافقة مع الجوال:</strong> سهلة اللمس لجميع الشاشات</li>
            <li><strong>تخطيط متكيف:</strong> إعادة ترتيب/تدفق المحتوى تلقائياً حسب المساحة</li>
            <li><strong>دعم الإيماءات:</strong> تمرير، تكبير، ونقر</li>
            <li><strong>العمل دون انترنت:</strong> الوظائف الأساسية تعمل بدون اتصال</li>
            <li><strong>تعزيز تدريجي:</strong> ميزات محسنة للأجهزة القوية</li>
          </ul>
        `,
      },
    },
  ]

  // Helper function to select text based on user's language
  const _ = (textObj) => {
    if (!textObj) return textObj // Handle undefined/null
    return typeof textObj === 'string' ? textObj : (textObj[language] || textObj['en'] || textObj)
  }

  // Localize all sections/items
  function localizeSection(sec) {
    if (!sec) return sec
    if (sec.items && Array.isArray(sec.items)) {
      return {
        ...sec,
        title: _(sec.title),
        description: _(sec.description),
        items: sec.items.map((it) => {
          if (!it) return it
          return typeof it === 'string'
            ? it
            : {
                ...it,
                title: _(it.title),
                description: _(it.description),
                content: it.content ? _(it.content) : undefined,
              }
        }).filter(Boolean),
      }
    }
    return {
      ...sec,
      title: _(sec.title),
      description: _(sec.description),
      content: sec.content ? _(sec.content) : undefined,
    }
  }
  const localizedSections = sections.map(localizeSection)

  return (
    <HelpPageTemplate
      title={translations[language].pageTitle}
      subtitle={translations[language].pageSubtitle}
      heroIcon={cilLightbulb}
      sections={localizedSections}
      breadcrumbs={translations[language].breadcrumbs}
      relatedTopics={translations[language].relatedTopics}
      difficulty={translations[language].difficulty}
      estimatedTime={translations[language].estimatedTime}
      lastUpdated={translations[language].lastUpdated}
      language={language}
    />
  )
}

export default UserInterfaceOverview
