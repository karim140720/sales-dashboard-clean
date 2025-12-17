import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilCenterFocus,
  cilChartLine,
  cilCheckCircle,
  cilFlagAlt,
  cilHeadphones,
  cilLightbulb,
  cilPeople,
  cilPhone,
  cilListNumbered,
  cilSearch,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const CallStructure = () => {
  const lang = 'ar'
  const sections = [
    {
      title: 'علم بنية المكالمة',
      description: 'لماذا يؤدي تدفق المكالمة المنظم إلى نتائج أفضل ورضا العملاء',
      type: 'text',
      content: `
        <div class="call-structure-intro" dir="rtl">
          <h3>📞 بناء أطر المكالمات الفعالة</h3>
          <p>تتبع كل مكالمة ناجحة بنية مثبتة. تماماً مثل القصة المكتوبة جيداً، تمتلك مكالمات المبيعات الفعالة بداية ومنتصف ونهاية واضحة. توجّه البنية الصحيحة المحادثة بشكل طبيعي مع ضمان استيفاء جميع الأهداف.</p>

          <blockquote dir="rtl">
            <strong>"الفشل في التخطيط هو تخطيط للفشل."</strong> — أساس نجاح المكالمة المنظمة.
          </blockquote>

          <h4>🎯 فوائد المكالمات المنظمة</h4>
          <div class="benefits-grid">
            <div class="benefit-card">
              <h5>الاتساق</h5>
              <p>كل مكالمة تتبع النمط المهني نفسه</p>
            </div>
            <div class="benefit-card">
              <h5>الاكتمال</h5>
              <p>تمت معالجة جميع الأهداف بشكل منهجي</p>
            </div>
            <div class="benefit-card">
              <h5>الثقة</h5>
              <p>البنية تقلل القلق وتحسّن الأداء</p>
            </div>
            <div class="benefit-card">
              <h5>النتائج</h5>
              <p>تحقق المكالمات المنظمة معدلات تحويل أعلى</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'الإطار الكامل لبنية المكالمة',
      description: 'دليل خطوة بخطوة لتنظيم كل محادثة هاتفية لتحقيق أقصى تأثير',
      type: 'steps',
      items: [
        {
          title: 'الافتتاح (0-30 ثانية)',
          description:
            'الانطباع الأول الحرج. عرّف بنفسك، اذكر هدفك، وبنِ علاقة أولية.',
          image: '/src/assets/images/call-opening.png',
        },
        {
          title: 'الاستكشاف (2-5 دقائق)',
          description:
            'افهم احتياجات العميل من خلال الأسئلة الاستراتيجية. اجمع المعلومات للتأهيل وتخصيص أسلوبك.',
          image: '/src/assets/images/discovery-phase.png',
        },
        {
          title: 'العرض (3-8 دقائق)',
          description:
            'قدّم حلك مع التركيز على الفوائد التي تهم العميل. اجعله حوارياً وجذاباً.',
          image: '/src/assets/images/solution-presentation.png',
        },
        {
          title: 'معالجة الاعتراضات (2-5 دقائق)',
          description:
            'عالج المخاوف باحتراف باستخدام تقنيات مثبتة. حوّل الاعتراضات إلى فرص.',
          image: '/src/assets/images/objection-handling.png',
        },
        {
          title: 'الإغلاق (1-3 دقائق)',
          description:
            'أمن الالتزام وحدد الخطوات التالية. اختم كل مكالمة بعناصر عمل واضحة.',
          image: '/src/assets/images/call-closing.png',
        },
      ],
    },
    {
      title: 'نصوص افتتاح وتقنيات البداية',
      description: 'كيف تبدأ المكالمات باحتراف وتحدد النبرة المناسبة',
      type: 'accordion',
      items: [
        {
          title: 'معادلة الافتتاح المثالية',
          content: `
            <div class="opening-formula" dir="rtl">
              <h5>🎬 الافتتاح ذو الثلاثة أجزاء</h5>
              <p>تبدأ كل مكالمة رائعة بافتتاح قوي يحقق ثلاثة أهداف حرجة:</p>

              <h6>1️⃣ التحية والتعريف</h6>
              <ul>
                <li><strong>اذكر اسمك:</strong> "معك [اسمك الكامل]"</li>
                <li><strong>اسم الشركة:</strong> "من شركة ضيافة تك"</li>
                <li><strong>المنصب المهني:</strong> "أنا مستشار مبيعات"</li>
                <li><strong>نطق واضح:</strong> تحدث ببطء ووضوح</li>
              </ul>

              <h6>2️⃣ طلب الإذن للمتابعة</h6>
              <ul>
                <li><strong>استفسر عن الوقت:</strong> "هل الوقت مناسب للحديث؟"</li>
                <li><strong>احترم جدولهم:</strong> "أعلم أنك مشغول، سأكون مختصراً"</li>
                <li><strong>اعرض التأجيل:</strong> "هل وقت آخر أنسب؟"</li>
                <li><strong>اعترف بأدب:</strong> "شكراً لاستقبال مكالمتي"</li>
              </ul>

              <h6>3️⃣ اذكر هدفك</h6>
              <ul>
                <li><strong>كن محدداً:</strong> "أتصل بخصوص احتياجات إدارة المبيعات لديك"</li>
                <li><strong>أظهر القيمة:</strong> "لدي أفكار قد تساعد فريقك"</li>
                <li><strong>كن مختصراً:</strong> 10-15 ثانية كحد أقصى</li>
                <li><strong>خلق الاهتمام:</strong> "لاحظ العديد من عملائنا تحسن بنسبة 30%"</li>
              </ul>

              <h6>📋 أمثلة نصوص افتتاح</h6>
              <div class="script-examples">
                <div class="script-item">
                  <h6>افتتاح احترافي</h6>
                  <p><strong>أنت:</strong> "مرحباً، معك [اسمك] من ضيافة تك. هل أتحدث مع [اسم العميل]؟"</p>
                  <p><strong>العميل:</strong> "نعم، أنا [اسم العميل]."</p>
                  <p><strong>أنت:</strong> "رائع، شكراً لاستقبال مكالمتي. أتصل لأن شركتك قد تستفيد من منصة إدارة المبيعات. هل الوقت مناسب لمحادثة قصيرة مدتها دقيقتان؟"</p>
                </div>

                <div class="script-item">
                  <h6>افتتاح مع توصية</h6>
                  <p><strong>أنت:</strong> "مرحباً [اسم العميل]، معك [اسمك] من ضيافة تك. اقترح [معرف مشترك] التواصل معك بخصوص تحسين فريق المبيعات. هل لديك لحظة لمناقشة كيف يمكننا المساعدة؟"</p>
                </div>

                <div class="script-item">
                  <h6>افتتاح متابعة</h6>
                  <p><strong>أنت:</strong> "مرحباً [اسم العميل]، معك [اسمك] من ضيافة تك أتابع محادثتنا السابقة حول تحسين عمليات المبيعات. أتمنى أن تكون المعلومات التي أرسلتها مفيدة."</p>
                </div>
              </div>
            </div>
          `,
        },
        {
          title: 'أخطاء الافتتاح الشائعة',
          content: `
            <div class="opening-mistakes" dir="rtl">
              <h5>❌ ما يقتل المكالمات في أول 10 ثوانٍ</h5>

              <h6>البدء بقوة مفرطة</h6>
              <ul>
                <li><strong>المشكلة:</strong> "أحتاج أن أتحدث معك عن فرصة مثيرة!"</li>
                <li><strong>النتيجة:</strong> تبدو كعرض بيع تقليدي، تثير المقاومة</li>
                <li><strong>بدلاً من ذلك:</strong> كن احترافياً ومحدداً في هدفك</li>
              </ul>

              <h6>الغموض الزائد</h6>
              <ul>
                <li><strong>المشكلة:</strong> "أتصل لأعرف إن كنت مهتماً بخدماتنا"</li>
                <li><strong>النتيجة:</strong> العميل لا لديه سياق، يحتمل الرفض</li>
                <li><strong>بدلاً من ذلك:</strong> راجع شيئاً محدداً عن أعمالهم</li>
              </ul>

              <h6>عدم طلب الإذن</h6>
              <ul>
                <li><strong>المشكلة:</strong> الدخول مباشرة في العرض دون التحقق من الوقت</li>
                <li><strong>النتيجة:</strong> يشعر العميل أنه تم استهدافه ويصبح دفاعياً</li>
                <li><strong>بدلاً من ذلك:</strong> اسأل دائماً "هل الوقت مناسب؟" أو اعرض التأجيل</li>
              </ul>

              <h6>رداءة جودة الصوت</h6>
              <ul>
                <li><strong>المشكلة:</strong> صوت مكتوم، ضوضاء خلفية، اتصال سيء</li>
                <li><strong>النتيجة:</strong> العميل لا يسمع بوضوح، يفقد الاهتمام</li>
                <li><strong>بدلاً من ذلك:</strong> تأكد من جودة صوت ممتازة وبيئة احترافية</li>
              </ul>

              <div class="alert alert-warning">
                <strong>⚠️ قاعدة الانطباع الأول:</strong> لديك بالضبط 7 ثوانٍ لترك انطباع أولي إيجابي عبر الهاتف. استخدمهم بحكمة.
              </div>
            </div>
          `,
        },
      ],
    },
    {
      title: 'مرحلة الاستكشاف وطرح الأسئلة',
      description: 'فن طرح الأسئلة الصحيحة لاكتشاف احتياجات العميل',
      type: 'list',
      items: [
        {
          icon: cilListNumbered,
          title: 'إطار السؤال الاستراتيجي',
          description:
            'تعرف على طريقة SPIN لطرح الأسئلة وتقنيات أخرى مثبتة لجمع معلومات العميل بفعالية.',
        },
        {
          icon: cilSearch,
          title: 'الأسئلة المفتوحة مقابل المغلقة',
          description:
            'أتقن متى تستخدم الأسئلة المفتوحة للاستكشاف والمغلقة للتوضيح.',
        },
        {
          icon: cilCenterFocus,
          title: 'أسئلة التأهيل',
          description:
            'حدد الأسئلة التي تساعد في معرفة ما إذا كان العميل المحتمل مناسباً لحلك.',
        },
        {
          icon: cilLightbulb,
          title: 'اكتشاف نقاط الألم',
          description:
            'تعلّم كشف التحديات والمشاكل المخفية التي قد لا يذكرها العملاء فوراً.',
        },
        {
          icon: cilChartLine,
          title: 'تقييم الاحتياج',
          description:
            'حدد نطاق الحاجة وإلحاحها لترتيب عرضك حسب الأولوية.',
        },
        {
          icon: cilPeople,
          title: 'تحديد صانع القرار',
          description:
            'افهم عملية الشراء وحدد جميع أصحاب المصلحة في القرار.',
        },
      ],
    },
    {
      title: 'عرض الحل عبر الهاتف',
      description: 'كيف تعرض عروضك بفعالية بدون وسائل بصرية',
      type: 'text',
      content: `
        <div class="phone-presentation" dir="rtl">
          <h3>🎨 رسم الصور بالكلمات</h3>
          <p>على الهاتف، لا يمكنك الاعتماد على العروض البصرية. يجب أن تخلق صوراً ذهنية مقنعة من خلال سرد القصص، لغة تركز على الفوائد، واستخدام تكتيكي لتعديل نبرة الصوت.</p>

          <h4>📞 مبادئ العرض عبر الهاتف</h4>

          <div class="presentation-principles">
            <h5>ركز على الفوائد، وليس المميزات</h5>
            <ul>
              <li><strong>المميزات:</strong> ما يفعله المنتج</li>
              <li><strong>الفوائد:</strong> كيف يساعد العميل</li>
              <li><strong>النتيجة:</strong> العملاء يشترون الفوائد، وليس المميزات</li>
            </ul>

            <h5>استخدم لغة تركز على العميل</h5>
            <ul>
              <li><strong>بدلاً من:</strong> "نظامنا لديه تحليلات متقدمة"</li>
              <li><strong>قل:</strong> "ستتمكن من معرفة عملائك الأكثر ربحية بالضبط"</li>
              <li><strong>التأثير:</strong> يصبح هذا ذا صلة بوضعهم المحدد</li>
            </ul>

            <h5>خلق صور ذهنية</h5>
            <ul>
              <li><strong>كن وصفياً:</strong> ساعدهم على تصور الحل أثناء التنفيذ</li>
              <li><strong>استخدم القصص:</strong> شارك قصص نجاح من عملاء مشابهين</li>
              <li><strong>أظهر العملية:</strong> اشرح لهم كيف يعمل</li>
              <li><strong>ارسم النتائج:</strong> صف الحالة المستقبلية المحسّنة</li>
            </ul>
          </div>

          <h4>🎯 طريقة FAB</h4>

          <div class="fab-method">
            <h5>إطار الخاصية-الميزة-الفائدة</h5>

            <div class="fab-example">
              <h6>مثال: نظام إدارة المبيعات</h6>
              <div class="fab-breakdown">
                <div class="fab-item">
                  <p><strong>الميزة:</strong> تتبع GPS لحظي</p>
                  <p><strong>الميزة:</strong> تعرف بالضبط مكان فريقك طوال الوقت</p>
                  <p><strong>الفائدة:</strong> تحسين كفاءة المسارات بنسبة 25% وزيادة زيارات العملاء بنسبة 15%</p>
                </div>

                <div class="fab-item">
                  <p><strong>الميزة:</strong> التقارير الآلية</p>
                  <p><strong>الميزة:</strong> توليد تقارير الأداء خلال ثوانٍ</p>
                  <p><strong>الفائدة:</strong> توفير 10 ساعات أسبوعياً في التقارير اليدوية واتخاذ قرارات مبنية على البيانات بشكل أسرع</p>
                </div>
              </div>
            </div>

            <h5>📋 بنية العرض عبر الهاتف</h5>
            <ol>
              <li><strong>اذكر المشكلة:</strong> وضح أنك تفهم تحدياتهم</li>
              <li><strong>قدّم الحل:</strong> قدم عرضك كحل</li>
              <li><strong>اشرح كيف يعمل:</strong> اشرح العملية ببساطة</li>
              <li><strong>شارك قصص النجاح:</strong> قدم دليلاً اجتماعياً</li>
              <li><strong>أبرز الفوائد الرئيسية:</strong> ركز على ما يهمهم أكثر</li>
              <li><strong>اطلب التغذية الراجعة:</strong> تأكد من الفهم والاهتمام</li>
            </ol>
          </div>
        </div>
      `,
    },
    {
      title: 'معالجة الاعتراضات أثناء المكالمات',
      description: 'معالجة المخاوف في الوقت الفعلي أثناء المحادثات الهاتفية',
      type: 'steps',
      items: [
        {
          title: 'طريقة LAER',
          description:
            'اسمع، اعترف، ابحث، رد - نهج منهجي لمعالجة الاعتراضات بفعالية.',
          image: '/src/assets/images/laer-method.png',
        },
        {
          title: 'تقنية الشعور-شعرت-وجدت',
          description:
            'رد مثبت من ثلاث خطوات يوثّق مخاوف العميل ويقدم دليلاً على الحل.',
          image: '/src/assets/images/feel-felt-found.png',
        },
        {
          title: 'الردود القائمة على الأسئلة',
          description:
            'استخدام أسئلة استراتيجية لفهم الاعتراضات بشكل أفضل وتوجيه العملاء لاستنتاجاتهم.',
          image: '/src/assets/images/question-responses.png',
        },
        {
          title: 'معالجة اعتراضات السعر',
          description:
            'تقنيات متخصصة لمعالجة مخاوف الميزانية وإظهار القيمة مقابل التكلفة.',
          image: '/src/assets/images/price-objections.png',
        },
      ],
    },
    {
      title: 'إغلاق المكالمة باحترافية',
      description: 'كيف تنهي المكالمات بفعالية وتبلغ الخطوات التالية',
      type: 'accordion',
      items: [
        {
          title: 'فن إغلاق المكالمات',
          content: `
            <div class="call-closing" dir="rtl">
              <h5>🎯 لماذا يهم الإغلاق</h5>
              <p>الطريقة التي تنهي بها المكالمة تحدد ما يحدث بعد ذلك. يضمن الإغلاق الاحترافي الوضوح والالتزام والزخم المستمر نحو البيع.</p>

              <h6>📋 عناصر الإغلاق الأساسية</h6>
              <ul>
                <li><strong>لخّص النقاط الرئيسية:</strong> راجع ما تم مناقشته</li>
                <li><strong>تأكد من الفهم:</strong> تأكد من فهمهم لحلك</li>
                <li><strong>عالج المخاوف المتبقية:</strong> تحقق من وجود أسئلة دون إجابة</li>
                <li><strong>حدد الخطوات التالية:</strong> كن محدداً حول ما يحدث بعد ذلك</li>
                <li><strong>ضع الجدول الزمني:</strong> اتفق على وقت المتابعة</li>
                <li><strong>عبّر عن الامتنان:</strong> اشكرهم على وقتهم</li>
              </ul>

              <h6>✅ نصوص إغلاق احترافية</h6>
              <div class="closing-scripts">
                <div class="script-item">
                  <h6>إغلاق قياسي</h6>
                  <p>"شكراً لقضاء وقتك لمناقشة هذا معي اليوم. بناءً على ما شاركته، أعتقد أن منصة إدارة المبيعات لدينا يمكن أن تساعد فريقك فعلاً. سأرسل لك المعلومات التي ناقشناها وسأتابع الأربعاء. هل الساعة 2:00 مساءً مناسبة للمكالمة التالية؟"</p>
                </div>

                <div class="script-item">
                  <h6>إغلاق معالجة الاعتراضات</h6>
                  <p>"أفهم قلقك بخصوص الجدول الزمني للتنفيذ. كان لدى كثير من عملائنا نفس القلق في البداية. هل يساعد إذا ربطتك بعميل حالي كان لديه وضع مشابه؟ كانوا يعملون خلال أسبوعين فقط."</p>
                </div>

                <div class="script-item">
                  <h6>إغلاق الخطوة التالية</h6>
                  <p>"ما أفضل خطوة تالية لنا؟ هل تريد أن أعدّ عرضاً مخصصاً، أنجّز عرض توضيحي، أو أرتب لك مع أحد عملائنا الحاليين؟"</p>
                </div>
              </div>

              <h6>🚫 أخطاء الإغلاق التي يجب تجنبها</h6>
              <ul>
                <li><strong>الغموض:</strong> لا تقل "سأتصل بك في وقت ما"</li>
                <li><strong>الضغط:</strong> لا تدفع للالتزام الفوري</li>
                <li><strong>نسيان المتابعة:</strong> حدد موعد الاتصال التالي دائماً</li>
                <li><strong>الانتهاء المفاجئ:</strong> لا تقطع الاتصال دون وداع مناسب</li>
              </ul>
            </div>
          `,
        },
        {
          title: 'استراتيجية وتوقيت المتابعة',
          content: `
            <div class="follow-up-strategy" dir="rtl">
              <h5>⏰ علم توقيت المتابعة</h5>
              <p>المتابعة الفعالة تتعلق بالإصرار دون إزعاج. التوقيت والطريقة المناسبان يمكن أن يحددّا البيع.</p>

              <h6>📅 جدول المتابعة</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>الفترة الزمنية</th>
                    <th>الطريقة</th>
                    <th>الغرض</th>
                    <th>معدل النجاح</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>خلال ساعة واحدة</strong></td>
                    <td>البريد الإلكتروني</td>
                    <td>الشكر وتسليم المواد الموعودة</td>
                    <td>95%</td>
                  </tr>
                  <tr>
                    <td><strong>24 ساعة</strong></td>
                    <td>الهاتف/البريد الإلكتروني</td>
                    <td>التحقق من استلام المواد</td>
                    <td>70%</td>
                  </tr>
                  <tr>
                    <td><strong>3-5 أيام</strong></td>
                    <td>الهاتف</td>
                    <td>مناقشة الخطوات التالية، والإجابة عن الأسئلة</td>
                    <td>60%</td>
                  </tr>
                  <tr>
                    <td><strong>أسبوع</strong></td>
                    <td>البريد الإلكتروني/الهاتف</td>
                    <td>تقديم قيمة إضافية، وترتيب الاجتماع</td>
                    <td>50%</td>
                  </tr>
                  <tr>
                    <td><strong>أسبوعان</strong></td>
                    <td>الهاتف</td>
                    <td>محاولة نهائية قبل التحويل للرعاية</td>
                    <td>30%</td>
                  </tr>
                </tbody>
              </table>

              <h6>📞 بنية مكالمة المتابعة</h6>
              <ol>
                <li><strong>راجع المكالمة السابقة:</strong> "أتصل متابعاً محادثتنا..."</li>
                <li><strong>تحقق من الحالة:</strong> "هل تمكنت من مراجعة...؟"</li>
                <li><strong>قدم قيمة:</strong> شارك رؤى أو موارد إضافية</li>
                <li><strong>عالج المخاوف:</strong> اسأل عن الأسئلة أو الاعتراضات</li>
                <li><strong>تقدّم البيع:</strong> اقترح الخطوة المنطقية التالية</li>
                <li><strong>جدّول المستقبل:</strong> حدّد موعد الاتصال التالي المحدد</li>
              </ol>

              <h6>🔄 طرق المتابعة</h6>
              <ul>
                <li><strong>المكالمات الهاتفية:</strong> شخصية وفورية</li>
                <li><strong>رسائل البريد الإلكتروني:</strong> موثقة وقابلة للمراجعة</li>
                <li><strong>لينكدإن:</strong> متابعة شبكة مهنية</li>
                <li><strong>رسائل الفيديو:</strong> شخصية دون إزعاج</li>
                <li><strong>البريد المباشر:</strong> مواد مادية للتأثير</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 نصيحة احترافية:</strong> يتطلب 80% من المبيعات أكثر من 5 متابعات. يتوقف معظم مندوبي المبيعات بعد 1-2 محاولة. كن من يصر باحترافية.
              </div>
            </div>
          `,
        },
      ],
    },
    {
      title: 'قوالب تدفق المكالمات',
      description: 'قوالب جاهزة للاستخدام لأنواع مختلفة من مكالمات المبيعات',
      type: 'warning',
      content: `
        <h4>📋 قوالب مكالمات متخصصة</h4>

        <div class="call-templates" dir="rtl">
          <h5>مكالمة الاستقطاب الأولية</h5>
          <div class="template-section">
            <h6>🎯 الهدف: تأهيل الاهتمام وترتيب المتابعة</h6>
            <div class="template-steps">
              <div class="step-item">
                <span class="step-number">1</span>
                <div class="step-content">
                  <h6>الافتتاح (15 ثانية)</h6>
                  <p>عرّف بنفسك، اذكر الغرض، اطلب الإذن</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">2</span>
                <div class="step-content">
                  <h6>استكشاف سريع (دقيقتان)</h6>
                  <p>اسأل عن الوضع الحالي والتحديات</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">3</span>
                <div class="step-content">
                  <h6>عرض القيمة (دقيقة واحدة)</h6>
                  <p>اشرح بإيجاز كيف يمكنك المساعدة</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">4</span>
                <div class="step-content">
                  <h6>الإغلاق وترتيب الموعد (30 ثانية)</h6>
                  <p>اقترح الخطوات التالية واحصل على الالتزام</p>
                </div>
              </div>
            </div>
            <p><strong>الوقت الإجمالي:</strong> 3-4 دقائق</p>
          </div>

          <h5>مكالمة المتابعة/التأهيل</h5>
          <div class="template-section">
            <h6>🎯 الهدف: تعميق الفهم وتقدم البيع</h6>
            <div class="template-steps">
              <div class="step-item">
                <span class="step-number">1</span>
                <div class="step-content">
                  <h6>المراجعة والألفة (30 ثانية)</h6>
                  <p>راجع المحادثة السابقة، ابنِ على العلاقة</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">2</span>
                <div class="step-content">
                  <h6>تقييم الاحتياجات (5 دقائق)</h6>
                  <p>اطرح أسئلة مفصلة حول وضعهم</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">3</span>
                <div class="step-content">
                  <h6>عرض الحل (5 دقائق)</h6>
                  <p>قدّم حلاً مخصصاً مع الفوائد</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">4</span>
                <div class="step-content">
                  <h6>معالجة الاعتراضات (3 دقائق)</h6>
                  <p>عالج المخاوف باحترافية</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">5</span>
                <div class="step-content">
                  <h6>الخطوات التالية (دقيقتان)</h6>
                  <p>اقترح إجراءات تالية محددة</p>
                </div>
              </div>
            </div>
            <p><strong>الوقت الإجمالي:</strong> 15-20 دقيقة</p>
          </div>

          <h5>مكالمة العرض التوضيحي</h5>
          <div class="template-section">
            <h6>🎯 الهدف: إثبات القيمة والحصول على الالتزام</h6>
            <div class="template-steps">
              <div class="step-item">
                <span class="step-number">1</span>
                <div class="step-content">
                  <h6>الافتتاح وجدول الأعمال (دقيقتان)</h6>
                  <p>حدّد التوقعات وحدد ما سيشاهدونه</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">2</span>
                <div class="step-content">
                  <h6>الوضع الحالي (3 دقائق)</h6>
                  <p>أكد فهمك لتحدياتهم</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">3</span>
                <div class="step-content">
                  <h6>العرض التوضيحي (10 دقائق)</h6>
                  <p>أظهر كيف يلبي الحل احتياجاتهم</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">4</span>
                <div class="step-content">
                  <h6>الفوائد وعائد الاستثمار (5 دقائق)</h6>
                  <p>ركز على النتائج وعائد الاستثمار</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">5</span>
                <div class="step-content">
                  <h6>الأسئلة والأجوبة (5 دقائق)</h6>
                  <p>عالج الأسئلة والمخاوف</p>
                </div>
              </div>
              <div class="step-item">
                <span class="step-number">6</span>
                <div class="step-content">
                  <h6>الإغلاق (3 دقائق)</h6>
                  <p>أمّن الخطوات التالية والالتزام</p>
                </div>
              </div>
            </div>
            <p><strong>الوقت الإجمالي:</strong> 25-30 دقيقة</p>
          </div>
        </div>

        <div class="alert alert-success">
          <strong>💡 فكرة رئيسية:</strong> يجب أن يكون لكل مكالمة هدف واضح، تدفق منظم، وخطوات تالية محددة. هذه الاحترافية تمنحك التميز وتزيد معدلات التحويل.
        </div>
      `,
    },
  ]

  const relatedTopics = [
    {
      title: 'آداب الهاتف والاتصال',
      path: '/help/phone-etiquette',
      icon: cilHeadphones,
    },
    {
      title: 'عملية تأهيل العملاء المحتملين',
      path: '/help/lead-qualification',
      icon: cilCheckCircle,
    },
    {
      title: 'معالجة الاعتراضات',
      path: '/help/objection-handling',
      icon: cilFlagAlt,
    },
  ]

  const breadcrumbs = ['تدريب المبيعات الهاتفية', 'البنية']

  return (
    <HelpPageTemplate
      title="بنية وتدفق المكالمة"
      subtitle="أتقن فن تنظيم المحادثات الهاتفية - من الافتتاح إلى الإغلاق، تعلم الأطر التي تحقق النتائج"
      heroIcon={cilPhone}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopics}
      difficulty="متوسط"
      estimatedTime="26 دقيقة"
      lastUpdated="2024"
      language="ar"
    />
  )
}

export default CallStructure
