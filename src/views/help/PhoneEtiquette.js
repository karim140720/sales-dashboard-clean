import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilCenterFocus,
  cilCheckCircle,
  cilHeadphones,
  cilHeart,
  cilLightbulb,
  cilMediaPlay,
  cilPhone,
  cilListNumbered,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const PhoneEtiquette = () => {
  const sections = [
    {
      title: {
        en: 'Professional Phone Communication',
        ar: 'الاتصال الهاتفي المهني'
      },
      description: {
        en: 'Mastering the fundamentals of effective telephone communication in sales',
        ar: 'إتقان أساسيات الاتصال الهاتفي الفعال في المبيعات',
      },
      type: 'text',
      content: {
        en: `
        <div class="phone-etiquette-intro">
          <h3>📞 The Art of Phone Sales</h3>
          <p>In telesales, your voice is your most important tool. Professional phone communication requires mastering tone, timing, listening, and conversation flow. The phone removes visual cues, making verbal and vocal elements critical for success.</p>

          <blockquote>
            <strong>"When you're on the phone, you have to paint pictures with words and emotions with your voice."</strong> — The essence of effective phone communication.
          </blockquote>

          <h4>🎯 Core Elements of Phone Excellence</h4>
          <div class="core-elements">
            <div class="element-card">
              <h5>Voice Quality</h5>
              <p>Clear, confident, warm tone that builds trust</p>
            </div>
            <div class="element-card">
              <h5>Active Listening</h5>
              <p>Hearing and understanding customer needs</p>
            </div>
            <div class="element-card">
              <h5>Conversation Flow</h5>
              <p>Smooth transitions and natural progression</p>
            </div>
            <div class="element-card">
              <h5>Professionalism</h5>
              <p>Maintaining standards throughout the call</p>
            </div>
          </div>
        </div>
      `,
        ar: `
        <div class="phone-etiquette-intro" dir="rtl">
          <h3>📞 فن البيع عبر الهاتف</h3>
          <p>في المبيعات الهاتفية، صوتك هو أهم أداة لديك. الاتصال الهاتفي المهني يتطلب إتقان نبرة الصوت، والتوقيت، والاستماع، وتدفق المحادثة. الهاتف يزيل الإشارات البصرية، مما يجعل العناصر اللفظية والصوتية حاسمة للنجاح.</p>

          <blockquote>
            <strong>"عند التحدث عبر الهاتف، عليك رسم الصور بالكلمات والمشاعر بصوتك."</strong> — جوهر الاتصال الهاتفي الفعال.
          </blockquote>

          <h4>🎯 عناصر التميز الهاتفي</h4>
          <div class="core-elements">
            <div class="element-card">
              <h5>جودة الصوت</h5>
              <p>نبرة واضحة واثقة ودافئة تبني الثقة</p>
            </div>
            <div class="element-card">
              <h5>الاستماع الفعّال</h5>
              <p>سماع وفهم احتياجات العميل</p>
            </div>
            <div class="element-card">
              <h5>تدفق المحادثة</h5>
              <p>انتقالات سلسة وتدرج طبيعي</p>
            </div>
            <div class="element-card">
              <h5>الاحترافية</h5>
              <p>الحفاظ على المعايير طوال المكالمة</p>
            </div>
          </div>
        </div>
      `
      },
    },
    {
      title: {
        en: 'Voice & Tone Management',
        ar: 'إدارة الصوت والنبرة',
      },
      description: {
        en: 'How to use your voice effectively to create the right impression',
        ar: 'كيفية استخدام صوتك بفعالية لخلق الانطباع الصحيح',
      },
      type: 'steps',
      items: [
        {
          title: { en: 'Warm & Friendly Tone', ar: 'نبرة دافئة وودودة' },
          description: {
            en: 'Start every call with a warm, genuine greeting. Smile while speaking - customers can hear it in your voice.',
            ar: 'ابدأ كل مكالمة بتحية دافئة وصادقة. ابتسم أثناء الحديث - العملاء يلاحظون ذلك في صوتك.',
          },
          image: '/src/assets/images/warm-tone.png',
        },
        {
          title: { en: 'Clear & Confident Delivery', ar: 'إلقاء واضح وواثق' },
          description: {
            en: 'Speak clearly at a moderate pace. Avoid mumbling, filler words, or speaking too quickly.',
            ar: 'تحدث بوضوح وبوتيرة معتدلة. تجنب التمتمة أو الكلمات الحشو أو السرعة الزائدة.',
          },
          image: '/src/assets/images/clear-delivery.png',
        },
        {
          title: { en: 'Energy & Enthusiasm', ar: 'الطاقة والحماس' },
          description: {
            en: 'Maintain appropriate energy levels. Show genuine interest and excitement about helping the customer.',
            ar: 'حافظ على مستوى طاقة مناسب. أظهر اهتمامًا وحماسًا حقيقيين لمساعدة العميل.',
          },
          image: '/src/assets/images/energy-enthusiasm.png',
        },
        {
          title: { en: 'Professional Volume', ar: 'مستوى صوت مهني' },
          description: {
            en: 'Speak at a comfortable volume - not too loud or too soft. Adjust based on customer preference.',
            ar: 'تحدث بمستوى صوت مريح - ليس عالياً جداً ولا منخفضاً. عدّل حسب رغبة العميل.',
          },
          image: '/src/assets/images/professional-volume.png',
        },
      ],
    },
    {
      title: {
        en: 'Active Listening Techniques',
        ar: 'تقنيات الاستماع الفعال',
      },
      description: {
        en: 'The foundation of successful phone conversations',
        ar: 'أساس المحادثات الهاتفية الناجحة',
      },
      type: 'accordion',
      items: [
        {
          title: { en: 'The Power of Listening', ar: 'قوة الاستماع' },
          content: {
            en: `
            <div class="active-listening">
              <h5>👂 Why Listening Matters Most</h5>
              <p>Great phone salespeople are great listeners. The phone removes visual distractions, making listening even more critical for understanding customer needs.</p>

              <h6>🎯 The 70/30 Rule</h6>
              <ul>
                <li><strong>Listen 70%:</strong> Focus on understanding customer needs</li>
                <li><strong>Talk 30%:</strong> Provide value and ask questions</li>
                <li><strong>Result:</strong> Customers feel heard and understood</li>
              </ul>

              <h6>📝 Types of Listening</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Description</th>
                    <th>Phone Technique</th>
                    <th>Benefit</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Content</strong></td>
                    <td>Understanding what is said</td>
                    <td>Focus on words and facts</td>
                    <td>Accurate information gathering</td>
                  </tr>
                  <tr>
                    <td><strong>Emotional</strong></td>
                    <td>Detecting feelings behind words</td>
                    <td>Listen to tone and emotion</td>
                    <td>Building rapport and trust</td>
                  </tr>
                  <tr>
                    <td><strong>Intentional</strong></td>
                    <td>Understanding the real meaning</td>
                    <td>Ask clarifying questions</td>
                    <td>Identifying true needs</td>
                  </tr>
                </tbody>
              </table>

              <h6>✅ Active Listening Techniques</h6>
              <ul>
                <li><strong>Verbal Nods:</strong> "I see," "That makes sense," "Tell me more"</li>
                <li><strong>Paraphrasing:</strong> "So what you're saying is..."</li>
                <li><strong>Summarizing:</strong> "Let me make sure I understand..."</li>
                <li><strong>Clarifying Questions:</strong> "Could you help me understand...?"</li>
                <li><strong>Empathetic Responses:</strong> "That sounds challenging..."</li>
              </ul>
            </div>
          `,
            ar: `
            <div class="active-listening" dir="rtl">
              <h5>👂 لماذا الاستماع مهم؟</h5>
              <p>أفضل مندوبي المبيعات عبر الهاتف هم أفضل المستمعين. الهاتف يزيل المشتتات البصرية، مما يجعل الاستماع أكثر أهمية لفهم احتياجات العميل.</p>

              <h6>🎯 قاعدة 70/30</h6>
              <ul>
                <li><strong>استمع 70%:</strong> ركز على فهم احتياجات العميل</li>
                <li><strong>تحدث 30%:</strong> قدم قيمة واطرح أسئلة</li>
                <li><strong>النتيجة:</strong> يشعر العملاء بأنهم مسموعون ومفهومون</li>
              </ul>

              <h6>📝 أنواع الاستماع</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>النوع</th>
                    <th>الوصف</th>
                    <th>تقنية الهاتف</th>
                    <th>الفائدة</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>المحتوى</strong></td>
                    <td>فهم ما يقال</td>
                    <td>التركيز على الكلمات والحقائق</td>
                    <td>جمع معلومات دقيقة</td>
                  </tr>
                  <tr>
                    <td><strong>العاطفي</strong></td>
                    <td>اكتشاف المشاعر خلف الكلمات</td>
                    <td>الاستماع إلى النبرة والمشاعر</td>
                    <td>بناء الألفة والثقة</td>
                  </tr>
                  <tr>
                    <td><strong>القصد</strong></td>
                    <td>فهم المعنى الحقيقي</td>
                    <td>طرح أسئلة توضيحية</td>
                    <td>تحديد الاحتياجات الحقيقية</td>
                  </tr>
                </tbody>
              </table>

              <h6>✅ تقنيات الاستماع الفعال</h6>
              <ul>
                <li><strong>إيماءات لفظية:</strong> "أفهم"، "يبدو ذلك منطقيًا"، "حدثني أكثر"</li>
                <li><strong>إعادة الصياغة:</strong> "إذًا ما تعنيه هو..."</li>
                <li><strong>التلخيص:</strong> "دعني أتأكد أنني فهمت..."</li>
                <li><strong>أسئلة توضيحية:</strong> "هل يمكنك توضيح...؟"</li>
                <li><strong>ردود متعاطفة:</strong> "يبدو أن ذلك كان تحدياً..."</li>
              </ul>
            </div>
          `},
        },
        {
          title: { en: 'Avoiding Common Listening Mistakes', ar: 'تجنب أخطاء الاستماع الشائعة' },
          content: {
            en: `
            <div class="listening-mistakes">
              <h5>❌ What NOT to Do</h5>

              <h6>Interrupting the Customer</h6>
              <ul>
                <li><strong>Problem:</strong> Shows disrespect and suggests you don't value their input</li>
                <li><strong>Instead:</strong> Wait for natural pauses and ask permission to speak</li>
                <li><strong>Impact:</strong> Customers feel unheard and become defensive</li>
              </ul>

              <h6>Formulating Responses While They Speak</h6>
              <ul>
                <li><strong>Problem:</strong> Miss important details while planning what to say</li>
                <li><strong>Instead:</strong> Focus completely on what they're saying</li>
                <li><strong>Impact:</strong> Important information is missed or misunderstood</li>
              </ul>

              <h6>Fake Listening</h6>
              <ul>
                <li><strong>Problem:</strong> Using "uh-huh" and "yes" without real engagement</li>
                <li><strong>Instead:</strong> Show genuine interest and ask relevant questions</li>
                <li><strong>Impact:</strong> Customers detect insincerity and trust decreases</li>
              </ul>

              <h6>Assuming Understanding</h6>
              <ul>
                <li><strong>Problem:</strong> Not confirming that you understood correctly</li>
                <li><strong>Instead:</strong> Paraphrase and ask for confirmation</li>
                <li><strong>Impact:</strong> Miscommunication leads to incorrect solutions</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 Pro Tip:</strong> The best listeners ask more questions than they answer. Every question shows you're interested in understanding their situation.
              </div>
            </div>
          `,
            ar: `
            <div class="listening-mistakes" dir="rtl">
              <h5>❌ ما الذي يجب عدم فعله</h5>

              <h6>مقاطعة العميل</h6>
              <ul>
                <li><strong>المشكلة:</strong> تظهر عدم الاحترام وتوحي بعدم تقديرك لرأي العميل</li>
                <li><strong>بدلاً من ذلك:</strong> انتظر الفترات الطبيعية وتأكد من طلب الإذن بالكلام</li>
                <li><strong>التأثير:</strong> يشعر العميل بعدم الاستماع إليه ويصبح دفاعيًا</li>
              </ul>

              <h6>تحضير الرد أثناء حديث العميل</h6>
              <ul>
                <li><strong>المشكلة:</strong> تفقد تفاصيل مهمة أثناء التركيز على ما ستقوله</li>
                <li><strong>بدلاً من ذلك:</strong> ركز كلياً على ما يقال</li>
                <li><strong>التأثير:</strong> تُفقد معلومات مهمة أو يُساء فهمها</li>
              </ul>

              <h6>الاستماع المزيف</h6>
              <ul>
                <li><strong>المشكلة:</strong> استخدام "مممم" و"نعم" بدون تفاعل حقيقي</li>
                <li><strong>بدلاً من ذلك:</strong> أظهر اهتمامك واسأل أسئلة ذات صلة</li>
                <li><strong>التأثير:</strong> يكتشف العملاء عدم الصدق ويقل مستوى الثقة</li>
              </ul>

              <h6>افتراض الفهم</h6>
              <ul>
                <li><strong>المشكلة:</strong> عدم التأكد من أنك فهمت بشكل صحيح</li>
                <li><strong>بدلاً من ذلك:</strong> أعد صياغة الكلام واطلب التأكيد</li>
                <li><strong>التأثير:</strong> يؤدي سوء الفهم إلى حلول خاطئة</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 نصيحة احترافية:</strong> أفضل المستمعين يطرحون أسئلة أكثر مما يجيبون. كل سؤال يُظهر اهتمامك بفهم حالة العميل.
              </div>
            </div>
          `},
        },
      ],
    },
    {
      title: {
        en: 'Call Structure & Flow',
        ar: 'هيكل المكالمة وتدفقها',
      },
      description: {
        en: 'Organizing phone conversations for maximum effectiveness',
        ar: 'تنظيم المكالمات الهاتفية لتحقيق أقصى فعالية',
      },
      type: 'list',
      items: [
        {
          icon: cilMediaPlay,
          title: { en: 'Opening & Greeting', ar: 'الافتتاح والتحية' },
          description: {
            en: 'The critical first 30 seconds that set the tone for the entire conversation. Master professional introductions and rapport building.',
            ar: 'الثواني الثلاثون الأولى الحاسمة التي تحدد نبرة باقي المحادثة. أتقن أسلوب التعريف المهني وبناء الألفة.',
          },
        },
        {
          icon: cilCenterFocus,
          title: { en: 'Purpose Statement', ar: 'عرض الهدف' },
          description: {
            en: 'Clearly communicate why you are calling and the value you offer. Set expectations for what the customer can expect.',
            ar: 'حدد بوضوح سبب اتصالك والقيمة التي تقدمها. ضع توقعات لما يمكن للعميل أن يحصل عليه.',
          },
        },
        {
          icon: cilListNumbered,
          title: { en: 'Discovery & Questioning', ar: 'الاكتشاف وطرح الأسئلة' },
          description: {
            en: 'Ask strategic questions to understand customer needs, challenges, and goals. Use open-ended questions effectively.',
            ar: 'اطرح أسئلة استراتيجية لفهم احتياجات العميل وتحدياته وأهدافه. استخدم الأسئلة المفتوحة بفعالية.',
          },
        },
        {
          icon: cilLightbulb,
          title: { en: 'Solution Presentation', ar: 'عرض الحلول' },
          description: {
            en: 'Present your solution focusing on benefits that matter to the customer. Keep it conversational and customer-focused.',
            ar: 'قدّم حلولك مع التركيز على الفوائد التي تهم العميل. اجعل العرض حوارياً ويركّز على العميل.',
          },
        },
        {
          icon: cilCheckCircle,
          title: { en: 'Closing & Next Steps', ar: 'الإغلاق والخطوات التالية' },
          description: {
            en: 'End every call with clear next steps and commitments. Summarize what was discussed and agreed upon.',
            ar: 'اختم كل مكالمة بخطوات تالية واضحة والتزامات محددة. لخّص ما تم مناقشته والاتفاق عليه.',
          },
        },
        {
          icon: cilHeart,
          title: { en: 'Follow-up Strategy', ar: 'استراتيجية المتابعة' },
          description: {
            en: 'Plan your follow-up approach before ending the call. Set expectations for when and how you will reconnect.',
            ar: 'خطط لأسلوب المتابعة قبل انتهاء المكالمة وحدد متى وكيف سيتم التواصل مجددًا.',
          },
        },
      ],
    },
    {
      title: {
        en: 'Professional Phone Conduct',
        ar: 'آداب السلوك المهني على الهاتف',
      },
      description: {
        en: 'Standards and best practices for maintaining professionalism on calls',
        ar: 'معايير وأفضل الممارسات للحفاظ على الاحترافية في المكالمات',
      },
      type: 'text',
      content: {
        en: `
        <div class="professional-conduct">
          <h3>💼 Standards of Excellence</h3>
          <p>Professional phone conduct creates trust, builds credibility, and demonstrates respect for the customer's time and business.</p>

          <h4>📞 Before the Call</h4>

          <div class="prep-checklist">
            <h5>Preparation Checklist</h5>
            <ul>
              <li><strong>Research:</strong> Know the company and contact person</li>
              <li><strong>Objective:</strong> Define what you want to achieve</li>
              <li><strong>Materials:</strong> Have all necessary information ready</li>
              <li><strong>Environment:</strong> Choose a quiet, professional setting</li>
              <li><strong>Mindset:</strong> Be positive and customer-focused</li>
              <li><strong>Equipment:</strong> Test phone and headset functionality</li>
            </ul>
          </div>

          <h4>🎯 During the Call</h4>

          <h5>Professional Standards</h5>
          <ul>
            <li><strong>Punctuality:</strong> Call at the scheduled time</li>
            <li><strong>Introduction:</strong> Identify yourself and your company clearly</li>
            <li><strong>Purpose:</strong> State the reason for your call immediately</li>
            <li><strong>Permission:</strong> Ask if it's a good time to talk</li>
            <li><strong>Focus:</strong> Stay on topic and respect their time</li>
            <li><strong>Notes:</strong> Take organized, relevant notes</li>
          </ul>

          <h5>🚫 Unprofessional Behaviors to Avoid</h5>
          <ul>
            <li>Eating, drinking, or chewing gum during calls</li>
            <li>Typing loudly or creating distracting noises</li>
            <li>Using slang, filler words, or unprofessional language</li>
            <li>Interrupting or talking over the customer</li>
            <li>Being unprepared or disorganized</li>
            <li>Showing frustration or impatience</li>
          </ul>

          <h4>✅ After the Call</h4>

          <h5>Follow-up Actions</h5>
          <ul>
            <li><strong>Document:</strong> Record call outcomes and next steps immediately</li>
            <li><strong>Thank You:</strong> Send thank you email or note within 24 hours</li>
            <li><strong>Commitments:</strong> Follow through on all promises made</li>
            <li><strong>Schedule:</strong> Set calendar reminders for follow-up calls</li>
            <li><strong>Review:</strong> Evaluate what went well and areas for improvement</li>
          </ul>
        </div>
      `,
        ar: `
        <div class="professional-conduct" dir="rtl">
          <h3>💼 معايير التميز</h3>
          <p>السلوك المهني عبر الهاتف يبني ثقة ويعزز المصداقية ويظهر احترامًا لوقت العميل وأعماله.</p>

          <h4>📞 قبل المكالمة</h4>

          <div class="prep-checklist">
            <h5>قائمة التحضير</h5>
            <ul>
              <li><strong>البحث:</strong> تعرف على الشركة والشخص المستهدف</li>
              <li><strong>الهدف:</strong> حدد ما تريد تحقيقه</li>
              <li><strong>المواد:</strong> حضّر جميع المعلومات اللازمة</li>
              <li><strong>البيئة:</strong> اختر مكانًا هادئًا واحترافيًا</li>
              <li><strong>العقلية:</strong> كن إيجابيًا وموجهًا للعميل</li>
              <li><strong>المعدات:</strong> اختبر الهاتف وسماعة الرأس</li>
            </ul>
          </div>

          <h4>🎯 أثناء المكالمة</h4>

          <h5>المعايير المهنية</h5>
          <ul>
            <li><strong>الالتزام بالوقت:</strong> اتصل في الوقت المحدد</li>
            <li><strong>التعريف:</strong> قدم نفسك وشركتك بوضوح</li>
            <li><strong>الهدف:</strong> أذكر سبب الاتصال فورًا</li>
            <li><strong>الإذن:</strong> اسأل هل الوقت مناسب للحديث</li>
            <li><strong>التركيز:</strong> حافظ على الموضوع واحترم وقت العميل</li>
            <li><strong>التدوين:</strong> دوّن ملاحظات منظمة وذات صلة</li>
          </ul>

          <h5>🚫 سلوكيات غير مهنية يجب تجنبها</h5>
          <ul>
            <li>استخدام مصطلحات عامية أو كلمات حشو أو ألفاظ غير مهنية</li>
            <li>مقاطعة العميل أو الحديث عليه</li>
            <li>عدم التحضير أو سوء التنظيم</li>
            <li>إظهار الإحباط أو قلة الصبر</li>
          </ul>

          <h4>✅ بعد المكالمة</h4>

          <h5>إجراءات المتابعة</h5>
          <ul>
            <li><strong>التوثيق:</strong> وثّق نتائج المكالمة والخطوات التالية فورًا</li>
            <li><strong>الشكر:</strong> أرسل رسالة للعميل خلال 24 ساعة</li>
            <li><strong>الالتزامات:</strong> نفّذ كل الوعود المقدمة</li>
            <li><strong>الجدولة:</strong> عيّن تذكيرات لمكالمات المتابعة</li>
            <li><strong>المراجعة:</strong> قيّم ما نجح والفرص لتحسين الأداء</li>
          </ul>
        </div>
      `,
      },
    },
    {
      title: {
        en: 'Voice Modulation & Communication Style',
        ar: 'تغيير الصوت وأسلوب التواصل',
      },
      description: {
        en: 'Using your voice as a powerful sales tool',
        ar: 'استخدام الصوت كأداة فعالة في المبيعات',
      },
      type: 'steps',
      items: [
        {
          title: { en: 'Tone & Pitch Control', ar: 'التحكم في النبرة والحدة' },
          description: {
            en: 'Learn to vary your tone and pitch to maintain interest and emphasize key points effectively.',
            ar: 'تعلّم تنويع النبرة والحدة للحفاظ على الاهتمام وإبراز النقاط المهمة بفاعلية.',
          },
          image: '/src/assets/images/tone-control.png',
        },
        {
          title: { en: 'Pacing & Rhythm', ar: 'الإيقاع والسرعة' },
          description: {
            en: 'Master the art of speaking at the right speed and using pauses effectively for emphasis.',
            ar: 'أتقن فن الحديث بالسرعة المناسبة واستخدام الوقفات بفاعلية للتأكيد.',
          },
          image: '/src/assets/images/pacing-rhythm.png',
        },
        {
          title: { en: 'Volume Management', ar: 'إدارة مستوى الصوت' },
          description: {
            en: 'Adjust your volume based on the situation and customer preference while maintaining clarity.',
            ar: 'عدّل مستوى صوتك حسب الموقف ورغبة العميل مع الحفاظ على الوضوح.',
          },
          image: '/src/assets/images/volume-management.png',
        },
        {
          title: { en: 'Enthusiasm & Energy', ar: 'الحماس والطاقة' },
          description: {
            en: 'Show genuine excitement about your product and helping the customer achieve their goals.',
            ar: 'أظهر حماسًا حقيقيًا بشأن منتجك ورغبتك في مساعدة العميل على تحقيق أهدافه.',
          },
          image: '/src/assets/images/enthusiasm-energy.png',
        },
      ],
    },
    {
      title: {
        en: 'Handling Difficult Situations',
        ar: 'التعامل مع المواقف الصعبة',
      },
      description: {
        en: 'Professional responses to challenging phone scenarios',
        ar: 'ردود احترافية على المواقف الهاتفية الصعبة',
      },
      type: 'accordion',
      items: [
        {
          title: { en: 'Dealing with Angry Customers', ar: 'التعامل مع العملاء الغاضبين' },
          content: {
            en: `
            <div class="angry-customers">
              <h5>😠 Managing Anger on the Phone</h5>
              <p>Angry customers are often frustrated about something else. Your job is to help them, not defend yourself.</p>

              <h6>🛡️ The LAURA Technique</h6>
              <ul>
                <li><strong>L:</strong> <strong>Listen</strong> - Let them vent without interruption</li>
                <li><strong>A:</strong> <strong>Acknowledge</strong> - Show you understand their frustration</li>
                <li><strong>U:</strong> <strong>Understand</strong> - Empathize with their situation</li>
                <li><strong>R:</strong> <strong>Respond</strong> - Offer solutions and next steps</li>
                <li><strong>A:</strong> <strong>Act</strong> - Follow through on your commitments</li>
              </ul>

              <h6>📞 Sample Response Structure</h6>
              <div class="response-structure">
                <div class="response-item">
                  <p><strong>Customer:</strong> "This is ridiculous! I've been waiting for hours!"</p>
                  <p><strong>Response:</strong> "I completely understand your frustration, and I'm truly sorry for the inconvenience this has caused. I can hear how upsetting this must be for you. Let me help resolve this right away. What specifically can I do to make this right?"</p>
                </div>
              </div>

              <h6>⚠️ What NOT to Do</h6>
              <ul>
                <li>Don't get defensive or argumentative</li>
                <li>Don't interrupt or talk over them</li>
                <li>Don't make excuses or blame others</li>
                <li>Don't take it personally</li>
                <li>Don't rush them off the phone</li>
              </ul>
            </div>
          `,
            ar: `
            <div class="angry-customers" dir="rtl">
              <h5>😠 إدارة الغضب على الهاتف</h5>
              <p>غالبًا ما يكون غضب العملاء ناتجًا عن سبب آخر. دورك هو مساعدتهم، وليس الدفاع عن نفسك.</p>

              <h6>🛡️ تقنية LAURA</h6>
              <ul>
                <li><strong>L:</strong> <strong>الاستماع</strong> - دعهم يفرغون غضبهم دون مقاطعة</li>
                <li><strong>A:</strong> <strong>الاعتراف</strong> - أظهر أنك تدرك غضبهم</li>
                <li><strong>U:</strong> <strong>الفهم</strong> - تعاطف مع وضعهم</li>
                <li><strong>R:</strong> <strong>الرد</strong> - قدم حلولًا وخطوات تالية</li>
                <li><strong>A:</strong> <strong>العمل</strong> - نفّذ التزاماتك</li>
              </ul>

              <h6>📞 مثال على طريقة الرد</h6>
              <div class="response-structure">
                <div class="response-item">
                  <p><strong>العميل:</strong> "هذا غير مقبول! انتظرت لساعات!"</p>
                  <p><strong>الرد:</strong> "أنا أتفهم غضبك تمامًا، وأعتذر حقًا عن الإزعاج الحاصل. يمكنني أن أشعر بمدى انزعاجك. اسمح لي بحل الأمر فورًا. ما الذي يمكنني فعله تحديدًا لرضاك؟"</p>
                </div>
              </div>

              <h6>⚠️ الأمور التي يجب عدم فعلها</h6>
              <ul>
                <li>لا تكن دفاعيًا أو تجاحديًا</li>
                <li>لا تقاطع أو تتحدث فوق العميل</li>
                <li>لا تختلق الأعذار أو تلوم الآخرين</li>
                <li>لا تأخذ الأمر بشكل شخصي</li>
                <li>لا تتسرع في إنهاء المكالمة</li>
              </ul>
            </div>
          `,
          },
        },
        {
          title: { en: 'Handling Interruptions & Distractions', ar: 'إدارة المقاطعات والتشتيتات' },
          content: {
            en: `
            <div class="interruptions">
              <h5>🔊 Managing Call Disruptions</h5>
              <p>Professional handling of interruptions shows respect for the customer and maintains call quality.</p>

              <h6>Background Noise</h6>
              <ul>
                <li><strong>Choose Quiet Environment:</strong> Call from professional setting</li>
                <li><strong>Mute When Needed:</strong> Mute yourself during background noise</li>
                <li><strong>Apologize if Necessary:</strong> "I apologize for any background noise"</li>
                <li><strong>Offer to Call Back:</strong> "Would you prefer I call you back in a few minutes?"</li>
              </ul>

              <h6>Customer Interruptions</h6>
              <ul>
                <li><strong>Stay Patient:</strong> Never show irritation or frustration</li>
                <li><strong>Listen Completely:</strong> Let them finish their thought</li>
                <li><strong>Acknowledge:</strong> "I understand you have an important point"</li>
                <li><strong>Redirect Gently:</strong> "That's a great point. Let me address that..."</li>
              </ul>

              <h6>Technical Issues</h6>
              <ul>
                <li><strong>Poor Connection:</strong> "I'm having trouble hearing you clearly"</li>
                <li><strong>Dropped Calls:</strong> Call back immediately with context</li>
                <li><strong>Speaker Phone:</strong> Ask permission before using</li>
                <li><strong>Call Waiting:</strong> Let it go to voicemail during important calls</li>
              </ul>
            </div>
          `,
            ar: `
            <div class="interruptions" dir="rtl">
              <h5>🔊 إدارة التشويشات أثناء المكالمة</h5>
              <p>التعامل الاحترافي مع المقاطعات يظهر الاحترام للعميل ويحافظ على جودة المكالمة.</p>

              <h6>الضوضاء الخلفية</h6>
              <ul>
                <li><strong>اختر بيئة هادئة:</strong> أجرِ الاتصال من مكان مهني</li>
                <li><strong>استخدم كتم الصوت:</strong> استخدم خاصية كتم الصوت وقت الضوضاء</li>
                <li><strong>اعتذر إذا لزم الأمر:</strong> "أعتذر عن أي ضجيج في الخلفية"</li>
                <li><strong>اعرض إعادة الاتصال:</strong> "هل تفضل أن أعاود الاتصال بعد دقائق؟"</li>
              </ul>

              <h6>مقاطعات العميل</h6>
              <ul>
                <li><strong>تحلّ بالصبر:</strong> لا تظهر أي انزعاج أو إحباط</li>
                <li><strong>استمع للنهاية:</strong> دع العميل ينهي فكرته بالكامل</li>
                <li><strong>أقر بملاحظتهم:</strong> "أفهم أن لديك نقطة مهمة"</li>
                <li><strong>أعد التوجيه برفق:</strong> "هذه نقطة ممتازة. دعني أتناولها..."</li>
              </ul>

              <h6>مشاكل تقنية</h6>
              <ul>
                <li><strong>سوء الاتصال:</strong> "أواجه صعوبة في سماعك بوضوح"</li>
                <li><strong>انقطاع المكالمة:</strong> أعد الاتصال فورًا ووضح السياق</li>
                <li><strong>مكبر الصوت:</strong> اطلب الإذن قبل استخدامه</li>
                <li><strong>انتظار المكالمات:</strong> اتركها تذهب للبريد الصوتي خلال المكالمات المهمة</li>
              </ul>
            </div>
          `,
          },
        },
        {
          title: { en: 'Gatekeeper Conversations', ar: 'التواصل مع المساعدين والاستقبال' },
          content: {
            en: `
            <div class="gatekeepers">
              <h5>🚪 Getting Past Gatekeepers</h5>
              <p>Receptionists and assistants are allies, not obstacles. Treat them with respect and they can help you succeed.</p>

              <h6>Professional Approach</h6>
              <ul>
                <li><strong>Be Respectful:</strong> They're protecting their boss's time</li>
                <li><strong>Be Helpful:</strong> Make their job easier</li>
                <li><strong>Be Brief:</strong> State your purpose quickly and clearly</li>
                <li><strong>Be Persistent:</strong> Don't give up after one attempt</li>
              </ul>

              <h6>✅ Effective Opening Statements</h6>
              <div class="opening-examples">
                <div class="example-item">
                  <p><strong>Good:</strong> "Hi, I'm calling for Sarah Johnson regarding our productivity solutions. Could you let her know I'm on the line?"</p>
                </div>
                <div class="example-item">
                  <p><strong>Better:</strong> "Hello, this is [Your Name] from DhyafaTech. I'm following up with Sarah Johnson about the sales management system we discussed. Is she available for a brief call?"</p>
                </div>
                <div class="example-item">
                  <p><strong>Best:</strong> "Hi [Gatekeeper's Name], this is [Your Name] from DhyafaTech. I have some information that might be helpful for Sarah's team. When would be the best time for a quick 5-minute call?"</p>
                </div>
              </div>

              <h6>🔑 Building Gatekeeper Relationships</h6>
              <ul>
                <li><strong>Learn Their Name:</strong> Use it in every conversation</li>
                <li><strong>Be Courteous:</strong> Thank them for their help</li>
                <li><strong>Follow Through:</strong> Do what you say you'll do</li>
                <li><strong>Show Appreciation:</strong> Acknowledge their importance in the process</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 Pro Tip:</strong> Gatekeepers often have significant influence on purchasing decisions. Treat them as decision-makers and they may advocate for you.
              </div>
            </div>
          `,
            ar: `
            <div class="gatekeepers" dir="rtl">
              <h5>🚪 تجاوز المساعدين والاستقبال</h5>
              <p>موظفو الاستقبال والمساعدون شركاء وليسوا عقبات. عامِلهم باحترام، فسيساعدونك.</p>

              <h6>النهج المهني</h6>
              <ul>
                <li><strong>كن محترمًا:</strong> فهم يحمون وقت رؤسائهم</li>
                <li><strong>كن متعاونًا:</strong> سهّل مهمتهم</li>
                <li><strong>كن مختصرًا:</strong> أذكر هدفك بسرعة ووضوح</li>
                <li><strong>كن مثابرًا:</strong> لا تستسلم من أول محاولة</li>
              </ul>

              <h6>✅ أمثلة افتتاحية واقعية من بيئة الضيافة الرقمية B2B</h6>
              <div class="opening-examples">
                <div class="example-item">
                  <p><strong>جيد:</strong> "السلام عليكم، معك (الاسم) من منصة ضيافتك الرقمية، كيفك إن شاء الله بخير. ممكن أكلم الأستاذ ماجد من قسم المشتريات لموضوع يتعلق بتقنية إدارة الضيافة؟"</p>
                </div>
                <div class="example-item">
                  <p><strong>أفضل:</strong> "السلام عليكم، معك (الاسم) من منصة ضيافتك الرقمية DhyafaTech. عندي حل جديد يسهل عمليات الربط مع أنظمة الحجز الإلكترونية للفنادق. ممكن آخذ من وقتك دقيقة أو دقيقتين للتواصل مع مديرة الاستقبال الأستاذة عبير؟"</p>
                </div>
                <div class="example-item">
                  <p><strong>الأفضل:</strong> "السلام عليكم [اسم موظف الاستقبال]، معك (الاسم) من منصة ضيافتك الرقمية. ممكن آخذ من وقتك دقيقة فقط؟ عندي اقتراح تطوير رقمي لخدمة فندقكم ومعلومات قد تهم الأستاذ عبدالله، مدير تقنية المعلومات. متى يكون وقته مناسب لمكالمة سريعة حول الموضوع؟"</p>
                </div>
              </div>

              <h6>🔑 بناء علاقة مع موظفي الاستقبال</h6>
              <ul>
                <li><strong>تعلم اسمهم:</strong> استخدمه في كل مكالمة</li>
                <li><strong>كن مهذبًا:</strong> أشكرهم على تعاونهم</li>
                <li><strong>وفِ بوعدك:</strong> نفذ ما وعدت به</li>
                <li><strong>أظهر التقدير:</strong> أكد أهمية دورهم في العملية</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 نصيحة احترافية:</strong> غالبًا ما يكون لموظفي الاستقبال تأثير كبير على اتخاذ القرار. عاملهم كصانعي قرار فقد يدعمونك.
              </div>
            </div>
          `,
          },
        },
      ],
    },
    {
      title: {
        en: 'Call Quality & Technical Excellence',
        ar: 'جودة المكالمة والتميز التقني',
      },
      description: {
        en: 'Ensuring crystal-clear communication and professional presentation',
        ar: 'ضمان وضوح الاتصال والعرض المهني المتكامل',
      },
      type: 'warning',
      content: {
        en: `
        <h4>🔧 Technical Setup for Success</h4>
        <div class="technical-setup">
          <h5>Equipment Essentials</h5>
          <ul>
            <li><strong>Quality Headset:</strong> Noise-canceling microphone for clear audio</li>
            <li><strong>Reliable Phone:</strong> Good reception and battery life</li>
            <li><strong>Quiet Environment:</strong> Professional background without distractions</li>
            <li><strong>Backup Power:</strong> Ensure devices are fully charged</li>
            <li><strong>Stable Connection:</strong> Strong cellular or WiFi signal</li>
          </ul>

          <h5>Audio Quality Standards</h5>
          <ul>
            <li><strong>Clear Speech:</strong> No mumbling, clear pronunciation</li>
            <li><strong>Appropriate Volume:</strong> Not too loud or too soft</li>
            <li><strong>No Background Noise:</strong> Professional, quiet environment</li>
            <li><strong>Consistent Quality:</strong> Stable connection throughout call</li>
            <li><strong>Professional Tone:</strong> Confident, friendly, and engaging</li>
          </ul>
        </div>

        <h4>📊 Voice Analysis & Improvement</h4>

        <div class="voice-analysis">
          <h5>Recording & Self-Assessment</h5>
          <ul>
            <li><strong>Record Practice Calls:</strong> Listen to improve your technique</li>
            <li><strong>Analyze Tone:</strong> Check for warmth, confidence, and clarity</li>
            <li><strong>Count Filler Words:</strong> "Um," "like," "you know" reduce credibility</li>
            <li><strong>Measure Speaking Rate:</strong> 120-150 words per minute is ideal</li>
            <li><strong>Evaluate Energy Level:</strong> Maintain enthusiasm without being overwhelming</li>
          </ul>

          <h5>Common Voice Issues & Solutions</h5>
          <table class="table table-striped">
            <thead>
              <tr>
                <th>Issue</th>
                <th>Problem</th>
                <th>Solution</th>
                <th>Practice Tip</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Monotone</strong></td>
                <td>Boring, hard to listen to</td>
                <td>Vary pitch and emphasis</td>
                <td>Record and mark emphasis points</td>
              </tr>
              <tr>
                <td><strong>Too Fast</strong></td>
                <td>Difficult to understand</td>
                <td>Slow down, add pauses</td>
                <td>Practice with a metronome</td>
              </tr>
              <tr>
                <td><strong>Too Soft</strong></td>
                <td>Hard to hear clearly</td>
                <td>Speak up, project confidence</td>
                <td>Practice in front of mirror</td>
              </tr>
              <tr>
                <td><strong>Filler Words</strong></td>
                <td>Reduces professionalism</td>
                <td>Pause instead of using fillers</td>
                <td>Record and count occurrences</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="alert alert-success">
          <strong>💡 Final Thought:</strong> Your voice is your brand on the phone. Every call is an opportunity to demonstrate professionalism, build trust, and create lasting customer relationships.
        </div>
      `,
        ar: `
        <h4>🔧 الإعداد الفني للنجاح</h4>
        <div class="technical-setup" dir="rtl">
          <h5>مستلزمات المعدات</h5>
          <ul>
            <li><strong>سماعة عالية الجودة:</strong> ميكروفون لعزل الضوضاء للحصول على صوت واضح</li>
            <li><strong>هاتف موثوق:</strong> استقبال جيد وعمر بطارية كافٍ</li>
            <li><strong>بيئة هادئة:</strong> خلفية مهنية دون مشتتات</li>
            <li><strong>شحن احتياطي:</strong> تأكد من شحن الأجهزة بالكامل</li>
            <li><strong>اتصال ثابت:</strong> إشارة خلوية أو واي فاي قوية</li>
          </ul>

          <h5>معايير جودة الصوت</h5>
          <ul>
            <li><strong>نطق واضح:</strong> تجنب التمتمة ووضح النطق</li>
            <li><strong>مستوى صوت مناسب:</strong> ليس عالياً جداً ولا منخفضاً</li>
            <li><strong>دون ضوضاء خلفية:</strong> بيئة مهنية وهادئة</li>
            <li><strong>جودة متناسقة:</strong> اتصال مستقر طوال المكالمة</li>
            <li><strong>نبرة احترافية:</strong> واثق، ودود وجذاب</li>
          </ul>
        </div>

        <h4>📊 تحليل الصوت والتحسين</h4>

        <div class="voice-analysis" dir="rtl">
          <h5>تسجيل وتقييم الذات</h5>
          <ul>
            <li><strong>سجّل مكالمات تدريبية:</strong> استمع لتحسين أدائك</li>
            <li><strong>حلل النبرة:</strong> راقب الدفء والثقة والوضوح</li>
            <li><strong>عد الكلمات الحشو:</strong> "ام"، "يعني"، "عارف" تقلل الاحترافية</li>
            <li><strong>قِس سرعة الحديث:</strong> 120-150 كلمة بالدقيقة مثالي</li>
            <li><strong>قيّم مستوى الطاقة:</strong> حافظ على الحماس دون مبالغة</li>
          </ul>

          <h5>مشكلات شائعة وحلولها الصوتية</h5>
          <table class="table table-striped">
            <thead>
              <tr>
                <th>المشكلة</th>
                <th>الوصف</th>
                <th>الحل</th>
                <th>نصيحة تدريبية</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>نغمة واحدة</strong></td>
                <td>ممل ويصعب الاستماع إليه</td>
                <td>غيّر النبرة والتركيز</td>
                <td>سجّل وحدد النقاط المهمة</td>
              </tr>
              <tr>
                <td><strong>سرعة زائدة</strong></td>
                <td>يصعب الفهم</td>
                <td>تمهل واضف وقفات</td>
                <td>تمرن باستخدام المترونوم</td>
              </tr>
              <tr>
                <td><strong>صوت منخفض</strong></td>
                <td>يصعب السمع بوضوح</td>
                <td>تكلم بثقة وارفع الصوت قليلاً</td>
                <td>تمرن أمام المرآة</td>
              </tr>
              <tr>
                <td><strong>الكلمات الحشو</strong></td>
                <td>تقلل الاحترافية</td>
                <td>استخدم الوقفات بدلاً منها</td>
                <td>سجل وعدد مرات الاستخدام</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="alert alert-success" dir="rtl">
          <strong>💡 فكرة أخيرة:</strong> صوتك هو هويتك عبر الهاتف. كل مكالمة فرصة لإظهار الاحترافية وبناء الثقة وخلق علاقات طويلة الأمد مع العملاء.
        </div>
      `,
      },
    },
  ]

  const relatedTopics = [
    {
      title: { en: 'Call Structure & Flow', ar: 'هيكل المكالمة وتدفقها' },
      path: '/help/call-structure',
      icon: cilPhone,
    },
    {
      title: { en: 'Lead Qualification Process', ar: 'معالجة تأهيل العملاء' },
      path: '/help/lead-qualification',
      icon: cilCheckCircle,
    },
    {
      title: { en: 'Sales Fundamentals', ar: 'أساسيات المبيعات' },
      path: '/help/sales-fundamentals',
      icon: cilCenterFocus,
    },
  ]

  const breadcrumbs = [
    { en: 'Telesales Training', ar: 'تدريب المبيعات الهاتفية' },
    { en: 'Etiquette', ar: 'الإتيكيت' }
  ]

  // Use Arabic only
  const lang = 'ar'
  
  // Get Arabic content
  const getArValue = (obj) => obj?.ar || obj
  
  const relatedTopicsAr = relatedTopics.map(t => ({
    title: getArValue(t.title),
    path: t.path,
    icon: t.icon
  }))
  
  const breadcrumbsAr = breadcrumbs.map(b => getArValue(b))
  
  return (
    <HelpPageTemplate
      title="آداب الهاتف والتواصل"
      subtitle="أتقن فنون الاتصال الهاتفي المهني - من ضبط نبرة الصوت إلى الاستماع النشط، تعلم المهارات التي تضمن النجاح في المبيعات الهاتفية"
      heroIcon={cilHeadphones}
      sections={sections}
      breadcrumbs={breadcrumbsAr}
      relatedTopics={relatedTopicsAr}
      difficulty="متوسط"
      estimatedTime="24 دقيقة"
      lastUpdated="2024"
      language="ar"
    />
  )
}

export default PhoneEtiquette
