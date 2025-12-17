
import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilCenterFocus,
  cilChartLine,
  cilCheckCircle,
  cilClock,
  cilFile,
  cilInfo,
  cilSpeedometer,
  cilStar,
  cilPeople,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const BestPractices = () => {
  // Always use Arabic
  const lang = 'ar'

  // Section content for English and Arabic
  const sectionsByLang = {
    en: [
      {
        title: 'Daily Workflow Optimization',
        description: 'Best practices for maximizing productivity in your daily sales activities',
        type: 'text',
        content: `
          <div class="workflow-section">
            <h3>⏰ Start Your Day Right</h3>
            <p>Successful sales professionals understand that preparation is key to a productive day. Here's how to optimize your daily workflow:</p>
            <h4>📋 Morning Routine (First 30 Minutes)</h4>
            <ol>
              <li><strong>Review Yesterday's Performance:</strong> Check what worked and what didn't</li>
              <li><strong>Plan Today's Activities:</strong> Set specific, measurable goals for the day</li>
              <li><strong>Review Customer Pipeline:</strong> Prioritize follow-ups and opportunities</li>
              <li><strong>Check Equipment:</strong> Ensure all devices are charged and ready</li>
              <li><strong>Mental Preparation:</strong> Set positive intentions and visualize success</li>
            </ol>
            <h4>🎯 Daily Activity Standards</h4>
            <div class="standards-grid">
              <div class="standard-item">
                <h5>📞 Phone Calls</h5>
                <ul>
                  <li>Minimum 25-30 prospecting calls per day</li>
                  <li>Focus on quality conversations over quantity</li>
                  <li>Document every call outcome immediately</li>
                  <li>Follow up within 24 hours of initial contact</li>
                </ul>
              </div>
              <div class="standard-item">
                <h5>🏢 Customer Visits</h5>
                <ul>
                  <li>Plan routes for maximum efficiency</li>
                  <li>Arrive 5 minutes early to every appointment</li>
                  <li>Log check-ins with accurate location data</li>
                  <li>Document visit outcomes before leaving</li>
                </ul>
              </div>
              <div class="standard-item">
                <h5>📧 Follow-up Activities</h5>
                <ul>
                  <li>Send thank-you emails within 1 hour of meetings</li>
                  <li>Schedule next steps immediately</li>
                  <li>Use personalized templates for efficiency</li>
                  <li>Track all commitments and deadlines</li>
                </ul>
              </div>
            </div>
          </div>
        `,
      },
      {
        title: 'Customer Interaction Excellence',
        description: 'Proven techniques for building strong customer relationships',
        type: 'accordion',
        items: [
          {
            title: 'First Impressions Matter',
            content: `
              <div class="first-impressions">
                <h5>🤝 The 7-Second Rule</h5>
                <p>Customers form their first impression within the first 7 seconds of interaction. Here's how to make it count:</p>
                <h6>Professional Appearance</h6>
                <ul>
                  <li><strong>Business Attire:</strong> Dress appropriately for your industry and customer type</li>
                  <li><strong>Grooming:</strong> Maintain a clean, professional appearance</li>
                  <li><strong>Body Language:</strong> Stand tall, make eye contact, smile genuinely</li>
                  <li><strong>Materials:</strong> Keep documents organized and presentation-ready</li>
                </ul>
                <h6>Opening Statements</h6>
                <ul>
                  <li><strong>Be Punctual:</strong> Arrive early and be prepared</li>
                  <li><strong>Greet Warmly:</strong> Use customer's name and a genuine smile</li>
                  <li><strong>State Purpose:</strong> Clearly explain why you're there</li>
                  <li><strong>Ask Permission:</strong> "Is this still a good time to talk?"</li>
                </ul>
              </div>
            `,
          },
          {
            title: 'Active Listening Techniques',
            content: `
              <div class="active-listening">
                <h5>👂 The Art of Listening</h5>
                <p>Great salespeople are great listeners. Here are the techniques that separate good from exceptional:</p>
                <h6>Verbal Listening Skills</h6>
                <ul>
                  <li><strong>Don't Interrupt:</strong> Let customers finish their thoughts</li>
                  <li><strong>Use Verbal Nods:</strong> "I see," "That makes sense," "Tell me more"</li>
                  <li><strong>Paraphrase:</strong> Restate what you heard to confirm understanding</li>
                  <li><strong>Ask Clarifying Questions:</strong> "Can you help me understand...?"</li>
                </ul>
                <h6>Non-Verbal Listening Skills</h6>
                <ul>
                  <li><strong>Maintain Eye Contact:</strong> Shows genuine interest and attention</li>
                  <li><strong>Lean Forward:</strong> Demonstrates engagement and interest</li>
                  <li><strong>Open Body Language:</strong> Uncrossed arms, facing the customer</li>
                  <li><strong>Take Notes:</strong> Shows you're serious about their needs</li>
                </ul>
                <div class="alert alert-info">
                  <strong>💡 Pro Tip:</strong> The best salespeople talk 30% of the time and listen 70%. The more you listen, the more you learn about how to help your customer.
                </div>
              </div>
            `,
          },
          {
            title: 'Questioning Strategies',
            content: `
              <div class="questioning-strategies">
                <h5>❓ The Power of Questions</h5>
                <p>Effective questioning uncovers needs, builds rapport, and guides the conversation. Here's how to ask better questions:</p>
                <h6>Question Types</h6>
                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Purpose</th>
                      <th>Example</th>
                      <th>When to Use</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Open-Ended</strong></td>
                      <td>Gather information and insights</td>
                      <td>"What challenges are you facing?"</td>
                      <td>Discovery phase</td>
                    </tr>
                    <tr>
                      <td><strong>Closed-Ended</strong></td>
                      <td>Confirm facts and details</td>
                      <td>"Are you the decision maker?"</td>
                      <td>Qualification</td>
                    </tr>
                    <tr>
                      <td><strong>Probing</strong></td>
                      <td>Dig deeper into responses</td>
                      <td>"Can you tell me more about that?"</td>
                      <td>Follow-up</td>
                    </tr>
                    <tr>
                      <td><strong>Confirming</strong></td>
                      <td>Verify understanding</td>
                      <td>"So what I'm hearing is..."</td>
                      <td>Summary</td>
                    </tr>
                  </tbody>
                </table>
                <h6>Question Funnel Technique</h6>
                <ol>
                  <li><strong>Broad Questions:</strong> Start with general topics to build rapport</li>
                  <li><strong>Specific Questions:</strong> Narrow down to particular needs and challenges</li>
                  <li><strong>Priority Questions:</strong> Identify what's most important to the customer</li>
                  <li><strong>Solution Questions:</strong> Explore how your solution addresses their needs</li>
                </ol>
              </div>
            `,
          },
        ],
      },
      {
        title: 'Data Management Best Practices',
        description: 'How to maintain accurate, complete, and useful customer data',
        type: 'list',
        items: [
          {
            icon: cilFile,
            title: 'Complete Documentation',
            description:
              'Document every customer interaction immediately with detailed notes, outcomes, and next steps. Include specific details about customer needs, preferences, and objections.',
          },
          {
            icon: cilClock,
            title: 'Timely Data Entry',
            description:
              "Enter information while it's fresh in your memory. Use mobile check-ins for real-time logging and avoid batch processing at the end of the day.",
          },
          {
            icon: cilCenterFocus,
            title: 'Accurate Information',
            description:
              'Double-check all data entry for accuracy. Incorrect contact information, company details, or visit records can damage customer relationships and team performance.',
          },
          {
            icon: cilPeople,
            title: 'Customer Privacy',
            description:
              'Handle all customer data according to privacy regulations. Never share sensitive information without permission and always follow company data policies.',
          },
          {
            icon: cilSpeedometer,
            title: 'Regular Maintenance',
            description:
              'Update customer records regularly. Remove outdated information, add new contacts, and refresh company details to maintain data quality.',
          },
        ],
      },
      {
        title: 'Performance Optimization',
        description: 'Strategies for continuous improvement and peak performance',
        type: 'steps',
        items: [
          {
            title: 'Self-Assessment',
            description:
              'Regularly evaluate your performance against targets. Identify strengths to leverage and areas for improvement.',
            image: '/src/assets/images/self-assessment.png',
          },
          {
            title: 'Goal Setting',
            description:
              'Set SMART goals (Specific, Measurable, Achievable, Relevant, Time-bound) and break them down into daily activities.',
            image: '/src/assets/images/goal-setting.png',
          },
          {
            title: 'Continuous Learning',
            description:
              'Stay updated with industry trends, product knowledge, and sales techniques through ongoing education and training.',
            image: '/src/assets/images/continuous-learning.png',
          },
          {
            title: 'Feedback Integration',
            description:
              'Actively seek and incorporate feedback from customers, managers, and peers to improve performance.',
            image: '/src/assets/images/feedback-integration.png',
          },
        ],
      },
      {
        title: 'Technology Utilization',
        description: 'Maximizing the benefits of the DhyafaTech Sales Management System',
        type: 'accordion',
        items: [
          {
            title: 'Mobile App Best Practices',
            content: `
              <div class="mobile-practices">
                <h5>📱 Mobile Efficiency</h5>
                <ul>
                  <li><strong>Offline Mode:</strong> Work effectively in areas with poor connectivity</li>
                  <li><strong>GPS Accuracy:</strong> Enable high accuracy for precise location tracking</li>
                  <li><strong>Camera Usage:</strong> Take clear photos for documentation</li>
                  <li><strong>Voice Notes:</strong> Record detailed observations when typing isn't practical</li>
                  <li><strong>Quick Actions:</strong> Use shortcuts and templates for common tasks</li>
                </ul>
                <h5>🔋 Battery Management</h5>
                <ul>
                  <li>Keep devices charged throughout the day</li>
                  <li>Use power-saving modes when needed</li>
                  <li>Carry portable chargers for extended days</li>
                  <li>Close unused apps to preserve battery</li>
                </ul>
              </div>
            `,
          },
          {
            title: 'Reporting and Analytics',
            content: `
              <div class="analytics-practices">
                <h5>📊 Data-Driven Decision Making</h5>
                <ul>
                  <li><strong>Regular Review:</strong> Check performance metrics daily</li>
                  <li><strong>Trend Analysis:</strong> Look for patterns in your data</li>
                  <li><strong>Goal Tracking:</strong> Monitor progress against targets</li>
                  <li><strong>Comparative Analysis:</strong> Compare performance across time periods</li>
                  <li><strong>Export Reports:</strong> Share insights with team members</li>
                </ul>
                <h5>🎯 KPI Focus</h5>
                <p>Track these key metrics regularly:</p>
                <ul>
                  <li>Activity completion rates</li>
                  <li>Customer conversion ratios</li>
                  <li>Average deal size and time</li>
                  <li>Customer satisfaction scores</li>
                  <li>Follow-up response rates</li>
                </ul>
              </div>
            `,
          },
        ],
      },
      {
        title: 'Common Pitfalls to Avoid',
        description: 'Learn from the mistakes of others and maintain high standards',
        type: 'warning',
        content: `
          <h4>❌ Critical Mistakes That Hurt Performance</h4>
          <div class="mistakes-grid">
            <div class="mistake-item">
              <h5>Poor Time Management</h5>
              <p><strong>Problem:</strong> Wasting time on low-value activities</p>
              <p><strong>Solution:</strong> Prioritize high-impact activities and use time-blocking techniques</p>
            </div>
            <div class="mistake-item">
              <h5>Incomplete Documentation</h5>
              <p><strong>Problem:</strong> Missing or inaccurate customer records</p>
              <p><strong>Solution:</strong> Document every interaction immediately with specific details</p>
            </div>
            <div class="mistake-item">
              <h5>Ignoring Follow-ups</h5>
              <p><strong>Problem:</strong> Losing opportunities due to poor follow-through</p>
              <p><strong>Solution:</strong> Set reminders and follow up within 24 hours of commitments</p>
            </div>
            <div class="mistake-item">
              <h5>Generic Communication</h5>
              <p><strong>Problem:</strong> Using the same approach for every customer</p>
              <p><strong>Solution:</strong> Customize messages and solutions for each customer's unique needs</p>
            </div>
            <div class="mistake-item">
              <h5>Technology Resistance</h5>
              <p><strong>Problem:</strong> Not using available tools effectively</p>
              <p><strong>Solution:</strong> Embrace technology and learn to use all system features</p>
            </div>
            <div class="mistake-item">
              <h5>Isolation</h5>
              <p><strong>Problem:</strong> Working in silos without team collaboration</p>
              <p><strong>Solution:</strong> Share best practices and seek help when needed</p>
            </div>
          </div>
          <h4>⚠️ Warning Signs to Watch For</h4>
          <ul>
            <li>Declining activity levels or performance metrics</li>
            <li>Increasing customer complaints or issues</li>
            <li>Missing deadlines or commitments</li>
            <li>Poor team communication or collaboration</li>
            <li>Resistance to feedback or coaching</li>
            <li>Low confidence or motivation levels</li>
          </ul>
          <div class="alert alert-success">
            <strong>✅ Remember:</strong> Mistakes are learning opportunities. The key is to recognize them quickly, learn from them, and implement improvements immediately.
          </div>
        `,
      },
    ],
    ar: [
      {
        title: 'تحسين سير العمل اليومي',
        description: 'أفضل الممارسات لتعظيم الإنتاجية في أنشطتك البيعية اليومية',
        type: 'text',
        content: `
          <div class="workflow-section" dir="rtl">
            <h3>⏰ ابدأ يومك بالشكل الصحيح</h3>
            <p>يعلم محترفو المبيعات الناجحون أن التحضير هو الأساس ليوم منتج. إليك كيفية تحسين سير عملك اليومي:</p>
            <h4>📋 الروتين الصباحي (أول 30 دقيقة)</h4>
            <ol>
              <li><strong>مراجعة أداء البارحة:</strong> تحقق مما نجح وما لم ينجح</li>
              <li><strong>تخطيط أنشطة اليوم:</strong> ضع أهدافًا محددة وقابلة للقياس لليوم</li>
              <li><strong>مراجعة قائمة العملاء:</strong> أعط الأولوية للمتابعات والفرص</li>
              <li><strong>تفقد الأجهزة:</strong> تأكد من أن جميع الأجهزة مشحونة وجاهزة</li>
              <li><strong>التحضير الذهني:</strong> ضع نوايا إيجابية وتخيل النجاح</li>
            </ol>
            <h4>🎯 معايير الأنشطة اليومية</h4>
            <div class="standards-grid">
              <div class="standard-item">
                <h5>📞 المكالمات الهاتفية</h5>
                <ul>
                  <li>25-30 مكالمة يوميًا كحد أدنى للعملاء المحتملين</li>
                  <li>ركز على جودة المحادثات أكثر من العدد</li>
                  <li>وثق نتيجة كل مكالمة فورًا</li>
                  <li>تابع خلال 24 ساعة من الاتصال الأول</li>
                </ul>
              </div>
              <div class="standard-item">
                <h5>🏢 زيارات العملاء</h5>
                <ul>
                  <li>خطط المسارات لتحقيق أكبر قدر من الكفاءة</li>
                  <li>حضر مبكرًا 5 دقائق لكل موعد</li>
                  <li>سجل الوصول بدقة عند الموقع</li>
                  <li>وثق نتائج الزيارة قبل المغادرة</li>
                </ul>
              </div>
              <div class="standard-item">
                <h5>📧 أنشطة المتابعة</h5>
                <ul>
                  <li>أرسل رسائل شكر خلال ساعة من الاجتماعات</li>
                  <li>جدولة الخطوات التالية فورًا</li>
                  <li>استخدم قوالب شخصية لزيادة الكفاءة</li>
                  <li>تابع جميع الالتزامات والمواعيد النهائية</li>
                </ul>
              </div>
            </div>
          </div>
        `,
      },
      {
        title: 'التميز في التفاعل مع العملاء',
        description: 'تقنيات مثبتة لبناء علاقات قوية مع العملاء',
        type: 'accordion',
        items: [
          {
            title: 'الانطباع الأول مهم',
            content: `
              <div class="first-impressions" dir="rtl">
                <h5>🤝 قاعدة الـ7 ثوانٍ</h5>
                <p>يشكل العملاء الانطباع الأول خلال أول 7 ثوانٍ من التفاعل. إليك كيف تجعله مؤثرًا:</p>
                <h6>المظهر الاحترافي</h6>
                <ul>
                  <li><strong>الزي الرسمي:</strong> ارتدِ ما يناسب مجالك ونوعية عملائك</li>
                  <li><strong>الاهتمام بالمظهر:</strong> حافظ على مظهر نظيف واحترافي</li>
                  <li><strong>لغة الجسد:</strong> الوقوف بثقة، التواصل البصري، الابتسامة الصادقة</li>
                  <li><strong>المستندات:</strong> حافظ على تنظيم المستندات وجاهزيتها للعرض</li>
                </ul>
                <h6>عبارات البداية</h6>
                <ul>
                  <li><strong>كن دقيقًا في الوقت:</strong> احضر مبكرًا وكن مستعدًا</li>
                  <li><strong>تحية ودودة:</strong> استخدم اسم العميل وابتسامة صادقة</li>
                  <li><strong>وضح الهدف:</strong> اشرح سبب حضورك بوضوح</li>
                  <li><strong>اطلب الإذن:</strong> "هل الوقت مناسب للحديث؟"</li>
                </ul>
              </div>
            `,
          },
          {
            title: 'مهارات الاستماع الفعال',
            content: `
              <div class="active-listening" dir="rtl">
                <h5>👂 فن الاستماع</h5>
                <p>أفضل مندوبي المبيعات هم أفضل المستمعين. التقنيات التالية تميز الجيدين عن الممتازين:</p>
                <h6>مهارات الاستماع اللفظي</h6>
                <ul>
                  <li><strong>لا تقاطع:</strong> دع العملاء يكملون أفكارهم</li>
                  <li><strong>استخدم إشارات لفظية:</strong> "أفهم"، "منطقي"، "تابع من فضلك"</li>
                  <li><strong>إعادة الصياغة:</strong> كرر ما سمعته للتأكد من الفهم</li>
                  <li><strong>اطرح أسئلة توضيحية:</strong> "هل يمكنك توضيح...؟"</li>
                </ul>
                <h6>مهارات الاستماع غير اللفظي</h6>
                <ul>
                  <li><strong>المحافظة على التواصل البصري:</strong> دليل اهتمام وحرص</li>
                  <li><strong>الانحناء للأمام:</strong> يظهر الانخراط والاهتمام</li>
                  <li><strong>لغة جسد مفتوحة:</strong> الذراعان غير متقاطعتين، مقابلة العميل</li>
                  <li><strong>تدوين الملاحظات:</strong> يظهر جديتك في احتياجاته</li>
                </ul>
                <div class="alert alert-info">
                  <strong>💡 نصيحة:</strong> أفضل مندوبي المبيعات يتحدثون بنسبة 30% ويستمعون 70%. كلما استمعت أكثر، كلما عرفت احتياج عميلك بشكل أفضل.
                </div>
              </div>
            `,
          },
          {
            title: 'استراتيجيات الأسئلة',
            content: `
              <div class="questioning-strategies" dir="rtl">
                <h5>❓ قوة الأسئلة</h5>
                <p>طرح الأسئلة الفعّالة يكشف الاحتياجات ويبني علاقات ويقود الحوار. إليك كيفية طرح أفضل للأسئلة:</p>
                <h6>أنواع الأسئلة</h6>
                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th>النوع</th>
                      <th>الغرض</th>
                      <th>مثال</th>
                      <th>متى تستخدم</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>مفتوحة</strong></td>
                      <td>جمع المعلومات والرؤى</td>
                      <td>"ما التحديات التي تواجهها؟"</td>
                      <td>مرحلة الاكتشاف</td>
                    </tr>
                    <tr>
                      <td><strong>مغلقة</strong></td>
                      <td>تأكيد الحقائق والتفاصيل</td>
                      <td>"هل أنت صاحب القرار؟"</td>
                      <td>التأهيل</td>
                    </tr>
                    <tr>
                      <td><strong>استكشافية</strong></td>
                      <td>التعمق في الإجابات</td>
                      <td>"هل يمكنك توضيح ذلك أكثر؟"</td>
                      <td>المتابعة</td>
                    </tr>
                    <tr>
                      <td><strong>توكيدية</strong></td>
                      <td>التحقق من الفهم</td>
                      <td>"إذًا ما فهمته هو..."</td>
                      <td>الملخص</td>
                    </tr>
                  </tbody>
                </table>
                <h6>تقنية قمع الأسئلة</h6>
                <ol>
                  <li><strong>أسئلة عامة:</strong> ابدأ بمواضيع عامة لبناء علاقة</li>
                  <li><strong>أسئلة محددة:</strong> ركز على احتياجات وتحديات معينة</li>
                  <li><strong>أسئلة الأولوية:</strong> حدد ما هو الأكثر أهمية للعميل</li>
                  <li><strong>أسئلة الحلول:</strong> ناقش كيف يلبي الحل احتياجاتهم</li>
                </ol>
              </div>
            `,
          },
        ],
      },
      {
        title: 'أفضل الممارسات لإدارة البيانات',
        description: 'كيف تحافظ على بيانات عملاء دقيقة وكاملة وفعّالة',
        type: 'list',
        items: [
          {
            icon: cilFile,
            title: 'توثيق كامل',
            description:
              'وثق كل تفاعل مع العميل فورًا بملاحظات ونتائج وخطوات قادمة واضحة. أضف تفاصيل حول احتياجاته وتفضيلاته واعتراضاته.',
          },
          {
            icon: cilClock,
            title: 'إدخال البيانات في الوقت المناسب',
            description:
              "أدخل المعلومات فورًا وهي في ذاكرتك. استخدم تسجيل التواجد الفوري وتجنب إدخال الدفعات في نهاية اليوم.",
          },
          {
            icon: cilCenterFocus,
            title: 'دقة المعلومات',
            description:
              'راجع كل مدخلاتك للتأكد من صحتها. الأخطاء في المعلومات أو بيانات الاتصال قد تؤثر على علاقتك بالعميل وأداء الفريق.',
          },
          {
            icon: cilPeople,
            title: 'خصوصية العميل',
            description:
              'تعامل مع بيانات العميل وفقًا لسياسات الخصوصية. لا تشارك معلوماته الحساسة دون إذن واتبع سياسة الشركة دائمًا.',
          },
          {
            icon: cilSpeedometer,
            title: 'صيانة منتظمة',
            description:
              'حدّث بيانات العملاء باستمرار. احذف المعلومات القديمة وأضف جهات اتصال جديدة واحرص على تجديد التفاصيل.',
          },
        ],
      },
      {
        title: 'تحسين الأداء',
        description: 'استراتيجيات للتحسين المستمر وبلوغ أعلى مستويات الأداء',
        type: 'steps',
        items: [
          {
            title: 'التقييم الذاتي',
            description:
              'قيِّم أداءك بانتظام مقابل الأهداف. حدد نقاط القوة لتعزيزها ومجالات بحاجة لتحسين.',
            image: '/src/assets/images/self-assessment.png',
          },
          {
            title: 'إعداد الأهداف',
            description:
              'ضع أهدافًا SMART (محددة، قابلة للقياس، قابلة للتحقيق، ذات صلة، محددة زمنياً) وحوّلها لأنشطة يومية.',
            image: '/src/assets/images/goal-setting.png',
          },
          {
            title: 'التعلم المستمر',
            description:
              'كن على اطلاع بأحدث اتجاهات السوق والمعرفة بالمنتجات وتقنيات البيع عبر التدريب المتواصل.',
            image: '/src/assets/images/continuous-learning.png',
          },
          {
            title: 'دمج الملاحظات',
            description:
              'اطلب وادمج ملاحظات العملاء والمديرين والزملاء باستمرار لتحسين الأداء.',
            image: '/src/assets/images/feedback-integration.png',
          },
        ],
      },
      {
        title: 'استخدام التقنية',
        description: 'تحقيق أقصى استفادة من نظام إدارة المبيعات ضيافة تك',
        type: 'accordion',
        items: [
          {
            title: 'أفضل الممارسات مع التطبيق',
            content: `
              <div class="mobile-practices" dir="rtl">
                <h5>📱 كفاءة الاستخدام عبر الهاتف</h5>
                <ul>
                  <li><strong>وضع عدم الاتصال:</strong> العمل بكفاءة في مناطق ضعف الشبكة</li>
                  <li><strong>دقة GPS:</strong> فعّل الوضع الدقيق لتتبع المواقع</li>
                  <li><strong>استخدام الكاميرا:</strong> التقط صورًا واضحة للتوثيق</li>
                  <li><strong>الملاحظات الصوتية:</strong> سجّل ملاحظاتك عندما يصعب الكتابة</li>
                  <li><strong>إجراءات سريعة:</strong> استخدم الاختصارات والقوالب للمهام الشائعة</li>
                </ul>
                <h5>🔋 إدارة البطارية</h5>
                <ul>
                  <li>ابق الأجهزة مشحونة طوال اليوم</li>
                  <li>استخدم وضع توفير الطاقة عند الحاجة</li>
                  <li>احمل شاحنًا متحركًا لأيام طويلة</li>
                  <li>أغلق التطبيقات غير المستخدمة للحفاظ على البطارية</li>
                </ul>
              </div>
            `,
          },
          {
            title: 'التقارير والتحليلات',
            content: `
              <div class="analytics-practices" dir="rtl">
                <h5>📊 اتخاذ القرار بناءً على البيانات</h5>
                <ul>
                  <li><strong>مراجعة منتظمة:</strong> راجع مؤشرات الأداء يوميًا</li>
                  <li><strong>تحليل الاتجاهات:</strong> راقب الأنماط في بياناتك</li>
                  <li><strong>تتبع الأهداف:</strong> راقب التقدم نحو الأهداف</li>
                  <li><strong>تحليل مقارن:</strong> قارن الأداء عبر الفترات</li>
                  <li><strong>تصدير التقارير:</strong> شارك النتائج مع الفريق</li>
                </ul>
                <h5>🎯 التركيز على المؤشرات الأساسية</h5>
                <p>راقب هذه المؤشرات باستمرار:</p>
                <ul>
                  <li>نسب إكمال الأنشطة</li>
                  <li>معدلات تحويل العملاء</li>
                  <li>متوسط حجم ومدة الصفقة</li>
                  <li>درجات رضا العملاء</li>
                  <li>معدلات الاستجابة للمتابعة</li>
                </ul>
              </div>
            `,
          },
        ],
      },
      {
        title: 'الأخطاء الشائعة التي يجب تجنبها',
        description: 'تعلم من أخطاء الآخرين وحافظ على معايير عالية',
        type: 'warning',
        content: `
          <h4>❌ أخطاء تؤثر على الأداء</h4>
          <div class="mistakes-grid" dir="rtl">
            <div class="mistake-item">
              <h5>ضعف إدارة الوقت</h5>
              <p><strong>المشكلة:</strong> إهدار الوقت على أنشطة قليلة القيمة</p>
              <p><strong>الحل:</strong> أعط الأولوية للأنشطة ذات التأثير الأعلى واستخدم تقنيات تقسيم الوقت</p>
            </div>
            <div class="mistake-item">
              <h5>توثيق ناقص</h5>
              <p><strong>المشكلة:</strong> نقص أو خطأ في سجلات العملاء</p>
              <p><strong>الحل:</strong> وثق كل تفاعل فورًا مع التفاصيل المناسبة</p>
            </div>
            <div class="mistake-item">
              <h5>إهمال المتابعات</h5>
              <p><strong>المشكلة:</strong> فقدان الفرص بسبب ضعف المتابعة</p>
              <p><strong>الحل:</strong> ضع تذكيرات وتابع خلال 24 ساعة من أي التزام</p>
            </div>
            <div class="mistake-item">
              <h5>التواصل العام</h5>
              <p><strong>المشكلة:</strong> استخدام نفس الأسلوب مع جميع العملاء</p>
              <p><strong>الحل:</strong> خصص الرسائل والحلول لكل عميل حسب احتياجه</p>
            </div>
            <div class="mistake-item">
              <h5>مقاومة التقنية</h5>
              <p><strong>المشكلة:</strong> عدم الاستفادة من الأدوات التقنية المتوفرة</p>
              <p><strong>الحل:</strong> تعلم استخدام جميع ميزات النظام</p>
            </div>
            <div class="mistake-item">
              <h5>العمل المنعزل</h5>
              <p><strong>المشكلة:</strong> العمل بشكل فردي دون تعاون مع الفريق</p>
              <p><strong>الحل:</strong> شارك أفضل الممارسات واطلب الدعم عند الحاجة</p>
            </div>
          </div>
          <h4>⚠️ مؤشرات الخطر</h4>
          <ul>
            <li>انخفاض النشاط أو مؤشرات الأداء</li>
            <li>زيادة شكاوى العملاء أو المشكلات</li>
            <li>تفويت المواعيد النهائية أو الالتزامات</li>
            <li>ضعف الاتصال أو التعاون بين الفريق</li>
            <li>مقاومة للتوجيه أو التطوير</li>
            <li>انخفاض الثقة أو الدافعية</li>
          </ul>
          <div class="alert alert-success">
            <strong>✅ تذكر:</strong> الأخطاء فرص للتعلم، الأهم أن تكتشفها سريعًا وتتعلم منها وتنفذ التحسينات فورًا.
          </div>
        `,
      },
    ],
  }

  const relatedTopicsByLang = {
    en: [
      {
        title: 'Sales Fundamentals',
        path: '/help/sales-fundamentals',
        icon: cilCheckCircle,
      },
      {
        title: 'Performance Dashboard Guide',
        path: '/help/performance-dashboard',
        icon: cilChartLine,
      },
      {
        title: 'Troubleshooting Guide',
        path: '/help/troubleshooting',
        icon: cilInfo,
      },
    ],
    ar: [
      {
        title: 'أساسيات المبيعات',
        path: '/help/sales-fundamentals',
        icon: cilCheckCircle,
      },
      {
        title: 'دليل لوحة الأداء',
        path: '/help/performance-dashboard',
        icon: cilChartLine,
      },
      {
        title: 'دليل استكشاف الأخطاء',
        path: '/help/troubleshooting',
        icon: cilInfo,
      },
    ],
  }

  const breadcrumbsByLang = {
    en: ['Best Practices'],
    ar: ['أفضل الممارسات'],
  }

  // Title, subtitle, etc., localized
  const localizedData = {
    en: {
      title: "Best Practices",
      subtitle: "Proven strategies and techniques from top-performing sales professionals - learn what works and how to implement it",
      difficulty: "Intermediate",
      estimatedTime: "18 min",
      lastUpdated: "2024",
      language: "en"
    },
    ar: {
      title: "أفضل الممارسات",
      subtitle: "استراتيجيات وتقنيات مثبتة من أفضل محترفي المبيعات - تعرّف على ما ينجح وكيفية تطبيقه",
      difficulty: "متوسط",
      estimatedTime: "18 دقيقة",
      lastUpdated: "2024",
      language: "ar"
    }
  }

  // Use Arabic content only
  const sections = sectionsByLang.ar
  const relatedTopics = relatedTopicsByLang.ar
  const breadcrumbs = breadcrumbsByLang.ar

  return (
    <HelpPageTemplate
      title={localizedData.ar.title}
      subtitle={localizedData.ar.subtitle}
      heroIcon={cilStar}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopics}
      difficulty={localizedData.ar.difficulty}
      estimatedTime={localizedData.ar.estimatedTime}
      lastUpdated={localizedData.ar.lastUpdated}
      language={localizedData.ar.language}
    />
  )
}

export default BestPractices
