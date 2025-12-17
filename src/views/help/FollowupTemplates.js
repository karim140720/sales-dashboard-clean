import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilBullhorn, cilFile, cilFlagAlt, cilHeadphones, cilPeople } from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

// Helper to support dual-language content
const isArabic = (lang) => lang === 'ar'

const sectionsEn = [
  {
    title: 'The Science of Follow-up',
    description: 'Why consistent follow-up is critical for sales success',
    type: 'text',
    content: `
      <div class="followup-science">
        <h3>📧 The Follow-up Formula</h3>
        <p>Studies show that 80% of sales require 5+ follow-ups, yet 44% of salespeople give up after just one attempt. Professional follow-up is about persistence with purpose, not pressure.</p>
        <blockquote>
          <strong>"The fortune is in the follow-up."</strong> — The reality of sales success.
        </blockquote>
        <h4>📊 Follow-up Statistics</h4>
        <div class="followup-stats">
          <div class="stat-card">
            <h5>5+ Follow-ups</h5>
            <p>Required for 80% of sales</p>
          </div>
          <div class="stat-card">
            <h5>44% Give Up</h5>
            <p>After just one attempt</p>
          </div>
          <div class="stat-card">
            <h5>35% Response Rate</h5>
            <p>From personalized follow-ups</p>
          </div>
          <div class="stat-card">
            <h5>3x More Likely</h5>
            <p>Persistent reps to succeed</p>
          </div>
        </div>
      </div>
    `,
  },
  {
    title: 'Follow-up Timing & Strategy',
    description: 'When and how to follow up for maximum impact',
    type: 'steps',
    items: [
      {
        title: 'The Perfect Follow-up Sequence',
        description:
          'Strategic timing and methods for following up with prospects at each stage of the sales process.',
      },
      {
        title: 'Multi-Channel Follow-up',
        description:
          'Using email, phone, LinkedIn, and other channels strategically to maintain contact without being intrusive.',
      },
      {
        title: 'Personalization at Scale',
        description:
          'Creating personalized follow-up messages that feel individual while being efficient to produce.',
      },
      {
        title: 'Follow-up Automation',
        description:
          'Using technology to automate routine follow-ups while maintaining the personal touch for high-value prospects.',
      },
    ],
  },
  {
    title: 'Email Follow-up Templates',
    description: 'Professional email templates for different follow-up scenarios',
    type: 'accordion',
    items: [
      {
        title: 'Thank You & Confirmation Emails',
        content: `
          <div class="thank-you-emails">
            <h5>📧 Immediate Post-Call Follow-up</h5>
            <p>Send within 1 hour of any significant interaction to show professionalism and maintain momentum.</p>
            <h6>📋 Example Template</h6>
            <div class="email-templates">
              <div class="template-item">
                <h6>After an Intro Call</h6>
                <div class="email-content">
                  <p><strong>Subject:</strong> Thank You for Your Time – Next Steps for [Company]</p>
                  <p>Hi [Name],</p>
                  <p>Thank you for your time today to discuss your sales team’s coordination challenges. It was great learning about your current processes and goals for boosting efficiency.</p>
                  <p>As discussed, attached are:</p>
                  <ul>
                    <li>A case study of [Similar Company] with a 35% productivity improvement</li>
                    <li>An ROI calculator customized for your team</li>
                    <li>A timeline for implementation and support</li>
                  </ul>
                  <p>I’ll follow up on [day, date] to review any questions and discuss next steps. Feel free to reach out if you need anything in the meantime.</p>
                  <p>Best regards,<br/>[Your name]</p>
                </div>
              </div>
            </div>
            <h6>✅ Quick Tips</h6>
            <ul>
              <li><strong>Immediate send:</strong> Within one hour of the meeting</li>
              <li><strong>Specific reference:</strong> Mention what was discussed</li>
              <li><strong>Value add:</strong> Attach promised materials</li>
              <li><strong>Clear next step:</strong> Suggest a follow-up date</li>
              <li><strong>Make response easy:</strong> Provide a simple question if possible</li>
            </ul>
            <div class="alert alert-info">
              <strong>💡 Timing Impact:</strong> Emails sent within the hour are 7x more likely to get opened.
            </div>
          </div>
        `,
      },
      {
        title: 'Value-Added Follow-up Emails',
        content: `
          <div class="value-added-emails">
            <h5>🎁 Providing Ongoing Value</h5>
            <p>Stay top-of-mind by sharing relevant content, insights, and resources that help prospects even if they don't buy immediately.</p>
            ...
          </div>
        `,
      },
      {
        title: 'Objection Response Emails',
        content: `
          <div class="objection-response-emails">
            <h5>📧 Addressing Concerns by Email</h5>
            <p>When prospects raise objections or concerns, responding professionally by email gives them time to process information and shows you respect their thought process.</p>
            ...
          </div>
        `,
      },
    ],
  },
  {
    title: 'Phone Follow-up Scripts',
    description: 'Professional phone scripts for following up with prospects',
    type: 'list',
    items: [
      {
        icon: cilPeople,
        title: 'Check-in Calls',
        description:
          'Scripts for checking if prospects received materials or have questions about previous discussions.',
      },
      {
        icon: cilPeople,
        title: 'Question-Based Follow-up',
        description:
          'Using strategic questions to uncover concerns, gather feedback, and advance the conversation.',
      },
      {
        icon: cilPeople,
        title: 'Scheduling Follow-up',
        description:
          'Professional scripts for scheduling next meetings or calls without being pushy.',
      },
      {
        icon: cilPeople,
        title: 'Multi-Stakeholder Calls',
        description: 'Scripts for calls involving multiple decision-makers or team members.',
      },
      {
        icon: cilPeople,
        title: 'Breakthrough Calls',
        description:
          'Scripts for reconnecting with prospects who have gone quiet or stopped responding.',
      },
      {
        icon: cilPeople,
        title: 'Final Follow-up Calls',
        description:
          'Professional scripts for the final attempt before moving prospects to long-term nurturing.',
      },
    ],
  },
  {
    title: 'LinkedIn & Social Follow-up',
    description: 'Leveraging social media for professional follow-up and relationship building',
    type: 'text',
    content: `
      <div class="social-followup">
        <h3>💼 Social Media Follow-up Strategies</h3>
        <p>LinkedIn and other social platforms provide professional ways to stay connected and provide ongoing value to prospects.</p>
        ...
      </div>
    `,
  },
  {
    title: 'Follow-up Sequence Templates',
    description: 'Complete email and call sequences for different sales scenarios',
    type: 'steps',
    items: [
      {
        title: 'New Lead Nurturing Sequence',
        description:
          'A 30-day sequence for nurturing new leads who are not ready to buy immediately.',
        image: '/src/assets/images/new-lead-sequence.png',
      },
      {
        title: 'Post-Demo Follow-up Sequence',
        description:
          'Strategic follow-up after product demonstrations to address concerns and advance the sale.',
        image: '/src/assets/images/post-demo-sequence.png',
      },
      {
        title: 'Objection Handling Sequence',
        description:
          'A systematic approach to following up after prospects raise concerns or objections.',
        image: '/src/assets/images/objection-sequence.png',
      },
      {
        title: 'Lost Opportunity Recovery Sequence',
        description:
          'Professional methods for re-engaging prospects who previously declined or went silent.',
        image: '/src/assets/images/recovery-sequence.png',
      },
    ],
  },
  {
    title: 'Follow-up Tools & Technology',
    description: 'Leveraging automation and CRM tools for effective follow-up management',
    type: 'warning',
    content: `
      <h4>🛠️ Technology for Follow-up Success</h4>
      <div class="followup-technology">
        <h5>CRM Integration</h5>
        <ul>
          <li><strong>Automatic Reminders:</strong> Never miss a follow-up by syncing with your calendar</li>
          <li><strong>Activity Tracking:</strong> Document all interactions automatically</li>
          <li><strong>Template Library:</strong> Ready-made email and phone templates</li>
          <li><strong>Sequence Management:</strong> Automate follow-up campaigns</li>
          <li><strong>Analytics:</strong> Track open, reply, and engagement rates</li>
        </ul>
        <h5>Email Automation Tools</h5>
        <ul>
          <li><strong>Personalization:</strong> Dynamic content based on lead data</li>
          <li><strong>A/B Testing:</strong> Test subject lines and content</li>
          <li><strong>Scheduling:</strong> Send at optimal times</li>
          <li><strong>Tracking:</strong> Monitor opens, clicks, replies</li>
          <li><strong>Segmentation:</strong> Target specific groups</li>
        </ul>
      </div>
      <h4>📊 Follow-up Analytics</h4>
      <div class="followup-analytics">
        <h5>Key Metrics to Track</h5>
        <ul>
          <li><strong>Response Rate</strong></li>
          <li><strong>Open Rate</strong></li>
          <li><strong>Number of Touches per Sale</strong></li>
        </ul>
      </div>
      <div class="alert alert-success">
        <strong>💡 Technology Integration:</strong> The best follow-up combines automation for efficiency with personalization for effectiveness. Use technology to handle routine follow-ups so you can focus on high-value interactions.
      </div>
    `,
  },
];

