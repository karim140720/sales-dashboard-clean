import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBarChart,
  cilCalculator,
  cilCenterFocus,
  cilChartLine,
  cilPeople,
  cilSpeedometer,
  cilTask,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const RoleResponsibilities = () => {
  const sections = [
    {
      title: 'Sales Management Hierarchy',
      description:
        'Understanding the different roles and their responsibilities in sales management',
      type: 'text',
      content: `
        <div class="management-hierarchy">
          <h3>👥 Sales Organization Structure</h3>
          <p>Effective sales management requires clear roles, responsibilities, and reporting relationships. Understanding where you fit in the organization helps you contribute more effectively and advance your career.</p>

          <blockquote>
            <strong>"Clear roles lead to clear results."</strong> — The foundation of organizational success.
          </blockquote>

          <h4>📊 Sales Management Levels</h4>
          <div class="hierarchy-levels">
            <div class="level-card executive">
              <h5>🏢 Executive Leadership</h5>
              <p>VP Sales, Sales Director, Chief Revenue Officer</p>
              <p>Strategic direction, resource allocation, market expansion</p>
            </div>
            <div class="level-card management">
              <h5>📈 Senior Management</h5>
              <p>Regional Managers, Sales Managers, Team Leaders</p>
              <p>Team oversight, performance management, quota achievement</p>
            </div>
            <div class="level-card frontline">
              <h5>🎯 Frontline Sales</h5>
              <p>Field Representatives, Account Executives, Sales Consultants</p>
              <p>Customer engagement, opportunity development, deal closure</p>
            </div>
            <div class="level-card support">
              <h5>⚙️ Sales Support</h5>
              <p>Sales Operations, Customer Success, Technical Support</p>
              <p>Enablement, implementation, customer satisfaction</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'Field Sales Representative Role',
      description: 'Primary responsibilities and expectations for frontline sales professionals',
      type: 'steps',
      items: [
        {
          title: 'Customer Relationship Management',
          description:
            'Building and maintaining strong relationships with customers through regular visits, needs assessment, and solution presentation.',
        },
        {
          title: 'Territory Management',
          description:
            'Effectively managing assigned geographic areas, planning optimal routes, and maximizing coverage of potential customers.',
        },
        {
          title: 'Sales Process Execution',
          description:
            'Following the complete sales process from prospecting to closing, including lead qualification and objection handling.',
        },
        {
          title: 'Data & Documentation',
          description:
            'Maintaining accurate customer records, logging activities, and providing timely reports on sales activities and results.',
        },
      ],
    },
    {
      title: 'Sales Manager Responsibilities',
      description: 'Leadership role requirements and management expectations',
      type: 'accordion',
      items: [
        {
          title: 'Team Leadership & Development',
          content: `
            <div class="team-leadership">
              <h5>👥 Leading Sales Teams</h5>
              <p>Sales managers are responsible for developing their team members and creating a high-performance sales culture.</p>

              <h6>📋 Core Leadership Responsibilities</h6>
              <ul>
                <li><strong>Recruitment:</strong> Identifying and hiring top sales talent</li>
                <li><strong>Onboarding:</strong> Training new hires on processes and systems</li>
                <li><strong>Coaching:</strong> Providing ongoing feedback and skill development</li>
                <li><strong>Motivation:</strong> Creating incentives and maintaining morale</li>
                <li><strong>Performance Management:</strong> Setting goals and monitoring progress</li>
              </ul>

              <h6>🎯 Team Development Activities</h6>
              <div class="development-activities">
                <div class="activity-item">
                  <h6>Daily Stand-ups</h6>
                  <p>Quick team meetings to review progress and address issues</p>
                  <p><strong>Duration:</strong> 15 minutes | <strong>Frequency:</strong> Daily</p>
                </div>
                <div class="activity-item">
                  <h6>One-on-One Coaching</h6>
                  <p>Individual sessions to discuss performance and development</p>
                  <p><strong>Duration:</strong> 30-60 minutes | <strong>Frequency:</strong> Weekly</p>
                </div>
                <div class="activity-item">
                  <h6>Role-Playing Sessions</h6>
                  <p>Practice sales scenarios and objection handling</p>
                  <p><strong>Duration:</strong> 1-2 hours | <strong>Frequency:</strong> Bi-weekly</p>
                </div>
                <div class="activity-item">
                  <h6>Performance Reviews</h6>
                  <p>Formal evaluation and goal setting discussions</p>
                  <p><strong>Duration:</strong> 1 hour | <strong>Frequency:</strong> Quarterly</p>
                </div>
              </div>

              <h6>💼 Management Best Practices</h6>
              <ul>
                <li><strong>Lead by Example:</strong> Demonstrate the behaviors you expect</li>
                <li><strong>Provide Resources:</strong> Ensure team has tools and training needed</li>
                <li><strong>Celebrate Success:</strong> Recognize achievements publicly</li>
                <li><strong>Address Issues:</strong> Deal with problems promptly and fairly</li>
                <li><strong>Encourage Growth:</strong> Support professional development</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 Leadership Impact:</strong> Great sales managers can increase team performance by 20-50% through effective coaching and leadership.
              </div>
            </div>
          `,
        },
        {
          title: 'Performance Management & Analytics',
          content: `
            <div class="performance-management">
              <h5>📊 Driving Results Through Metrics</h5>
              <p>Sales managers must balance individual coaching with team performance management and strategic planning.</p>

              <h6>🎯 Key Performance Areas</h6>

              <h6>Team Performance Monitoring</h6>
              <ul>
                <li><strong>Quota Achievement:</strong> Track progress toward sales targets</li>
                <li><strong>Activity Metrics:</strong> Monitor call volume, visits, and engagement</li>
                <li><strong>Conversion Rates:</strong> Measure effectiveness of sales process</li>
                <li><strong>Pipeline Health:</strong> Ensure sufficient opportunities in development</li>
                <li><strong>Customer Satisfaction:</strong> Track customer feedback and retention</li>
              </ul>

              <h6>📈 Strategic Planning</h6>
              <ul>
                <li><strong>Territory Planning:</strong> Optimize coverage and resource allocation</li>
                <li><strong>Goal Setting:</strong> Establish realistic but challenging targets</li>
                <li><strong>Resource Management:</strong> Allocate team members and tools effectively</li>
                <li><strong>Market Analysis:</strong> Monitor competitive landscape and opportunities</li>
                <li><strong>Risk Management:</strong> Identify and mitigate potential issues</li>
              </ul>

              <h6>🔧 Process Management</h6>
              <ul>
                <li><strong>Sales Process:</strong> Ensure consistent execution of sales methodology</li>
                <li><strong>Customer Journey:</strong> Optimize the buying experience</li>
                <li><strong>Technology Utilization:</strong> Maximize use of sales tools and systems</li>
                <li><strong>Compliance:</strong> Ensure adherence to company policies and regulations</li>
              </ul>

              <h6>📋 Management Reporting</h6>
              <ul>
                <li><strong>Weekly Updates:</strong> Progress toward monthly and quarterly goals</li>
                <li><strong>Monthly Reviews:</strong> Detailed analysis of team performance</li>
                <li><strong>Quarterly Planning:</strong> Strategy and resource allocation</li>
                <li><strong>Annual Planning:</strong> Long-term strategy and budgeting</li>
              </ul>

              <div class="alert alert-warning">
                <strong>⚠️ Management Balance:</strong> Spend 60% of time on coaching, 25% on strategy, and 15% on administration for optimal results.
              </div>
            </div>
          `,
        },
        {
          title: 'Cross-Functional Coordination',
          content: `
            <div class="cross-functional-coordination">
              <h5>🤝 Working Across Departments</h5>
              <p>Sales managers must collaborate effectively with other departments to ensure smooth operations and customer satisfaction.</p>

              <h6>🏢 Key Relationships</h6>

              <h6>Marketing Department</h6>
              <ul>
                <li><strong>Lead Generation:</strong> Coordinate on lead quality and quantity</li>
                <li><strong>Messaging Alignment:</strong> Ensure consistent value propositions</li>
                <li><strong>Campaign Feedback:</strong> Provide insights on marketing effectiveness</li>
                <li><strong>Content Collaboration:</strong> Share customer insights for content creation</li>
              </ul>

              <h6>Operations Team</h6>
              <ul>
                <li><strong>Implementation:</strong> Coordinate product/service delivery</li>
                <li><strong>Customer Handoff:</strong> Ensure smooth transition to operations</li>
                <li><strong>Issue Resolution:</strong> Collaborate on customer problems</li>
                <li><strong>Process Improvement:</strong> Share insights for operational efficiency</li>
              </ul>

              <h6>Customer Success</h6>
              <ul>
                <li><strong>Onboarding:</strong> Coordinate new customer setup</li>
                <li><strong>Expansion Opportunities:</strong> Identify upsell and cross-sell potential</li>
                <li><strong>Retention Support:</strong> Provide sales context for at-risk customers</li>
                <li><strong>Feedback Loop:</strong> Share customer satisfaction data</li>
              </ul>

              <h6>Finance & Administration</h6>
              <ul>
                <li><strong>Budget Management:</strong> Track expenses and resource allocation</li>
                <li><strong>Compensation:</strong> Manage commissions and incentive programs</li>
                <li><strong>Compliance:</strong> Ensure adherence to financial policies</li>
                <li><strong>Reporting:</strong> Provide accurate sales and expense data</li>
              </ul>

              <h6>IT & Technology</h6>
              <ul>
                <li><strong>System Utilization:</strong> Maximize use of sales technology</li>
                <li><strong>Training:</strong> Ensure team proficiency with tools</li>
                <li><strong>Issue Resolution:</strong> Coordinate technical support</li>
                <li><strong>Feature Requests:</strong> Provide input on system improvements</li>
              </ul>

              <div class="alert alert-success">
                <strong>💡 Coordination Tip:</strong> Regular cross-functional meetings and clear communication protocols prevent silos and improve overall performance.
              </div>
            </div>
          `,
        },
      ],
    },
    {
      title: 'Sales Operations Role',
      description: 'The critical support function that enables sales team success',
      type: 'list',
      items: [
        {
          icon: cilSpeedometer,
          title: 'Process Design & Optimization',
          description:
            'Creating and maintaining efficient sales processes, workflows, and standard operating procedures that maximize team productivity.',
        },
        {
          icon: cilChartLine,
          title: 'Sales Analytics & Reporting',
          description:
            'Developing comprehensive reporting systems, analyzing sales data, and providing insights that drive strategic decisions.',
        },
        {
          icon: cilTask,
          title: 'Technology Management',
          description:
            'Managing sales technology stack, ensuring proper utilization, and coordinating with IT for system improvements and integrations.',
        },
        {
          icon: cilPeople,
          title: 'Enablement & Training',
          description:
            'Developing training programs, creating sales collateral, and ensuring the team has the knowledge and tools needed for success.',
        },
        {
          icon: cilCalculator,
          title: 'Performance Analysis',
          description:
            'Monitoring key metrics, identifying trends, and providing actionable insights to improve sales effectiveness and efficiency.',
        },
        {
          icon: cilCenterFocus,
          title: 'Strategy Support',
          description:
            'Supporting strategic planning, territory design, quota setting, and providing data-driven recommendations for sales optimization.',
        },
      ],
    },
    {
      title: 'Customer Success Manager Role',
      description: 'Ensuring customer satisfaction and long-term relationship management',
      type: 'text',
      content: `
        <div class="customer-success-role">
          <h3>🎉 The Customer Success Mission</h3>
          <p>Customer Success Managers are responsible for ensuring customers achieve their desired outcomes and realize the full value of their investment.</p>

          <h4>📋 Core Responsibilities</h4>

          <div class="cs-responsibilities">
            <h5>Customer Onboarding</h5>
            <ul>
              <li><strong>Implementation Planning:</strong> Coordinate setup and training</li>
              <li><strong>Success Criteria:</strong> Define and track success metrics</li>
              <li><strong>Training Coordination:</strong> Ensure users are proficient</li>
              <li><strong>Early Issue Resolution:</strong> Address problems during initial period</li>
            </ul>

            <h5>Ongoing Relationship Management</h5>
            <ul>
              <li><strong>Regular Check-ins:</strong> Scheduled health and satisfaction reviews</li>
              <li><strong>Usage Monitoring:</strong> Track system utilization and engagement</li>
              <li><strong>Best Practices Sharing:</strong> Provide ongoing education and tips</li>
              <li><strong>Expansion Opportunities:</strong> Identify upsell and cross-sell potential</li>
            </ul>

            <h5>Issue Resolution & Support</h5>
            <ul>
              <li><strong>Problem Identification:</strong> Proactively identify potential issues</li>
              <li><strong>Coordination:</strong> Work with technical teams for resolution</li>
              <li><strong>Communication:</strong> Keep customers informed of progress</li>
              <li><strong>Root Cause Analysis:</strong> Prevent future occurrences</li>
            </ul>

            <h5>Retention & Growth</h5>
            <ul>
              <li><strong>Satisfaction Monitoring:</strong> Track NPS and satisfaction metrics</li>
              <li><strong>Renewal Management:</strong> Lead contract renewal discussions</li>
              <li><strong>Expansion Planning:</strong> Identify growth opportunities</li>
              <li><strong>Advocacy Development:</strong> Turn customers into advocates</li>
            </ul>
          </div>

          <h4>🎯 Success Metrics</h4>

          <div class="cs-metrics">
            <h5>Key Performance Indicators</h5>

            <table class="table table-striped">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Description</th>
                  <th>Target</th>
                  <th>Impact</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Customer Satisfaction (CSAT)</strong></td>
                  <td>Customer satisfaction with service</td>
                  <td>4.5/5 or 90%</td>
                  <td>Retention indicator</td>
                </tr>
                <tr>
                  <td><strong>Net Promoter Score (NPS)</strong></td>
                  <td>Likelihood to recommend</td>
                  <td>50+ score</td>
                  <td>Growth predictor</td>
                </tr>
                <tr>
                  <td><strong>Customer Lifetime Value (CLV)</strong></td>
                  <td>Total customer value over time</td>
                  <td>Increase 20% YoY</td>
                  <td>Revenue growth</td>
                </tr>
                <tr>
                  <td><strong>Churn Rate</strong></td>
                  <td>Percentage of customers lost</td>
                  <td>Below 5% annually</td>
                  <td>Retention success</td>
                </tr>
                <tr>
                  <td><strong>Expansion Revenue</strong></td>
                  <td>Revenue from existing customers</td>
                  <td>30% of total revenue</td>
                  <td>Growth from base</td>
                </tr>
                <tr>
                  <td><strong>Time to Value</strong></td>
                  <td>Time for customers to see benefits</td>
                  <td>Under 30 days</td>
                  <td>Onboarding success</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      `,
    },
    {
      title: 'Role-Specific KPIs & Metrics',
      description: 'Performance indicators for different sales roles and how they are measured',
      type: 'steps',
      items: [
        {
          title: 'Field Sales Representative KPIs',
          description:
            'Key metrics that measure individual sales performance and territory management effectiveness.',
          image: '/src/assets/images/field-sales-kpis.png',
        },
        {
          title: 'Sales Manager KPIs',
          description:
            'Team performance metrics, leadership effectiveness, and strategic planning indicators.',
          image: '/src/assets/images/sales-manager-kpis.png',
        },
        {
          title: 'Sales Operations KPIs',
          description:
            'Process efficiency, technology utilization, and enablement effectiveness metrics.',
          image: '/src/assets/images/sales-ops-kpis.png',
        },
        {
          title: 'Customer Success KPIs',
          description:
            'Customer satisfaction, retention, and growth metrics that measure relationship management success.',
          image: '/src/assets/images/customer-success-kpis.png',
        },
      ],
    },
    {
      title: 'Career Development Paths',
      description: 'How to advance your career in sales management and leadership',
      type: 'warning',
      content: `
        <h4>🚀 Sales Career Progression</h4>

        <div class="career-progression">
          <h5>Individual Contributor Path</h5>
          <div class="career-path">
            <div class="position-item">
              <h6>Junior Sales Representative</h6>
              <p>Entry-level sales role focusing on learning and basic selling skills</p>
              <p><strong>Requirements:</strong> Basic sales training, product knowledge</p>
              <p><strong>Timeline:</strong> 6-12 months in role</p>
            </div>
            <div class="position-item">
              <h6>Senior Sales Representative</h6>
              <p>Experienced seller with consistent performance and mentoring responsibilities</p>
              <p><strong>Requirements:</strong> Quota achievement, process expertise</p>
              <p><strong>Timeline:</strong> 1-2 years as representative</p>
            </div>
            <div class="position-item">
              <h6>Lead Sales Representative</h6>
              <p>Top performer who mentors others and handles complex opportunities</p>
              <p><strong>Requirements:</strong> Consistent overachievement, leadership potential</p>
              <p><strong>Timeline:</strong> 2-3 years proven performance</p>
            </div>
          </div>

          <h5>Management Path</h5>
          <div class="career-path">
            <div class="position-item">
              <h6>Team Leader</h6>
              <p>First management role leading small team of 3-5 representatives</p>
              <p><strong>Requirements:</strong> Leadership skills, coaching ability</p>
              <p><strong>Timeline:</strong> 1-2 years as senior representative</p>
            </div>
            <div class="position-item">
              <h6>Sales Manager</h6>
              <p>Managing larger team of 8-15 representatives with full P&L responsibility</p>
              <p><strong>Requirements:</strong> Team leadership, strategic planning</p>
              <p><strong>Timeline:</strong> 2-3 years as team leader</p>
            </div>
            <div class="position-item">
              <h6>Senior Sales Manager</h6>
              <p>Overseeing multiple teams and regions with strategic responsibilities</p>
              <p><strong>Requirements:</strong> Cross-functional leadership, business strategy</p>
              <p><strong>Timeline:</strong> 3-5 years as sales manager</p>
            </div>
            <div class="position-item">
              <h6>Director of Sales</h6>
              <p>Executive leadership role with organization-wide sales responsibility</p>
              <p><strong>Requirements:</strong> Executive presence, strategic vision</p>
              <p><strong>Timeline:</strong> 5+ years in management</p>
            </div>
          </div>

          <h5>Specialized Roles</h5>
          <div class="specialized-roles">
            <div class="role-item">
              <h6>Sales Operations</h6>
              <p>Process optimization, analytics, and sales enablement</p>
              <p><strong>Skills:</strong> Data analysis, process design, technology</p>
            </div>
            <div class="role-item">
              <h6>Customer Success</h6>
              <p>Customer relationship management and retention</p>
              <p><strong>Skills:</strong> Relationship building, account management</p>
            </div>
            <div class="role-item">
              <h6>Sales Training</h6>
              <p>Developing and delivering sales education programs</p>
              <p><strong>Skills:</strong> Training design, coaching, communication</p>
            </div>
            <div class="role-item">
              <h6>Business Development</h6>
              <p>Strategic account management and market expansion</p>
              <p><strong>Skills:</strong> Strategic thinking, negotiation, market analysis</p>
            </div>
          </div>
        </div>

        <h4>📚 Career Development Resources</h4>

        <div class="development-resources">
          <h5>Training & Education</h5>
          <ul>
            <li><strong>Sales Management Courses:</strong> Formal education in sales leadership</li>
            <li><strong>Leadership Development:</strong> Management and leadership training</li>
            <li><strong>Industry Certifications:</strong> Professional sales and management credentials</li>
            <li><strong>Mentorship Programs:</strong> Guidance from experienced leaders</li>
          </ul>

          <h5>Performance Requirements</h5>
          <ul>
            <li><strong>Consistent Achievement:</strong> Meeting or exceeding targets</li>
            <li><strong>Leadership Skills:</strong> Demonstrated ability to lead and develop others</li>
            <li><strong>Strategic Thinking:</strong> Understanding business impact of decisions</li>
            <li><strong>Communication:</strong> Clear and effective internal and external communication</li>
          </ul>

          <h5>Experience Building</h5>
          <ul>
            <li><strong>Cross-Functional Projects:</strong> Work on initiatives outside core role</li>
            <li><strong>Mentoring:</strong> Develop and coach junior team members</li>
            <li><strong>Process Improvement:</strong> Identify and implement improvements</li>
            <li><strong>Customer Escalations:</strong> Handle complex customer situations</li>
          </ul>
        </div>

        <div class="alert alert-success">
          <strong>💡 Career Advice:</strong> Focus on developing leadership skills early in your career. Technical sales skills are important, but the ability to lead and develop others is what drives advancement to management roles.
        </div>
      `,
    },
  ]

  const relatedTopics = [
    {
      title: 'المهام والأنشطة الرئيسية',
      path: '/help/key-tasks',
      icon: cilTask,
    },
    {
      title: 'مقاييس الأداء',
      path: '/help/performance-metrics',
      icon: cilBarChart,
    },
    {
      title: 'أفضل الممارسات',
      path: '/help/best-practices',
      icon: cilCenterFocus,
    },
  ]

  const breadcrumbs = ['الإدارة', 'الأدوار']

  return (
    <HelpPageTemplate
      title="الدور والمسؤوليات"
      subtitle="نظرة شاملة على أدوار إدارة المبيعات - من المندوبين الميدانيين إلى القيادة التنفيذية، فهم المسؤوليات ومسارات المهنة"
      heroIcon={cilPeople}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopics}
      difficulty="متوسط"
      estimatedTime="24 دقيقة"
      lastUpdated="2024"
      language="ar"
    />
  )
}

export default RoleResponsibilities
