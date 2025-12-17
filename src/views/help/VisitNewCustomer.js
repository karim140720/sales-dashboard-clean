import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilMap, cilUserPlus, cilCamera } from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const VisitNewCustomer = () => {
  const sections = [
    {
      title: 'كيفية إنشاء وإكمال زيارة - عميل جديد',
      description: 'دليل خطوة بخطوة لإنشاء عميل جديد، بدء الزيارة، التقاط الصور، وإرسال الزيارة.',
      type: 'text',
      content: `
          <div class="help-article" dir="rtl">
            <h3>الملخص</h3>
            <p>يوضح هذا المقال كيفية قيام مندوب الميدان بإنشاء سجل عميل جديد، بدء الزيارة (تسجيل الوصول)، إرفاق الصور أو الوسائط الأخرى، إكمال الملاحظات، وإرسال الزيارة للمزامنة.</p>

            <h4>المتطلبات المسبقة</h4>
            <ul>
              <li>تثبيت التطبيق وتسجيل دخول المندوب</li>
              <li>منح أذونات الموقع والكاميرا</li>
              <li>يفضل وجود اتصال بالشبكة (يدعم التطبيق العمل دون اتصال والمزامنة لاحقًا)</li>
            </ul>

            <h4>الخطوات</h4>
            <ol>
              <li><strong>إنشاء العميل</strong> — اضغط <em>عميل جديد</em> وأدخل الاسم والهاتف والعنوان ثم احفظ.</li>
              <li><strong>بدء الزيارة / تسجيل الوصول</strong> — من صفحة العميل اضغط <em>بدء الزيارة</em> أو <em>تسجيل الوصول</em>. سيقوم التطبيق بتسجيل الطابع الزمني والإحداثيات الجغرافية إذا كانت متاحة.</li>
              <li><strong>التقاط الصور</strong> — استخدم كاميرا التطبيق لالتقاط الصور أو اختر من المعرض. التقط صورة للموقع وصورة لهوية العميل إذا لزم الأمر.</li>
              <li><strong>إرفاق المراجع</strong> — يمكن إرفاق روابط لصور مرجعية أو ملاحظات صوتية أو مقاطع فيديو قصيرة/GIF.</li>
              <li><strong>إكمال نموذج الزيارة</strong> — املأ الحقول المطلوبة وأضف الملاحظات وحدد نتيجة الزيارة.</li>
              <li><strong>إرسال الزيارة</strong> — اضغط <em>إكمال الزيارة</em> للحفظ والتحميل. في حالة عدم وجود اتصال، سيتم تخزين الزيارة محليًا ومزامنتها لاحقًا.</li>
            </ol>

            <h4>المشكلات الشائعة</h4>
            <ul>
              <li><strong>عدم توفر GPS:</strong> انتقل إلى منطقة مفتوحة وتحقق من إعدادات الموقع. إذا استمرت المشكلة، أضف ملاحظات العنوان يدويًا.</li>
              <li><strong>عدم إرفاق الصور:</strong> تحقق من أذونات الكاميرا والمعرض. أعد تشغيل التطبيق إذا لزم الأمر.</li>
              <li><strong>فشل التحميل:</strong> تحقق من الاتصال بالمزود والمزامنة.</li>
            </ul>

            <h4>النتيجة المتوقعة</h4>
            <p>يتم إنشاء سجل العميل، تسجيل الزيارة مع الطابع الزمني والإحداثيات (إن وجدت)، وظهور المرفقات في سجل الزيارة.</p>

            <p><strong>الوقت المتوقع:</strong> 2–5 دقائق</p>
            <p><strong>الوسوم:</strong> زيارات، عميل، صور، تسجيل-وصول، موبايل</p>
          </div>
        `,
    },
  ]

  const relatedTopics = [
    {
      title: 'دليل البدء',
      path: '/help/getting-started',
      icon: cilMap,
    },
    {
      title: 'الممارسات الفضلى',
      path: '/help/best-practices',
      icon: cilUserPlus,
    },
  ]

  const breadcrumbs = ['الوثائق', 'العميل']

  return (
    <HelpPageTemplate
      title="زيارة عميل جديد"
      subtitle="دليل شامل لإنشاء زيارة جديدة لعملاء جدد مع التقاط الصور والتوثيق"
      heroIcon={cilCamera}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopics}
      difficulty="مبتدئ"
      estimatedTime="5 دقائق"
      lastUpdated="2024"
      language="ar"
    />
  )
}

export default VisitNewCustomer