// Arabic Content
const sectionsAr = [
  {
    title: 'علم المتابعة',
    description: 'لماذا المتابعة المستمرة ضرورية لنجاح المبيعات',
    type: 'text',
    content: `
      <div class="followup-science" dir="rtl">
        <h3>📧 معادلة المتابعة</h3>
        <p>تُظهر الدراسات أن 80٪ من المبيعات تتطلب أكثر من 5 متابعات، ومع ذلك 44٪ من مندوبي المبيعات يتوقفون بعد محاولة واحدة فقط. المتابعة المهنية تعني الإصرار الهادف وليس الضغط.</p>
        <blockquote>
          <strong>"الثروة في المتابعة."</strong> — واقع نجاح المبيعات.
        </blockquote>
        <h4>📊 إحصائيات المتابعة</h4>
        <div class="followup-stats">
          <div class="stat-card">
            <h5>5+ متابعات</h5>
            <p>مطلوبة لـ 80٪ من المبيعات</p>
          </div>
          <div class="stat-card">
            <h5>44٪ يتوقفون</h5>
            <p>بعد محاولة واحدة فقط</p>
          </div>
          <div class="stat-card">
            <h5>35٪ معدل استجابة</h5>
            <p>من المتابعات المخصصة</p>
          </div>
          <div class="stat-card">
            <h5>أكثر نجاحًا بثلاث مرات</h5>
            <p>المندوبون المثابرون ينجحون</p>
          </div>
        </div>
      </div>
    `,
  },
  {
    title: 'توقيت واستراتيجية المتابعة',
    description: 'متى وكيف تتم المتابعة لتحقيق أقصى تأثير',
    type: 'steps',
    items: [
      {
        title: 'تسلسل المتابعة المثالي',
        description: 'توقيت واستراتيجيات المتابعة مع العملاء في كل مرحلة من المبيعات.',
      },
      {
        title: 'المتابعة المتعددة القنوات',
        description: 'استخدام البريد الإلكتروني، الهاتف، لينكدإن، وقنوات أخرى للمحافظة على التواصل دون إزعاج.',
      },
      {
        title: 'التخصيص على نطاق واسع',
        description: 'إنشاء رسائل متابعة مخصصة تشعر العميل بأنها شخصية ولكن بكفاءة.',
      },
      {
        title: 'أتمتة المتابعة',
        description: 'استخدام التكنولوجيا لأتمتة الروتين مع الحفاظ على اللمسة الشخصية للعملاء ذوي القيمة العالية.',
      },
    ],
  },
  {
    title: 'قوالب المتابعة عبر البريد الإلكتروني',
    description: 'قوالب بريد إلكتروني احترافية لسيناريوهات متابعة مختلفة',
    type: 'accordion',
    items: [
      {
        title: 'رسائل الشكر والتأكيد',
        content: `
          <div class="thank-you-emails" dir="rtl">
            <h5>📧 متابعة فورية بعد المكالمة</h5>
            <p>أرسل خلال ساعة من أي تواصل مهم لإظهار المهنية والحفاظ على الزخم.</p>
            <h6>📋 أمثلة على القوالب</h6>
            <div class="email-templates">
              <div class="template-item">
                <h6>بعد مكالمة التعرف</h6>
                <div class="email-content">
                  <p><strong>الموضوع:</strong> شكرًا على نقاشنا - الخطوات التالية لشركة [Company]</p>
                  <p>عزيزي/عزيزتي [Name]،</p>
                  <p>شكرًا لوقتك اليوم للحديث عن تحديات تنسيق فريق المبيعات لديك. سررت بمعرفة العمليات الحالية وأهدافكم لتحسين الكفاءة.</p>
                  <p>كما ناقشنا، أرفقت التالي:</p>
                  <ul>
                    <li>دراسة حالة من [شركة مشابهة] بمكاسب إنتاجية 35٪</li>
                    <li>آلة حساب العائد على الاستثمار لفريقك</li>
                    <li>جدول تنفيذ ودعم</li>
                  </ul>
                  <p>سأتابع معك في [اليوم، التاريخ] لمناقشة الأسئلة والخطوات التالية. إذا احتجت أي شيء لا تتردد في التواصل.</p>
                  <p>أطيب التحيات،<br>[اسمك]</p>
                </div>
              </div>
            </div>
            <h6>✅ عناصر أساسية</h6>
            <ul>
              <li><strong>إرسال فوري:</strong> خلال ساعة من التواصل</li>
              <li><strong>ذكر محدد:</strong> أشِر لما تم مناقشته</li>
              <li><strong>تقديم قيمة:</strong> أرفق المواد الموعودة</li>
              <li><strong>خطوات واضحة:</strong> حدد موعد متابعة</li>
              <li><strong>سهولة الرد:</strong> اجعل الرد بسيطًا</li>
            </ul>
            <div class="alert alert-info">
              <strong>💡 تأثير التوقيت:</strong> الرسائل المرسلة خلال ساعة تزداد معدلات فتحها 7 أضعاف.
            </div>
          </div>
        `,
      },
      {
        title: 'رسائل المتابعة ذات القيمة',
        content: `
          <div class="value-added-emails" dir="rtl">
            <h5>🎁 تقديم قيمة مستمرة</h5>
            <p>ابق في الذاكرة بإرسال محتوى أو رؤى أو موارد مفيدة للعملاء حتى لو لم يشتروا فورًا.</p>
            ...
          </div>
        `,
      },
      {
        title: 'رسائل معالجة الاعتراضات',
        content: `
          <div class="objection-response-emails" dir="rtl">
            <h5>📧 الرد على الاعتراضات عبر البريد</h5>
            <p>عند ظهور اعتراض أو قلق، أرسل ردًا مهنيًا عبر البريد الإلكتروني ليأخذ العميل وقته ويدرك أنك تحترم طريقته في التفكير.</p>
            ...
          </div>
        `,
      },
    ],
  },
  {
    title: 'نصوص متابعة الهاتف',
    description: 'نصوص احترافية للمتابعة الهاتفية مع العملاء',
    type: 'list',
    items: [
      {
        icon: cilPeople,
        title: 'مكالمات الاطمئنان',
        description:
          'نصوص لسؤال العميل إذا استلم المواد أو لديه استفسارات عن المناقشات السابقة.',
      },
      {
        icon: cilPeople,
        title: 'متابعة باستخدام الأسئلة',
        description:
          'أسئلة استراتيجية لاكتشاف المخاوف وجمع التغذية الراجعة وتقدم المحادثة.',
      },
      {
        icon: cilPeople,
        title: 'جدولة المتابعة',
        description:
          'نصوص مهنية لجدولة مكالمات أو اجتماعات قادمة دون إلحاح.',
      },
      {
        icon: cilPeople,
        title: 'مكالمات متعددة الأطراف',
        description: 'نصوص لاتصالات مع عدة صناع قرار أو أعضاء فريق.',
      },
      {
        icon: cilPeople,
        title: 'مكالمات إعادة التفعيل',
        description:
          'نصوص لإعادة التواصل مع العملاء الذين توقفوا عن التفاعل.',
      },
      {
        icon: cilPeople,
        title: 'المتابعة النهائية',
        description:
          'نصوص احترافية لمحاولة أخيرة قبل نقل العملاء إلى رعاية طويلة الأمد.',
      },
    ],
  },
  {
    title: 'المتابعة عبر لينكدإن ووسائل التواصل',
    description: 'استخدام وسائل التواصل لبناء العلاقات والمتابعة المهنية',
    type: 'text',
    content: `
      <div class="social-followup" dir="rtl">
        <h3>💼 استراتيجيات المتابعة عبر وسائل التواصل</h3>
        <p>لينكدإن ومنصات أخرى توفر طرقًا مهنية للبقاء على اتصال وتقديم قيمة مستمرة للعملاء المحتملين.</p>
        ...
      </div>
    `,
  },
  {
    title: 'قوالب تسلسل المتابعة',
    description: 'تسلسلات كاملة للبريد الإلكتروني والهاتف لسيناريوهات مختلفة',
    type: 'steps',
    items: [
      {
        title: 'تسلسل رعاية العملاء الجدد',
        description: 'تسلسل من 30 يوم لرعاية العملاء غير الجاهزين للشراء مباشرةً.',
        image: '/src/assets/images/new-lead-sequence.png',
      },
      {
        title: 'تسلسل المتابعة بعد العرض',
        description: 'متابعة استراتيجية بعد العروض لمعالجة المخاوف ودفع الصفقة للأمام.',
        image: '/src/assets/images/post-demo-sequence.png',
      },
      {
        title: 'تسلسل معالجة الاعتراضات',
        description: 'نهج منظم لمتابعة العملاء بعد إبداء الاعتراضات أو المخاوف.',
        image: '/src/assets/images/objection-sequence.png',
      },
      {
        title: 'تسلسل استعادة العميل المفقود',
        description: 'طرق احترافية لإعادة التفاعل مع العملاء الذين توقفوا سابقًا.',
        image: '/src/assets/images/recovery-sequence.png',
      },
    ],
  },
  {
    title: 'أدوات وتقنيات المتابعة',
    description: 'الاستفادة من الأتمتة وأدوات إدارة العلاقات لمتابعة أكثر فاعلية',
    type: 'warning',
    content: `
      <h4>🛠️ التكنولوجيا لنجاح المتابعة</h4>
      <div class="followup-technology" dir="rtl">
        <h5>تكامل CRM</h5>
        <ul>
          <li><strong>تذكيرات تلقائية:</strong> لا تفوت متابعة أبدًا مع التكامل مع التقويم</li>
          <li><strong>تتبع النشاط:</strong> توثيق كل التفاعلات تلقائيًا</li>
          <li><strong>مكتبة القوالب:</strong> قوالب جاهزة للبريد والهاتف</li>
          <li><strong>إدارة التسلسل:</strong> حملات متابعة آلية</li>
          <li><strong>تحليلات:</strong> تتبع معدلات الفتح والاستجابة والتفاعل</li>
        </ul>
        <h5>أدوات أتمتة البريد</h5>
        <ul>
          <li><strong>تخصيص:</strong> محتوى ديناميكي حسب بيانات العميل</li>
          <li><strong>اختبار A/B:</strong> جرب مواضيع ومحتوى مختلف</li>
          <li><strong>الجدولة:</strong> أرسل في الأوقات المثلى</li>
          <li><strong>التتبع:</strong> راقب الفتحات والنقرات والردود</li>
          <li><strong>التقسيم:</strong> استهدف مجموعات محددة</li>
        </ul>
      </div>
      <h4>📊 تحليلات المتابعة</h4>
      <div class="followup-analytics" dir="rtl">
        <h5>أهم مؤشرات النجاح</h5>
        <ul>
          <li><strong>معدل الاستجابة</strong></li>
          <li><strong>معدل الفتح</strong></li>
          <li><strong>عدد المتابعات للصفقة</strong></li>
        </ul>
      </div>
      <div class="alert alert-success">
        <strong>💡 قوة التقنية:</strong> أفضل متابعة تجمع بين الأتمتة والكفاءة والتخصيص الفعال. استخدم التقنية للمهام الروتينية وركز وقتك على التفاعلات عالية القيمة.
      </div>
    `,
  },
]

