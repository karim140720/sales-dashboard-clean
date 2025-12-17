import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBarChart,
  cilCalculator,
  cilCenterFocus,
  cilChartLine,
  cilCheckCircle,
  cilFile,
  cilFlagAlt,
  cilPeople,
  cilStar,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const SalesFundamentals = () => {
  const sections = [
    {
      title: {
        en: 'Introduction to Professional Sales',
        ar: 'مقدمة في المبيعات الاحترافية'
      },
      description: {
        en: 'Understanding the fundamentals of successful selling and the sales profession',
        ar: 'فهم أساسيات البيع الناجح ومهنة المبيعات'
      },
      content: {
        en: `
        <h3>🚀 Welcome to Sales Excellence</h3>
        <p>Sales is not just about selling products or services—it's about creating value, building relationships, and solving customer problems. In the DhyafaTech Sales Management System, we focus on professional selling techniques that drive results while maintaining the highest standards of integrity and customer service.</p>

        <blockquote>
          <strong>"Sales is not about convincing someone to buy something they don't need. It's about helping customers discover solutions to their challenges and achieve their goals."</strong>
          <br>— Sales Excellence Philosophy
        </blockquote>

        <h4>🎯 Core Sales Principles</h4>
        <ul>
          <li><strong>Customer-Centric Approach:</strong> Always prioritize understanding and serving customer needs above making a sale</li>
          <li><strong>Value Creation:</strong> Focus on how your solution creates tangible value and benefits for the customer</li>
          <li><strong>Relationship Building:</strong> Long-term customer relationships are more valuable than individual transactions</li>
          <li><strong>Continuous Learning:</strong> Mastery requires ongoing education, practice, and adaptation to market changes</li>
        </ul>
      `,
        ar: `
        <h3>🚀 مرحباً بكم في التميّز في المبيعات</h3>
        <p>المبيعات ليست مجرد بيع منتجات أو خدمات—بل تتعلق بخلق القيمة، وبناء العلاقات، وحل مشكلات العملاء. في نظام إدارة المبيعات من ضيافة تك، نركز على تقنيات البيع الاحترافية التي تحقق النتائج مع الالتزام بأعلى معايير النزاهة وخدمة العملاء.</p>

        <blockquote dir="rtl">
          <strong>"المبيعات ليست إقناع شخص بشراء ما لا يحتاجه، بل هي مساعدة العملاء على اكتشاف الحلول لمشكلاتهم وتحقيق أهدافهم."</strong>
          <br>— فلسفة التميّز في المبيعات
        </blockquote>

        <h4>🎯 مبادئ المبيعات الأساسية</h4>
        <ul>
          <li><strong>التركيز على العميل:</strong> قدّم فهم واحتياجات العميل دائماً قبل التفكير بإتمام البيع</li>
          <li><strong>خلق القيمة:</strong> ركّز على كيفيّة إضافة الحلول الخاصة بك لقيمة وفوائد ملموسة للعميل</li>
          <li><strong>بناء العلاقات:</strong> العلاقات طويلة الأمد مع العملاء أكثر قيمة من المعاملات الفردية</li>
          <li><strong>التعلم المستمر:</strong> الاحترافية تتطلب تعلماً دائماً، ممارسة، والتأقلم مع تغيّرات السوق</li>
        </ul>
      `
      }
    },
    {
      title: {
        en: 'The Sales Process Framework',
        ar: 'إطار عملية البيع'
      },
      description: {
        en: 'Complete guide to the professional sales methodology',
        ar: 'دليل شامل لمنهجية المبيعات الاحترافية'
      },
      content: {
        en: `
        <h3>📋 The 7-Step Sales Process</h3>
        <p>Follow this proven framework to guide customers from initial contact to successful close:</p>
        <ol>
          <li><strong>Prospecting & Lead Generation:</strong> Identifying and qualifying potential customers who can benefit from your solutions.</li>
          <li><strong>Initial Contact & Rapport Building:</strong> Making the first impression and establishing trust through professional communication.</li>
          <li><strong>Needs Assessment & Discovery:</strong> Understanding customer challenges, goals, and requirements through effective questioning.</li>
          <li><strong>Solution Presentation:</strong> Presenting tailored solutions that address specific customer needs and demonstrate value.</li>
          <li><strong>Handling Objections:</strong> Addressing customer concerns and overcoming barriers to purchase decisions.</li>
          <li><strong>Closing the Sale:</strong> Securing commitment and moving the customer to action with confidence.</li>
          <li><strong>Follow-up & Relationship Management:</strong> Maintaining ongoing communication and ensuring customer satisfaction post-sale.</li>
        </ol>
        <div class="alert alert-info">
          <strong>💡 Key Insight:</strong> Each step builds on the previous one. Rushing through or skipping steps reduces your chances of success.
        </div>
      `,
        ar: `
        <h3>📋 عملية البيع ذات السبع خطوات</h3>
        <p>اتبع هذا الإطار المثبت لإرشاد العملاء من الاتصال الأولي حتى إتمام الصفقة بنجاح:</p>
        <ol dir="rtl">
          <li><strong>البحث وتوليد الفرص:</strong> التعرف على العملاء المحتملين المؤهلين الذين قد يستفيدون من حلولك.</li>
          <li><strong>الاتصال الأول وبناء العلاقة:</strong> تقديم انطباع أولي وتأسيس الثقة بالتواصل المهني.</li>
          <li><strong>تحديد الاحتياجات والاستكشاف:</strong> فهم تحديات وأهداف ومتطلبات العميل عبر طرح الأسئلة الفعالة.</li>
          <li><strong>عرض الحلول:</strong> تقديم حلول مصممة تناسب احتياجات العميل وتوضّح القيمة.</li>
          <li><strong>التعامل مع الاعتراضات:</strong> معالجة مخاوف العميل وتخطي العقبات أمام قرار الشراء.</li>
          <li><strong>إغلاق الصفقة:</strong> تأمين الالتزام ودفع العميل نحو اتخاذ القرار بثقة.</li>
          <li><strong>المتابعة وإدارة العلاقة:</strong> إبقاء التواصل مستمراً وضمان رضا العميل بعد البيع.</li>
        </ol>
        <div class="alert alert-info" dir="rtl">
          <strong>💡 معلومة أساسية:</strong> كل خطوة تبنى على سابقتها. التعجل أو تخطي الخطوات يقلل من فرص النجاح.
        </div>
      `
      }
    },
    {
      title: {
        en: 'Essential Sales Skills',
        ar: 'مهارات المبيعات الأساسية'
      },
      description: {
        en: 'Core competencies every sales professional must master',
        ar: 'الكفاءات الأساسية التي يجب على كل متخصص مبيعات إتقانها'
      },
      content: {
        en: `
        <h3>🗣️ Communication Excellence</h3>
        <p>Effective communication is the foundation of successful sales. Master these three key areas:</p>

        <h4>Verbal Communication</h4>
        <ul>
          <li><strong>Clear Articulation:</strong> Speak clearly and confidently</li>
          <li><strong>Active Listening:</strong> Listen more than you speak (70/30 rule)</li>
          <li><strong>Questioning Techniques:</strong> Use open-ended questions to uncover needs</li>
          <li><strong>Storytelling:</strong> Use relevant stories to illustrate benefits</li>
          <li><strong>Enthusiasm:</strong> Show genuine excitement about helping customers</li>
        </ul>

        <h4>Written Communication</h4>
        <ul>
          <li><strong>Professional Emails:</strong> Clear, concise, and error-free</li>
          <li><strong>Proposal Writing:</strong> Compelling value propositions</li>
          <li><strong>Follow-up Messages:</strong> Timely and relevant communications</li>
          <li><strong>Documentation:</strong> Accurate record-keeping</li>
        </ul>

        <h4>Non-Verbal Communication</h4>
        <ul>
          <li><strong>Body Language:</strong> Open, confident posture</li>
          <li><strong>Eye Contact:</strong> Maintain appropriate eye contact</li>
          <li><strong>Facial Expressions:</strong> Smile and show engagement</li>
          <li><strong>Professional Appearance:</strong> Dress appropriately for your market</li>
        </ul>

        <h3>📚 Product Knowledge Mastery</h3>
        <p>Deep product knowledge builds credibility and helps you provide better solutions:</p>

        <h4>Technical Knowledge</h4>
        <ul>
          <li><strong>Features vs Benefits:</strong> Understand what the product does vs. how it helps</li>
          <li><strong>Competitive Analysis:</strong> Know how you compare to alternatives</li>
          <li><strong>Industry Context:</strong> Understand market trends and customer challenges</li>
          <li><strong>Use Cases:</strong> Real-world applications and success stories</li>
        </ul>

        <h4>Application Knowledge</h4>
        <ul>
          <li><strong>Customer Scenarios:</strong> How different customers use your solutions</li>
          <li><strong>ROI Calculations:</strong> Demonstrate measurable value</li>
          <li><strong>Integration Points:</strong> How solutions work with existing systems</li>
          <li><strong>Support Process:</strong> Post-sale implementation and support</li>
        </ul>

        <div class="alert alert-warning">
          <strong>⚠️ Important:</strong> Customers can detect lack of knowledge instantly. Continuous learning and staying current with product updates is essential for credibility.
        </div>

        <h3>🤝 Relationship Building</h3>
        <p>Strong relationships lead to repeat business and referrals:</p>

        <h4>Trust Building Strategies</h4>
        <ul>
          <li><strong>Authenticity:</strong> Be genuine and transparent in all interactions</li>
          <li><strong>Consistency:</strong> Follow through on promises and commitments</li>
          <li><strong>Empathy:</strong> Understand and acknowledge customer perspectives</li>
          <li><strong>Reliability:</strong> Be dependable and responsive</li>
          <li><strong>Expertise:</strong> Demonstrate knowledge and competence</li>
        </ul>

        <h4>Long-term Relationship Management</h4>
        <ul>
          <li><strong>Regular Communication:</strong> Stay in touch beyond sales cycles</li>
          <li><strong>Value Addition:</strong> Provide ongoing insights and support</li>
          <li><strong>Referral Generation:</strong> Ask for and facilitate customer referrals</li>
          <li><strong>Customer Advocacy:</strong> Act as a champion for customer needs</li>
        </ul>
      `,
        ar: `
        <h3>🗣️ التفوق في التواصل</h3>
        <p>يعد التواصل الفعّال أساساً لنجاح المبيعات. اتقن هذه المجالات الثلاثة الرئيسية:</p>

        <h4>التواصل الشفهي</h4>
        <ul>
          <li><strong>الوضوح في الحديث:</strong> تحدّث بوضوح وثقة</li>
          <li><strong>الاستماع النشط:</strong> استمع أكثر مما تتكلم (قاعدة 70/30)</li>
          <li><strong>تقنيات الأسئلة:</strong> استخدم الأسئلة المفتوحة لاكتشاف الاحتياجات</li>
          <li><strong>سرد القصص:</strong> استخدم قصصاً ذات صلة لتوضيح الفوائد</li>
          <li><strong>الحماس:</strong> أظهر حماسك الحقيقي لمساعدة العملاء</li>
        </ul>

        <h4>التواصل الكتابي</h4>
        <ul>
          <li><strong>البريد الإلكتروني المهني:</strong> واضح وموجز وخالٍ من الأخطاء</li>
          <li><strong>كتابة العروض:</strong> تقديم قيم مقنعة</li>
          <li><strong>رسائل المتابعة:</strong> اتصالات في الوقت المناسب وذات صلة</li>
          <li><strong>التوثيق:</strong> سجّل كل التفاصيل بدقة</li>
        </ul>

        <h4>التواصل غير اللفظي</h4>
        <ul>
          <li><strong>لغة الجسد:</strong> وضعية منفتحة وواثقة</li>
          <li><strong>الاتصال البصري:</strong> حافظ على تواصل بصري مناسب</li>
          <li><strong>تعابير الوجه:</strong> ابتسم وكن متفاعلاً</li>
          <li><strong>المظهر المهني:</strong> ارتدِ ما يناسب سوقك</li>
        </ul>

        <h3>📚 إتقان المعرفة بالمنتج</h3>
        <p>المعرفة العميقة بالمنتج تعزز مصداقيتك وتساعدك على تقديم حلول أفضل:</p>

        <h4>المعرفة التقنية</h4>
        <ul>
          <li><strong>الخصائص مقابل الفوائد:</strong> افهم ما يقدمه المنتج وما فائدته</li>
          <li><strong>تحليل المنافسة:</strong> اعرف كيف تتميز عن الآخرين</li>
          <li><strong>سياق السوق:</strong> افهم توجهات السوق وتحديات العملاء</li>
          <li><strong>حالات الاستخدام:</strong> تطبيقات واقعية وقصص نجاح</li>
        </ul>

        <h4>معرفة التطبيق العملي</h4>
        <ul>
          <li><strong>سيناريوهات العملاء:</strong> كيف يستخدم العملاء المختلفون الحلول الخاصة بك</li>
          <li><strong>حساب العائد على الاستثمار:</strong> إظهار الفائدة القابلة للقياس</li>
          <li><strong>نقاط التكامل:</strong> كيف تعمل الحلول مع الأنظمة القائمة</li>
          <li><strong>عمليات الدعم:</strong> تنفيذ ودعم ما بعد البيع</li>
        </ul>

        <div class="alert alert-warning" dir="rtl">
          <strong>⚠️ مهم:</strong> يمكن للعملاء اكتشاف نقص المعرفة فوراً. عليك بالتعلم المستمر ومتابعة تحديثات المنتج للحفاظ على المصداقية.
        </div>

        <h3>🤝 بناء العلاقات</h3>
        <p>العلاقات القوية تولّد أعمالاً متكررة وتوصيات:</p>

        <h4>استراتيجيات بناء الثقة</h4>
        <ul>
          <li><strong>الأصالة:</strong> كن صريحاً وشفافاً في جميع التعاملات</li>
          <li><strong>الاتساق:</strong> نفّذ وعودك والتزاماتك</li>
          <li><strong>التعاطف:</strong> افهم وجهة نظر العميل وكن متفهماً</li>
          <li><strong>الموثوقية:</strong> كن جديراً بالاعتماد عليك ومتجاوباً دوماً</li>
          <li><strong>الخبرة:</strong> أظهر معرفتك ومهارتك</li>
        </ul>

        <h4>إدارة العلاقة طويلة الأمد</h4>
        <ul>
          <li><strong>الاتصال المنتظم:</strong> تواصل باستمرار حتى خارج دورة البيع</li>
          <li><strong>إضافة قيمة:</strong> قدّم رؤى ودعماً مستمراً للعملاء</li>
          <li><strong>توليد التوصيات:</strong> اطلب وسهّل الحصول على توصيات العملاء</li>
          <li><strong>الدفاع عن العميل:</strong> كن دائماً صوت العميل أمام الشركة</li>
        </ul>
      `
      }
    },
    {
      title: {
        en: 'Sales Psychology & Customer Behavior',
        ar: 'علم نفس المبيعات وسلوك العملاء'
      },
      description: {
        en: 'Understanding how customers make buying decisions',
        ar: 'فهم كيفية اتخاذ العملاء لقرارات الشراء'
      },
      type: 'text',
      content: {
        en: `
        <div class="sales-psychology">
          <h3>🧠 Understanding the Customer's Mind</h3>
          <p>Successful sales professionals understand that buying decisions are emotional processes justified with logic. The key is to connect with customers on both levels.</p>

          <h4>📊 The Buying Decision Process</h4>

          <div class="decision-process">
            <div class="process-step">
              <div class="step-number">1</div>
              <div class="step-content">
                <h5>Awareness</h5>
                <p>Customer becomes aware of a need or problem</p>
                <p><em>Your role:</em> Help customers recognize challenges they may not have identified</p>
              </div>
            </div>
            <div class="process-step">
              <div class="step-number">2</div>
              <div class="step-content">
                <h5>Research</h5>
                <p>Customer seeks information and possible solutions</p>
                <p><em>Your role:</em> Be the trusted source of information and guidance</p>
              </div>
            </div>
            <div class="process-step">
              <div class="step-number">3</div>
              <div class="step-content">
                <h5>Evaluation</h5>
                <p>Customer compares options and weighs benefits</p>
                <p><em>Your role:</em> Clearly differentiate your value proposition</p>
              </div>
            </div>
            <div class="process-step">
              <div class="step-number">4</div>
              <div class="step-content">
                <h5>Decision</h5>
                <p>Customer makes the purchase decision</p>
                <p><em>Your role:</em> Remove barriers and facilitate the decision</p>
              </div>
            </div>
            <div class="process-step">
              <div class="step-number">5</div>
              <div class="step-content">
                <h5>Post-Purchase</h5>
                <p>Customer evaluates the decision and experience</p>
                <p><em>Your role:</em> Ensure satisfaction and build loyalty</p>
              </div>
            </div>
          </div>

          <h4>🎯 Customer Motivation Factors</h4>

          <table class="table table-striped">
            <thead>
              <tr>
                <th>Motivation Type</th>
                <th>Customer Needs</th>
                <th>Sales Approach</th>
                <th>Key Questions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Economic</strong></td>
                <td>Cost savings, ROI, efficiency</td>
                <td>Focus on financial benefits and measurable results</td>
                <td>"What financial impact are you experiencing?"</td>
              </tr>
              <tr>
                <td><strong>Technical</strong></td>
                <td>Functionality, integration, performance</td>
                <td>Demonstrate capabilities and compatibility</td>
                <td>"What technical requirements must be met?"</td>
              </tr>
              <tr>
                <td><strong>Social</strong></td>
                <td>Status, reputation, relationships</td>
                <td>Highlight prestige and social proof</td>
                <td>"How important is your reputation in this area?"</td>
              </tr>
              <tr>
                <td><strong>Personal</strong></td>
                <td>Security, convenience, peace of mind</td>
                <td>Address personal concerns and preferences</td>
                <td>"What keeps you up at night about this?"</td>
              </tr>
            </tbody>
          </table>
        </div>
      `,
        ar: `
        <div class="sales-psychology" dir="rtl">
          <h3>🧠 فهم عقلية العميل</h3>
          <p>يعرف البائعون الناجحون أن قرارات الشراء عملية عاطفية تُبرر بالمنطق. المفتاح هو التواصل مع العميل على المستويين العاطفي والمنطقي معاً.</p>

          <h4>📊 خطوات قرار الشراء</h4>

          <div class="decision-process">
            <div class="process-step">
              <div class="step-number">1</div>
              <div class="step-content">
                <h5>الوعي</h5>
                <p>يدرك العميل وجود حاجة أو مشكلة</p>
                <p><em>دورك:</em> ساعد العميل على اكتشاف تحديات ربما لم يلاحظها</p>
              </div>
            </div>
            <div class="process-step">
              <div class="step-number">2</div>
              <div class="step-content">
                <h5>البحث</h5>
                <p>يبحث العميل عن معلومات وحلول محتملة</p>
                <p><em>دورك:</em> كن المصدر الموثوق للمعلومات والإرشاد</p>
              </div>
            </div>
            <div class="process-step">
              <div class="step-number">3</div>
              <div class="step-content">
                <h5>تقييم الخيارات</h5>
                <p>يقارن العميل بين الحلول والفوائد</p>
                <p><em>دورك:</em> وضّح تميز وقيمة عرضك</p>
              </div>
            </div>
            <div class="process-step">
              <div class="step-number">4</div>
              <div class="step-content">
                <h5>اتخاذ القرار</h5>
                <p>يتخذ العميل قرار الشراء</p>
                <p><em>دورك:</em> إزالة العوائق وتسهيل عملية اتخاذ القرار</p>
              </div>
            </div>
            <div class="process-step">
              <div class="step-number">5</div>
              <div class="step-content">
                <h5>ما بعد الشراء</h5>
                <p>يقيم العميل التجربة والقرار</p>
                <p><em>دورك:</em> ضمان الرضا وبناء الولاء لدى العميل</p>
              </div>
            </div>
          </div>

          <h4>🎯 عوامل تحفيز العميل</h4>

          <table class="table table-striped" dir="rtl">
            <thead>
              <tr>
                <th>نوع الدافع</th>
                <th>احتياجات العميل</th>
                <th>أسلوب البيع</th>
                <th>الأسئلة المفتاحية</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>اقتصادي</strong></td>
                <td>توفير التكاليف، العائد على الاستثمار، الكفاءة</td>
                <td>التركيز على الفوائد المالية والنتائج القابلة للقياس</td>
                <td>"ما الأثر المالي الذي تواجهه؟"</td>
              </tr>
              <tr>
                <td><strong>تقني</strong></td>
                <td>الوظائف، التكامل، الأداء</td>
                <td>عرض القدرات وملاءمة الحل</td>
                <td>"ما المتطلبات التقنية التي يجب توفرها؟"</td>
              </tr>
              <tr>
                <td><strong>اجتماعي</strong></td>
                <td>المكانة، السمعة، العلاقات</td>
                <td>التأكيد على السمعة والدليل الاجتماعي</td>
                <td>"ما مدى أهمية السمعة في هذا المجال؟"</td>
              </tr>
              <tr>
                <td><strong>شخصي</strong></td>
                <td>الأمان، الراحة، راحة البال</td>
                <td>معالجة المخاوف والاحتياجات الشخصية</td>
                <td>"ما الذي يقلقك بشأن هذا الموضوع؟"</td>
              </tr>
            </tbody>
          </table>
        </div>
      `
      }
    },
    {
      title: {
        en: 'Sales Metrics & Performance Tracking',
        ar: 'مقاييس المبيعات ومتابعة الأداء'
      },
      description: {
        en: 'Understanding key performance indicators and success measurement',
        ar: 'فهم مؤشرات الأداء الرئيسية وقياس النجاح'
      },
      type: 'list',
      items: [
        {
          icon: cilCenterFocus,
          title: {
            en: 'Activity Metrics',
            ar: 'مقاييس النشاط'
          },
          description: {
            en: 'Measures of sales effort and engagement including calls made, meetings scheduled, proposals sent, and follow-up activities completed.',
            ar: 'قياس جهود وأنشطة المبيعات مثل عدد المكالمات، الاجتماعات المحددة، العروض المقدمة، وأنشطة المتابعة المنجزة.'
          },
        },
        {
          icon: cilChartLine,
          title: {
            en: 'Conversion Metrics',
            ar: 'مقاييس التحويل'
          },
          description: {
            en: 'Rates at which prospects move through the sales funnel from initial contact to closed sale, including lead-to-opportunity and opportunity-to-close ratios.',
            ar: 'معدلات انتقال العميل من الاتصال الأول إلى إتمام الصفقة، بما يشمل نسب التحويل من الفرصة إلى الإغلاق، ومن العميل المحتمل إلى عميل فعلي.'
          },
        },
        {
          icon: cilCalculator,
          title: {
            en: 'Revenue Metrics',
            ar: 'مقاييس الإيرادات'
          },
          description: {
            en: 'Financial outcomes including total sales volume, average deal size, monthly recurring revenue, and sales growth rates.',
            ar: 'النتائج المالية مثل إجمالي المبيعات، متوسط حجم الصفقة، الإيرادات الشهرية المتكررة، ونسب نمو المبيعات.'
          },
        },
        {
          icon: cilBarChart,
          title: {
            en: 'Productivity Metrics',
            ar: 'مقاييس الإنتاجية'
          },
          description: {
            en: 'Efficiency measures such as sales per hour, customers per day, and time to close, helping identify optimization opportunities.',
            ar: 'مقاييس الكفاءة كالمبيعات لكل ساعة، عدد العملاء في اليوم، وزمن إغلاق الصفقة مما يتيح فرص التحسين.'
          },
        },
        {
          icon: cilStar,
          title: {
            en: 'Quality Metrics',
            ar: 'مقاييس الجودة'
          },
          description: {
            en: 'Customer satisfaction scores, retention rates, referral generation, and customer lifetime value indicators.',
            ar: 'مؤشرات مثل رضا العملاء، نسب الاحتفاظ بالعملاء، توليد التوصيات، وقيمة العميل مدى الحياة.'
          },
        },
        {
          icon: cilPeople,
          title: {
            en: 'Team Metrics',
            ar: 'مقاييس الفريق'
          },
          description: {
            en: 'Comparative performance data including individual vs. team averages, best practices sharing, and collaborative success measures.',
            ar: 'بيانات الأداء المقارن مثل متوسط الفرد مقابل الفريق، تبادل أفضل الممارسات، ومؤشرات النجاح الجماعي.'
          },
        },
      ],
    },
    {
      title: {
        en: 'Professional Development Path',
        ar: 'مسار التطوير المهني'
      },
      description: {
        en: 'Your journey to becoming a sales expert',
        ar: 'رحلتك نحو الاحتراف في المبيعات'
      },
      type: 'steps',
      items: [
        {
          title: {
            en: 'Foundation (0-6 months)',
            ar: 'الأساس (0-6 أشهر)'
          },
          description: {
            en: 'Master basic sales skills, product knowledge, and company processes. Focus on activity metrics and consistent performance.',
            ar: 'إتقان المهارات الأساسية، المعرفة بالمنتج، وإجراءات الشركة. التركيز على مقاييس النشاط والأداء المنتظم.'
          },
          image: '/src/assets/images/foundation-level.png',
        },
        {
          title: {
            en: 'Growth (6-18 months)',
            ar: 'النمو (6-18 شهرًا)'
          },
          description: {
            en: 'Develop advanced selling techniques, build customer relationships, and improve conversion rates. Focus on quality metrics.',
            ar: 'تطوير تقنيات البيع المتقدمة، بناء علاقات العملاء، وتحسين معدلات التحويل. التركيز على مقاييس الجودة.'
          },
          image: '/src/assets/images/growth-level.png',
        },
        {
          title: {
            en: 'Expertise (18-36 months)',
            ar: 'الاحترافية (18-36 شهرًا)'
          },
          description: {
            en: 'Master complex sales scenarios, mentor junior team members, and drive strategic initiatives. Focus on leadership and revenue impact.',
            ar: 'احتراف سيناريوهات البيع المعقدة، تدريب الزملاء الجدد، وقيادة المبادرات الاستراتيجية. التركيز على القيادة ورفع الإيرادات.'
          },
          image: '/src/assets/images/expertise-level.png',
        },
        {
          title: {
            en: 'Leadership (3+ years)',
            ar: 'القيادة (3 سنوات فأكثر)'
          },
          description: {
            en: 'Lead sales teams, develop strategies, and contribute to company growth. Focus on team development and market expansion.',
            ar: 'قيادة فرق المبيعات، تطوير الاستراتيجيات، والمساهمة في نمو الشركة. التركيز على تطوير الفريق وتوسيع السوق.'
          },
          image: '/src/assets/images/leadership-level.png',
        },
      ],
    },
    {
      title: {
        en: 'Best Practices & Common Pitfalls',
        ar: 'أفضل الممارسات والأخطاء الشائعة'
      },
      description: {
        en: 'Proven strategies and mistakes to avoid',
        ar: 'استراتيجيات مثبتة وأخطاء يجب تجنبها'
      },
      type: 'accordion',
      items: [
        {
          title: {
            en: 'Daily Success Habits',
            ar: 'عادات النجاح اليومية'
          },
          content: {
            en: `
            <div class="success-habits">
              <h5>✅ Daily Routines for Success</h5>
              <ul>
                <li><strong>Plan Your Day:</strong> Review goals and prioritize activities</li>
                <li><strong>Prospect Daily:</strong> Dedicate time to finding new opportunities</li>
                <li><strong>Follow Up:</strong> Contact every lead within 24 hours</li>
                <li><strong>Document Everything:</strong> Log all interactions and outcomes</li>
                <li><strong>Review Performance:</strong> Analyze what worked and what didn't</li>
                <li><strong>Continuous Learning:</strong> Read, listen, or watch sales content daily</li>
              </ul>

              <h5>🎯 Weekly Focus Areas</h5>
              <ul>
                <li><strong>Monday:</strong> Planning and goal setting</li>
                <li><strong>Tuesday-Thursday:</strong> Peak selling and customer engagement</li>
                <li><strong>Friday:</strong> Follow-up and relationship building</li>
                <li><strong>Weekend:</strong> Rest and preparation for next week</li>
              </ul>
            </div>
            `,
            ar: `
            <div class="success-habits" dir="rtl">
              <h5>✅ عادات يومية للنجاح</h5>
              <ul>
                <li><strong>خطط ليومك:</strong> راجع أهدافك وضع الأولويات</li>
                <li><strong>ابحث يوميًا عن عملاء جدد:</strong> خصص وقتاً لاكتشاف الفرص الجديدة</li>
                <li><strong>المتابعة:</strong> تواصل مع كل عميل محتمل خلال 24 ساعة</li>
                <li><strong>سجّل كل شيء:</strong> وثق جميع التفاعلات والنتائج</li>
                <li><strong>راجع الأداء:</strong> حلل ما نجح وما لم ينجح</li>
                <li><strong>تعلم باستمرار:</strong> اقرأ أو استمع أو شاهد مواد حول المبيعات كل يوم</li>
              </ul>

              <h5>🎯 محاور التركيز الأسبوعية</h5>
              <ul>
                <li><strong>الإثنين:</strong> التخطيط وتحديد الأهداف</li>
                <li><strong>الثلاثاء-الخميس:</strong> قمة النشاط والمبيعات والتواصل مع العملاء</li>
                <li><strong>الجمعة:</strong> المتابعة وبناء العلاقات</li>
                <li><strong>نهاية الأسبوع:</strong> الراحة والاستعداد للأسبوع المقبل</li>
              </ul>
            </div>
            `
          }
        },
        {
          title: {
            en: 'Common Mistakes to Avoid',
            ar: 'أخطاء شائعة يجب تجنبها'
          },
          content: {
            en: `
            <div class="common-mistakes">
              <div class="alert alert-danger">
                <strong>❌ Critical Errors</strong>
              </div>
              <ul>
                <li><strong>Talking Too Much:</strong> Listen 70%, talk 30% in customer conversations</li>
                <li><strong>Assuming Needs:</strong> Always ask questions before presenting solutions</li>
                <li><strong>Ignoring Follow-up:</strong> 80% of sales require 5+ follow-ups</li>
                <li><strong>Poor Preparation:</strong> Research customers before every interaction</li>
                <li><strong>Price-First Mentality:</strong> Focus on value, not just price</li>
                <li><strong>Generic Approach:</strong> Customize every interaction for the customer</li>
              </ul>

              <div class="alert alert-warning">
                <strong>⚠️ Warning Signs</strong>
                <p>Watch for these indicators of potential problems:</p>
                <ul>
                  <li>Declining activity levels</li>
                  <li>Poor conversion rates</li>
                  <li>Customer complaints</li>
                  <li>Missing targets consistently</li>
                  <li>Low confidence or motivation</li>
                </ul>
              </div>
            </div>
            `,
            ar: `
            <div class="common-mistakes" dir="rtl">
              <div class="alert alert-danger">
                <strong>❌ أخطاء حرجة</strong>
              </div>
              <ul>
                <li><strong>الإكثار من الكلام:</strong> استمع 70% وتكلم 30% في محادثات العملاء</li>
                <li><strong>افتراض الاحتياجات:</strong> اسأل دائماً قبل عرض الحلول</li>
                <li><strong>إهمال المتابعة:</strong> 80% من المبيعات تتطلب أكثر من 5 متابعات</li>
                <li><strong>سوء التحضير:</strong> ابحث عن العميل قبل كل تواصل</li>
                <li><strong>تركيز على السعر أولاً:</strong> ركّز على القيمة وليس السعر فقط</li>
                <li><strong>النهج العام:</strong> خصّص كل تفاعل حسب احتياج العميل</li>
              </ul>
              <div class="alert alert-warning">
                <strong>⚠️ علامات تحذيرية</strong>
                <p>راقب هذه المؤشرات الدالة على وجود مشاكل:</p>
                <ul>
                  <li>انخفاض مستوى النشاط</li>
                  <li>ضعف معدلات التحويل</li>
                  <li>شكاوى العملاء</li>
                  <li>عدم تحقيق الأهداف باستمرار</li>
                  <li>ضعف الثقة أو الدافعية</li>
                </ul>
              </div>
            </div>
            `
          }
        },
      ],
    },
    {
      title: {
        en: 'Resources & Tools',
        ar: 'الموارد والأدوات'
      },
      description: {
        en: 'Recommended books, courses, and tools for sales professionals',
        ar: 'كتب ودورات وأدوات موصى بها لخبراء المبيعات'
      },
      type: 'tips',
      content: {
        en: `
        <h4>📚 Essential Reading</h4>
        <ul>
          <li><strong>"The Psychology of Selling" by Brian Tracy</strong> - Understanding customer behavior</li>
          <li><strong>"SPIN Selling" by Neil Rackham</strong> - Question-based selling methodology</li>
          <li><strong>"How to Win Friends and Influence People" by Dale Carnegie</strong> - Building relationships</li>
          <li><strong>"The Challenger Sale" by Matthew Dixon & Brent Adamson</strong> - Modern selling approaches</li>
          <li><strong>"To Sell is Human" by Daniel Pink</strong> - The art and science of selling</li>
        </ul>

        <h4>🎓 Online Learning Platforms</h4>
        <ul>
          <li><strong>Coursera:</strong> Sales and marketing courses from top universities</li>
          <li><strong>LinkedIn Learning:</strong> Professional sales training videos</li>
          <li><strong>HubSpot Academy:</strong> Free sales and marketing certification courses</li>
          <li><strong>Salesforce Trailhead:</strong> CRM and sales technology training</li>
          <li><strong>Udemy:</strong> Affordable sales skills and techniques courses</li>
        </ul>

        <h4>🛠️ Sales Tools & Technology</h4>
        <ul>
          <li><strong>CRM Systems:</strong> Customer relationship management platforms</li>
          <li><strong>Email Automation:</strong> Tools for personalized follow-up sequences</li>
          <li><strong>Sales Intelligence:</strong> Platforms for prospect research and insights</li>
          <li><strong>Video Conferencing:</strong> Professional presentation and demo tools</li>
          <li><strong>Document Management:</strong> Cloud storage for proposals and contracts</li>
        </ul>

        <h4>📱 Mobile Apps for Sales</h4>
        <ul>
          <li><strong>LinkedIn Sales Navigator:</strong> Social selling and prospecting</li>
          <li><strong>Evernote:</strong> Note-taking and information organization</li>
          <li><strong>Voice Recorder:</strong> Recording important conversations (with permission)</li>
          <li><strong>Calendar Apps:</strong> Advanced scheduling and time management</li>
          <li><strong>Expense Trackers:</strong> Business expense management</li>
        </ul>
      `,
        ar: `
        <h4>📚 كتب أساسية</h4>
        <ul>
          <li><strong>"سيكولوجية البيع" لبراين تريسي</strong> - فهم سلوك العملاء</li>
          <li><strong>"البيع باستخدام أسلوب SPIN" لنيف راكهام</strong> - منهجية البيع المعتمد على الأسئلة</li>
          <li><strong>"كيف تكسب الأصدقاء وتؤثر في الناس" لديل كارنيجي</strong> - بناء العلاقات</li>
          <li><strong>"بيع التحدي" لمايكل ديكسون وبرنت آدمسون</strong> - أساليب البيع الحديثة</li>
          <li><strong>"البيع طبيعة إنسانية" لدانيال بينك</strong> - فن وعلم البيع</li>
        </ul>

        <h4>🎓 منصات التعلم عبر الإنترنت</h4>
        <ul>
          <li><strong>كورsera:</strong> دورات في المبيعات والتسويق من جامعات عالمية</li>
          <li><strong>لينكد إن ليرنينج:</strong> فيديوهات تدريبية احترافية في المبيعات</li>
          <li><strong>أكاديمية HubSpot:</strong> شهادات ودورات مجانية في التسويق والمبيعات</li>
          <li><strong>Salesforce Trailhead:</strong> تدريبات على أنظمة علاقات العملاء وتقنيات البيع</li>
          <li><strong>Udemy:</strong> دورات بأسعار مناسبة حول مهارات المبيعات</li>
        </ul>

        <h4>🛠️ أدوات وتقنيات المبيعات</h4>
        <ul>
          <li><strong>أنظمة CRM:</strong> منصات لإدارة علاقات العملاء</li>
          <li><strong>التسويق بالبريد المؤتمت:</strong> أدوات لمتابعة العملاء بشكل مخصص تلقائياً</li>
          <li><strong>ذكاء المبيعات:</strong> منصات للبحث عن العملاء وجمع المعلومات</li>
          <li><strong>مؤتمرات الفيديو:</strong> أدوات عرض وعروض توضيحية احترافية</li>
          <li><strong>إدارة الوثائق:</strong> تخزين سحابي للعروض والعقود</li>
        </ul>

        <h4>📱 تطبيقات المبيعات على الجوال</h4>
        <ul>
          <li><strong>LinkedIn Sales Navigator:</strong> البيع الاجتماعي والبحث عن العملاء</li>
          <li><strong>Evernote:</strong> تدوين الملاحظات وتنظيم المعلومات</li>
          <li><strong>مسجل الصوت:</strong> تسجيل المحادثات المهمة (بإذن)</li>
          <li><strong>تطبيقات التقويم:</strong> جدولة متقدمة وإدارة الوقت</li>
          <li><strong>متتبعات النفقات:</strong> إدارة مصاريف الأعمال</li>
        </ul>
      `,
      },
    },
  ]

  const relatedTopics = [
    {
      title: 'معالجة الاعتراضات',
      path: '/help/objection-handling',
      icon: cilFlagAlt,
    },
    {
      title: 'أفضل الممارسات',
      path: '/help/best-practices',
      icon: cilCheckCircle,
    },
    {
      title: 'آداب الهاتف',
      path: '/help/phone-etiquette',
      icon: cilPeople,
    },
  ]

  const breadcrumbs = ['تدريب المبيعات', 'الأساسيات']

  return (
    <HelpPageTemplate
      title="أساسيات المبيعات"
      subtitle="أتقن المبادئ الأساسية للبيع الاحترافي - من البحث عن العملاء وحتى الإغلاق، تعلم المهارات التي تحقق النجاح في المبيعات"
      heroIcon={cilCheckCircle}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopics}
      difficulty="مبتدئ"
      estimatedTime="16 دقيقة"
      lastUpdated="2024"
      language="ar"
    />
  )
}

export default SalesFundamentals
