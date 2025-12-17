import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilInfo, cilBook, cilSettings, cilChart, cilPeople, cilShieldAlt, cilMap, cilTask } from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

// أقسام الدليل بالعربية
const sectionsAr = [
  {
    title: 'نظرة عامة على النظام',
    description: 'تعرف على فكرة النظام وأهدافه الأساسية',
    type: 'accordion',
    items: [
      {
        title: 'ما هو نظام إدارة المبيعات والعمليات الميدانية؟',
        content: `
          <div class="faq-answer">
            <p>
              نظام إدارة المبيعات والعمليات الميدانية هو منصة متكاملة تهدف إلى تنظيم أعمال فرق المبيعات والمندوبين الميدانيين والمديرين.
              يوفّر النظام أدوات لإدارة العملاء، وتتبع الأنشطة الميدانية، وتحليل الأداء، وتحسين التواصل الداخلي.
            </p>
            <p>
              يسهّل النظام عملية <strong>تخطيط الزيارات</strong>، <strong>تسجيل الطلبات</strong>، و<strong>مراقبة الأداء</strong> بشكل لحظي،
              مما يساعد الشركات على اتخاذ قرارات مبنية على البيانات وتحسين كفاءة فرق العمل.
            </p>
          </div>
        `,
      },
    ],
  },
  {
    title: 'البنية الأساسية للنظام',
    description: 'مكونات النظام الرئيسية التي تعمل معًا لتقديم تجربة متكاملة',
    type: 'accordion',
    items: [
      {
        title: 'ما هي الوحدات الأساسية داخل النظام؟',
        content: `
          <div class="faq-answer">
            <ul dir="rtl">
              <li><strong>إدارة المستخدمين والصلاحيات:</strong> لتحديد الأدوار والوصول المسموح به لكل مستخدم.</li>
              <li><strong>إدارة العملاء:</strong> قاعدة بيانات شاملة لتفاصيل العملاء وسجل تفاعلاتهم.</li>
              <li><strong>تتبع الأنشطة الميدانية:</strong> عرض مواقع المندوبين ومتابعة الزيارات الميدانية.</li>
              <li><strong>التقارير والتحليلات:</strong> متابعة الأداء وتحليل المؤشرات الرئيسية (KPIs).</li>
              <li><strong>تخطيط المسارات:</strong> تحديد أفضل المسارات اليومية للمندوبين لتقليل الوقت وتحسين الكفاءة.</li>
              <li><strong>إدارة الطلبات:</strong> تسجيل ومتابعة الطلبات من الإنشاء إلى التسليم.</li>
              <li><strong>الإشعارات والتواصل:</strong> نظام تنبيهات ومراسلات داخلي لحظي.</li>
            </ul>
          </div>
        `,
      },
    ],
  },
  {
    title: 'إدارة المندوبين الميدانيين',
    description: 'كيفية استخدام النظام في إدارة الأنشطة اليومية للمندوبين',
    type: 'accordion',
    items: [
      {
        title: 'ما هي المهام اليومية للمندوب؟',
        content: `
          <div class="faq-answer">
            <ul dir="rtl">
              <li><strong>تسجيل الزيارات:</strong> توثيق زيارات العملاء وتفاصيل اللقاءات.</li>
              <li><strong>التقاط الصور والملاحظات:</strong> إرفاق صور وتقارير أثناء الزيارة.</li>
              <li><strong>تسجيل الطلبات:</strong> إدخال الطلب مباشرة من تطبيق الميدان.</li>
              <li><strong>تخطيط المسار:</strong> استخدام خريطة النظام لاختيار المسار الأمثل.</li>
              <li><strong>تتبع الأداء:</strong> عرض الأهداف اليومية والإنجازات المحققة.</li>
            </ul>
          </div>
        `,
      },
    ],
  },
  {
    title: 'إدارة العملاء والطلبات',
    description: 'كيف يساعد النظام في بناء علاقات قوية مع العملاء وإدارة المبيعات',
    type: 'accordion',
    items: [
      {
        title: 'ما هي وظائف إدارة العملاء؟',
        content: `
          <div class="faq-answer">
            <ul dir="rtl">
              <li><strong>إضافة عملاء جدد:</strong> تسجيل بيانات العملاء في قاعدة النظام.</li>
              <li><strong>سجل التفاعلات:</strong> تتبع تاريخ الزيارات والمكالمات والتواصل.</li>
              <li><strong>تحليل العملاء:</strong> تصنيف العملاء حسب النشاط أو حجم المبيعات.</li>
              <li><strong>إدارة الطلبات:</strong> ربط الطلبات بكل عميل وتتبع حالة التنفيذ.</li>
            </ul>
          </div>
        `,
      },
    ],
  },
  {
    title: 'التحليلات والتقارير',
    description: 'متابعة الأداء واتخاذ القرارات بناءً على البيانات',
    type: 'accordion',
    items: [
      {
        title: 'كيف تُعرض تقارير الأداء؟',
        content: `
          <div class="faq-answer">
            <p>يحتوي النظام على لوحة تحكم تفاعلية تعرض مؤشرات الأداء الرئيسية في الوقت الفعلي.</p>
            <ul dir="rtl">
              <li><strong>المبيعات اليومية:</strong> مقارنة الأهداف بالنتائج الفعلية.</li>
              <li><strong>أداء الفريق:</strong> تحليل الإنتاجية بين المندوبين.</li>
              <li><strong>تحليل الاتجاهات:</strong> عرض تطور الأداء عبر الفترات.</li>
              <li><strong>تقارير مخصصة:</strong> إمكانية تصدير البيانات إلى Excel أو PDF.</li>
            </ul>
          </div>
        `,
      },
    ],
  },
  {
    title: 'الأمان وخصوصية البيانات',
    description: 'التدابير التي يتخذها النظام لحماية البيانات وضمان الخصوصية',
    type: 'accordion',
    items: [
      {
        title: 'كيف يحافظ النظام على أمان البيانات؟',
        content: `
          <div class="faq-answer">
            <ul dir="rtl">
              <li><strong>تشفير الاتصالات:</strong> جميع البيانات تنتقل عبر بروتوكولات HTTPS الآمنة.</li>
              <li><strong>نظام الصلاحيات:</strong> تحديد دقيق لما يمكن لكل مستخدم رؤيته أو تعديله.</li>
              <li><strong>التدقيق والنسخ الاحتياطي:</strong> حفظ نسخ احتياطية دورية واسترجاع عند الحاجة.</li>
              <li><strong>تسجيل الأنشطة:</strong> مراقبة العمليات الحساسة لضمان الشفافية.</li>
            </ul>
          </div>
        `,
      },
    ],
  },
  {
    title: 'التطبيق والمزايا المتقدمة',
    description: 'استخدام التطبيق عبر الأجهزة المحمولة والقدرات الإضافية',
    type: 'accordion',
    items: [
      {
        title: 'ما هي مزايا النسخة المحمولة؟',
        content: `
          <div class="faq-answer">
            <ul dir="rtl">
              <li><strong>تصميم مخصص للجوال:</strong> تجربة سهلة للمندوبين أثناء التنقل.</li>
              <li><strong>العمل بدون إنترنت:</strong> إمكانية التسجيل والعمل حتى بدون اتصال، مع مزامنة لاحقة.</li>
              <li><strong>التكامل مع GPS:</strong> تحديد الموقع بدقة لتوثيق الزيارات.</li>
              <li><strong>إشعارات فورية:</strong> تنبيهات بالمهام والمستجدات لحظيًا.</li>
            </ul>
          </div>
        `,
      },
    ],
  },
  {
    title: 'أدوار المستخدمين',
    description: 'تعرّف على صلاحيات كل نوع من المستخدمين داخل النظام',
    type: 'accordion',
    items: [
      {
        title: 'ما هي الأدوار الأساسية؟',
        content: `
          <div class="faq-answer">
            <ul dir="rtl">
              <li><strong>المسؤول (Administrator):</strong> إدارة المستخدمين، الصلاحيات، وإعداد النظام.</li>
              <li><strong>مدير العمليات:</strong> متابعة فرق العمل، التخطيط للمسارات، ومراقبة الأهداف.</li>
              <li><strong>مدير المبيعات:</strong> الإشراف على مندوبي المبيعات وتحليل الأداء.</li>
              <li><strong>المندوب الميداني:</strong> تنفيذ الزيارات وتسجيل الطلبات والتقارير اليومية.</li>
              <li><strong>خدمة العملاء:</strong> متابعة العملاء والرد على استفساراتهم وملاحظاتهم.</li>
            </ul>
          </div>
        `,
      },
    ],
  },
  
]

const relatedTopicsAr = [
  { title: 'دليل البدء السريع', path: '/help/getting-started', icon: cilBook },
  { title: 'التقارير والتحليلات', path: '/help/analytics', icon: cilChart },
  { title: 'إدارة العملاء', path: '/help/customers', icon: cilPeople },
]

const FAQ = () => {
  const lang = 'ar'
  const title = '📘 دليل المستخدم لنظام إدارة المبيعات والعمليات الميدانية'
  const subtitle = 'شرح شامل لمكونات النظام، استخداماته اليومية، والصلاحيات المتاحة للمستخدمين'

  return (
    <HelpPageTemplate
      title={title}
      subtitle={subtitle}
      heroIcon={cilInfo}
      sections={sectionsAr}
      relatedTopics={relatedTopicsAr}
    />
  )
}

export default FAQ