const relatedTopics = [
  {
    title: 'Opening Scripts',
    path: '/help/opening-scripts',
    icon: cilBullhorn,
  },
  {
    title: 'Closing Techniques',
    path: '/help/closing-techniques',
    icon: cilFlagAlt,
  },
  {
    title: 'Phone Etiquette & Communication',
    path: '/help/phone-etiquette',
    icon: cilHeadphones,
  },
]

const relatedTopicsAr = [
  {
    title: 'نصوص البدء',
    path: '/help/opening-scripts',
    icon: cilBullhorn,
  },
  {
    title: 'تقنيات الإغلاق',
    path: '/help/closing-techniques',
    icon: cilFlagAlt,
  },
  {
    title: 'آداب الهاتف والاتصال',
    path: '/help/phone-etiquette',
    icon: cilHeadphones,
  },
]

const breadcrumbsEn = ['Scripts & Templates', 'Follow-up']
const breadcrumbsAr = ['النصوص والقوالب', 'المتابعة']

const FollowupTemplates = ({ language = 'en' }) => {
  const lang = language
  // Choose sections, topics, and breadcrumbs based on the current language
  const sections = isArabic(lang) ? sectionsAr : sectionsEn
  const topics = isArabic(lang) ? relatedTopicsAr : relatedTopics
  const breadcrumbs = isArabic(lang) ? breadcrumbsAr : breadcrumbsEn
  const title = isArabic(lang) ? 'قوالب المتابعة' : 'Follow-up Templates'
  const subtitle = isArabic(lang)
    ? 'أتقن فن المتابعة المهنية - تعلّم قوالب البريد ونصوص الهاتف واستراتيجيات التوقيت التي تُحوّل العملاء المحتملين لعملاء دائمين'
    : 'Master the art of professional follow-up - learn email templates, phone scripts, and timing strategies that convert prospects into customers'
  const diff = isArabic(lang) ? 'متوسط' : 'Intermediate'
  const estimatedTime = isArabic(lang) ? '٢٦ دقيقة' : '26 min'
  const year = '2024'

  return (
    <HelpPageTemplate
      title={title}
      subtitle={subtitle}
      heroIcon={cilFile}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={topics}
      difficulty={diff}
      estimatedTime={estimatedTime}
      lastUpdated={year}
      language={lang}
    />
  )
}

export default FollowupTemplates
