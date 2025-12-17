import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilBarChart, cilCenterFocus, cilPeople, cilTask } from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'


const KeyTasks = () => {
  // Multilingual sections (English and Arabic)
  const sections = [
    {
      title: {
        en: 'Daily Sales Activities',
        ar: 'أنشطة المبيعات اليومية',
      },
      description: {
        en: 'Essential tasks that drive daily sales success and customer engagement',
        ar: 'المهام الأساسية التي تدفع لنجاح المبيعات اليومي وتزيد من تفاعل العملاء',
      },
      type: 'text',
      content: {
        en: `
          <div class="daily-activities">
            <h3>⏰ The Power of Daily Discipline</h3>
            <p>Consistent daily activities are the foundation of sales success. Professional salespeople understand that small, daily actions compound over time to produce extraordinary results.</p>

            <blockquote>
              <strong>"Success is the sum of small efforts, repeated day in and day out."</strong> — The daily discipline principle.
            </blockquote>

            <h4>📋 Daily Activity Standards</h4>
            <div class="daily-standards">
              <div class="standard-card">
                <h5>Customer Engagement</h5>
                <p>8-12 meaningful customer interactions daily</p>
              </div>
              <div class="standard-card">
                <h5>Prospecting</h5>
                <p>20-30 new prospect contacts daily</p>
              </div>
              <div class="standard-card">
                <h5>Follow-up</h5>
                <p>100% follow-up within 24 hours</p>
              </div>
              <div class="standard-card">
                <h5>Documentation</h5>
                <p>All activities logged before end of day</p>
              </div>
            </div>
          </div>
        `,
        ar: `
          <div class="daily-activities" dir="rtl" style="text-align:right;">
            <h3>⏰ قوة الانضباط اليومي</h3>
            <p>الأنشطة اليومية المتكررة هي أساس نجاح المبيعات. يفهم محترفو المبيعات أن الجهود اليومية الصغيرة تتراكم بمرور الوقت لتحقيق نتائج غير عادية.</p>
            <blockquote>
              <strong>"النجاح هو مجموع الجهود الصغيرة التي تتكرر يوماً بعد يوم."</strong> — مبدأ الانضباط اليومي
            </blockquote>
            <h4>📋 معايير النشاط اليومي</h4>
            <div class="daily-standards">
              <div class="standard-card">
                <h5>تفاعل العملاء</h5>
                <p>8-12 تفاعل هادف مع العملاء يوميًا</p>
              </div>
              <div class="standard-card">
                <h5>الاستقطاب</h5>
                <p>20-30 اتصال مع عملاء محتملين يومياً</p>
              </div>
              <div class="standard-card">
                <h5>المتابعة</h5>
                <p>متابعة بنسبة 100% خلال 24 ساعة</p>
              </div>
              <div class="standard-card">
                <h5>التوثيق</h5>
                <p>تسجيل كل الأنشطة قبل نهاية اليوم</p>
              </div>
            </div>
          </div>
        `,
      }
    },
    {
      title: {
        en: 'Morning Routine Excellence',
        ar: 'روتين الصباح المثالي',
      },
      description: {
        en: 'How to start your day for maximum productivity and success',
        ar: 'كيفية بدء يومك لتحقيق أقصى إنتاجية ونجاح',
      },
      type: 'steps',
      items: [
        {
          title: {
            en: 'Planning & Preparation (15-30 minutes)',
            ar: 'التخطيط و التحضير (15-30 دقيقة)',
          },
          description: {
            en: 'Review goals, plan activities, and prepare for the day ahead. Set clear objectives and prioritize tasks.',
            ar: 'راجع الأهداف، خطط للأنشطة، وتحضّر لليوم القادم. ضع أهدافاً واضحة ورتب المهام حسب الأولوية.',
          }
        },
        {
          title: {
            en: 'Customer Research (15-20 minutes)',
            ar: 'بحث العملاء (15-20 دقيقة)',
          },
          description: {
            en: 'Review customer information, identify key opportunities, and prepare for important interactions.',
            ar: 'راجع معلومات العملاء، حدد الفرص الرئيسية، وتحضّر للتفاعلات الهامة.',
          }
        },
        {
          title: {
            en: 'Route Optimization (10-15 minutes)',
            ar: 'تحسين المسار (10-15 دقيقة)',
          },
          description: {
            en: "Plan efficient routes, schedule appointments, and organize the day's activities for maximum coverage.",
            ar: "خطط مسارات فعالة، حدد المواعيد، ونظم الأنشطة اليومية لتحقيق أفضل تغطية.",
          }
        },
        {
          title: {
            en: 'Mindset & Motivation (5-10 minutes)',
            ar: 'التركيز والتحفيز الذهني (5-10 دقائق)',
          },
          description: {
            en: 'Mental preparation, positive visualization, and motivation to start the day with energy and focus.',
            ar: 'تحضير ذهني، تصور إيجابي، والتحفيز لبدء اليوم بنشاط وتركيز.',
          }
        },
      ],
    },
    {
      title: {
        en: 'Customer Visit Management',
        ar: 'إدارة زيارات العملاء',
      },
      description: {
        en: 'Best practices for planning, executing, and following up on customer visits',
        ar: 'أفضل الممارسات لتخطيط وتنفيذ ومتابعة زيارات العملاء',
      },
      type: 'accordion',
      items: [
        {
          title: {
            en: 'Pre-Visit Preparation',
            ar: 'التحضير قبل الزيارة',
          },
          content: {
            en: `
              <div class="pre-visit-prep">
                <h5>🎯 Setting Up for Success</h5>
                <p>Effective customer visits start long before you arrive at the customer's location. Proper preparation ensures productive meetings and better outcomes.</p>
                <h6>📋 Preparation Checklist</h6>
                <ul>
                  <li><strong>Customer Research:</strong> Review account history, preferences, and previous interactions</li>
                  <li><strong>Objective Setting:</strong> Define clear goals for the visit (information, relationship, sale)</li>
                  <li><strong>Materials Preparation:</strong> Gather relevant documents, samples, or presentation materials</li>
                  <li><strong>Logistics Planning:</strong> Confirm address, parking, and access requirements</li>
                  <li><strong>Backup Planning:</strong> Have contingency plans for unexpected issues</li>
                </ul>
                <h6>🔍 Research Elements</h6>
                <div class="research-elements">
                  <div class="research-item">
                    <h6>Company Information</h6>
                    <ul>
                      <li>Business size and structure</li>
                      <li>Recent news and developments</li>
                      <li>Industry challenges and trends</li>
                      <li>Competitive landscape</li>
                    </ul>
                  </div>
                  <div class="research-item">
                    <h6>Contact Information</h6>
                    <ul>
                      <li>Key decision-makers and influencers</li>
                      <li>Preferred communication methods</li>
                      <li>Personal interests and background</li>
                      <li>Previous interaction history</li>
                    </ul>
                  </div>
                  <div class="research-item">
                    <h6>Account Status</h6>
                    <ul>
                      <li>Current relationship status</li>
                      <li>Previous purchases or inquiries</li>
                      <li>Open opportunities or issues</li>
                      <li>Potential expansion opportunities</li>
                    </ul>
                  </div>
                </div>
                <h6>📝 Visit Agenda Planning</h6>
                <ol>
                  <li><strong>Opening (2-3 minutes):</strong> Build rapport and confirm agenda</li>
                  <li><strong>Discovery (5-10 minutes):</strong> Understand current situation and needs</li>
                  <li><strong>Presentation (10-15 minutes):</strong> Present relevant solutions</li>
                  <li><strong>Objection Handling (5-10 minutes):</strong> Address concerns</li>
                  <li><strong>Closing (3-5 minutes):</strong> Define next steps and commitments</li>
                </ol>
                <div class="alert alert-info">
                  <strong>💡 Preparation Impact:</strong> Salespeople who spend 15+ minutes preparing for visits have 25% higher close rates than those who don't prepare.
                </div>
              </div>
            `,
            ar: `
              <div class="pre-visit-prep" dir="rtl" style="text-align:right;">
                <h5>🎯 الاستعداد للنجاح</h5>
                <p>تبدأ زيارات العملاء الفعالة قبل وصولك إلى موقع العميل بوقت طويل. يضمن التحضير الجيد اجتماعات مثمرة ونتائج أفضل.</p>
                <h6>📋 قائمة التحضير</h6>
                <ul>
                  <li><strong>بحث العميل:</strong> راجع تاريخ الحساب، التفضيلات، والتفاعلات السابقة</li>
                  <li><strong>تحديد الأهداف:</strong> حدد أهدافاً واضحة للزيارة (معلومات، علاقة، بيع)</li>
                  <li><strong>تحضير المواد:</strong> جمع المستندات أو العينات أو المواد التقديمية ذات الصلة</li>
                  <li><strong>تخطيط اللوجستيات:</strong> تأكيد العنوان، المواقف، ومتطلبات الوصول</li>
                  <li><strong>خطة احتياطية:</strong> وجود خطط بديلة للحالات الطارئة</li>
                </ul>
                <h6>🔍 عناصر البحث</h6>
                <div class="research-elements">
                  <div class="research-item">
                    <h6>معلومات الشركة</h6>
                    <ul>
                      <li>حجم ونوعية النشاط</li>
                      <li>الأخبار والتطورات الحديثة</li>
                      <li>تحديات القطاع والاتجاهات</li>
                      <li>المنافسون الرئيسيون</li>
                    </ul>
                  </div>
                  <div class="research-item">
                    <h6>معلومات التواصل</h6>
                    <ul>
                      <li>صناع القرار والمؤثرون الأساسيون</li>
                      <li>طرق التواصل المفضلة</li>
                      <li>الاهتمامات والخلفية الشخصية</li>
                      <li>تاريخ التفاعل السابق</li>
                    </ul>
                  </div>
                  <div class="research-item">
                    <h6>حالة الحساب</h6>
                    <ul>
                      <li>حالة العلاقة الحالية</li>
                      <li>المشتريات أو الاستفسارات السابقة</li>
                      <li>الفرص أو القضايا المفتوحة</li>
                      <li>إمكانيات التوسع</li>
                    </ul>
                  </div>
                </div>
                <h6>📝 تخطيط جدول الزيارة</h6>
                <ol>
                  <li><strong>الافتتاح (2-3 دقائق):</strong> بناء الألفة وتأكيد جدول الأعمال</li>
                  <li><strong>الاكتشاف (5-10 دقائق):</strong> فهم الوضع الحالي والاحتياجات</li>
                  <li><strong>العرض (10-15 دقيقة):</strong> تقديم الحلول المناسبة</li>
                  <li><strong>معالجة الاعتراضات (5-10 دقائق):</strong> التعامل مع المخاوف</li>
                  <li><strong>الإغلاق (3-5 دقائق):</strong> تحديد الخطوات القادمة والالتزامات</li>
                </ol>
                <div class="alert alert-info">
                  <strong>💡 أثر التحضير:</strong> مندوبو المبيعات الذين يقضون أكثر من 15 دقيقة للتحضير يحققون معدلات إغلاق أعلى بنسبة 25% ممن لا يحضرون.
                </div>
              </div>
            `
          },
        },
        {
          title: {
            en: 'During the Visit Execution',
            ar: 'تنفيذ الزيارة',
          },
          content: {
            en: `
              <div class="during-visit-execution">
                <h5>🎭 The Art of Customer Engagement</h5>
                <p>Professional execution during customer visits builds trust, uncovers opportunities, and advances the sales process.</p>

                <h6>🏠 Arrival & Entry</h6>
                <ul>
                  <li><strong>Punctuality:</strong> Arrive 5 minutes early, never late</li>
                  <li><strong>Professional Appearance:</strong> Dress appropriately for the industry</li>
                  <li><strong>Reception Protocol:</strong> Introduce yourself clearly to reception</li>
                  <li><strong>Waiting Etiquette:</strong> Be patient and professional while waiting</li>
                </ul>

                <h6>🤝 Meeting Conduct</h6>
                <ul>
                  <li><strong>Active Listening:</strong> Listen more than you speak (70/30 rule)</li>
                  <li><strong>Body Language:</strong> Maintain open, confident posture</li>
                  <li><strong>Note Taking:</strong> Document key points and commitments</li>
                  <li><strong>Question Strategy:</strong> Ask open-ended questions to uncover needs</li>
                  <li><strong>Engagement:</strong> Show genuine interest in their business</li>
                </ul>

                <h6>📊 Information Gathering</h6>
                <ul>
                  <li><strong>Current Situation:</strong> Understand their current processes and challenges</li>
                  <li><strong>Success Criteria:</strong> Learn what success looks like for them</li>
                  <li><strong>Decision Process:</strong> Identify all stakeholders and decision timeline</li>
                  <li><strong>Budget Parameters:</strong> Understand budget constraints and priorities</li>
                  <li><strong>Pain Points:</strong> Identify specific problems they want solved</li>
                </ul>

                <h6>💼 Professional Presentation</h6>
                <ul>
                  <li><strong>Benefit Focus:</strong> Emphasize outcomes, not just features</li>
                  <li><strong>Customization:</strong> Tailor your message to their specific situation</li>
                  <li><strong>Visual Aids:</strong> Use appropriate materials to support your points</li>
                  <li><strong>Engagement:</strong> Keep them involved and interested throughout</li>
                  <li><strong>Time Management:</strong> Respect their time constraints</li>
                </ul>

                <div class="alert alert-warning">
                  <strong>⚠️ Meeting Management:</strong> Always confirm the meeting agenda at the start and manage time to cover all important topics without rushing.
                </div>
              </div>
            `,
            ar: `
              <div class="during-visit-execution" dir="rtl" style="text-align:right;">
                <h5>🎭 فن تفاعل العملاء</h5>
                <p>التنفيذ الاحترافي أثناء زيارات العملاء يبني الثقة، ويكشف الفرص، ويدفع عملية البيع.</p>
                <h6>🏠 الوصول والدخول</h6>
                <ul>
                  <li><strong>الانضباط في الوقت:</strong> الوصول قبل الموعد بـ5 دقائق وعدم التأخير</li>
                  <li><strong>المظهر المهني:</strong> ارتد ما يناسب القطاع</li>
                  <li><strong>بروتوكول الاستقبال:</strong> عرف نفسك بوضوح للموظف الاستقبال</li>
                  <li><strong>آداب الانتظار:</strong> كن صبورًا ومهنيًا أثناء الانتظار</li>
                </ul>
                <h6>🤝 إدارة الاجتماع</h6>
                <ul>
                  <li><strong>الاستماع الفعال:</strong> استمع أكثر مما تتكلم (قاعدة 70/30)</li>
                  <li><strong>لغة الجسد:</strong> حافظ على وضعية منفتحة وواثقة</li>
                  <li><strong>تدوين الملاحظات:</strong> وثّق النقاط الرئيسية والالتزامات</li>
                  <li><strong>استراتيجية الأسئلة:</strong> اطرح أسئلة مفتوحة لكشف الاحتياجات</li>
                  <li><strong>الانخراط:</strong> أظهر اهتماماً حقيقيًا بأعمالهم</li>
                </ul>
                <h6>📊 جمع المعلومات</h6>
                <ul>
                  <li><strong>الوضع الحالي:</strong> فهم العمليات الحالية والتحديات</li>
                  <li><strong>معايير النجاح:</strong> تعرّف على ما يعنيه النجاح بالنسبة لهم</li>
                  <li><strong>عملية اتخاذ القرار:</strong> تحديد جميع الأطراف المؤثرة وزمن القرار</li>
                  <li><strong>الميزانية:</strong> فهم أولويات وقيود الميزانية</li>
                  <li><strong>نقاط الألم:</strong> حدد المشاكل المحددة التي يرغبون بحلها</li>
                </ul>
                <h6>💼 العرض المهني</h6>
                <ul>
                  <li><strong>التركيز على الفوائد:</strong> التأكيد على النتائج وليس فقط الميزات</li>
                  <li><strong>التخصيص:</strong> خصص رسالتك حسب وضع العميل</li>
                  <li><strong>الوسائل البصرية:</strong> استخدم مواد داعمة بشكل مناسب</li>
                  <li><strong>الانخراط:</strong> حافظ على تفاعل العميل طوال الوقت</li>
                  <li><strong>إدارة الوقت:</strong> احترم أوقات العملاء</li>
                </ul>
                <div class="alert alert-warning">
                  <strong>⚠️ إدارة الاجتماع:</strong> أكد جدول الاجتماع في البداية وأدر الوقت لتغطية كل المواضيع المهمة دون استعجال.
                </div>
              </div>
            `
          }
        },
        {
          title: {
            en: 'Post-Visit Activities',
            ar: 'الأنشطة بعد الزيارة',
          },
          content: {
            en: `
              <div class="post-visit-activities">
                <h5>📝 Immediate Follow-up Actions</h5>
                <p>The work doesn't end when you leave the customer's office. Proper post-visit activities are critical for maintaining momentum and advancing the sale.</p>

                <h6>🚗 Immediate Actions (Before Leaving Area)</h6>
                <ul>
                  <li><strong>Quick Documentation:</strong> Note key discussion points immediately</li>
                  <li><strong>Next Steps Recording:</strong> Document agreed actions and timelines</li>
                  <li><strong>Thank You Message:</strong> Send brief thank you text or email</li>
                  <li><strong>Calendar Updates:</strong> Schedule follow-up activities</li>
                </ul>

                <h6>📧 Within 1 Hour</h6>
                <ul>
                  <li><strong>Detailed Documentation:</strong> Complete full visit report in CRM</li>
                  <li><strong>Material Delivery:</strong> Send promised documents or information</li>
                  <li><strong>Internal Updates:</strong> Notify team members of important developments</li>
                  <li><strong>Follow-up Scheduling:</strong> Set reminders for next contact</li>
                </ul>

                <h6>📞 Within 24 Hours</h6>
                <ul>
                  <li><strong>Thank You Email:</strong> Send personalized thank you message</li>
                  <li><strong>Summary of Discussion:</strong> Recap key points and next steps</li>
                  <li><strong>Additional Value:</strong> Share relevant resources or insights</li>
                  <li><strong>Question Invitation:</strong> Encourage them to ask questions</li>
                </ul>

                <h6>📅 Follow-up Planning</h6>
                <ul>
                  <li><strong>Timeline Definition:</strong> Establish clear next contact timeline</li>
                  <li><strong>Commitment Tracking:</strong> Monitor progress on agreed actions</li>
                  <li><strong>Stakeholder Updates:</strong> Keep all decision-makers informed</li>
                  <li><strong>Objection Preparation:</strong> Anticipate and prepare for concerns</li>
                </ul>

                <div class="alert alert-success">
                  <strong>💡 Follow-up Impact:</strong> Companies that follow up within 24 hours of visits have 60% higher conversion rates than those that wait longer.
                </div>
              </div>
            `,
            ar: `
              <div class="post-visit-activities" dir="rtl" style="text-align:right;">
                <h5>📝 الإجراءات السريعة بعد الزيارة</h5>
                <p>لا ينتهي العمل بمغادرة مكتب العميل. الأنشطة الصحيحة بعد الزيارة ضرورية للحفاظ على الزخم ودفع الصفقة للأمام.</p>
                <h6>🚗 إجراءات سريعة (قبل مغادرة المكان)</h6>
                <ul>
                  <li><strong>توثيق سريع:</strong> سجل أهم النقاط فوراً</li>
                  <li><strong>تسجيل الخطوات التالية:</strong> وثّق الإجراءات المتفق عليها والجداول الزمنية</li>
                  <li><strong>رسالة شكر:</strong> أرسل رسالة أو بريد شكر مختصر</li>
                  <li><strong>تحديث التقويم:</strong> جدول أنشطة المتابعة</li>
                </ul>
                <h6>📧 خلال ساعة واحدة</h6>
                <ul>
                  <li><strong>توثيق مفصل:</strong> أكمل تقرير الزيارة بشكل كامل في نظام إدارة العلاقات</li>
                  <li><strong>إرسال المواد:</strong> أرسل المستندات أو المعلومات التي وعدت بها</li>
                  <li><strong>تحديث الفريق:</strong> أبلغ الفريق بالتطورات المهمة</li>
                  <li><strong>جدولة المتابعة:</strong> حدد تذكيرات للاتصال القادم</li>
                </ul>
                <h6>📞 خلال 24 ساعة</h6>
                <ul>
                  <li><strong>بريد شكر:</strong> أرسل رسالة شكر شخصية</li>
                  <li><strong>ملخص النقاش:</strong> لخص النقاط الرئيسية والخطوات التالية</li>
                  <li><strong>إضافة قيمة:</strong> شارك موارد أو رؤى إضافية ذات صلة</li>
                  <li><strong>دعوة للأسئلة:</strong> شجع العميل على الاستفسار</li>
                </ul>
                <h6>📅 تخطيط المتابعة</h6>
                <ul>
                  <li><strong>تعريف الجدول الزمني:</strong> حدد توقيت المتابعة التالي بوضوح</li>
                  <li><strong>تتبع الالتزامات:</strong> راقب تقدم الإجراءات المتفق عليها</li>
                  <li><strong>تحديث الأطراف:</strong> أبلغ جميع صناع القرار بالتطورات</li>
                  <li><strong>الاستعداد للاعتراضات:</strong> توقع وتحضّر لأي اعتراضات محتملة</li>
                </ul>
                <div class="alert alert-success">
                  <strong>💡 أثر المتابعة:</strong> الشركات التي تتابع خلال 24 ساعة من الزيارة تحقق معدلات تحويل أعلى بنسبة 60% من التي تتأخر.
                </div>
              </div>
            `
          }
        },
      ],
    },
    {
      title: {
        en: 'Prospecting & Lead Generation',
        ar: 'الاستقطاب وتوليد العملاء المحتملين',
      },
      description: {
        en: 'Systematic approaches to finding and qualifying new sales opportunities',
        ar: 'طرق منهجية للعثور على فرص مبيعات جديدة وتقييمها',
      },
      type: 'list',
      items: [
        {
          icon: cilPeople,
          title: {
            en: 'Market Research & Targeting',
            ar: 'بحث السوق والاستهداف',
          },
          description: {
            en: 'Identifying ideal customer profiles, market segments, and target companies that are most likely to need your solutions.',
            ar: 'تحديد ملفات العملاء المثالية، قطاعات السوق، والشركات المستهدفة الأكثر احتياجًا لحلولك.',
          }
        },
        {
          icon: cilPeople,
          title: {
            en: 'Multi-Channel Prospecting',
            ar: 'الاستقطاب عبر قنوات متعددة',
          },
          description: {
            en: 'Using various methods including cold calling, email campaigns, social selling, and networking to reach potential customers.',
            ar: 'استخدام طرق متعددة مثل المكالمات الباردة، الحملات البريدية، البيع عبر الشبكات الاجتماعية، والعلاقات للوصول إلى العملاء المحتملين.',
          }
        },
        {
          icon: cilPeople,
          title: {
            en: 'Lead Qualification Process',
            ar: 'عملية تأهيل العملاء المحتملين',
          },
          description: {
            en: 'Systematically evaluating prospects to determine their fit, budget, authority, need, and timeline for purchasing decisions.',
            ar: 'تقييم العملاء المحتملين بشكل منهجي لمعرفة مدى ملاءمتهم، ميزانيتهم، السلطات، حاجتهم وأطرهم الزمنية لاتخاذ القرار.',
          }
        },
        {
          icon: cilPeople,
          title: {
            en: 'Referral Generation',
            ar: 'توليد العملاء عن طريق التوصيات',
          },
          description: {
            en: 'Developing strategies to ask for and receive referrals from satisfied customers and professional networks.',
            ar: 'تطوير استراتيجيات لطلب واستقبال توصيات من العملاء الراضين والشبكات المهنية.',
          }
        },
        {
          icon: cilPeople,
          title: {
            en: 'Cold Outreach Campaigns',
            ar: 'حملات التواصل البارد',
          },
          description: {
            en: 'Planning and executing systematic cold calling and email campaigns to generate new business opportunities.',
            ar: 'تخطيط وتنفيذ حملات مكالمات ورسائل باردة بشكل منهجي لتوليد فرص أعمال جديدة.',
          }
        },
        {
          icon: cilPeople,
          title: {
            en: 'Account-Based Prospecting',
            ar: 'استقطاب معتمد على الحسابات',
          },
          description: {
            en: 'Targeting specific high-value accounts with personalized approaches and coordinated sales efforts.',
            ar: 'استهداف حسابات محددة عالية القيمة بأساليب مخصصة وجهود مبيعات منسقة.',
          }
        },
      ],
    },
    {
      title: {
        en: 'Weekly Planning & Review',
        ar: 'التخطيط والمراجعة الأسبوعية',
      },
      description: {
        en: 'Structured weekly activities that ensure consistent performance and improvement',
        ar: 'أنشطة أسبوعية منظمة تضمن أداءً ثابتاً وتحسيناً مستمراً',
      },
      type: 'text',
      content: {
        en: `
          <div class="weekly-planning">
            <h3>📅 The Weekly Rhythm of Success</h3>
            <p>Weekly planning and review activities help maintain focus, track progress, and continuously improve performance. This structured approach ensures consistent results and prevents opportunities from falling through the cracks.</p>
            <h4>📊 Monday: Planning & Strategy</h4>
            <div class="monday-activities">
              <h5>Morning Planning Session (30-45 minutes)</h5>
              <ul>
                <li><strong>Goal Review:</strong> Assess progress toward monthly/quarterly targets</li>
                <li><strong>Pipeline Analysis:</strong> Review opportunity status and prioritize activities</li>
                <li><strong>Customer Updates:</strong> Check for any customer communications or issues</li>
                <li><strong>Schedule Planning:</strong> Map out the week's customer visits and calls</li>
                <li><strong>Material Preparation:</strong> Gather necessary documents and resources</li>
              </ul>
              <h5>Afternoon Execution (4-6 hours)</h5>
              <ul>
                <li><strong>High-Value Activities:</strong> Focus on most important customer interactions</li>
                <li><strong>Follow-up Calls:</strong> Contact prospects from previous week</li>
                <li><strong>New Outreach:</strong> Initiate contact with new prospects</li>
                <li><strong>Customer Service:</strong> Address any customer issues or questions</li>
              </ul>
            </div>
            <h4>📞 Tuesday-Thursday: Peak Performance</h4>
            <div class="midweek-activities">
              <h5>Customer Engagement Focus</h5>
              <ul>
                <li><strong>Morning Preparation:</strong> Review daily objectives and customer information</li>
                <li><strong>Customer Visits:</strong> Execute planned customer meetings and presentations</li>
                <li><strong>Follow-up Activities:</strong> Complete agreed actions from previous interactions</li>
                <li><strong>Prospecting Time:</strong> Allocate time for new lead generation</li>
                <li><strong>Documentation:</strong> Update CRM with all activities and outcomes</li>
              </ul>
              <h5>Performance Optimization</h5>
              <ul>
                <li><strong>Real-time Adjustments:</strong> Modify plans based on daily results</li>
                <li><strong>Issue Resolution:</strong> Address any challenges or obstacles</li>
                <li><strong>Team Communication:</strong> Update manager on progress and needs</li>
                <li><strong>Learning Integration:</strong> Apply lessons from previous interactions</li>
              </ul>
            </div>
            <h4>📋 Friday: Review & Preparation</h4>
            <div class="friday-activities">
              <h5>Weekly Performance Review (45-60 minutes)</h5>
              <ul>
                <li><strong>Goal Assessment:</strong> Evaluate progress toward weekly objectives</li>
                <li><strong>Success Analysis:</strong> Identify what worked well and why</li>
                <li><strong>Challenge Review:</strong> Analyze obstacles and how they were addressed</li>
                <li><strong>Pipeline Update:</strong> Review and update opportunity pipeline</li>
                <li><strong>Next Week Planning:</strong> Outline priorities for upcoming week</li>
              </ul>
              <h5>Administrative Tasks (2-3 hours)</h5>
              <ul>
                <li><strong>Documentation Completion:</strong> Ensure all activities are properly recorded</li>
                <li><strong>Expense Reporting:</strong> Submit expense reports and receipts</li>
                <li><strong>Equipment Check:</strong> Verify all tools and devices are working</li>
                <li><strong>Customer Updates:</strong> Send final updates to key customers</li>
                <li><strong>Team Handoff:</strong> Ensure smooth transition for weekend coverage</li>
              </ul>
            </div>
            <h4>📈 Monthly & Quarterly Activities</h4>
            <div class="monthly-activities">
              <h5>Month-End Review (2-3 hours)</h5>
              <ul>
                <li><strong>Performance Analysis:</strong> Comprehensive review of monthly results</li>
                <li><strong>Goal Reconciliation:</strong> Compare actual vs. planned performance</li>
                <li><strong>Customer Feedback:</strong> Review customer satisfaction and issues</li>
                <li><strong>Process Improvement:</strong> Identify opportunities for better efficiency</li>
                <li><strong>Recognition:</strong> Celebrate achievements and milestones</li>
              </ul>
              <h5>Quarterly Planning (4-6 hours)</h5>
              <ul>
                <li><strong>Strategic Review:</strong> Assess market conditions and opportunities</li>
                <li><strong>Goal Setting:</strong> Establish objectives for next quarter</li>
                <li><strong>Territory Analysis:</strong> Evaluate territory performance and potential</li>
                <li><strong>Skill Development:</strong> Plan training and development activities</li>
                <li><strong>Resource Planning:</strong> Request necessary tools and support</li>
              </ul>
            </div>
          </div>
        `,
        ar: `
          <div class="weekly-planning" dir="rtl" style="text-align:right;">
            <h3>📅 إيقاع النجاح الأسبوعي</h3>
            <p>يساعد التخطيط والمراجعة الأسبوعية على الحفاظ على التركيز، تتبع التقدم، وتحسين الأداء باستمرار. هذا النهج المنظم يضمن نتائج ثابتة ويمنع ضياع الفرص.</p>
            <h4>📊 الإثنين: التخطيط والاستراتيجية</h4>
            <div class="monday-activities">
              <h5>جلسة التخطيط الصباحية (30-45 دقيقة)</h5>
              <ul>
                <li><strong>مراجعة الأهداف:</strong> تقييم التقدم نحو الأهداف الشهرية/الربع سنوية</li>
                <li><strong>تحليل الفرص:</strong> مراجعة حالة الفرص وترتيب الأنشطة حسب الأولوية</li>
                <li><strong>تحديثات العملاء:</strong> التحقق من وجود أي تواصل أو مشكلات</li>
                <li><strong>تخطيط الجدول:</strong> جدولة الزيارات والمكالمات الأسبوعية</li>
                <li><strong>إعداد المواد:</strong> جمع المستندات والموارد اللازمة</li>
              </ul>
              <h5>تنفيذ الظهيرة (4-6 ساعات)</h5>
              <ul>
                <li><strong>أنشطة عالية القيمة:</strong> التركيز على أهم تفاعلات العملاء</li>
                <li><strong>مكالمات المتابعة:</strong> الاتصال بالعملاء المحتملين من الأسبوع السابق</li>
                <li><strong>تواصل جديد:</strong> بدء التفاعل مع عملاء جدد</li>
                <li><strong>خدمة العملاء:</strong> معالجة أي استفسارات أو مشكلات</li>
              </ul>
            </div>
            <h4>📞 الثلاثاء-الخميس: ذروة الأداء</h4>
            <div class="midweek-activities">
              <h5>التركيز على تفاعل العملاء</h5>
              <ul>
                <li><strong>التحضير الصباحي:</strong> مراجعة أهداف اليوم ومعلومات العملاء</li>
                <li><strong>زيارات العملاء:</strong> تنفيذ اللقاءات والعروض المجدولة</li>
                <li><strong>أنشطة المتابعة:</strong> إكمال الإجراءات المتفق عليها</li>
                <li><strong>وقت الاستقطاب:</strong> تخصيص وقت لتوليد عملاء جدد</li>
                <li><strong>التوثيق:</strong> تحديث النظام بجميع الأنشطة والنتائج</li>
              </ul>
              <h5>تحسين الأداء</h5>
              <ul>
                <li><strong>تعديلات فورية:</strong> تعديل الخطط حسب النتائج اليومية</li>
                <li><strong>حل المشكلات:</strong> معالجة التحديات أو العوائق</li>
                <li><strong>التواصل مع الفريق:</strong> تحديث المدير بالتقدم والاحتياجات</li>
                <li><strong>دمج التعلم:</strong> تطبيق الدروس المستفادة من التفاعلات السابقة</li>
              </ul>
            </div>
            <h4>📋 الجمعة: المراجعة والتحضير</h4>
            <div class="friday-activities">
              <h5>مراجعة الأداء الأسبوعي (45-60 دقيقة)</h5>
              <ul>
                <li><strong>تقييم الأهداف:</strong> مراجعة التقدم نحو أهداف الأسبوع</li>
                <li><strong>تحليل النجاحات:</strong> تحديد ما نجح ولماذا</li>
                <li><strong>مراجعة التحديات:</strong> تحليل الصعوبات وكيفية التعامل معها</li>
                <li><strong>تحديث الفرص:</strong> مراجعة وتحديث خط الفرص</li>
                <li><strong>تخطيط الأسبوع القادم:</strong> تحديد الأولويات للأسبوع التالي</li>
              </ul>
              <h5>مهام إدارية (2-3 ساعات)</h5>
              <ul>
                <li><strong>إكمال التوثيق:</strong> التأكد من تسجيل جميع الأنشطة بشكل صحيح</li>
                <li><strong>تقديم المصروفات:</strong> إرسال تقارير المصروفات والإيصالات</li>
                <li><strong>فحص المعدات:</strong> التحقق من صلاحية جميع الأدوات والأجهزة</li>
                <li><strong>تحديث العملاء:</strong> إرسال التحديثات النهائية للعملاء الرئيسيين</li>
                <li><strong>تسليم الأمور للفريق:</strong> ضمان انتقال سلس لتغطية نهاية الأسبوع</li>
              </ul>
            </div>
            <h4>📈 أنشطة شهرية وربع سنوية</h4>
            <div class="monthly-activities">
              <h5>مراجعة نهاية الشهر (2-3 ساعات)</h5>
              <ul>
                <li><strong>تحليل الأداء:</strong> مراجعة شاملة للنتائج الشهرية</li>
                <li><strong>مقارنة الأهداف:</strong> مقارنة الأداء الفعلي بالخطط</li>
                <li><strong>ملاحظات العملاء:</strong> مراجعة رضا العملاء والمشكلات</li>
                <li><strong>تحسين العمليات:</strong> تحديد فرص تحسين الكفاءة</li>
                <li><strong>التكريم:</strong> الاحتفال بالإنجازات والنجاحات</li>
              </ul>
              <h5>التخطيط الفصلي (4-6 ساعات)</h5>
              <ul>
                <li><strong>مراجعة استراتيجية:</strong> تقييم أوضاع السوق والفرص</li>
                <li><strong>تحديد الأهداف:</strong> وضع أهداف جديدة للفصل القادم</li>
                <li><strong>تحليل المنطقة:</strong> تقييم الأداء وفرص المنطقة</li>
                <li><strong>تطوير المهارات:</strong> التخطيط للتدريب والتطوير</li>
                <li><strong>تخطيط الموارد:</strong> طلب الأدوات والدعم اللازم</li>
              </ul>
            </div>
          </div>
        `
      }
    },
    {
      title: {
        en: 'Sales Process Management',
        ar: 'إدارة عمليات البيع',
      },
      description: {
        en: 'Following structured processes that guide customers through their buying journey',
        ar: 'اتباع عمليات هيكلية لإرشاد العملاء خلال رحلة الشراء',
      },
      type: 'steps',
      items: [
        {
          title: {
            en: 'Lead Qualification Process',
            ar: 'عملية تأهيل العملاء المحتملين',
          },
          description: {
            en: 'Systematically evaluating prospects using BANT, CHAMP, or other frameworks to determine sales readiness.',
            ar: 'تقييم العملاء المحتملين بشكل منهجي باستخدام أدوات مثل BANT أو CHAMP لمعرفة جاهزيتهم للشراء.',
          }
        },
        {
          title: {
            en: 'Discovery & Needs Assessment',
            ar: 'الاكتشاف وتقييم الاحتياجات',
          },
          description: {
            en: 'Conducting thorough discovery conversations to understand customer challenges, goals, and decision criteria.',
            ar: 'إجراء محادثات اكتشاف شاملة لفهم تحديات العميل، وأهدافه، ومعايير اتخاذ قراره.',
          }
        },
        {
          title: {
            en: 'Solution Presentation',
            ar: 'عرض الحلول',
          },
          description: {
            en: 'Presenting solutions in a way that addresses customer needs and demonstrates clear value and ROI.',
            ar: 'تقديم الحلول بطريقة تلبي احتياجات العميل وتوضح القيمة والعائد المتوقع عليه.',
          }
        },
        {
          title: {
            en: 'Objection Handling Process',
            ar: 'التعامل مع الاعتراضات',
          },
          description: {
            en: 'Using structured approaches to address concerns and guide customers toward positive decisions.',
            ar: 'استخدام طرق منظمة لمعالجة المخاوف وتوجيه العملاء لاتخاذ قرارات إيجابية.',
          }
        },
      ],
    },
    {
      title: {
        en: 'Time Management & Productivity',
        ar: 'إدارة الوقت والإنتاجية',
      },
      description: {
        en: 'Techniques for maximizing efficiency and focusing on high-value activities',
        ar: 'تقنيات لتعظيم الكفاءة والتركيز على الأنشطة عالية القيمة',
      },
      type: 'warning',
      content: {
        en: `
          <h4>⏱️ The Science of Sales Productivity</h4>
          <div class="time-management">
            <h5>Activity Prioritization</h5>
            <div class="prioritization-matrix">
              <h6>Time Management Matrix</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>Urgency</th>
                    <th>High Importance</th>
                    <th>Low Importance</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>High Urgency</strong></td>
                    <td>Customer emergencies, deal deadlines, follow-ups</td>
                    <td>Interruptions, some meetings, popular activities</td>
                  </tr>
                  <tr>
                    <td><strong>Low Urgency</strong></td>
                    <td>Planning, relationship building, skill development</td>
                    <td>Trivia, busy work, time wasters</td>
                  </tr>
                </tbody>
              </table>
              <p><strong>Focus:</strong> 80% of time on high-importance activities</p>
            </div>
            <h5>Daily Time Allocation</h5>
            <div class="daily-allocation">
              <h6>Optimal Daily Schedule</h6>
              <ul>
                <li><strong>8:00-9:00 AM:</strong> Planning, preparation, and goal setting</li>
                <li><strong>9:00-12:00 PM:</strong> High-value customer interactions and visits</li>
                <li><strong>12:00-1:00 PM:</strong> Lunch and mental break</li>
                <li><strong>1:00-4:00 PM:</strong> Follow-ups, prospecting, and administrative tasks</li>
                <li><strong>4:00-5:00 PM:</strong> Documentation, reporting, and next day preparation</li>
              </ul>
            </div>
            <h5>Productivity Techniques</h5>
            <ul>
              <li><strong>Time Blocking:</strong> Schedule specific activities for specific times</li>
              <li><strong>Batch Processing:</strong> Group similar activities together</li>
              <li><strong>Single-Tasking:</strong> Focus on one important task at a time</li>
              <li><strong>Distraction Management:</strong> Minimize interruptions and focus killers</li>
              <li><strong>Energy Management:</strong> Schedule demanding tasks when energy is highest</li>
            </ul>
          </div>
          <h4>📱 Technology & Tools Utilization</h4>
          <div class="technology-utilization">
            <h5>CRM System Management</h5>
            <ul>
              <li><strong>Real-time Updates:</strong> Log activities immediately after they occur</li>
              <li><strong>Complete Documentation:</strong> Include all relevant details and next steps</li>
              <li><strong>Pipeline Management:</strong> Keep opportunities updated and accurate</li>
              <li><strong>Reporting:</strong> Use system reports for performance insights</li>
              <li><strong>Mobile Access:</strong> Utilize mobile app for on-the-go updates</li>
            </ul>
            <h5>Communication Tools</h5>
            <ul>
              <li><strong>Email Management:</strong> Organize inbox and use templates effectively</li>
              <li><strong>Calendar Integration:</strong> Sync all appointments and reminders</li>
              <li><strong>Video Conferencing:</strong> Professional virtual meetings when needed</li>
              <li><strong>Document Sharing:</strong> Easy access to sales materials and resources</li>
            </ul>
            <h5>Productivity Applications</h5>
            <ul>
              <li><strong>Route Planning:</strong> Optimize travel and visit scheduling</li>
              <li><strong>GPS Navigation:</strong> Real-time directions and traffic updates</li>
              <li><strong>Voice Recording:</strong> Capture detailed notes hands-free</li>
              <li><strong>Expense Tracking:</strong> Streamline expense reporting and management</li>
            </ul>
          </div>
          <div class="alert alert-success">
            <strong>💡 Productivity Principle:</strong> The most successful salespeople aren't necessarily the busiest—they're the most focused on high-value activities that drive results.
          </div>
        `,
        ar: `
          <h4>⏱️ علم إنتاجية المبيعات</h4>
          <div class="time-management" dir="rtl" style="text-align:right;">
            <h5>تحديد أولويات الأنشطة</h5>
            <div class="prioritization-matrix">
              <h6>مصفوفة إدارة الوقت</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>الإلحاح</th>
                    <th>هام جداً</th>
                    <th>أقل أهمية</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>إلحاح عالي</strong></td>
                    <td>حالات الطوارئ، مواعيد الصفقات، المتابعات</td>
                    <td>مقاطعات، بعض الاجتماعات، أنشطة عامة</td>
                  </tr>
                  <tr>
                    <td><strong>إلحاح منخفض</strong></td>
                    <td>التخطيط، بناء العلاقات، تطوير المهارات</td>
                    <td>الأعمال الروتينية غير الهامة</td>
                  </tr>
                </tbody>
              </table>
              <p><strong>التركيز:</strong> 80% من الوقت يجب أن يكون للأنشطة الهامة جداً</p>
            </div>
            <h5>تخصيص الوقت اليومي</h5>
            <div class="daily-allocation">
              <h6>جدول يومي مثالي</h6>
              <ul>
                <li><strong>٨:٠٠-٩:٠٠ ص:</strong> التخطيط، التحضير، وتحديد الأهداف</li>
                <li><strong>٩:٠٠-١٢:٠٠ م:</strong> لقاءات العملاء عالية القيمة</li>
                <li><strong>١٢:٠٠-١:٠٠ م:</strong> استراحة الغداء والراحة الذهنية</li>
                <li><strong>١:٠٠-٤:٠٠ م:</strong> متابعات، استقطاب، وإجراءات إدارية</li>
                <li><strong>٤:٠٠-٥:٠٠ م:</strong> التوثيق والتقرير والتحضير لليوم التالي</li>
              </ul>
            </div>
            <h5>تقنيات الإنتاجية</h5>
            <ul>
              <li><strong>حجز الوقت:</strong> جدولة أنشطة محددة في أوقات محددة</li>
              <li><strong>المعالجة المجمعة:</strong> تجميع مهام متشابهة</li>
              <li><strong>التركيز على مهمة واحدة:</strong> التركيز على مهمة هامة واحدة كل مرة</li>
              <li><strong>إدارة التشتت:</strong> تقليل المقاطعات والمشتتات</li>
              <li><strong>إدارة الطاقة:</strong> أداء المهام الصعبة عندما يكون النشاط أعلى</li>
            </ul>
          </div>
          <h4>📱 الاستفادة من التكنولوجيا والأدوات</h4>
          <div class="technology-utilization" dir="rtl" style="text-align:right;">
            <h5>إدارة نظام إدارة العلاقات (CRM)</h5>
            <ul>
              <li><strong>تحديثات لحظية:</strong> سجل الأنشطة مباشرة بعد حدوثها</li>
              <li><strong>توثيق كامل:</strong> ضمّن جميع المعلومات والخطوات القادمة</li>
              <li><strong>إدارة الصفقات:</strong> حافظ على دقة وتحديث الصفقات</li>
              <li><strong>إعداد التقارير:</strong> استخدم التقارير لفهم الأداء</li>
              <li><strong>الوصول عبر الهاتف:</strong> استخدم التطبيق للمتابعة أثناء التنقل</li>
            </ul>
            <h5>أدوات التواصل</h5>
            <ul>
              <li><strong>إدارة البريد:</strong> تنظيم البريد واستخدام القوالب</li>
              <li><strong>دمج التقويم:</strong> مزامنة جميع المواعيد والتنبيهات</li>
              <li><strong>المكالمات المرئية:</strong> اجتماعات افتراضية احترافية عند الحاجة</li>
              <li><strong>مشاركة المستندات:</strong> وصول سهل لمواد وأدوات المبيعات</li>
            </ul>
            <h5>تطبيقات الإنتاجية</h5>
            <ul>
              <li><strong>تخطيط المسار:</strong> تحسين جداول الزيارات والتنقل</li>
              <li><strong>الملاحة الذكية:</strong> إرشادات آنية وتحديثات للطرق</li>
              <li><strong>تسجيل الصوت:</strong> توثيق الملاحظات دون استخدام اليدين</li>
              <li><strong>تتبع النفقات:</strong> تسهيل التقارير وإدارة المصروفات</li>
            </ul>
          </div>
          <div class="alert alert-success" dir="rtl" style="text-align:right;">
            <strong>💡 مبدأ الإنتاجية:</strong> أنجح مندوبي المبيعات ليسوا بالضرورة الأكثر انشغالًا، بل الأكثر تركيزًا على الأنشطة عالية القيمة التي تحقق النتائج.
          </div>
        `
      }
    },
  ];

  const relatedTopics = [
    {
      title: {
        en: 'Role & Responsibilities',
        ar: 'الدور والمسؤوليات',
      },
      path: '/help/role-responsibilities',
      icon: cilPeople,
    },
    {
      title: {
        en: 'Performance Metrics',
        ar: 'مقاييس الأداء',
      },
      path: '/help/performance-metrics',
      icon: cilBarChart,
    },
    {
      title: {
        en: 'Best Practices',
        ar: 'أفضل الممارسات',
      },
      path: '/help/best-practices',
      icon: cilCenterFocus,
    },
  ]

  const breadcrumbs = [{ en: 'Management', ar: 'الإدارة' }, { en: 'Tasks', ar: 'المهام' }];

  // Always use Arabic
  const language = 'ar'

  // Helper to map language for sections/items
  function localizeSections(secs) {
    return secs.map(sec => ({
      ...sec,
      title: typeof sec.title === 'object' ? sec.title[language] : sec.title,
      description: typeof sec.description === 'object' ? sec.description[language] : sec.description,
      content: typeof sec.content === 'object' ? sec.content[language] : sec.content,
      items: sec.items && sec.items.map(item => ({
        ...item,
        title: typeof item.title === 'object' ? item.title[language] : item.title,
        description: typeof item.description === 'object' ? item.description[language] : item.description,
        content: typeof item.content === 'object' ? item.content[language] : item.content,
        icon: item.icon,
      })),
    }))
  }

  function localizeTopics(topics) {
    return topics.map(topic => ({
      ...topic,
      title: typeof topic.title === 'object' ? topic.title[language] : topic.title
    }))
  }

  function localizeBreadcrumbs(bcs) {
    return bcs.map(bc =>
      typeof bc === 'object' ? bc[language] : bc
    );
  }

  return (
    <HelpPageTemplate
      title={language === 'ar' ? "المهام والأنشطة الرئيسية" : "Key Tasks & Activities"}
      subtitle={
        language === 'ar'
          ? "أنشطة يومية وأسبوعية وشهرية لتحقيق نجاح المبيعات - من زيارات العملاء إلى الاستقطاب وإدارة المتابعة"
          : "Daily, weekly, and monthly activities that drive sales success - from customer visits to prospecting and follow-up management"
      }
      heroIcon={cilTask}
      sections={localizeSections(sections)}
      breadcrumbs={localizeBreadcrumbs(breadcrumbs)}
      relatedTopics={localizeTopics(relatedTopics)}
      difficulty={language === 'ar' ? 'مبتدئ' : 'Beginner'}
      estimatedTime={language === 'ar' ? '٢٢ دقيقة' : '22 min'}
      lastUpdated="2024"
      language={language}
    />
  )
}

export default KeyTasks
