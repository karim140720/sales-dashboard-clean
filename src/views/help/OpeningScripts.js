import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilAddressBook,
  cilCalendar,
  cilInfo,
  cilCursor,
  cilPeople,
  cilPhone,
  cilHeadphones,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const OpeningScripts = () => {
  // Arabic content parallel for each section. Could also be stored in a localization structure.
  // For brevity and clarity, these HTML snippets are presented alongside the English ones.
  // Adjust the writing direction/rtl styling if you wish for full RTL support.

  const sections = [
    {
      title: 'The Power of Opening Scripts',
      titleAr: 'قوة نصوص مفتاح المكالمات',
      description: 'Why the first 30 seconds determine the success of your entire call',
      descriptionAr: 'لماذا تحدد أول 30 ثانية نجاح مكالمتك بالكامل',
      type: 'text',
      content: `
        <div class="opening-scripts-intro">
          <h3>🎬 The Critical First Impression</h3>
          <p>The opening of your sales call is the most important part. In the first 7-30 seconds, prospects decide whether to engage with you or dismiss you as just another salesperson. A great opening script builds credibility, creates interest, and sets the tone for a productive conversation.</p>
          <blockquote>
            <strong>"You never get a second chance to make a first impression."</strong> — The reality of phone sales success.
          </blockquote>
          <h4>🎯 What Great Opening Scripts Accomplish</h4>
          <div class="opening-benefits">
            <div class="benefit-card">
              <h5>Grab Attention</h5>
              <p>Stand out from other sales calls</p>
            </div>
            <div class="benefit-card">
              <h5>Build Credibility</h5>
              <p>Establish yourself as a professional</p>
            </div>
            <div class="benefit-card">
              <h5>Create Interest</h5>
              <p>Make them want to hear more</p>
            </div>
            <div class="benefit-card">
              <h5>Buy Time</h5>
              <p>Get permission to continue the conversation</p>
            </div>
          </div>
        </div>
      `,
      contentAr: `
        <div class="opening-scripts-intro" dir="rtl">
          <h3>🎬 الانطباع الأول الحاسم</h3>
          <p>بداية مكالمة المبيعات الخاصة بك هي الجزء الأكثر أهمية. في أول 7-30 ثانية، يقرر العميل المحتمل ما إذا كان سيستمر معك أم سيعتبرك مجرد مندوب مبيعات آخر. نص البداية الرائع يبني المصداقية، ويثير اهتمام العميل، ويحدد نغمة المحادثة المثمرة.</p>
          <blockquote>
            <strong>"لن تحصل أبدًا على فرصة ثانية لترك انطباع أول."</strong> — حقيقة نجاح مكالمات المبيعات الهاتفية.
          </blockquote>
          <h4>🎯 ما الذي تحققه نصوص البداية الممتازة</h4>
          <div class="opening-benefits">
            <div class="benefit-card">
              <h5>لفت الانتباه</h5>
              <p>برز بين مكالمات المبيعات الأخرى</p>
            </div>
            <div class="benefit-card">
              <h5>بناء المصداقية</h5>
              <p>ثبت نفسك كمهني محترف</p>
            </div>
            <div class="benefit-card">
              <h5>إثارة الاهتمام</h5>
              <p>جعل العميل يرغب في معرفة المزيد</p>
            </div>
            <div class="benefit-card">
              <h5>كسب الوقت</h5>
              <p>احصل على إذن لمتابعة الحديث</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'The Perfect Opening Formula',
      titleAr: 'معادلة البداية المثالية',
      description: 'Step-by-step framework for creating compelling call openings',
      descriptionAr: 'إطار عمل خطوة بخطوة لإنشاء بدايات مكالمات مقنعة',
      type: 'steps',
      items: [
        {
          title: 'Professional Greeting (5 seconds)',
          titleAr: 'تحية احترافية (5 ثواني)',
          description:'Start with a clear, confident introduction that identifies who you are and why you are calling.',
          descriptionAr: 'ابدأ بمقدمة واضحة وواثقة توضح من أنت ولماذا تتصل.',
          image: '/src/assets/images/professional-greeting.png',
        },
        {
          title: 'Value Proposition (10 seconds)',
          titleAr: 'عرض القيمة (10 ثواني)',
          description:'Briefly explain the value you offer and why they should be interested in speaking with you.',
          descriptionAr: 'اشرح بإيجاز القيمة التي تقدمها ولماذا يجب أن يهتموا بالتحدث معك.',
          image: '/src/assets/images/value-proposition.png',
        },
        {
          title: 'Permission Question (5 seconds)',
          titleAr: 'سؤال الإذن (5 ثواني)',
          description:'Ask if this is a good time to talk, showing respect for their schedule and increasing engagement.',
          descriptionAr: 'اسأل إذا كان الوقت مناسباً للحديث، مما يظهر احترامك لجدولهم ويزيد التفاعل.',
          image: '/src/assets/images/permission-question.png',
        },
        {
          title: 'Transition to Discovery (10 seconds)',
          titleAr: 'الانتقال إلى الاستكشاف (10 ثواني)',
          description:'Smoothly move from introduction to understanding their needs and situation.',
          descriptionAr: 'انتقل بسلاسة من المقدمة إلى فهم احتياجاتهم ووضعهم الحالي.',
          image: '/src/assets/images/transition-discovery.png',
        },
      ],
    },
    {
      title: 'Cold Call Opening Scripts',
      titleAr: 'نصوص بداية المكالمات الباردة',
      description: "Effective scripts for calling prospects you haven't spoken with before",
      descriptionAr: 'نصوص فعّالة للاتصال بعملاء محتملين لم تتحدث معهم من قبل',
      type: 'accordion',
      items: [
        {
          title: 'The Research-Based Opener',
          titleAr: 'النص المستند إلى البحث',
          content: `
            <div class="research-opener">
              <h5>🔍 Using Company Research</h5>
              <p>Reference something specific about their company or industry to show you have done your homework and are not making generic calls.</p>
              <h6>📋 Script Examples</h6>
              <div class="script-examples">
                <div class="script-item">
                  <h6>Industry Challenge Opener</h6>
                  <p><strong>You:</strong> "Hi [Name], this is [Your Name] from DhyafaTech. I noticed that companies in the [industry] sector are facing increasing challenges with field team management. We're helping similar businesses improve their sales team productivity by up to 35%. Is this something that might be relevant to your team?"</p>
                </div>
                <div class="script-item">
                  <h6>Company Growth Opener</h6>
                  <p><strong>You:</strong> "Hello [Name], this is [Your Name] with DhyafaTech. I saw that [Company] has grown significantly over the past year. Many growing companies like yours are finding it challenging to manage expanding sales teams effectively. Our platform helps streamline field operations and improve team coordination. Would you be open to hearing how we've helped similar companies?"</p>
                </div>
                <div class="script-item">
                  <h6>Technology Update Opener</h6>
                  <p><strong>You:</strong> "Hi [Name], this is [Your Name] from DhyafaTech. I understand many sales teams are still using manual processes for route planning and customer tracking. We've developed a comprehensive platform that automates these processes and provides real-time insights. Are you currently looking at ways to modernize your sales operations?"</p>
                </div>
              </div>
              <h6>✅ Research Sources</h6>
              <ul>
                <li>Company website and recent news</li>
                <li>LinkedIn company page and employee profiles</li>
                <li>Industry reports and market trends</li>
                <li>Recent company announcements or changes</li>
                <li>Mutual connections or referrals</li>
              </ul>
              <div class="alert alert-info">
                <strong>💡 Research Tip:</strong> The more specific your research, the more credible and relevant your opening will be. Generic industry knowledge is better than no research, but specific company insights are best.
              </div>
            </div>
          `,
          contentAr: `
            <div class="research-opener" dir="rtl">
              <h5>🔍 استخدام البحث عن الشركة</h5>
              <p>اشر إلى شيء محدد عن شركتهم أو قطاعهم لتُظهر أنك قمت ببحثك ولست تتصل بشكل عشوائي.</p>
              <h6>📋 أمثلة نصوص</h6>
              <div class="script-examples">
                <div class="script-item">
                  <h6>مقدمة تحدي الصناعة</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. لاحظت أن شركات قطاع [الصناعة] تواجه تحديات متزايدة في إدارة فرق المبيعات الميدانية. نحن نساعد شركات مشابهة على تحسين إنتاجية فرقهم بما يصل إلى ٣٥٪. هل هذا الأمر قد يكون مهماً لفريقكم؟"</p>
                </div>
                <div class="script-item">
                  <h6>مقدمة نمو الشركة</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. لاحظت أن [الشركة] نمت بشكل ملحوظ خلال العام الماضي. العديد من الشركات النامية مثلكم تجد صعوبة في إدارة فرق المبيعات المتزايدة بفعالية. منصتنا تساعد في تنظيم العمليات الميدانية وتحسين تنسيق الفريق. هل ترغب بمعرفة كيف ساعدنا شركات مشابهة؟"</p>
                </div>
                <div class="script-item">
                  <h6>مقدمة تحديث التكنولوجيا</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. أعلم أن العديد من فرق المبيعات ما زالت تستخدم إجراءات يدوية لتخطيط المسارات وتتبع العملاء. لقد طورنا منصة شاملة لأتمتة هذه الإجراءات وتقديم رؤى لحظية. هل تفكرون حالياً في تحديث عمليات المبيعات لديكم؟"</p>
                </div>
              </div>
              <h6>✅ مصادر البحث</h6>
              <ul>
                <li>موقع الشركة وأحدث الأخبار</li>
                <li>صفحة الشركة على لينكدإن وملفات الموظفين</li>
                <li>تقارير الصناعة واتجاهات السوق</li>
                <li>إعلانات وتغييرات الشركة الحديثة</li>
                <li>معارف مشتركون أو توصيات</li>
              </ul>
              <div class="alert alert-info">
                <strong>💡 نصيحة في البحث:</strong> كلما كان بحثك أكثر تحديداً، كان نصك أكثر مصداقية وارتباطاً. المعلومات العامة أفضل من لا شيء، ولكن المعرفة الدقيقة حول الشركة هي الأفضل.
              </div>
            </div>
          `
        },
        {
          title: 'The Problem-Solution Opener',
          titleAr: 'نص المشكلة-الحل',
          content: `
            <div class="problem-solution-opener">
              <h5>🎯 Leading with Problems They Face</h5>
              <p>Start by mentioning common challenges in their industry or role, then position your solution as the answer.</p>
              <h6>📋 Script Examples</h6>
              <div class="script-examples">
                <div class="script-item">
                  <h6>Productivity Challenge Opener</h6>
                  <p><strong>You:</strong> "Hi [Name], this is [Your Name] from DhyafaTech. I know that managing field sales teams can be challenging - tracking visits, optimizing routes, and ensuring consistent follow-up. We're helping sales managers like you increase team productivity by 25-40% through better coordination and real-time insights. Is improving team efficiency something you're focused on this quarter?"</p>
                </div>
                <div class="script-item">
                  <h6>Visibility Challenge Opener</h6>
                  <p><strong>You:</strong> "Hello [Name], this is [Your Name] with DhyafaTech. Many sales directors tell us their biggest challenge is getting real-time visibility into field team activities. Our platform provides live tracking, automated reporting, and performance insights that help managers make better decisions. Are you looking for ways to improve visibility into your team's performance?"</p>
                </div>
                <div class="script-item">
                  <h6>Cost Reduction Opener</h6>
                  <p><strong>You:</strong> "Hi [Name], this is [Your Name] from DhyafaTech. I understand that fuel costs and inefficient routing are major concerns for field sales operations. We've helped companies like yours reduce operational costs by 15-20% while improving customer coverage. Would you be interested in learning how?"</p>
                </div>
              </div>
              <h6>🎯 Problem Selection Strategy</h6>
              <ul>
                <li><strong>Industry-Specific:</strong> Choose problems common in their sector</li>
                <li><strong>Role-Relevant:</strong> Focus on challenges their job title typically faces</li>
                <li><strong>Quantifiable:</strong> Use specific numbers when possible</li>
                <li><strong>Relatable:</strong> Make it something they can immediately recognize</li>
              </ul>
              <div class="alert alert-warning">
                <strong>⚠️ Authenticity Check:</strong> Only mention problems you can actually solve. Don't create false problems just to introduce your solution.
              </div>
            </div>
          `,
          contentAr: `
            <div class="problem-solution-opener" dir="rtl">
              <h5>🎯 البدء بالمشاكل التي يواجهونها</h5>
              <p>ابدأ بذكر التحديات الشائعة في مجالهم أو دورهم، ثم اعرض حلك المناسب لهم.</p>
              <h6>📋 أمثلة نصوص</h6>
              <div class="script-examples">
                <div class="script-item">
                  <h6>مقدمة تحدي الإنتاجية</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. أعلم أن إدارة فرق المبيعات الميدانية قد تكون صعبة – تتبع الزيارات، تحسين المسارات، وضمان المتابعة المستمرة. نحن نساعد مديري المبيعات مثلكم على زيادة إنتاجية الفرق بنسبة ٢٥-٤٠٪ من خلال تنسيق أفضل ورؤى لحظية. هل تحسين كفاءة الفريق من أولوياتكم هذا الربع؟"</p>
                </div>
                <div class="script-item">
                  <h6>مقدمة تحدي الرؤية</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. يخبرنا الكثير من مديري المبيعات أن التحدي الأكبر هو الحصول على رؤية لحظية لأنشطة الفرق الميدانية. منصتنا توفر تتبعاً مباشراً، وتقارير آلية، وتحليلات أداء تدعم اتخاذ قرارات أفضل. هل تبحث عن طرق لتعزيز رؤية أداء فريقك؟"</p>
                </div>
                <div class="script-item">
                  <h6>مقدمة تقليل التكاليف</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. أدرك أن تكاليف الوقود وتخطيط المسارات غير الفعال تعد من أكبر المشكلات لفرق المبيعات الميدانية. لقد ساعدنا شركات مثل شركتكم على تقليل التكاليف التشغيلية بنسبة ١٥-٢٠٪ مع تحسين تغطية العملاء. هل ترغب بمعرفة كيف؟"</p>
                </div>
              </div>
              <h6>🎯 إستراتيجية اختيار المشكلة</h6>
              <ul>
                <li><strong>حسب القطاع:</strong> اختر مشاكل شائعة لديهم</li>
                <li><strong>بما يتناسب مع الدور الوظيفي:</strong> ركز على تحديات تواجه من في نفس المنصب</li>
                <li><strong>قابلة للقياس:</strong> استخدم أرقام محددة إن أمكن</li>
                <li><strong>سهلة التمييز:</strong> اجعلها مشكلة يمكنهم التعرف عليها فوراً</li>
              </ul>
              <div class="alert alert-warning">
                <strong>⚠️ تحقق من المصداقية:</strong> اذكر فقط المشاكل التي تستطيع فعلياً حلها. لا تبتكر مشاكل غير واقعية لإقحام حلولك.
              </div>
            </div>
          `,
        },
        {
          title: 'The Referral Opener',
          titleAr: 'النص المرجعي (المعتمد على توصية)',
          content: `
            <div class="referral-opener">
              <h5>🤝 Leveraging Mutual Connections</h5>
              <p>Referrals and mutual connections provide instant credibility and significantly increase engagement rates.</p>
              <h6>📋 Script Examples</h6>
              <div class="script-examples">
                <div class="script-item">
                  <h6>Direct Referral</h6>
                  <p><strong>You:</strong> "Hi [Name], this is [Your Name] from DhyafaTech. [Referrer's Name] suggested I reach out to you. They mentioned you're looking at ways to improve your sales team's field operations. I'm calling because we've helped several companies in your industry increase their field team efficiency significantly. Do you have a moment to discuss?"</p>
                </div>
                <div class="script-item">
                  <h6>Mutual Connection</h6>
                  <p><strong>You:</strong> "Hello [Name], this is [Your Name] with DhyafaTech. I noticed we're both connected to [Mutual Contact] on LinkedIn. They mentioned you might be interested in modernizing your sales management processes. We've developed a comprehensive platform that helps sales teams work more efficiently. Would you be open to a brief conversation about how we might help your team?"</p>
                </div>
                <div class="script-item">
                  <h6>Industry Referral</h6>
                  <p><strong>You:</strong> "Hi [Name], this is [Your Name] from DhyafaTech. I was speaking with [Contact at Similar Company] recently about improving their field sales operations. They mentioned that companies in your industry are facing similar challenges with team coordination and customer management. Are you currently looking at solutions in this area?"</p>
                </div>
              </div>
              <h6>🔍 Finding Referral Opportunities</h6>
              <ul>
                <li><strong>LinkedIn Connections:</strong> Look for mutual connections</li>
                <li><strong>Company Alumni:</strong> People who worked at their company</li>
                <li><strong>Industry Networks:</strong> Professional associations and groups</li>
                <li><strong>Current Customers:</strong> Ask satisfied customers for referrals</li>
                <li><strong>Business Partners:</strong> Vendors and service providers</li>
              </ul>
              <h6>📞 Following Up Referrals</h6>
              <ul>
                <li><strong>Name Drop Early:</strong> Mention the referrer in the first sentence</li>
                <li><strong>Explain Connection:</strong> Clarify how you know the referrer</li>
                <li><strong>Be Specific:</strong> Reference what the referrer told you</li>
                <li><strong>Show Gratitude:</strong> Thank them for taking the call</li>
              </ul>
              <div class="alert alert-success">
                <strong>💡 Referral Power:</strong> Calls with referrals have 30-50% higher connection rates and significantly better conversion rates.
              </div>
            </div>
          `,
          contentAr: `
            <div class="referral-opener" dir="rtl">
              <h5>🤝 الاستفادة من العلاقات المشتركة</h5>
              <p>التوصيات والعلاقات المشتركة تمنحك مصداقية فورية وتزيد بشكل كبير من معدلات التفاعل.</p>
              <h6>📋 أمثلة نصوص</h6>
              <div class="script-examples">
                <div class="script-item">
                  <h6>توصية مباشرة</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. [اسم الموصي] نصحني بالتواصل معك. ذكر أنك تبحث عن طرق لتحسين أعمال فرق المبيعات الميدانية. اتصلت بك لأننا ساعدنا شركات في مجالك على زيادة كفاءة فرق المبيعات بشكل كبير. هل لديك دقيقة للحديث؟"</p>
                </div>
                <div class="script-item">
                  <h6>علاقة مشتركة</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. لاحظت أننا متصلين بنفس [اسم الشخص المشترك] على لينكدإن. ذكر أنك ربما مهتم بتحديث عمليات إدارة المبيعات لديك. قمنا بتطوير منصة شاملة تساعد فرق المبيعات على العمل بكفاءة أكبر. هل أنت منفتح لمحادثة قصيرة حول كيف يمكننا مساعدة فريقكم؟"</p>
                </div>
                <div class="script-item">
                  <h6>توصية من نفس القطاع</h6>
                  <p><strong>أنت:</strong> "مرحباً [الاسم]، معك [اسمك] من ضيافة تك. تحدثت مؤخراً مع [شخص في شركة مشابهة] عن تحسين عمليات مبيعاتهم الميدانية. ذكر أن شركات قطاعكم تواجه تحديات مماثلة في تنسيق الفرق وإدارة العملاء. هل تفكر في حلول في هذا المجال؟"</p>
                </div>
              </div>
              <h6>🔍 البحث عن فرص التوصيات</h6>
              <ul>
                <li><strong>علاقات لينكدإن:</strong> ابحث عن معارف مشتركة</li>
                <li><strong>خريجو الشركة:</strong> أشخاص عملوا لديهم من قبل</li>
                <li><strong>شبكات القطاع:</strong> جمعيات مهنية ومجموعات</li>
                <li><strong>عملاء حاليون:</strong> اسأل العملاء الراضين عن توصيات</li>
                <li><strong>شركاء الأعمال:</strong> الموردون ومقدمو الخدمات</li>
              </ul>
              <h6>📞 المتابعة مع التوصيات</h6>
              <ul>
                <li><strong>ذكر الموصي مبكراً:</strong> اذكر شخص التوصية في الجملة الأولى</li>
                <li><strong>اشرح العلاقة:</strong> وضح كيف تعرفت على الموصي</li>
                <li><strong>كن محدداً:</strong> اذكر ما أخبرك به الموصي</li>
                <li><strong>أظهر الامتنان:</strong> اشكرهم لقبول المكالمة</li>
              </ul>
              <div class="alert alert-success">
                <strong>💡 قوة التوصية:</strong> المكالمات مع توصية لديها معدلات تواصل أعلى بنسبة ٣٠-٥٠٪ وفرص تحويل أفضل بكثير.
              </div>
            </div>
          `,
        },
      ],
    },
    {
      title: 'Warm Call Opening Scripts',
      titleAr: 'نصوص بداية مكالمات المتابعة',
      description: 'Scripts for following up on previous conversations, emails, or interactions',
      descriptionAr: 'نصوص للمتابعة بعد محادثات أو رسائل إلكترونية أو تواصل مسبق',
      type: 'list',
      items: [
        {
          icon: cilInfo,
          title: 'Email Follow-up Openers',
          titleAr: 'بداية متابعة البريد الإلكتروني',
          description:'Scripts for following up on emails, website inquiries, or marketing campaigns. Reference the specific interaction to show attentiveness.',
          descriptionAr:'نصوص لمتابعة الرسائل الإلكترونية، أو استفسارات الموقع، أو الحملات التسويقية. اشِر إلى التفاعل المحدد لإظهار الاهتمام.',
        },
        {
          icon: cilCalendar,
          title: 'Meeting Follow-up Openers',
          titleAr: 'بداية متابعة الاجتماعات',
          description:'Professional openings for following up on previous meetings, demos, or conversations. Reference specific discussion points.',
          descriptionAr:'بدايات احترافية لمتابعة الاجتماعات أو العروض أو المحادثات السابقة. أشر إلى نقاط النقاش المحددة.'
        },
        {
          icon: cilAddressBook,
          title: 'Previous Customer Openers',
          titleAr: 'بداية العملاء السابقين',
          description:'Scripts for reconnecting with past customers or prospects. Reference previous positive interactions and current opportunities.',
          descriptionAr:'نصوص لإعادة التواصل مع عملاء سابقين أو محتملين. أشر إلى تفاعلات إيجابية سابقة وفرص حالية.',
        },
        {
          icon: cilCursor,
          title: 'Website/Digital Follow-up Openers',
          titleAr: 'بدايات متابعة الموقع أو الرقمية',
          description:'Openings for prospects who engaged with your digital content. Reference specific pages, downloads, or interactions.',
          descriptionAr:'بدايات للمهتمين الذين تفاعلوا مع محتواك الرقمي. اذكر الصفحات أو التنزيلات أو التفاعلات المحددة.',
        },
        {
          icon: cilPeople,
          title: 'Event/Conference Follow-up Openers',
          titleAr: 'بداية متابعة الأحداث/المؤتمرات',
          description:'Scripts for following up after trade shows, webinars, or networking events. Reference the specific event and interactions.',
          descriptionAr:'نصوص للمتابعة بعد المعارض والويبنارات أو فعاليات التواصل. اذكر الحدث والتفاعل الذي تم.'
        },
        {
          icon: cilPhone,
          title: 'Voicemail Follow-up Openers',
          titleAr: 'بداية متابعة تسجيل البريد الصوتي',
          description:'Professional voicemail messages that encourage callbacks. Keep them brief, specific, and value-focused.',
          descriptionAr:'رسائل صوتية احترافية تشجع على العودة للتواصل. اجعلها موجزة ومحددة وتركز على القيمة.'
        },
      ],
    },
    {
      title: 'Script Customization Techniques',
      titleAr: 'طرق تخصيص النصوص',
      description:'How to personalize scripts for different industries, company sizes, and personas',
      descriptionAr:'كيفية تخصيص النصوص لمجالات وأحجام شركات وشخصيات مختلفة',
      type: 'text',
      content: `
        <div class="customization-techniques">
          <h3>🎨 Making Scripts Your Own</h3>
          <p>Great opening scripts aren't one-size-fits-all. The most effective scripts are customized for your specific audience, industry, and value proposition.</p>
          <h4>🏢 Industry-Specific Customization</h4>
          <div class="industry-customization">
            <h5>Adapting for Different Sectors</h5>
            <h6>Technology Companies</h6>
            <ul>
              <li><strong>Focus:</strong> Innovation, efficiency, competitive advantage</li>
              <li><strong>Language:</strong> Technical terms, ROI, scalability</li>
              <li><strong>Benefits:</strong> Automation, insights, future-proofing</li>
              <li><strong>Pain Points:</strong> Manual processes, data silos, slow decision-making</li>
            </ul>
            <h6>Healthcare Organizations</h6>
            <ul>
              <li><strong>Focus:</strong> Patient outcomes, compliance, efficiency</li>
              <li><strong>Language:</strong> Quality care, regulatory compliance, patient satisfaction</li>
              <li><strong>Benefits:</strong> Better care coordination, regulatory compliance, improved outcomes</li>
              <li><strong>Pain Points:</strong> Documentation burden, coordination challenges, regulatory changes</li>
            </ul>
            <h6>Manufacturing Companies</h6>
            <ul>
              <li><strong>Focus:</strong> Operational efficiency, cost reduction, quality</li>
              <li><strong>Language:</strong> Production optimization, cost savings, quality improvement</li>
              <li><strong>Benefits:</strong> Reduced downtime, lower costs, better quality control</li>
              <li><strong>Pain Points:</strong> Equipment utilization, maintenance scheduling, quality tracking</li>
            </ul>
            <h6>Retail Businesses</h6>
            <ul>
              <li><strong>Focus:</strong> Customer experience, sales growth, inventory management</li>
              <li><strong>Language:</strong> Customer satisfaction, sales performance, inventory optimization</li>
              <li><strong>Benefits:</strong> Better customer service, increased sales, reduced stockouts</li>
              <li><strong>Pain Points:</strong> Customer service consistency, sales tracking, inventory accuracy</li>
            </ul>
          </div>
          <h4>👤 Persona-Based Customization</h4>
          <div class="persona-customization">
            <h5>Tailoring to Decision-Maker Types</h5>
            <h6>For CEOs and Business Owners</h6>
            <ul>
              <li><strong>Focus:</strong> Strategic impact, ROI, competitive advantage</li>
              <li><strong>Language:</strong> Growth, profitability, market position</li>
              <li><strong>Benefits:</strong> Revenue growth, cost reduction, strategic insights</li>
              <li><strong>Questions:</strong> "How does this affect your bottom line?"</li>
            </ul>
            <h6>For Sales Managers</h6>
            <ul>
              <li><strong>Focus:</strong> Team performance, quota achievement, sales processes</li>
              <li><strong>Language:</strong> Team productivity, sales metrics, process improvement</li>
              <li><strong>Benefits:</strong> Better team coordination, improved metrics, easier management</li>
              <li><strong>Questions:</strong> "How do you currently track team performance?"</li>
            </ul>
            <h6>For Operations Managers</h6>
            <ul>
              <li><strong>Focus:</strong> Efficiency, processes, cost control, logistics</li>
              <li><strong>Language:</strong> Operational efficiency, process optimization, cost savings</li>
              <li><strong>Benefits:</strong> Streamlined operations, reduced costs, better coordination</li>
              <li><strong>Questions:</strong> "What operational challenges are you facing?"</li>
            </ul>
            <h6>For IT Managers</h6>
            <ul>
              <li><strong>Focus:</strong> Integration, security, scalability, technical features</li>
              <li><strong>Language:</strong> System integration, data security, technical capabilities</li>
              <li><strong>Benefits:</strong> Easy integration, secure data, reliable performance</li>
              <li><strong>Questions:</strong> "How important is system integration for you?"</li>
            </ul>
          </div>
        </div>
      `,
      contentAr: `
        <div class="customization-techniques" dir="rtl">
          <h3>🎨 اجعل نصوصك مميزة</h3>
          <p>نصوص البداية الممتازة ليست قالباً واحداً للجميع. النصوص الأكثر فعالية يتم تخصيصها لجمهورك المحدد، أو قطاعك، أو عرض القيمة الخاص بك.</p>
          <h4>🏢 تخصيص حسب القطاع</h4>
          <div class="industry-customization">
            <h5>التكييف للقطاعات المختلفة</h5>
            <h6>شركات التقنية</h6>
            <ul>
              <li><strong>التركيز:</strong> الابتكار، الكفاءة، الميزة التنافسية</li>
              <li><strong>اللغة:</strong> مصطلحات تقنية، العائد على الاستثمار، قابلية التوسع</li>
              <li><strong>الفوائد:</strong> الأتمتة، الرؤى، مواكبة المستقبل</li>
              <li><strong>نقاط الألم:</strong> العمليات اليدوية، عزلة البيانات، بطء اتخاذ القرار</li>
            </ul>
            <h6>قطاع الصحة</h6>
            <ul>
              <li><strong>التركيز:</strong> نتائج المرضى، الالتزام، الكفاءة</li>
              <li><strong>اللغة:</strong> رعاية عالية الجودة، الالتزام التنظيمي، رضا المرضى</li>
              <li><strong>الفوائد:</strong> تنسيق رعاية أفضل، مواكبة الأنظمة، تحسين النتائج</li>
              <li><strong>نقاط الألم:</strong> عبء التوثيق، تحديات التنسيق، تغييرات القوانين</li>
            </ul>
            <h6>شركات التصنيع</h6>
            <ul>
              <li><strong>التركيز:</strong> الكفاءة التشغيلية، تقليل التكاليف، الجودة</li>
              <li><strong>اللغة:</strong> تحسين الإنتاج، تقليل النفقات، تحسين الجودة</li>
              <li><strong>الفوائد:</strong> تقليل الأعطال، انخفاض التكاليف، تحكم بالجودة أفضل</li>
              <li><strong>نقاط الألم:</strong> استغلال المعدات، جدولة الصيانة، تتبع الجودة</li>
            </ul>
            <h6>تجار التجزئة</h6>
            <ul>
              <li><strong>التركيز:</strong> تجربة العملاء، نمو المبيعات، إدارة المخزون</li>
              <li><strong>اللغة:</strong> رضا العملاء، أداء المبيعات، تحسين المخزون</li>
              <li><strong>الفوائد:</strong> خدمة عملاء أفضل، زيادة المبيعات، تقليل نفاد المخزون</li>
              <li><strong>نقاط الألم:</strong> تباين خدمة العملاء، تتبع المبيعات، دقة المخزون</li>
            </ul>
          </div>
          <h4>👤 تخصيص بناءً على الشخصية</h4>
          <div class="persona-customization">
            <h5>التكييف لأنواع متخذي القرار</h5>
            <h6>للمدراء التنفيذيين وأصحاب الأعمال</h6>
            <ul>
              <li><strong>التركيز:</strong> الأثر الاستراتيجي، العائد على الاستثمار، الميزة التنافسية</li>
              <li><strong>اللغة:</strong> النمو، الأرباح، المكانة السوقية</li>
              <li><strong>الفوائد:</strong> نمو الإيرادات، تقليل التكاليف، رؤى استراتيجية</li>
              <li><strong>الأسئلة:</strong> "كيف يؤثر هذا على صافي الأرباح؟"</li>
            </ul>
            <h6>لمدراء المبيعات</h6>
            <ul>
              <li><strong>التركيز:</strong> أداء الفريق، تحقيق الأهداف، عمليات البيع</li>
              <li><strong>اللغة:</strong> إنتاجية الفريق، مؤشرات البيع، تحسين العمليات</li>
              <li><strong>الفوائد:</strong> تنسيق أفضل للفريق، تحسين المؤشرات، إدارة أسهل</li>
              <li><strong>الأسئلة:</strong> "كيف تتابع أداء فريقك حالياً؟"</li>
            </ul>
            <h6>لمدراء العمليات</h6>
            <ul>
              <li><strong>التركيز:</strong> الكفاءة، العمليات، السيطرة على التكاليف، اللوجستيات</li>
              <li><strong>اللغة:</strong> كفاءة العمليات، تحسينها، تقليل النفقات</li>
              <li><strong>الفوائد:</strong> عمليات مبسطة، تقليل التكاليف، تنسيق أفضل</li>
              <li><strong>الأسئلة:</strong> "ما أكبر تحديات العمليات لديكم؟"</li>
            </ul>
            <h6>لمدراء التقنية</h6>
            <ul>
              <li><strong>التركيز:</strong> التكامل، الأمان، قابلية التوسع، مزايا تقنية</li>
              <li><strong>اللغة:</strong> تكامل الأنظمة، أمن البيانات، القدرات التقنية</li>
              <li><strong>الفوائد:</strong> تكامل سهل، بيانات آمنة، أداء موثوق</li>
              <li><strong>الأسئلة:</strong> "ما مدى أهمية التكامل لديكم؟"</li>
            </ul>
          </div>
        </div>
      `
    },
    {
      title: 'A/B Testing Your Scripts',
      titleAr: 'اختبار وتطوير نصوصك',
      description:'How to test and optimize your opening scripts for maximum effectiveness',
      descriptionAr:'كيفية اختبار وتحسين نصوص البداية لتحقيق أفضل النتائج',
      type: 'steps',
      items: [
        {
          title: 'Script Performance Metrics',
          titleAr: 'مؤشرات أداء النص',
          description:'Define what success looks like and track the right metrics to measure script effectiveness.',
          descriptionAr:'حدد مقاييس النجاح وتابع المؤشرات الصحيحة لقياس فعالية النص.',
          image: '/src/assets/images/script-metrics.png',
        },
        {
          title: 'Testing Different Approaches',
          titleAr: 'اختبار أساليب مختلفة',
          description:'Learn how to test variations of your scripts and identify which elements work best.',
          descriptionAr:'تعلم كيف تختبر نسخاً مختلفة من نصوصك وتحدد العناصر الأكثر فاعلية.',
          image: '/src/assets/images/script-testing.png',
        },
        {
          title: 'Data-Driven Optimization',
          titleAr: 'التحسين المبني على البيانات',
          description:'Use data to continuously improve your scripts based on real performance results.',
          descriptionAr:'استخدم البيانات لتحسين نصوصك باستمرار بناء على النتائج الفعلية.',
          image: '/src/assets/images/script-optimization.png',
        },
        {
          title: 'Scaling Successful Scripts',
          titleAr: 'توسيع النصوص الناجحة',
          description:'Once you find winning scripts, learn how to scale them across your team.',
          descriptionAr:'بعد إيجاد النصوص الناجحة، تعلم كيف تنشرها بين أعضاء فريقك.',
          image: '/src/assets/images/script-scaling.png',
        },
      ],
    },
    {
      title: 'Common Opening Mistakes',
      titleAr: 'أخطاء شائعة في البداية',
      description:'Critical errors to avoid that can kill your call before it starts',
      descriptionAr:'أخطاء قاتلة يجب تجنبها قد تفسد المكالمة قبل أن تبدأ',
      type: 'warning',
      content: `
        <h4>❌ Fatal Opening Errors</h4>
        <div class="opening-mistakes">
          <h5>Starting Too Salesy</h5>
          <ul>
            <li><strong>Problem:</strong> "I'm calling with an exciting opportunity you can't afford to miss!"</li>
            <li><strong>Perception:</strong> Sounds like typical sales pressure</li>
            <li><strong>Result:</strong> Immediate resistance and defensiveness</li>
            <li><strong>Instead:</strong> Be professional and value-focused</li>
          </ul>
          <h5>Being Too Vague</h5>
          <ul>
            <li><strong>Problem:</strong> "I'm calling to see if you're interested in our services"</li>
            <li><strong>Perception:</strong> Generic and unprofessional</li>
            <li><strong>Result:</strong> Prospect has no reason to continue</li>
            <li><strong>Instead:</strong> Reference something specific about their situation</li>
          </ul>
          <h5>Talking Too Much</h5>
          <ul>
            <li><strong>Problem:</strong> Launching into a long pitch without checking interest</li>
            <li><strong>Perception:</strong> Pushy and disrespectful of their time</li>
            <li><strong>Result:</strong> They stop listening and want to end the call</li>
            <li><strong>Instead:</strong> Ask questions and engage them in conversation</li>
          </ul>
          <h5>Not Asking Permission</h5>
          <ul>
            <li><strong>Problem:</strong> Assuming they have time to talk</li>
            <li><strong>Perception:</strong> Arrogant and disrespectful</li>
            <li><strong>Result:</strong> They become defensive and resistant</li>
            <li><strong>Instead:</strong> Always ask "Is this a good time?"</li>
          </ul>
          <h5>Poor Audio Quality</h5>
          <ul>
            <li><strong>Problem:</strong> Muffled voice, background noise, poor connection</li>
            <li><strong>Perception:</strong> Unprofessional and unprepared</li>
            <li><strong>Result:</strong> They question your credibility</li>
            <li><strong>Instead:</strong> Ensure crystal-clear audio and professional environment</li>
          </ul>
          <h5>Wrong Tone or Energy</h5>
          <ul>
            <li><strong>Problem:</strong> Too aggressive, too passive, or too casual</li>
            <li><strong>Perception:</strong> Not a serious professional</li>
            <li><strong>Result:</strong> They don't take you seriously</li>
            <li><strong>Instead:</strong> Match their energy level and be professionally enthusiastic</li>
          </ul>
        </div>
        <h4>✅ Professional Opening Standards</h4>
        <div class="opening-standards">
          <h5>Always Include These Elements</h5>
          <ul>
            <li><strong>Your Full Name:</strong> Professional introduction</li>
            <li><strong>Company Name:</strong> Establish credibility</li>
            <li><strong>Reason for Calling:</strong> Clear purpose statement</li>
            <li><strong>Permission Question:</strong> Respect their time</li>
            <li><strong>Value Proposition:</strong> What's in it for them</li>
            <li><strong>Specific Benefit:</strong> Quantified improvement or outcome</li>
          </ul>
          <h5>Voice Quality Standards</h5>
          <ul>
            <li><strong>Clear Pronunciation:</strong> Speak distinctly and professionally</li>
            <li><strong>Appropriate Volume:</strong> Loud enough to hear, not overwhelming</li>
            <li><strong>Confident Tone:</strong> Sound assured but not arrogant</li>
            <li><strong>Warm Energy:</strong> Friendly and genuinely interested</li>
            <li><strong>Proper Pacing:</strong> Not too fast, with natural pauses</li>
          </ul>
        </div>
        <div class="alert alert-success">
          <strong>💡 Opening Success Formula:</strong> Professional + Specific + Value-Focused + Permission-Based = Higher Connection Rates
        </div>
      `,
      contentAr: `
        <h4>❌ أخطاء فادحة في البداية</h4>
        <div class="opening-mistakes" dir="rtl">
          <h5>البدء بطريقة مبالغ فيها كمبيعات</h5>
          <ul>
            <li><strong>المشكلة:</strong> "أتصل بك لعرض فرصة رائعة لا يمكنك تفويتها!"</li>
            <li><strong>الانطباع:</strong> وكأنها محاولة بيع تقليدية</li>
            <li><strong>النتيجة:</strong> مقاومة فورية ودفاعية</li>
            <li><strong>الصحيح:</strong> كن مهنياً وركز على القيمة الحقيقية</li>
          </ul>
          <h5>أن تكون غامضاً جداً</h5>
          <ul>
            <li><strong>المشكلة:</strong> "أتصل لأعرف إن كنتم مهتمين بخدماتنا"</li>
            <li><strong>الانطباع:</strong> عام وغير احترافي</li>
            <li><strong>النتيجة:</strong> العميل لا يرى سبباً للاستمرار</li>
            <li><strong>الصحيح:</strong> أشر لشيء محدد عن وضعهم</li>
          </ul>
          <h5>الإطالة في الحديث</h5>
          <ul>
            <li><strong>المشكلة:</strong> الدخول في عرض طويل دون التأكد من الاهتمام</li>
            <li><strong>الانطباع:</strong> يُعتبر إلحاحاً وعدم احترام للوقت</li>
            <li><strong>النتيجة:</strong> يتوقف العميل عن الاستماع ويريد إنهاء المكالمة</li>
            <li><strong>الصحيح:</strong> اطرح أسئلة وادمجهم في الحوار</li>
          </ul>
          <h5>عدم طلب الإذن</h5>
          <ul>
            <li><strong>المشكلة:</strong> الافتراض أن لديهم وقت للحديث</li>
            <li><strong>الانطباع:</strong> متعجرف وغير محترم</li>
            <li><strong>النتيجة:</strong> يصبحون دفاعيين ورافضين</li>
            <li><strong>الصحيح:</strong> اسأل دوماً: "هل هذا وقت مناسب للحديث؟"</li>
          </ul>
          <h5>رداءة جودة الصوت</h5>
          <ul>
            <li><strong>المشكلة:</strong> صوت مكتوم أو تشويش أو اتصال سيء</li>
            <li><strong>الانطباع:</strong> غير مهني وغير مستعد</li>
            <li><strong>النتيجة:</strong> يشكك في مصداقيتك</li>
            <li><strong>الصحيح:</strong> احرص على صوت واضح وبيئة احترافية</li>
          </ul>
          <h5>نبرة أو طاقة غير مناسبة</h5>
          <ul>
            <li><strong>المشكلة:</strong> عدوانية مفرطة أو سلبية أو استهتار</li>
            <li><strong>الانطباع:</strong> غير جاد وغير مهني</li>
            <li><strong>النتيجة:</strong> لا يأخذك العميل بجدية</li>
            <li><strong>الصحيح:</strong> طابق مستوى الطاقة وكن متحمساً باحترافية</li>
          </ul>
        </div>
        <h4>✅ معايير احترافية لبدء المكالمة</h4>
        <div class="opening-standards" dir="rtl">
          <h5>تأكد من وجود هذه العناصر دوماً</h5>
          <ul>
            <li><strong>اسمك الثلاثي:</strong> تعريف مهني بنفسك</li>
            <li><strong>اسم الشركة:</strong> تعزيز مصداقيتك</li>
            <li><strong>سبب الاتصال:</strong> بيان واضح للغرض</li>
            <li><strong>سؤال الاستئذان:</strong> احترم وقتهم</li>
            <li><strong>عرض القيمة:</strong> “ماذا سيستفيدون”</li>
            <li><strong>فائدة محددة:</strong> تحسين مقيس أو نتيجة ملموسة</li>
          </ul>
          <h5>معايير جودة الصوت</h5>
          <ul>
            <li><strong>وضوح النطق:</strong> تحدث بوضوح وبصوت مهني</li>
            <li><strong>مستوى الصوت المناسب:</strong> مسموع بدون أن يكون مزعجاً</li>
            <li><strong>نبرة واثقة:</strong> واثق لكن ليس متعالياً</li>
            <li><strong>طاقة إيجابية:</strong> ودود ومهتم بصدق</li>
            <li><strong>سرعة مناسبة:</strong> ليس بسرعة مفرطة وبفواصل طبيعية</li>
          </ul>
        </div>
        <div class="alert alert-success" dir="rtl">
          <strong>💡 معادلة النجاح في البداية:</strong> احتراف + تحديد + تركيز على القيمة + إذن مسبق = معدلات تواصل أعلى
        </div>
      `
    },
  ]

  const relatedTopics = [
    {
      title: 'Call Structure & Flow',
      titleAr: 'هيكلية المكالمة وتدفقها',
      path: '/help/call-structure',
      icon: cilPhone,
    },
    {
      title: 'Phone Etiquette & Communication',
      titleAr: 'آداب وفن الاتصال الهاتفي',
      path: '/help/phone-etiquette',
      icon:  cilHeadphones,
    },
    {
      title: 'Closing Techniques',
      titleAr: 'تقنيات إنهاء المكالمة',
      path: '/help/closing-techniques',
      icon:  cilHeadphones,
    },
  ]

  const breadcrumbs = ['Scripts & Templates', 'Opening']
  const breadcrumbsAr = ['النصوص والقوالب', 'البداية']

  // Always use Arabic
  const lang = 'ar'

  function getLocalized(section, field) {
    // Returns Arabic if fieldAr exists & lang=ar, otherwise field in English.
    // Sections and items must always have their 'Ar' counterparts for this logic.
    return (lang === 'ar' && section[field + 'Ar']) ? section[field + 'Ar'] : section[field]
  }

  function localizeSection(section) {
    // For types with 'items': localize their titles/descriptions if possible.
    let localized = { ...section }
    localized.title = getLocalized(section, 'title')
    localized.description = getLocalized(section, 'description')
    if (section.type === 'steps' || section.type === 'list' || section.type === 'accordion') {
      localized.items = section.items.map(item => {
        let newItem = { ...item }
        if (item.title || item.titleAr) newItem.title = getLocalized(item, 'title')
        if (item.description || item.descriptionAr) newItem.description = getLocalized(item, 'description')
        return newItem
      })
    }
    if (section.type === 'text' || section.type === 'warning' || section.type === 'accordion') {
      // For custom content sections
      if (section.contentAr && lang === 'ar') {
        localized.content = section.contentAr
      }
    }
    return localized
  }

  const localizedSections = sections.map(localizeSection)
  const localizedRelatedTopics = relatedTopics.map(topic => ({
    ...topic,
    title: getLocalized(topic, 'title'),
  }))
  const localizedBreadcrumbs = lang === 'ar' ? breadcrumbsAr : breadcrumbs

  return (
    <HelpPageTemplate
      title={lang === 'ar' ? 'نصوص البداية' : 'Opening Scripts'}
      subtitle={
        lang === 'ar'
          ? 'أتقن فن فتح مكالمات المبيعات - تعلم نصوصاً مجربة تجذب الانتباه، تبني المصداقية، وتخلق تفاعلاً سريعاً'
          : 'Master the art of opening sales calls - learn proven scripts that grab attention, build credibility, and create engagement'
      }
      heroIcon={cilHeadphones}
      sections={localizedSections}
      breadcrumbs={localizedBreadcrumbs}
      relatedTopics={localizedRelatedTopics}
      difficulty={lang === 'ar' ? 'متوسط' : 'Intermediate'}
      estimatedTime={lang === 'ar' ? '٢٢ دقيقة' : '22 min'}
      lastUpdated="2024"
      language={lang}
      direction={lang === 'ar' ? 'rtl' : 'ltr'}
    />
  )
}

export default OpeningScripts
