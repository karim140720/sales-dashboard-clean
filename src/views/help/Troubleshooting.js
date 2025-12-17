import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilInfo, cilMediaPlay, cilStar, cilWarning } from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const sections = [
  {
    title: {
      en: 'Common Issues & Quick Fixes',
      ar: 'المشكلات الشائعة والحلول السريعة',
    },
    description: {
      en: 'Most frequent problems and their immediate solutions',
      ar: 'أكثر المشكلات تكرارًا وحلولها الفورية',
    },
    type: 'text',
    content: {
      en: `
        <div class="troubleshooting-intro">
          <h3>🔧 Troubleshooting Overview</h3>
          <p>This guide helps you resolve common issues with the DhyafaTech Sales Management System. Most problems can be solved with these simple steps before contacting technical support.</p>

          <div class="alert alert-info">
            <strong>💡 Pro Tip:</strong> Try the solutions in order. Most issues are resolved by the first few steps. Always restart your device and check your internet connection first.
          </div>
        </div>
      `,
      ar: `
        <div class="troubleshooting-intro" dir="rtl" style="text-align: right;">
          <h3>🔧 نظرة عامة على استكشاف الأخطاء وإصلاحها</h3>
          <p>يساعدك هذا الدليل في حل المشكلات الشائعة في نظام إدارة المبيعات من ضيافة تك. يمكن حل معظم المشكلات باتباع هذه الخطوات البسيطة قبل التواصل مع الدعم الفني.</p>

          <div class="alert alert-info">
            <strong>💡 نصيحة احترافية:</strong> جرب الحلول بالترتيب، حيث يتم حل معظم المشكلات في أولى الخطوات. أعد تشغيل جهازك دائمًا وتحقق من اتصال الإنترنت أولاً.
          </div>
        </div>
      `,
    },
  },
  {
    title: {
      en: 'Login & Authentication Issues',
      ar: 'مشكلات تسجيل الدخول والمصادقة',
    },
    description: {
      en: 'Problems with accessing the system and account authentication',
      ar: 'مشاكل في الوصول إلى النظام ومصادقة الحسابات',
    },
    type: 'accordion',
    items: [
      {
        title: {
          en: 'Cannot log in to the system',
          ar: 'لا يمكن تسجيل الدخول إلى النظام',
        },
        content: {
          en: `
            <div class="troubleshooting-steps">
              <h5>🔐 Login Troubleshooting Steps</h5>
              <ol>
                <li><strong>Check Credentials:</strong> Verify username and password are correct</li>
                <li><strong>Clear Browser Cache:</strong> Clear cookies and cached data</li>
                <li><strong>Try Different Browser:</strong> Test login in another browser</li>
                <li><strong>Check Account Status:</strong> Verify account is active and not locked</li>
                <li><strong>Reset Password:</strong> Use "Forgot Password" if credentials don't work</li>
                <li><strong>Contact Support:</strong> If still unable to login</li>
              </ol>

              <h5>📱 Mobile App Login Issues</h5>
              <ul>
                <li>Check if app needs updating</li>
                <li>Verify device has internet connection</li>
                <li>Clear app cache and data</li>
                <li>Reinstall app if necessary</li>
              </ul>
            </div>
          `,
          ar: `
            <div class="troubleshooting-steps" dir="rtl" style="text-align: right;">
              <h5>🔐 خطوات استكشاف مشاكل تسجيل الدخول</h5>
              <ol>
                <li><strong>التحقق من بيانات الدخول:</strong> تأكد من صحة اسم المستخدم وكلمة المرور</li>
                <li><strong>مسح ملفات المتصفح المؤقتة:</strong> احذف الكوكيز والبيانات المؤقتة</li>
                <li><strong>جرب متصفحًا آخر:</strong> حاول تسجيل الدخول من متصفح مختلف</li>
                <li><strong>التحقق من حالة الحساب:</strong> تأكد أن الحساب نشط وغير مقفل</li>
                <li><strong>إعادة تعيين كلمة المرور:</strong> استخدم "نسيت كلمة المرور" إذا تعذر الدخول</li>
                <li><strong>الاتصال بالدعم:</strong> إذا لم تتمكن من تسجيل الدخول بعد كل ذلك</li>
              </ol>

              <h5>📱 مشاكل تسجيل الدخول في التطبيق</h5>
              <ul>
                <li>تأكد من تحديث التطبيق</li>
                <li>تحقق من وجود اتصال بالإنترنت</li>
                <li>امسح بيانات التطبيق المؤقتة</li>
                <li>أعد تثبيت التطبيق إذا لزم الأمر</li>
              </ul>
            </div>
          `,
        },
      },
      {
        title: {
          en: 'Two-factor authentication not working',
          ar: 'المصادقة الثنائية لا تعمل',
        },
        content: {
          en: `
            <div class="troubleshooting-steps">
              <h5>🔐 2FA Troubleshooting</h5>
              <ol>
                <li><strong>Check Time Settings:</strong> Ensure device time is accurate</li>
                <li><strong>Verify Phone Number:</strong> Confirm registered number is correct</li>
                <li><strong>Check Signal Strength:</strong> Ensure good cellular or WiFi signal</li>
                <li><strong>Try Alternative Method:</strong> Use backup codes if available</li>
                <li><strong>Wait and Retry:</strong> Codes expire after 5 minutes</li>
                <li><strong>Disable/Re-enable 2FA:</strong> Contact admin to reset 2FA</li>
              </ol>

              <div class="alert alert-warning">
                <strong>⚠️ Security Note:</strong> If you suspect your 2FA has been compromised, contact security immediately and change all passwords.
              </div>
            </div>
          `,
          ar: `
            <div class="troubleshooting-steps" dir="rtl" style="text-align: right;">
              <h5>🔐 استكشاف مشاكل المصادقة الثنائية</h5>
              <ol>
                <li><strong>تحقق من إعدادات الوقت:</strong> تأكد من أن وقت الجهاز صحيح ودقيق</li>
                <li><strong>تأكد من رقم الهاتف:</strong> تحقق أن الرقم المسجل صحيح</li>
                <li><strong>تحقق من قوة الإشارة:</strong> تأكد من وجود شبكة قوية للاتصال</li>
                <li><strong>استخدم رمز احتياطي:</strong> إذا توفر لديك رموز احتياطية</li>
                <li><strong>انتظر وحاول مجددًا:</strong> تنتهي صلاحية الرموز بعد 5 دقائق</li>
                <li><strong>تواصل مع المسؤول:</strong> لطلب إعادة تفعيل المصادقة الثنائية إذا لزم الأمر</li>
              </ol>

              <div class="alert alert-warning">
                <strong>⚠️ ملاحظة أمنية:</strong> إذا كنت تشك أن المصادقة الثنائية تعرضت للاختراق، اتصل بالأمن فورًا وقم بتغيير جميع كلمات المرور.
              </div>
            </div>
          `,
        },
      },
      {
        title: {
          en: 'Account locked or suspended',
          ar: 'الحساب مقفل أو موقوف',
        },
        content: {
          en: `
            <div class="troubleshooting-steps">
              <h5>🔒 Account Recovery Process</h5>
              <p>If your account has been locked:</p>
              <ol>
                <li><strong>Identify Reason:</strong> Check email for lock notification</li>
                <li><strong>Wait Period:</strong> Some locks are temporary (15-30 minutes)</li>
                <li><strong>Contact Supervisor:</strong> For immediate business-critical access</li>
                <li><strong>Provide Verification:</strong> May need to verify identity</li>
                <li><strong>Security Review:</strong> Account may need security team review</li>
              </ol>

              <h5>🚫 Common Lock Reasons</h5>
              <ul>
                <li>Multiple failed login attempts</li>
                <li>Suspicious login activity</li>
                <li>Policy violations</li>
                <li>Inactive account cleanup</li>
              </ul>
            </div>
          `,
          ar: `
            <div class="troubleshooting-steps" dir="rtl" style="text-align: right;">
              <h5>🔒 خطوات استعادة الحساب</h5>
              <p>إذا تم قفل حسابك:</p>
              <ol>
                <li><strong>تحديد السبب:</strong> تحقق من البريد الإلكتروني لمعرفة سبب القفل</li>
                <li><strong>فترة الانتظار:</strong> بعض حالات القفل مؤقتة (15-30 دقيقة)</li>
                <li><strong>التواصل مع المشرف:</strong> لاستعادة الدخول العاجل للأعمال</li>
                <li><strong>تقديم إثبات الهوية:</strong> قد يكون مطلوبًا التحقق من الهوية</li>
                <li><strong>مراجعة الأمان:</strong> قد تتطلب الحالة مراجعة من فريق الأمن</li>
              </ol>

              <h5>🚫 أسباب القفل الشائعة</h5>
              <ul>
                <li>عدة محاولات دخول فاشلة</li>
                <li>نشاط تسجيل دخول مشبوه</li>
                <li>مخالفة السياسات</li>
                <li>تنظيف الحسابات غير النشطة</li>
              </ul>
            </div>
          `,
        },
      },
    ],
  },
  // ... Other sections rewritten similarly with en/ar objects for title, description, and content/items
]

