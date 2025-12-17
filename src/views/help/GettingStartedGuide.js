import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBell,
  cilChartLine,
  cilFile,
  cilLocationPin,
  cilMediaPlay,
  cilPhone,
  cilSpeedometer,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const GettingStartedGuide = () => {
  const sections = [
    {
      title: {
        en: 'Sales Management System - Admin Guide',
        ar: 'نظام إدارة المبيعات - دليل الإدارة',
      },
      description: {
        en: 'Internal knowledge base and operational guidelines for system administrators and field managers.',
        ar: 'قاعدة المعرفة الداخلية والإرشادات التشغيلية لإداريي النظام والمشرفين الميدانيين.',
      },
      type: 'text',
      content: {
        en: `
          <div class="welcome-section">
            <h3>🎯 Welcome to the Sales Management Admin Dashboard</h3>
            <p>Welcome to the <strong>DhyafaTech Sales Management System</strong> - your comprehensive platform for managing field operations, team performance, and customer relationships. This internal knowledge base will help you navigate the system efficiently and utilize all available features for optimal team management.</p>

            <blockquote>
              <strong>System Purpose:</strong> To provide administrators and field managers with powerful tools for monitoring operations, analyzing performance data, and maintaining efficient field sales processes through integrated management capabilities.
            </blockquote>

            <h4>System Capabilities</h4>
            <ul>
              <li><strong>📱 Field Team Management:</strong> Real-time tracking and operational oversight</li>
              <li><strong>🗺️ Route Optimization:</strong> AI-powered planning and performance monitoring</li>
              <li><strong>📊 Performance Analytics:</strong> Comprehensive reporting and KPI tracking</li>
              <li><strong>🤖 Automated Workflows:</strong> System automation for operational efficiency</li>
              <li><strong>🌐 Multi-Language Interface:</strong> Arabic and English administrative interfaces</li>
              <li><strong>🔒 Secure Access:</strong> Role-based permissions and data security</li>
            </ul>
          </div>
        `,
        ar: `
          <div class="welcome-section" dir="rtl">
            <h3>🎯 مرحبًا بك في لوحة تحكم إدارة المبيعات</h3>
            <p>مرحبًا بك في <strong>نظام إدارة المبيعات من ضيافة تك</strong> - منصتك الشاملة لإدارة العمليات الميدانية وأداء الفريق والعلاقات مع العملاء. ستساعدك قاعدة المعرفة الداخلية هذه على التنقل في النظام بكفاءة والاستفادة من جميع الميزات المتاحة لإدارة الفريق بصورة مثالية.</p>

            <blockquote>
              <strong>غرض النظام:</strong> توفير أدوات قوية للمدراء والمشرفين الميدانيين لمراقبة العمليات وتحليل بيانات الأداء والحفاظ على عمليات المبيعات الميدانية الفعالة من خلال القدرات الإدارية المتكاملة.
            </blockquote>

            <h4>قدرات النظام</h4>
            <ul>
              <li><strong>📱 إدارة الفرق الميدانية:</strong> التتبع اللحظي والإشراف التشغيلي</li>
              <li><strong>🗺️ تحسين المسارات:</strong> التخطيط المدعوم بالذكاء الاصطناعي ومراقبة الأداء</li>
              <li><strong>📊 تحليلات الأداء:</strong> التقارير الشاملة وتتبع مؤشرات الأداء</li>
              <li><strong>🤖 سير العمل الآلي:</strong> أتمتة النظام للكفاءة التشغيلية</li>
              <li><strong>🌐 واجهة متعددة اللغات:</strong> واجهات إدارية بالعربية والإنجليزية</li>
              <li><strong>🔒 الوصول الآمن:</strong> الصلاحيات المبنية على الأدوار وأمان البيانات</li>
            </ul>
          </div>
        `,
      },
    },
    {
      title: {
        en: 'System Overview & Architecture',
        ar: 'نظرة عامة على النظام والهيكلية',
      },
      description: {
        en: 'Understanding the core components and how they work together',
        ar: 'تعرف على المكونات الأساسية وكيفية تكاملها',
      },
      type: 'accordion',
      items: [
        {
          title: {
            en: 'Core System Modules',
            ar: 'الوحدات الأساسية للنظام',
          },
          content: {
            en: `
              <div class="module-grid">
                <div class="module-card">
                  <h5>👥 Customer Relationship Management (CRM)</h5>
                  <p>Comprehensive customer database with interaction history, preferences, and segmentation capabilities.</p>
                  <ul>
                    <li>360-degree customer profiles</li>
                    <li>Interaction timeline tracking</li>
                    <li>Customer value analysis</li>
                    <li>Lead scoring and qualification</li>
                  </ul>
                </div>

                <div class="module-card">
                  <h5>📍 Field Activity Management</h5>
                  <p>Real-time tracking and documentation of all field activities with location-based services.</p>
                  <ul>
                    <li>GPS-enabled visit logging</li>
                    <li>Photo and document capture</li>
                    <li>Offline data synchronization</li>
                    <li>Activity-based reporting</li>
                  </ul>
                </div>

                <div class="module-card">
                  <h5>🎯 Performance Analytics</h5>
                  <p>Advanced analytics and KPI tracking with customizable dashboards and predictive insights.</p>
                  <ul>
                    <li>Real-time KPI monitoring</li>
                    <li>Predictive performance modeling</li>
                    <li>Custom report generation</li>
                    <li>Goal tracking and alerts</li>
                  </ul>
                </div>

                <div class="module-card">
                  <h5>🗺️ Route Optimization</h5>
                  <p>AI-powered route planning and optimization with real-time adjustments and navigation.</p>
                  <ul>
                    <li>Dynamic route calculation</li>
                    <li>Traffic-aware planning</li>
                    <li>Customer priority weighting</li>
                    <li>Mobile navigation integration</li>
                  </ul>
                </div>
              </div>
            `,
            ar: `
              <div class="module-grid" dir="rtl">
                <div class="module-card">
                  <h5>👥 إدارة علاقات العملاء (CRM)</h5>
                  <p>قاعدة بيانات شاملة للعملاء مع سجل التفاعلات والتفضيلات وإمكانيات التقسيم.</p>
                  <ul>
                    <li>ملف عميل شامل 360 درجة</li>
                    <li>تتبع خط زمني للتفاعلات</li>
                    <li>تحليل قيمة العميل</li>
                    <li>تأهيل وتصنيف العملاء المحتملين</li>
                  </ul>
                </div>

                <div class="module-card">
                  <h5>📍 إدارة الأنشطة الميدانية</h5>
                  <p>تتبع حي وتوثيق لجميع الأنشطة الميدانية باستخدام خدمات الموقع الجغرافي.</p>
                  <ul>
                    <li>تسجيل الزيارات مع تفعيل GPS</li>
                    <li>التقاط الصور والمستندات</li>
                    <li>مزامنة البيانات دون اتصال</li>
                    <li>تقارير حسب الأنشطة</li>
                  </ul>
                </div>

                <div class="module-card">
                  <h5>🎯 تحليلات الأداء</h5>
                  <p>تحليلات متقدمة ومتابعة مؤشرات الأداء الرئيسية مع لوحات تحكم قابلة للتخصيص ورؤى تنبؤية.</p>
                  <ul>
                    <li>مراقبة مؤشرات الأداء الفورية</li>
                    <li>نمذجة تنبؤية للأداء</li>
                    <li>توليد تقارير مخصصة</li>
                    <li>متابعة الأهداف والتنبيهات</li>
                  </ul>
                </div>

                <div class="module-card">
                  <h5>🗺️ تحسين المسارات</h5>
                  <p>تخطيط وتحسين المسارات باستخدام الذكاء الاصطناعي مع تعديلات وتنقلات لحظية.</p>
                  <ul>
                    <li>حساب ديناميكي للمسارات</li>
                    <li>تخطيط يأخذ الزحام المروري</li>
                    <li>أولوية العملاء المرجحة</li>
                    <li>تكامل مع تطبيقات الملاحة</li>
                  </ul>
                </div>
              </div>
            `,
          },
        },
        {
          title: {
            en: 'User Roles & Permissions',
            ar: 'الأدوار والصلاحيات للمستخدمين',
          },
          content: {
            en: `
              <div class="roles-section">
                <h5>System User Hierarchy</h5>

                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Primary Responsibilities</th>
                      <th>Key Features Access</th>
                      <th>Reporting Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>System Administrator</strong></td>
                      <td>Platform configuration, user management, system maintenance</td>
                      <td>Full system access, user creation, role assignment</td>
                      <td>All levels</td>
                    </tr>
                    <tr>
                      <td><strong>Operations Manager</strong></td>
                      <td>Team oversight, route planning, performance monitoring</td>
                      <td>Team analytics, route assignment, performance dashboards</td>
                      <td>Regional/Team</td>
                    </tr>
                    <tr>
                      <td><strong>Sales Manager</strong></td>
                      <td>Sales strategy, team coaching, customer relationship oversight</td>
                      <td>Sales analytics, customer insights, team performance</td>
                      <td>Team</td>
                    </tr>
                    <tr>
                      <td><strong>Field Representative</strong></td>
                      <td>Customer visits, order capture, activity logging</td>
                      <td>Mobile app, route navigation, customer check-ins</td>
                      <td>Individual</td>
                    </tr>
                    <tr>
                      <td><strong>Customer Service</strong></td>
                      <td>Customer support, issue resolution, feedback collection</td>
                      <td>Customer profiles, interaction history, support tickets</td>
                      <td>Support</td>
                    </tr>
                  </tbody>
                </table>

                <div class="alert alert-info">
                  <strong>💡 Pro Tip:</strong> Each role has customized dashboards and features based on their specific responsibilities. Your interface will automatically adapt based on your assigned role.
                </div>
              </div>
            `,
            ar: `
              <div class="roles-section" dir="rtl">
                <h5>هيكلية المستخدمين في النظام</h5>

                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th>الدور</th>
                      <th>المسؤوليات الأساسية</th>
                      <th>الوصول للميزات</th>
                      <th>مستوى التقارير</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>مسؤول النظام</strong></td>
                      <td>إعداد المنصة، إدارة المستخدمين، صيانة النظام</td>
                      <td>وصول كامل للنظام، إنشاء مستخدمين، تحديد الأدوار</td>
                      <td>جميع المستويات</td>
                    </tr>
                    <tr>
                      <td><strong>مدير العمليات</strong></td>
                      <td>الإشراف على الفريق، تخطيط المسارات، متابعة الأداء</td>
                      <td>تحليلات الفريق، تعيين المسارات، لوحات أداء</td>
                      <td>إقليمي/فريق</td>
                    </tr>
                    <tr>
                      <td><strong>مدير المبيعات</strong></td>
                      <td>استراتيجية المبيعات، تدريب الفريق، متابعة علاقات العملاء</td>
                      <td>تحليلات المبيعات، رؤى العملاء، أداء الفريق</td>
                      <td>فريق</td>
                    </tr>
                    <tr>
                      <td><strong>مندوب ميداني</strong></td>
                      <td>زيارات العملاء، تسجيل الطلبات، تدوين الأنشطة</td>
                      <td>تطبيق الجوال، الملاحة، تسجيل الحضور</td>
                      <td>فردي</td>
                    </tr>
                    <tr>
                      <td><strong>خدمة العملاء</strong></td>
                      <td>الدعم، حل المشكلات، جمع الملاحظات</td>
                      <td>ملفات العملاء، سجل التفاعلات، تذاكر الدعم</td>
                      <td>دعم</td>
                    </tr>
                  </tbody>
                </table>

                <div class="alert alert-info">
                  <strong>💡 نصيحة:</strong> لكل دور لوحات تحكم وميزات مخصصة حسب المسؤوليات. سيتم تكييف الواجهة تلقائيًا وفقًا للدور المعين لك.
                </div>
              </div>
            `,
          },
        },
      ],
    },
    {
      title: {
        en: 'Quick Start Guide',
        ar: 'دليل البدء السريع',
      },
      description: {
        en: 'Step-by-step instructions to get you up and running in minutes',
        ar: 'إرشادات خطوة بخطوة للانطلاق في دقائق معدودة',
      },
      type: 'steps',
      items: [
        {
          title: {
            en: 'Complete Your Profile Setup',
            ar: 'اكمل إعداد ملفك الشخصي',
          },
          description: {
            en: 'Start by setting up your personal profile with accurate information. This ensures proper system integration and personalized experience.',
            ar: 'ابدأ بإعداد ملفك الشخصي بمعلومات دقيقة. هذا يضمن تكامل النظام الصحيح وتجربة مخصصة لك.',
          },
          image: '/src/assets/images/profile-setup.png',
        },
        {
          title: {
            en: 'Explore the Dashboard',
            ar: 'استكشف لوحة التحكم',
          },
          description: {
            en: 'Familiarize yourself with the main dashboard to understand key metrics, recent activities, and quick actions available to you.',
            ar: 'تعرف على لوحة التحكم الرئيسية لفهم المؤشرات الهامة والأنشطة الأخيرة والإجراءات السريعة المتاحة.',
          },
          image: '/src/assets/images/dashboard-overview.png',
        },
        {
          title: {
            en: 'Set Up Your First Customer Visit',
            ar: 'حدد أول زيارة عميل لك',
          },
          description: {
            en: 'Learn how to schedule and log customer visits, capture essential information, and document outcomes effectively.',
            ar: 'تعلّم كيفية جدولة وتسجيل زيارات العملاء، وتوثيق المعلومات والنتائج بشكل فعال.',
          },
          image: '/src/assets/images/customer-visit.png',
        },
        {
          title: {
            en: 'Configure Your Preferences',
            ar: 'قم بتخصيص تفضيلاتك',
          },
          description: {
            en: 'Customize notifications, language settings, and personal preferences to optimize your daily workflow.',
            ar: 'خصص الإشعارات، إعدادات اللغة، وتفضيلاتك الشخصية لتحسين سير عملك اليومي.',
          },
          image: '/src/assets/images/preferences.png',
        },
      ],
    },
    {
      title: {
        en: 'Essential Features Walkthrough',
        ar: 'دليل الميزات الأساسية',
      },
      description: {
        en: 'Key features you should master for maximum productivity',
        ar: 'أهم الميزات الواجب احترافها لتحقيق أعلى إنتاجية',
      },
      type: 'list',
      items: [
        {
          icon: cilLocationPin,
          title: {
            en: 'Interactive Map Interface',
            ar: 'واجهة الخريطة التفاعلية',
          },
          description: {
            en: 'Visual route planning with real-time GPS tracking, customer locations, and optimized navigation paths.',
            ar: 'تخطيط مسارات بصري مع تتبع GPS لحظي، وعرض مواقع العملاء ومسارات تنقل محسّنة.',
          },
        },
        {
          icon: cilPhone,
          title: {
            en: 'Mobile Check-in System',
            ar: 'نظام تسجيل الدخول من الجوال',
          },
          description: {
            en: 'Quick and easy customer visit logging with location verification, photo capture, and instant reporting.',
            ar: 'تسجيل زيارات العملاء بسرعة وسهولة مع تحقق الموقع، التقاط الصور، والتقارير الفورية.',
          },
        },
        {
          icon: cilChartLine,
          title: {
            en: 'Performance Dashboards',
            ar: 'لوحات متابعة الأداء',
          },
          description: {
            en: 'Real-time analytics showing KPIs, targets vs achievements, trends, and predictive insights for decision making.',
            ar: 'تحليلات فورية لمؤشرات الأداء، الأهداف مقابل الإنجازات، الاتجاهات، ورؤى تنبؤية لاتخاذ القرار.',
          },
        },
        {
          icon: cilBell,
          title: {
            en: 'Smart Notifications',
            ar: 'إشعارات ذكية',
          },
          description: {
            en: 'Customizable alerts for appointments, targets, customer follow-ups, and system updates with priority levels.',
            ar: 'تنبيهات قابلة للتخصيص للمواعيد والأهداف والمتابعة مع العملاء وتحديثات النظام مع أولويات مختلفة.',
          },
        },
        {
          icon: cilFile,
          title: {
            en: 'Document Management',
            ar: 'إدارة الوثائق',
          },
          description: {
            en: 'Secure file storage, version control, and easy sharing of contracts, quotations, and customer documentation.',
            ar: 'حفظ الملفات بشكل آمن، إدارة النسخ، ومشاركة العقود والعروض ووثائق العملاء بكل سهولة.',
          },
        },
      ],
    },
    {
      title: {
        en: 'Best Practices for Success',
        ar: 'أفضل الممارسات لتحقيق النجاح',
      },
      description: {
        en: 'Proven strategies and tips from top-performing sales professionals',
        ar: 'استراتيجيات مثبتة ونصائح من أفضل محترفي المبيعات',
      },
      type: 'tips',
      content: {
        en: `
          <h4>📈 Performance Optimization Tips</h4>
          <ul>
            <li><strong>Plan Your Day:</strong> Review your route and schedule at the start of each day</li>
            <li><strong>Document Everything:</strong> Log all customer interactions, even brief ones</li>
            <li><strong>Follow Up Promptly:</strong> Set reminders for follow-up actions</li>
            <li><strong>Use Location Services:</strong> Enable GPS for accurate visit logging</li>
            <li><strong>Regular Sync:</strong> Sync data when network is available</li>
            <li><strong>Battery Management:</strong> Keep devices charged for full-day operation</li>
          </ul>

          <h4>🚫 Common Mistakes to Avoid</h4>
          <ul>
            <li><strong>Don't Skip Check-ins:</strong> Always log customer visits for accurate reporting</li>
            <li><strong>Don't Ignore Notifications:</strong> Stay responsive to customer and system alerts</li>
            <li><strong>Don't Delay Data Entry:</strong> Enter information while fresh in your memory</li>
            <li><strong>Don't Work Offline Too Long:</strong> Sync regularly to avoid data conflicts</li>
          </ul>
        `,
        ar: `
          <h4 dir="rtl">📈 نصائح لتحسين الأداء</h4>
          <ul dir="rtl">
            <li><strong>خطط ليومك:</strong> راجع المسار والجدول الزمني في بداية كل يوم</li>
            <li><strong>وثّق كل شيء:</strong> سجل جميع التفاعلات مع العملاء حتى لو كانت موجزة</li>
            <li><strong>تابع فورًا:</strong> ضع تذكيرات للإجراءات اللاحقة</li>
            <li><strong>استخدم خدمات الموقع:</strong> فعّل GPS لتسجيل الزيارات بدقة</li>
            <li><strong>مزامنة منتظمة:</strong> قم بمزامنة البيانات عند توفر الشبكة</li>
            <li><strong>إدارة البطارية:</strong> حافظ على شحن الأجهزة طوال اليوم</li>
          </ul>

          <h4 dir="rtl">🚫 أخطاء شائعة يجب تجنبها</h4>
          <ul dir="rtl">
            <li><strong>لا تتجاهل تسجيل الحضور:</strong> سجل جميع زيارات العملاء لضمان دقة التقارير</li>
            <li><strong>لا تتجاهل الإشعارات:</strong> كن دائمًا متجاوبًا مع تنبيهات العملاء والنظام</li>
            <li><strong>لا تؤجل إدخال البيانات:</strong> أدخل المعلومات فورًا وهي في ذاكرتك</li>
            <li><strong>لا تعمل دون اتصال لفترة طويلة:</strong> قم بالمزامنة بانتظام لتجنب تضارب البيانات</li>
          </ul>
        `,
      },
    },
    {
      title: {
        en: 'Getting Help & Support',
        ar: 'الحصول على المساعدة والدعم',
      },
      description: {
        en: 'Resources available when you need assistance',
        ar: 'المصادر المتاحة عند حاجتك للدعم',
      },
      type: 'accordion',
      items: [
        {
          title: {
            en: 'Built-in Help System',
            ar: 'نظام المساعدة المدمج',
          },
          content: {
            en: `
              <p>Access comprehensive help documentation directly within the application:</p>
              <ul>
                <li><strong>Help Center:</strong> Browse topics by category</li>
                <li><strong>Contextual Help:</strong> Get help specific to current page</li>
                <li><strong>Search Function:</strong> Find answers quickly</li>
                <li><strong>Interactive Guides:</strong> Step-by-step walkthroughs</li>
              </ul>
            `,
            ar: `
              <p dir="rtl">يمكنك الوصول إلى مستندات الدعم الشاملة مباشرة داخل التطبيق:</p>
              <ul dir="rtl">
                <li><strong>مركز المساعدة:</strong> تصفح المواضيع حسب التصنيف</li>
                <li><strong>مساعدة سياقية:</strong> احصل على الدعم المناسب للصفحة الحالية</li>
                <li><strong>ميزة البحث:</strong> ابحث عن الإجابات بسرعة</li>
                <li><strong>أدلة تفاعلية:</strong> شروحات خطوة بخطوة</li>
              </ul>
            `,
          },
        },
        {
          title: {
            en: 'Support Channels',
            ar: 'قنوات الدعم',
          },
          content: {
            en: `
              <div class="support-channels">
                <div class="support-item">
                  <h6>📞 Phone Support</h6>
                  <p>24/7 technical support hotline</p>
                  <p><strong>English:</strong> +971 4 123 4567</p>
                  <p><strong>العربية:</strong> +971 4 123 4568</p>
                </div>

                <div class="support-item">
                  <h6>💬 Live Chat</h6>
                  <p>Real-time chat with support agents</p>
                  <p>Available during business hours (8 AM - 8 PM GST)</p>
                </div>

                <div class="support-item">
                  <h6>📧 Email Support</h6>
                  <p>support@dhyafatech.com</p>
                  <p>Response time: 2-4 hours during business hours</p>
                </div>

                <div class="support-item">
                  <h6>🎓 Training Resources</h6>
                  <p>Access to training videos, webinars, and documentation</p>
                  <p>Self-paced learning modules available 24/7</p>
                </div>
              </div>
            `,
            ar: `
              <div class="support-channels" dir="rtl">
                <div class="support-item">
                  <h6>📞 الدعم الهاتفي</h6>
                  <p>خط دعم فني على مدار الساعة</p>
                  <p><strong>الإنجليزية:</strong> +971 4 123 4567</p>
                  <p><strong>العربية:</strong> +971 4 123 4568</p>
                </div>

                <div class="support-item">
                  <h6>💬 الدردشة الحية</h6>
                  <p>تواصل فوري مع وكلاء الدعم</p>
                  <p>متاح خلال ساعات العمل (8 صباحًا - 8 مساءً بتوقيت الخليج)</p>
                </div>

                <div class="support-item">
                  <h6>📧 دعم البريد الإلكتروني</h6>
                  <p>support@dhyafatech.com</p>
                  <p>مدة الرد: 2-4 ساعات خلال الدوام</p>
                </div>

                <div class="support-item">
                  <h6>🎓 مصادر التدريب</h6>
                  <p>الوصول إلى فيديوهات، ندوات، وملفات تدريبية</p>
                  <p>دروس تعليمية متوفرة 24/7</p>
                </div>
              </div>
            `,
          },
        },
      ],
    },
    {
      title: {
        en: 'Important Notes & Requirements',
        ar: 'ملاحظات ومتطلبات هامة',
      },
      description: {
        en: 'System requirements and important considerations',
        ar: 'متطلبات النظام واعتبارات هامة',
      },
      type: 'warning',
      content: {
        en: `
          <h4>📱 Mobile Device Requirements</h4>
          <ul>
            <li><strong>Operating System:</strong> iOS 12+ or Android 8+</li>
            <li><strong>Storage:</strong> Minimum 2GB free space</li>
            <li><strong>Camera:</strong> Required for photo documentation</li>
            <li><strong>GPS:</strong> Essential for location tracking</li>
            <li><strong>Network:</strong> 4G/LTE recommended for best performance</li>
          </ul>

          <h4>🔐 Security Requirements</h4>
          <ul>
            <li>Strong password with minimum 8 characters</li>
            <li>Two-factor authentication recommended</li>
            <li>Regular password updates every 90 days</li>
            <li>Secure device with PIN/biometric lock</li>
          </ul>

          <h4>⚠️ Data Usage Guidelines</h4>
          <ul>
            <li>All customer data must be handled according to GDPR and local privacy laws</li>
            <li>Location data is used only for business purposes</li>
            <li>Regular data backups are performed automatically</li>
            <li>Report any data concerns immediately to security team</li>
          </ul>
        `,
        ar: `
          <h4 dir="rtl">📱 متطلبات أجهزة الجوال</h4>
          <ul dir="rtl">
            <li><strong>نظام التشغيل:</strong> iOS 12+ أو Android 8+</li>
            <li><strong>المساحة التخزينية:</strong> 2 جيجابايت على الأقل فارغة</li>
            <li><strong>الكاميرا:</strong> ضرورية لتوثيق الصور</li>
            <li><strong>GPS:</strong> أساسي لتتبع الموقع</li>
            <li><strong>الشبكة:</strong> يُفضل اتصال 4G/LTE لأفضل أداء</li>
          </ul>

          <h4 dir="rtl">🔐 متطلبات الأمان</h4>
          <ul dir="rtl">
            <li>كلمة مرور قوية بحد أدنى 8 محارف</li>
            <li>يفضل تفعيل التحقق بخطوتين</li>
            <li>تحديث كلمة المرور كل 90 يومًا</li>
            <li>تأمين الجهاز برمز أو بصمة</li>
          </ul>

          <h4 dir="rtl">⚠️ إرشادات لاستخدام البيانات</h4>
          <ul dir="rtl">
            <li>يجب التعامل مع بيانات العملاء حسب نظام حماية البيانات الأوروبي والقوانين المحلية</li>
            <li>يُستخدم بيانات المواقع فقط للأغراض العملية</li>
            <li>يتم عمل نسخ احتياطية دورية للبيانات تلقائيًا</li>
            <li>أبلِغ عن أي مخاوف تتعلق بالبيانات لفريق الأمان مباشرةً</li>
          </ul>
        `,
      },
    },
  ]

  const relatedTopics = [
    {
      title: { en: 'User Interface Overview', ar: 'نظرة عامة على واجهة المستخدم' },
      path: '/help/ui-overview',
      icon: cilSpeedometer,
    },
    {
      title: { en: 'Performance Dashboard Guide', ar: 'دليل لوحة أداء النظام' },
      path: '/help/performance-dashboard',
      icon: cilChartLine,
    },
    {
      title: { en: 'Mobile App Usage', ar: 'كيفية استخدام تطبيق الجوال' },
      path: '/help/mobile-app',
      icon: cilPhone,
    },
  ]

  const breadcrumbs = [{ en: 'Getting Started', ar: 'البدء' }]

  return (
    <HelpPageTemplate
      title={{ en: "Getting Started Guide", ar: 'دليل البدء' }}
      subtitle={{
        en: "Your comprehensive onboarding guide to the DhyafaTech Sales Management System - Everything you need to know to get started successfully",
        ar: "الدليل الشامل للإنضمام إلى نظام إدارة المبيعات ضيافة تك - كل ما تحتاج معرفته للانطلاق بنجاح"
      }}
      heroIcon={cilMediaPlay}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopics}
      difficulty={{ en: "Beginner", ar: "مبتدئ" }}
      estimatedTime={{ en: "15 min", ar: "15 دقيقة" }}
      lastUpdated="2024"
      language="multi"
    />
  )
}

export default GettingStartedGuide
