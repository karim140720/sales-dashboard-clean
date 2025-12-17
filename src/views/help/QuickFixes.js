import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBarChart,
  cilBattery3,
  cilCenterFocus,
  cilReload,
  cilShieldAlt,
  cilSpeedometer,
  cilSync,
  cilWarning,
  cilWifiSignal4,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const QuickFixes = () => {
  const sections = [
    {
      title: 'دليل الاستجابة للطوارئ',
      description: 'حلول فورية للقضايا الحرجة التي تحتاج إلى حل فوري',
      type: 'text',
      content: `
        <div class="emergency-fixes" dir="rtl">
          <h3>🚨 قضايا حرجة تحتاج إلى اهتمام فوري</h3>
          <p>عندما يتم تعطيل عمليات المبيعات أو تكون علاقات العملاء في خطر، توفر هذه الإصلاحات السريعة حلولاً فورية لاستعادة الوظائف والحفاظ على مستويات الخدمة.</p>

          <blockquote dir="rtl">
            <strong>"في المبيعات، الوقت هو المال. تمنع الإصلاحات السريعة تحوّل المشاكل الصغيرة إلى كوارث مكلفة."</strong>
          </blockquote>

          <h4>⚡ فئات القضايا الحرجة</h4>
          <div class="critical-categories">
            <div class="category-card emergency">
              <h5>🔥 تعطل النظام</h5>
              <p>التطبيق المحمول أو CRM لا يعمل</p>
            </div>
            <div class="category-card emergency">
              <h5>👥 أزمة العميل</h5>
              <p>عميل غاضب أو خسارة حساب رئيسي</p>
            </div>
            <div class="category-card emergency">
              <h5>⏰ موعد نهائي عاجل</h5>
              <p>صفقة حرجة أو موعد نهائي في خطر</p>
            </div>
            <div class="category-card emergency">
              <h5>📊 طوارئ البيانات</h5>
              <p>فقدان البيانات أو فشل التقارير</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'إصلاحات سريعة للتطبيق المحمول',
      description: 'حلول فورية لمشاكل التطبيق المحمول الشائعة',
      type: 'steps',
      items: [
        {
          title: 'التطبيق لا يفتح أو يتعطل',
          description:
            'حلول فورية عندما يفشل التطبيق المحمول في التشغيل أو يتعطل أثناء الاستخدام.',
        },
        {
          title: 'GPS/الموقع لا يعمل',
          description:
            'إصلاحات سريعة لمشاكل خدمات الموقع وتتبع GPS التي تمنع تسجيل الوصول وتحسين المسارات.',
        },
        {
          title: 'مشاكل الكاميرا أثناء التوثيق',
          description:
            'حلول لمشاكل الكاميرا عند محاولة التقاط الصور لزيارات العملاء والتوثيق.',
        },
        {
          title: 'مشاكل المزامنة والوضع دون اتصال',
          description:
            'حل مشاكل مزامنة البيانات والتأكد من عمل وضع عدم الاتصال بشكل صحيح.',
        },
      ],
    },
    {
      title: 'إدارة أزمات العملاء',
      description: 'استراتيجيات رد فورية لشكاوى العملاء والطوارئ',
      type: 'accordion',
      items: [
        {
          title: 'التعامل مع العملاء الغاضبين',
          content: `
            <div class="angry-customer-fixes" dir="rtl">
              <h5>😠 رد فوري لغضب العميل</h5>
              <p>عندما يكون العملاء منزعجين، كل ثانية مهمة. هذه الاستراتيجيات تمنع التصعيد وتستعيد الثقة.</p>

              <h6>🚨 بروتوكول أول 60 ثانية</h6>
              <ol>
                <li><strong>ابق هادئاً:</strong> تنفس بعمق واحتفظ بالنبرة المهنية</li>
                <li><strong>اعترف بالمشاعر:</strong> "يمكنني سماع مدى إحباطك..."</li>
                <li><strong>اعتذر بصدق:</strong> "أعتذر حقاً لما حدث..."</li>
                <li><strong>تحمل المسؤولية:</strong> "سأتأكد شخصياً من حل هذا الأمر"</li>
                <li><strong>اطلب التفاصيل:</strong> "هل يمكنك إخباري بالضبط ما حدث؟"</li>
              </ol>

              <h6>📞 Phone Response Scripts</h6>
              <div class="response-scripts">
                <div class="script-item">
                  <h6>Immediate Response</h6>
                  <p><strong>Customer:</strong> "This is completely unacceptable! I've been waiting for hours!"</p>
                  <p><strong>You:</strong> "I completely understand your frustration, and I'm truly sorry for the inconvenience this has caused. I can hear how upsetting this must be. I want to help resolve this right away. Can you tell me exactly what's been happening?"</p>
                </div>

                <div class="script-item">
                  <h6>Service Recovery</h6>
                  <p><strong>Customer:</strong> "Your system ruined our entire day!"</p>
                  <p><strong>You:</strong> "I understand this has been extremely disruptive, and I apologize for the impact on your business. This is not the level of service we strive to provide. I'm going to personally oversee getting this resolved. What specific outcome would satisfy you?"</p>
                </div>
              </div>

              <h6>⚡ De-Escalation Techniques</h6>
              <ul>
                <li><strong>Lower Your Voice:</strong> Speak more softly to encourage them to do the same</li>
                <li><strong>Use Their Name:</strong> Personal connection reduces defensiveness</li>
                <li><strong>Agree with Emotion:</strong> "I can understand why you'd be upset"</li>
                <li><strong>Take Responsibility:</strong> Avoid excuses, focus on solutions</li>
                <li><strong>Offer Immediate Action:</strong> "What can I do right now to help?"</li>
              </ul>

              <div class="alert alert-warning">
                <strong>⚠️ Never Say:</strong> "Calm down," "It's not that big a deal," or "That's our policy"
              </div>
            </div>
          `,
        },
        {
          title: 'Service Recovery Strategies',
          content: `
            <div class="service-recovery">
              <h5>🔄 Turning Problems into Opportunities</h5>
              <p>Effective service recovery can actually strengthen customer relationships. The key is responding appropriately and exceeding expectations in resolution.</p>

              <h6>🎯 Service Recovery Hierarchy</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>Issue Severity</th>
                    <th>Response Time</th>
                    <th>Resolution Authority</th>
                    <th>Customer Compensation</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Minor Issue</strong></td>
                    <td>Within 4 hours</td>
                    <td>Representative</td>
                    <td>Apology + Fix</td>
                  </tr>
                  <tr>
                    <td><strong>Moderate Issue</strong></td>
                    <td>Within 2 hours</td>
                    <td>Manager</td>
                    <td>Fix + Gesture</td>
                  </tr>
                  <tr>
                    <td><strong>Major Issue</strong></td>
                    <td>Within 1 hour</td>
                    <td>Senior Manager</td>
                    <td>Fix + Significant Compensation</td>
                  </tr>
                  <tr>
                    <td><strong>Crisis</strong></td>
                    <td>Immediate</td>
                    <td>Executive</td>
                    <td>Maximum Recovery Effort</td>
                  </tr>
                </tbody>
              </table>

              <h6>💰 Compensation Guidelines</h6>
              <ul>
                <li><strong>Free Service Period:</strong> 1-3 months free service</li>
                <li><strong>Discount:</strong> 20-50% discount on next renewal</li>
                <li><strong>Additional Services:</strong> Free training or premium support</li>
                <li><strong>Account Credit:</strong> Credit toward future purchases</li>
                <li><strong>Refund:</strong> Partial or full refund for serious issues</li>
              </ul>

              <h6>📋 Recovery Documentation</h6>
              <ul>
                <li><strong>Issue Description:</strong> What happened and when</li>
                <li><strong>Customer Impact:</strong> How it affected their business</li>
                <li><strong>Resolution Actions:</strong> What was done to fix it</li>
                <li><strong>Compensation Provided:</strong> What was offered to the customer</li>
                <li><strong>Follow-up Plan:</strong> How to prevent future occurrences</li>
              </ul>

              <div class="alert alert-success">
                <strong>💡 Recovery Power:</strong> Customers who experience excellent service recovery are often more loyal than customers who never had issues.
              </div>
            </div>
          `,
        },
        {
          title: 'Lost Customer Recovery',
          content: `
            <div class="lost-customer-recovery">
              <h5>💔 Winning Back Lost Customers</h5>
              <p>Sometimes customers leave or go silent. These strategies help re-engage and potentially recover valuable accounts.</p>

              <h6>🚨 Red Flags That Customer May Be Lost</h6>
              <ul>
                <li>No response to multiple follow-up attempts</li>
                <li>Sudden decrease in usage or engagement</li>
                <li>Payment issues or disputes</li>
                <li>Complaints about service quality</li>
                <li>Mention of competitor alternatives</li>
              </ul>

              <h6>📞 Recovery Call Script</h6>
              <div class="recovery-script">
                <p><strong>Opening:</strong> "Hi [Name], this is [Your Name] from DhyafaTech. I noticed we haven't heard from you in a while and wanted to check in."</p>
                <p><strong>Discovery:</strong> "How have things been going with the system? Are you getting the results you were looking for?"</p>
                <p><strong>Problem Identification:</strong> "I understand there may have been some challenges. Can you tell me what's been working well and what hasn't?"</p>
                <p><strong>Solution Focus:</strong> "Based on what you've shared, I think we can address those concerns. Would you be open to discussing some solutions?"</p>
              </div>

              <h6>📧 Recovery Email Sequence</h6>
              <ul>
                <li><strong>Day 1:</strong> Check-in email asking about their experience</li>
                <li><strong>Day 3:</strong> Value-focused email with success stories</li>
                <li><strong>Day 7:</strong> Problem-solving email with specific solutions</li>
                <li><strong>Day 14:</strong> Final attempt with special recovery offer</li>
              </ul>

              <h6>🎁 Recovery Incentives</h6>
              <ul>
                <li><strong>Discounted Return:</strong> Reduced rate to restart service</li>
                <li><strong>Free Assessment:</strong> No-cost evaluation of their current situation</li>
                <li><strong>Enhanced Support:</strong> Priority support for 90 days</li>
                <li><strong>Training Refresh:</strong> Free training on new features</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 Recovery Reality:</strong> It costs 5-7x more to acquire a new customer than to retain an existing one. Recovery efforts are often highly profitable.
              </div>
            </div>
          `,
        },
      ],
    },
    {
      title: 'Technical Quick Fixes',
      description: 'Instant solutions for common technical issues and system problems',
      type: 'list',
      items: [
        {
          icon: cilWifiSignal4,
          title: 'Network & Connectivity Issues',
          description:
            'Solutions for internet connectivity, WiFi problems, and network-related issues that prevent system access.',
        },
        {
          icon: cilBattery3,
          title: 'Device Battery & Power Problems',
          description:
            'Quick fixes for battery issues, charging problems, and power management to ensure all-day device operation.',
        },
        {
          icon: cilSync,
          title: 'Data Synchronization Issues',
          description:
            'Resolving problems with data sync between mobile app and web platform, ensuring all information is current.',
        },
        {
          icon: cilReload,
          title: 'App Performance Issues',
          description:
            'Solutions for slow app performance, freezing, and crashes that impact daily sales activities.',
        },
        {
          icon: cilSpeedometer,
          title: 'Settings & Configuration Problems',
          description:
            'Quick fixes for incorrect settings, configuration errors, and system setup issues.',
        },
        {
          icon: cilShieldAlt,
          title: 'Security & Access Issues',
          description:
            'Immediate solutions for login problems, password issues, and access-related technical problems.',
        },
      ],
    },
    {
      title: 'Sales Process Quick Fixes',
      description: 'Immediate solutions for common sales process problems and bottlenecks',
      type: 'text',
      content: `
        <div class="sales-process-fixes">
          <h3>🎯 Emergency Sales Solutions</h3>
          <p>When sales processes break down or opportunities are at risk, these quick fixes provide immediate solutions to get back on track.</p>

          <h4>🚨 Pipeline Crisis Management</h4>

          <div class="pipeline-crisis">
            <h5>Empty or Weak Pipeline</h5>
            <div class="crisis-solution">
              <h6>Immediate Actions (Today)</h6>
              <ul>
                <li><strong>Call 10 Existing Leads:</strong> Reach out to warm prospects</li>
                <li><strong>Send 20 LinkedIn Messages:</strong> Connect with potential customers</li>
                <li><strong>Email 30 Previous Contacts:</strong> Re-engage past prospects</li>
                <li><strong>Ask 3 Customers for Referrals:</strong> Generate new opportunities</li>
              </ul>

              <h6>Short-term Actions (This Week)</h6>
              <ul>
                <li><strong>Attend 2 Networking Events:</strong> Meet new prospects</li>
                <li><strong>Contact 50 Cold Leads:</strong> Generate new opportunities</li>
                <li><strong>Follow Up on 20 Quotes:</strong> Convert existing opportunities</li>
                <li><strong>Schedule 10 Discovery Calls:</strong> Fill pipeline with qualified leads</li>
              </ul>

              <h6>Systematic Actions (This Month)</h6>
              <ul>
                <li><strong>Implement Daily Prospecting:</strong> 20 new contacts daily</li>
                <li><strong>Create Referral Program:</strong> Systematize referral generation</li>
                <li><strong>Optimize Lead Sources:</strong> Focus on highest-converting channels</li>
                <li><strong>Improve Qualification:</strong> Better screening of prospects</li>
              </ul>
            </div>

            <h5>Stalled Opportunities</h5>
            <div class="crisis-solution">
              <h6>Immediate Recovery (24 Hours)</h6>
              <ul>
                <li><strong>Call All Hot Leads:</strong> Contact prospects who should have decided</li>
                <li><strong>Send Status Updates:</strong> Email all prospects with next steps</li>
                <li><strong>Review Opportunity Notes:</strong> Check for missed follow-ups</li>
                <li><strong>Schedule Emergency Meetings:</strong> Get face time with decision-makers</li>
              </ul>

              <h6>Breakthrough Strategies</h6>
              <ul>
                <li><strong>Change the Conversation:</strong> Introduce new information or perspective</li>
                <li><strong>Involve Management:</strong> Escalate to higher authority levels</li>
                <li><strong>Offer Proof:</strong> Provide testimonials and case studies</li>
                <li><strong>Create Urgency:</strong> Introduce time-sensitive incentives</li>
              </ul>
            </div>
          </div>

          <h4>📞 Communication Crisis Recovery</h4>

          <div class="communication-crisis">
            <h5>Customer Not Responding</h5>
            <div class="response-strategies">
              <h6>Multi-Channel Approach</h6>
              <ul>
                <li><strong>Phone Call:</strong> Try 3 different times of day</li>
                <li><strong>Email Sequence:</strong> Send 3 emails over 2 weeks</li>
                <li><strong>LinkedIn Message:</strong> Professional social media follow-up</li>
                <li><strong>Direct Mail:</strong> Physical letter or package</li>
              </ul>

              <h6>📧 Email Sequence Template</h6>
              <div class="email-sequence">
                <div class="email-item">
                  <strong>Day 1:</strong> "Following up on our conversation"
                </div>
                <div class="email-item">
                  <strong>Day 3:</strong> "Thought you might find this valuable"
                </div>
                <div class="email-item">
                  <strong>Day 7:</strong> "Checking if you received my previous message"
                </div>
                <div class="email-item">
                  <strong>Day 14:</strong> "Final follow-up before closing your file"
                </div>
              </div>
            </div>

            <h5>Objection Overload</h5>
            <div class="objection-solutions">
              <h6>Common Objections & Quick Responses</h6>

              <h6>Price Objection</h6>
              <p><strong>Quick Fix:</strong> "I understand budget is important. Many clients initially feel the same way, but find that the ROI makes it worthwhile. Let me show you the numbers."</p>

              <h6>Timing Objection</h6>
              <p><strong>Quick Fix:</strong> "I completely understand timing is important. What would need to change for this to become a priority? How can I help prepare for that discussion?"</p>

              <h6>Authority Objection</h6>
              <p><strong>Quick Fix:</strong> "I understand you need to get approval. What information would be most helpful for that discussion? I can prepare materials that address typical concerns."</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'Performance Emergency Fixes',
      description: 'Immediate actions when sales performance drops or targets are at risk',
      type: 'steps',
      items: [
        {
          title: 'Activity Volume Crisis',
          description:
            'When call volume, visits, or customer engagement drops significantly below targets.',
        },
        {
          title: 'Conversion Rate Drop',
          description:
            'Sudden decline in conversion rates indicating problems with sales process or qualification.',
        },
        {
          title: 'Pipeline Shortage Emergency',
          description: 'When the sales pipeline becomes insufficient to meet revenue targets.',
        },
        {
          title: 'Customer Satisfaction Decline',
          description: 'When customer satisfaction scores drop, indicating service quality issues.',
        },
      ],
    },
    {
      title: 'Daily Troubleshooting Checklist',
      description: 'Quick daily checks to prevent small issues from becoming big problems',
      type: 'warning',
      content: `
        <h4>🔍 Daily System Health Check</h4>

        <div class="daily-checklist">
          <h5>Morning Equipment Check (5 minutes)</h5>
          <ul>
            <li><strong>Device Battery:</strong> Ensure phone/tablet is fully charged</li>
            <li><strong>App Updates:</strong> Check for and install any available updates</li>
            <li><strong>GPS Function:</strong> Verify location services are working</li>
            <li><strong>Camera Test:</strong> Confirm camera works for documentation</li>
            <li><strong>Network Test:</strong> Verify internet and cellular connectivity</li>
          </ul>

          <h5>Pre-Call Preparation (2 minutes)</h5>
          <ul>
            <li><strong>Customer Research:</strong> Review customer information before calls</li>
            <li><strong>Objective Setting:</strong> Define what you want to achieve</li>
            <li><strong>Materials Ready:</strong> Have all necessary documents prepared</li>
            <li><strong>Quiet Environment:</strong> Ensure professional setting for calls</li>
          </ul>

          <h5>End-of-Day System Check (3 minutes)</h5>
          <ul>
            <li><strong>Data Sync:</strong> Ensure all data has synchronized</li>
            <li><strong>Activity Logging:</strong> Verify all activities are documented</li>
            <li><strong>Follow-up Scheduling:</strong> Set reminders for next actions</li>
            <li><strong>Device Charging:</strong> Plug in devices for next day</li>
          </ul>
        </div>

        <h4>🚨 Emergency Contact Information</h4>

        <div class="emergency-contacts">
          <h5>Technical Support</h5>
          <div class="contact-info">
            <p><strong>Emergency Line:</strong> +971 4 123 4569 (24/7)</p>
            <p><strong>Regular Support:</strong> +971 4 123 4567 (Business Hours)</p>
            <p><strong>Email:</strong> support@dhyafatech.com</p>
            <p><strong>Response Time:</strong> 2-4 hours during business hours</p>
          </div>

          <h5>Management Escalation</h5>
          <div class="contact-info">
            <p><strong>Direct Manager:</strong> [Manager Name] - [Phone] - [Email]</p>
            <p><strong>Regional Manager:</strong> [Regional Manager] - [Phone] - [Email]</p>
            <p><strong>Customer Crisis:</strong> Escalate immediately for service issues</p>
          </div>

          <h5>Customer Emergency</h5>
          <div class="contact-info">
            <p><strong>Customer Service:</strong> +971 4 123 4568 (24/7)</p>
            <p><strong>Executive Escalation:</strong> For critical customer issues</p>
            <p><strong>Response Time:</strong> Immediate for business-critical issues</p>
          </div>
        </div>

        <div class="alert alert-success">
          <strong>💡 Prevention Principle:</strong> "An ounce of prevention is worth a pound of cure." Daily maintenance prevents most emergencies before they occur.
        </div>
      `,
    },
  ]

  const relatedTopics = [
    {
      title: 'دليل استكشاف الأخطاء',
      path: '/help/troubleshooting',
      icon: cilWarning,
    },
    {
      title: 'أفضل الممارسات',
      path: '/help/best-practices',
      icon: cilCenterFocus,
    },
    {
      title: 'مقاييس الأداء',
      path: '/help/performance-metrics',
      icon: cilBarChart,
    },
  ]

  const breadcrumbs = ['سؤال وجواب', 'إصلاحات سريعة']

  return (
    <HelpPageTemplate
      title="إصلاحات سريعة"
      subtitle="حلول فورية للطوارئ والقضايا العاجلة - من أعطال النظام إلى أزمات العملاء، ابحث عن المساعدة الفورية هنا"
      heroIcon={cilSpeedometer}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopics}
      difficulty="مبتدئ"
      estimatedTime="18 دقيقة"
      lastUpdated="2024"
      language="ar"
    />
  )
}

export default QuickFixes