// (The rest of the `sections` array should be rewritten analogously, with each text replaced by an object {en: "...", ar: "..."} for title, description, and content/items as appropriate.)

const relatedTopics = [
  {
    title: {
      en: 'Frequently Asked Questions',
      ar: 'الأسئلة الشائعة',
    },
    path: '/help/faq',
    icon: cilInfo,
  },
  {
    title: {
      en: 'Getting Started Guide',
      ar: 'دليل البدء السريع',
    },
    path: '/help/getting-started',
    icon: cilMediaPlay,
  },
  {
    title: {
      en: 'Best Practices',
      ar: 'أفضل الممارسات',
    },
    path: '/help/best-practices',
    icon: cilStar,
  },
]

const breadcrumbs = [{ en: 'Troubleshooting', ar: 'استكشاف الأخطاء وإصلاحها' }]

const Troubleshooting = () => {
  // You can use a context or prop to determine the language, for example:
  // const language = useContext(LanguageContext) || 'en';
  const language = 'ar' // Always use Arabic

  // Helper to translate sections recursively
  const translate = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map(translate)
    } else if (typeof obj === 'object' && obj !== null) {
      if ('en' in obj && 'ar' in obj) {
        return obj[language]
      }
      const out = {}
      for (const key in obj) {
        out[key] = translate(obj[key])
      }
      return out
    }
    return obj
  }

  return (
    <HelpPageTemplate
      title={sections[0].title[language]}
      subtitle={language === 'ar'
        ? 'حلول خطوة بخطوة للمشكلات الشائعة - من مشاكل تسجيل الدخول حتى تحسين الأداء، ستجد المساعدة هنا'
        : 'Step-by-step solutions for common issues - from login problems to performance optimization, find help here'}
      heroIcon={cilWarning}
      sections={translate(sections)}
      breadcrumbs={breadcrumbs.map(bc => bc[language] ?? bc)}
      relatedTopics={relatedTopics.map(rt => ({
        ...rt,
        title: rt.title[language]
      }))}
      difficulty={language === 'ar' ? 'مبتدئ' : 'Beginner'}
      estimatedTime={language === 'ar' ? '15 دقيقة' : '15 min'}
      lastUpdated="2024"
      language={language}
    />
  )
}

export default Troubleshooting
