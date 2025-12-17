import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilCenterFocus,
  cilCheckCircle,
  cilClock,
  cilFlagAlt,
  cilHeart,
  cilPeople,
  cilSpeech,
  cilSpeedometer,
  cilViewStream,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const CustomerPsychology = () => {
  const lang = 'ar'
  // NOTE: تم تحسين الترجمة لتكون أكثر احترافية وتستخدم مصطلحات نفسية ومبيعات دارجة بدل الترجمة الحرفية.
  const sections = [
    {
      title: 'فهم دوافع العميل',
      description: 'تعرف على علم النفس الذي يحرك قرارات الشراء وكيفية التأثير عليها بذكاء',
      type: 'text',
      content: `
        <div class="psychology-intro">
          <h3>🧠 كيف يفكر العميل؟</h3>
          <p>إدراك دوافع العميل هو أساس النجاح في المبيعات. كل قرار شراء تحكمه مشاعر واحتياجات وقناعات وتجارب سابقة. كبائع محترف، عليك قراءة هذه الدوافع والتعامل معها بذكاء.</p>

          <blockquote>
            <strong>"الناس يشترون بالعاطفة ويبررون بالمنطق."</strong> — قاعدة ذهبية في عالم البيع.
          </blockquote>

          <h4>🎯 أهم المبادئ النفسية في البيع</h4>
          <div class="principles-grid">
            <div class="principle-card">
              <h5>القرار العاطفي</h5>
              <p>معظم قرارات الشراء تتم بشكل غير واعٍ بناءً على المشاعر</p>
            </div>
            <div class="principle-card">
              <h5>التأثير الاجتماعي</h5>
              <p>العميل يثق بتجارب الآخرين أكثر من وعود البائع</p>
            </div>
            <div class="principle-card">
              <h5>الخوف من الخسارة</h5>
              <p>دافع تجنب الخسارة أقوى من الرغبة في الربح</p>
            </div>
            <div class="principle-card">
              <h5>قوة الخبرة</h5>
              <p>آراء الخبراء تترك أثراً كبيراً على قرار العميل</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'مراحل اتخاذ القرار الشرائي',
      description: 'تعرف على المراحل الذهنية التي يمر بها العميل قبل الشراء',
      type: 'steps',
      items: [
        {
          title: 'مرحلة الوعي',
          description:
            'يدرك العميل وجود حاجة أو مشكلة ويبدأ في البحث عن حل.',
          image: '/src/assets/images/awareness-stage.png',
        },
        {
          title: 'جمع المعلومات',
          description:
            'يبحث العميل عن الخيارات ويقارن بين الحلول المتاحة. هنا يبرز دور التوصيات والتجارب.',
          image: '/src/assets/images/research-stage.png',
        },
        {
          title: 'التقييم والمقارنة',
          description:
            'يقيم العميل الخيارات بناءً على المنطق والمشاعر، وتظهر الاعتراضات في هذه المرحلة.',
          image: '/src/assets/images/evaluation-stage.png',
        },
        {
          title: 'اتخاذ القرار',
          description:
            'يقرر العميل الشراء ويحتاج لدعم ما بعد البيع لتأكيد قراره.',
          image: '/src/assets/images/decision-stage.png',
        },
        {
          title: 'تجربة ما بعد الشراء',
          description:
            'يقيم العميل تجربته ويقرر إن كان سيكرر الشراء أو يوصي بالمنتج.',
          image: '/src/assets/images/post-purchase-stage.png',
        },
      ],
    },
    {
      title: 'تقنيات التأثير النفسي في البيع',
      description: 'استراتيجيات فعالة للتأثير على سلوك العميل بشكل أخلاقي',
      type: 'accordion',
      items: [
        {
          title: 'بناء الثقة والعلاقة',
          content: `
            <div class="rapport-building">
              <h5>🤝 الثقة أساس البيع</h5>
              <p>بدون ثقة، لن يشتري العميل مهما كان المنتج جيداً. إليك كيف تبني علاقة قوية:</p>

              <h6>أساليب التواصل الفعّال</h6>
              <ul>
                <li><strong>مطابقة الأسلوب:</strong> تحدث بنفس طريقة العميل</li>
                <li><strong>الاستماع النشط:</strong> أظهر أنك تفهم احتياجاته</li>
                <li><strong>مشاركة القصص:</strong> استخدم أمثلة واقعية</li>
                <li><strong>الإيجابية:</strong> ركز على الحلول</li>
              </ul>

              <h6>لغة الجسد</h6>
              <ul>
                <li><strong>وضعية منفتحة:</strong> أظهر الثقة والود</li>
                <li><strong>تواصل بصري:</strong> انظر للعميل باهتمام</li>
                <li><strong>ابتسامة صادقة:</strong> تعزز القبول</li>
                <li><strong>احترام المسافة:</strong> راعِ خصوصية العميل</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 نصيحة:</strong> الانطباع الأول يتكون خلال ثوانٍ. اجعل العميل يشعر بالراحة والثقة منذ البداية.
              </div>
            </div>
          `,
        },
        {
          title: 'تفعيل الدليل الاجتماعي',
          content: `
            <div class="social-proof">
              <h5>👥 قوة تجارب الآخرين</h5>
              <p>العملاء يتأثرون بتجارب غيرهم. استخدم شهادات العملاء وقصص النجاح والأرقام لإقناع العميل.</p>

              <h6>أنواع الدليل الاجتماعي</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>النوع</th>
                    <th>الوصف</th>
                    <th>أفضل استخدام</th>
                    <th>مثال</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>خبير</strong></td>
                    <td>توصية من مختص أو جهة موثوقة</td>
                    <td>المنتجات التقنية أو المعقدة</td>
                    <td>شهادات، جوائز</td>
                  </tr>
                  <tr>
                    <td><strong>مشهور</strong></td>
                    <td>شخصية معروفة تستخدم المنتج</td>
                    <td>منتجات استهلاكية</td>
                    <td>سفراء العلامة</td>
                  </tr>
                  <tr>
                    <td><strong>عميل حالي</strong></td>
                    <td>تجارب عملاء حقيقيين</td>
                    <td>جميع أنواع المبيعات</td>
                    <td>تقييمات، دراسات حالة</td>
                  </tr>
                  <tr>
                    <td><strong>عدد المستخدمين</strong></td>
                    <td>إبراز حجم العملاء</td>
                    <td>الأسواق التنافسية</td>
                    <td>عدد العملاء أو الحصة السوقية</td>
                  </tr>
                  <tr>
                    <td><strong>توصية شخصية</strong></td>
                    <td>من الأصدقاء أو العائلة</td>
                    <td>المنتجات المحلية</td>
                    <td>برامج الإحالة</td>
                  </tr>
                </tbody>
              </table>

              <h6>📊 عناصر الدليل الاجتماعي الفعّال</h6>
              <ul>
                <li><strong>تفاصيل دقيقة:</strong> استخدم أرقام وأسماء حقيقية</li>
                <li><strong>ملاءمة الأمثلة:</strong> اختر قصصاً مشابهة لحالة العميل</li>
                <li><strong>تحديث المعلومات:</strong> شارك قصص نجاح حديثة</li>
                <li><strong>إضافة صور أو فيديو:</strong> تعزز المصداقية</li>
              </ul>

              <h6>⚠️ تجنب الأخطاء</h6>
              <ul>
                <li>لا تستخدم شهادات وهمية</li>
                <li>لا تفرط في عرض الدليل الاجتماعي</li>
                <li>تأكد من صلة الأمثلة بالعميل</li>
              </ul>
            </div>
          `,
        },
        {
          title: 'خلق الإلحاح والندرة',
          content: `
            <div class="urgency-scarcity">
              <h5>⏰ حفّز العميل لاتخاذ القرار</h5>
              <p>الإلحاح والندرة من أقوى محفزات الشراء. استخدمها بصدق وشفافية.</p>

              <h6>طرق فعالة</h6>
              <ul>
                <li><strong>عروض محدودة:</strong> خصومات أو هدايا لفترة قصيرة</li>
                <li><strong>كمية محدودة:</strong> أبلغ العميل إذا كان المخزون فعلاً محدوداً</li>
                <li><strong>عروض حصرية:</strong> ميز عملاءك المميزين</li>
              </ul>

              <div class="alert alert-warning">
                <strong>⚠️ ملاحظة:</strong> لا تبالغ أو تضلل بشأن الإلحاح أو الندرة حتى لا تفقد ثقة العميل.
              </div>
            </div>
          `,
        },
        {
          title: 'التعامل مع الانحيازات الذهنية',
          content: `
            <div class="cognitive-biases">
              <h5>🧠 اختصارات التفكير عند العميل</h5>
              <p>العملاء يتخذون قراراتهم أحياناً بناءً على انحيازات ذهنية. فهمها يساعدك في تجاوز الاعتراضات.</p>

              <h6>أمثلة على الانحيازات</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>الانحياز</th>
                    <th>الوصف</th>
                    <th>تأثيره</th>
                    <th>كيف تتعامل معه</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>التمسك بالوضع الحالي</strong></td>
                    <td>يفضل العميل عدم التغيير</td>
                    <td>مقاومة العروض الجديدة</td>
                    <td>وضح فوائد التغيير</td>
                  </tr>
                  <tr>
                    <td><strong>تأكيد القناعة</strong></td>
                    <td>يبحث العميل عن ما يؤيد رأيه</td>
                    <td>يتجاهل المعلومات الجديدة</td>
                    <td>قدم أدلة واضحة</td>
                  </tr>
                  <tr>
                    <td><strong>الارتساء</strong></td>
                    <td>يتأثر العميل بأول معلومة يسمعها</td>
                    <td>حساسية للسعر</td>
                    <td>قدم القيمة أولاً</td>
                  </tr>
                  <tr>
                    <td><strong>تأثير الأحداث الأخيرة</strong></td>
                    <td>الأحداث الجديدة تبدو أكثر أهمية</td>
                    <td>تردد أو قلق زائد</td>
                    <td>قدم بيانات شاملة</td>
                  </tr>
                  <tr>
                    <td><strong>تأثير السلطة</strong></td>
                    <td>ثقة في رأي الخبير</td>
                    <td>تأثير كبير للخبراء</td>
                    <td>أبرز خبرتك</td>
                  </tr>
                </tbody>
              </table>

              <h6>💡 نصائح للتعامل</h6>
              <ul>
                <li><strong>اعترف بانحياز العميل:</strong> أظهر تفهمك</li>
                <li><strong>قدم أدلة قوية:</strong> استخدم بيانات وقصص</li>
                <li><strong>كن صبوراً:</strong> أعطِ العميل وقتاً للتفكير</li>
              </ul>
            </div>
          `,
        },
      ],
    },
    {
      title: 'قراءة إشارات العميل',
      description: 'كيف تفسر لغة الجسد والكلام أثناء البيع',
      type: 'list',
      items: [
        {
          icon: cilViewStream,
          title: 'لغة الجسد',
          description:
            'راقب وضعية العميل وحركاته لتعرف مدى اهتمامه أو تردده.',
        },
        {
          icon: cilSpeech,
          title: 'الكلمات ونبرة الصوت',
          description:
            'استمع لاختيار الكلمات والنبرة لتفهم مشاعر العميل واعتراضاته.',
        },
        {
          icon: cilClock,
          title: 'توقيت الردود',
          description:
            'لاحظ سرعة استجابة العميل لتعرف مدى استعداده للشراء.',
        },
        {
          icon: cilHeart,
          title: 'الحالة العاطفية',
          description:
            'حدد مشاعر العميل وعدل أسلوبك بناءً عليها.',
        },
        {
          icon: cilPeople,
          title: 'تأثير المجموعة',
          description:
            'في مبيعات الشركات، انتبه لديناميكية الفريق المؤثر في القرار.',
        },
        {
          icon: cilSpeedometer,
          title: 'الاختلافات الثقافية والشخصية',
          description:
            'عدل أسلوبك حسب خلفية العميل وثقافته.',
        },
      ],
    },
    {
      title: 'أنماط شخصيات العملاء',
      description: 'كيف تتعامل مع كل نمط شخصية لتحقيق أفضل النتائج',
      type: 'text',
      content: `
        <div class="personality-types">
          <h3>👤 أنماط العملاء الرئيسية</h3>
          <p>كل عميل له شخصية مختلفة. فهم النمط يساعدك في اختيار الأسلوب الأنسب.</p>

          <h4>🔍 الأنماط الأربعة الأكثر شيوعاً</h4>

          <div class="personality-grid">
            <div class="personality-card">
              <h5>🦁 القيادي</h5>
              <p><strong>السمات:</strong> حاسم، مباشر، يركز على النتائج</p>
              <p><strong>كيف تتعامل معه:</strong> كن مختصراً وركز على الفوائد</p>
            </div>

            <div class="personality-card">
              <h5>🦉 التحليلي</h5>
              <p><strong>السمات:</strong> دقيق، منطقي، يحب التفاصيل</p>
              <p><strong>كيف تتعامل معه:</strong> قدم بيانات واضحة وأجب عن الأسئلة بدقة</p>
            </div>

            <div class="personality-card">
              <h5>🐬 الاجتماعي</h5>
              <p><strong>السمات:</strong> ودود، يفضل العلاقات، صبور</p>
              <p><strong>كيف تتعامل معه:</strong> ابنِ علاقة شخصية وركز على الفوائد الجماعية</p>
            </div>

            <div class="personality-card">
              <h5>🦋 المؤثر</h5>
              <p><strong>السمات:</strong> متحمس، مبدع، يحب القصص</p>
              <p><strong>كيف تتعامل معه:</strong> استخدم القصص وركز على الصورة الكبيرة</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'الذكاء العاطفي في البيع',
      description: 'طور قدرتك على فهم وإدارة مشاعرك ومشاعر العميل',
      type: 'steps',
      items: [
        {
          title: 'الوعي الذاتي',
          description:
            'تعرف على مشاعرك وتأثيرها على طريقة تعاملك مع العملاء.',
          image: '/src/assets/images/self-awareness.png',
        },
        {
          title: 'ضبط النفس',
          description:
            'تحكم في مشاعرك أثناء التفاوض أو التعامل مع الاعتراضات.',
          image: '/src/assets/images/self-regulation.png',
        },
        {
          title: 'الوعي بالآخرين',
          description:
            'افهم مشاعر العميل واحتياجاته من خلال الملاحظة والتعاطف.',
          image: '/src/assets/images/social-awareness.png',
        },
        {
          title: 'إدارة العلاقات',
          description:
            'ابنِ علاقات قوية مع العملاء من خلال التواصل الفعّال والصدق.',
          image: '/src/assets/images/relationship-management.png',
        },
      ],
    },
    {
      title: 'تقنيات نفسية متقدمة',
      description: 'أساليب متطورة للتأثير على قرارات العميل بشكل احترافي',
      type: 'accordion',
      items: [
        {
          title: 'علم نفس التسعير',
          content: `
            <div class="pricing-psychology">
              <h5>💰 كيف يرى العميل السعر؟</h5>
              <p>السعر ليس مجرد رقم، بل رسالة نفسية عن القيمة والجودة.</p>

              <h6>استراتيجيات التسعير</h6>
              <ul>
                <li><strong>تسعير الجاذبية:</strong> 99 بدلاً من 100</li>
                <li><strong>تسعير المكانة:</strong> أسعار مرتفعة تعطي إحساس بالفخامة</li>
                <li><strong>العروض المجمعة:</strong> تقديم حزم بأسعار مغرية</li>
                <li><strong>الارتساء:</strong> عرض سعر مرتفع أولاً ثم تخفيضه</li>
              </ul>

              <h6>💡 نصائح</h6>
              <ul>
                <li><strong>قسّم السعر:</strong> اعرض التكلفة شهرياً أو يومياً</li>
                <li><strong>قارن بالبدائل:</strong> أبرز قيمة منتجك مقارنة بالمنافسين</li>
                <li><strong>استخدم القصص:</strong> ساعد العميل على تبرير الشراء</li>
              </ul>
            </div>
          `,
        },
        {
          title: 'إدارة ندم الشراء',
          content: `
            <div class="cognitive-dissonance">
              <h5>🔄 التعامل مع تردد العميل بعد الشراء</h5>
              <p>قد يشعر العميل بالشك بعد الشراء. دورك طمأنته وتعزيز قراره.</p>

              <h6>كيف تقلل ندم الشراء؟</h6>
              <ul>
                <li><strong>تأكيد سريع:</strong> تواصل مع العميل فوراً بعد الشراء</li>
                <li><strong>ذكر الفوائد:</strong> ذكّر العميل بقيمة ما حصل عليه</li>
                <li><strong>دعم مستمر:</strong> كن متاحاً للإجابة عن أي استفسار</li>
                <li><strong>متابعة لاحقة:</strong> تأكد من رضا العميل بعد فترة</li>
              </ul>
            </div>
          `,
        },
        {
          title: 'التسويق العصبي',
          content: `
            <div class="neuromarketing">
              <h5>🧬 كيف يتخذ الدماغ القرار؟</h5>
              <p>التسويق العصبي يدرس كيف يتفاعل الدماغ مع الرسائل التسويقية.</p>

              <h6>تقنيات فعالة</h6>
              <ul>
                <li><strong>الصور والألوان:</strong> استخدم عناصر بصرية قوية</li>
                <li><strong>سرد القصص:</strong> القصص تترك أثراً عميقاً</li>
                <li><strong>التحفيز العاطفي:</strong> خاطب مشاعر العميل</li>
                <li><strong>التجربة الحسية:</strong> حفّز أكثر من حاسة عند الإمكان</li>
              </ul>
            </div>
          `,
        },
      ],
    },
    {
      title: 'الاعتبارات الثقافية في البيع',
      description: 'كيف تؤثر الثقافة على سلوك العميل وقراراته',
      type: 'warning',
      content: `
        <h4>🌍 أهمية فهم ثقافة العميل</h4>

        <div class="cultural-considerations">
          <h5>اختلاف أساليب التواصل</h5>
          <ul>
            <li><strong>مباشر مقابل غير مباشر:</strong> بعض الثقافات تفضل الصراحة، وأخرى تفضل التلميح</li>
            <li><strong>رسمي مقابل غير رسمي:</strong> هناك من يفضل الألقاب الرسمية وآخرون يفضلون البساطة</li>
            <li><strong>فردي مقابل جماعي:</strong> بعض العملاء يركزون على القرار الفردي، وآخرون على رأي المجموعة</li>
            <li><strong>توجه الوقت:</strong> هناك من يهتم بالحاضر، وآخرون بالمستقبل أو الماضي</li>
          </ul>

          <h5>طرق اتخاذ القرار</h5>
          <ul>
            <li><strong>بناءً على الإجماع:</strong> القرار جماعي في بعض الثقافات</li>
            <li><strong>بناءً على السلطة:</strong> القرار بيد المسؤول الأعلى</li>
            <li><strong>بناءً على العلاقات:</strong> العلاقات الشخصية تلعب دوراً كبيراً</li>
          </ul>

          <div class="alert alert-warning">
            <strong>⚠️ انتبه:</strong> إذا لم تكن متأكداً من العادات، اسأل أو راقب. احترام ثقافة العميل يعزز فرص نجاحك.
          </div>
        </div>
      `,
    },
  ]

  const relatedTopics = [
    {
      title: 'Sales Fundamentals',
      path: '/help/sales-fundamentals',
      icon: cilCheckCircle,
    },
    {
      title: 'Objection Handling',
      path: '/help/objection-handling',
      icon: cilFlagAlt,
    },
    {
      title: 'Best Practices',
      path: '/help/best-practices',
      icon: cilCenterFocus,
    },
  ]

  const breadcrumbs = ['Sales Training', 'Psychology']

  // Define language mappings
  const languages = {
    ar: {
      language: 'العربية'
    },
    en: {
      language: 'English'
    }
  }

  return (
    <HelpPageTemplate
      title="سيكولوجية العميل"
      subtitle="أتقن علم نفس العميل: افهم كيف يتخذ قراراته وتعلم التأثير عليه بشكل أخلاقي"
      heroIcon={cilPeople}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopics}
      difficulty="متقدم"
      estimatedTime="٢٨ دقيقة"
      lastUpdated="٢٠٢٤"
      language={languages[lang]?.language || 'العربية'}
      dir="rtl"
    />
  )
}

export default CustomerPsychology
