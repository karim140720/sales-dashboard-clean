import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBuilding,
  cilCenterFocus,
  cilCheckCircle,
  cilClock,
  cilBalanceScale,
  cilMoney,
  cilPeople,
  cilPhone,
} from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const LeadQualification = () => {
  const sections = [
    {
      title: 'Understanding Lead Qualification',
      description:
        'Why qualification matters and how it saves time while increasing conversion rates',
      type: 'text',
      content: `
        <div class="lead-qualification-intro">
          <h3>🎯 The Science of Qualification</h3>
          <p>Lead qualification is the process of determining whether a prospect is likely to become a customer. It's about investing time in the right opportunities and gracefully exiting those that aren't a good fit.</p>

          <blockquote>
            <strong>"The goal isn't to qualify everyone in—it's to qualify the right people in and everyone else out."</strong> — The art of effective qualification.
          </blockquote>

          <h4>📊 Why Qualification Matters</h4>
          <div class="qualification-benefits">
            <div class="benefit-card">
              <h5>Time Efficiency</h5>
              <p>Focus on prospects most likely to buy</p>
            </div>
            <div class="benefit-card">
              <h5>Higher Conversions</h5>
              <p>Better qualified leads convert at higher rates</p>
            </div>
            <div class="benefit-card">
              <h5>Resource Optimization</h5>
              <p>Maximize sales team productivity</p>
            </div>
            <div class="benefit-card">
              <h5>Customer Satisfaction</h5>
              <p>Help prospects who can actually benefit</p>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'The BANT Qualification Framework',
      description: 'The industry-standard method for qualifying sales opportunities',
      type: 'steps',
      items: [
        {
          title: 'Budget (B)',
          description:
            "Determine if the prospect has the financial resources to purchase your solution and if they're willing to allocate those resources.",
          image: '/src/assets/images/budget-qualification.png',
        },
        {
          title: 'Authority (A)',
          description:
            "Identify the decision-makers and understand the buying process. Confirm you're speaking with someone who can say yes.",
          image: '/src/assets/images/authority-qualification.png',
        },
        {
          title: 'Need (N)',
          description:
            "Uncover the prospect's pain points and challenges. Confirm that your solution addresses a real, recognized need.",
          image: '/src/assets/images/need-qualification.png',
        },
        {
          title: 'Timeline (T)',
          description:
            'Establish when the prospect needs a solution and their urgency level. Understand their buying timeline and decision process.',
          image: '/src/assets/images/timeline-qualification.png',
        },
      ],
    },
    {
      title: 'Advanced Qualification Techniques',
      description: 'Modern frameworks and methods for comprehensive lead assessment',
      type: 'accordion',
      items: [
        {
          title: 'The CHAMP Framework',
          content: `
            <div class="champ-framework">
              <h5>🏆 CHAMP: Modern Qualification Method</h5>
              <p>CHAMP is an updated approach to BANT that focuses more on challenges and priorities while maintaining the core elements.</p>

              <h6>C - Challenges</h6>
              <ul>
                <li><strong>What to Ask:</strong> "What challenges are you facing?" "What's not working well?"</li>
                <li><strong>Goal:</strong> Identify pain points and frustrations</li>
                <li><strong>Indicators:</strong> Specific problems they want solved</li>
                <li><strong>Red Flags:</strong> Vague or no real challenges mentioned</li>
              </ul>

              <h6>H - Authority</h6>
              <ul>
                <li><strong>What to Ask:</strong> "Who else is involved in this decision?" "What's your role in the process?"</li>
                <li><strong>Goal:</strong> Identify all decision-makers and influencers</li>
                <li><strong>Indicators:</strong> Clear understanding of buying process</li>
                <li><strong>Red Flags:</strong> Uncertainty about decision-making authority</li>
              </ul>

              <h6>A - Money</h6>
              <ul>
                <li><strong>What to Ask:</strong> "What's your budget range?" "How do you currently allocate resources?"</li>
                <li><strong>Goal:</strong> Confirm financial capability and willingness</li>
                <li><strong>Indicators:</strong> Realistic budget expectations</li>
                <li><strong>Red Flags:</strong> No budget or unrealistic expectations</li>
              </ul>

              <h6>M - Prioritization</h6>
              <ul>
                <li><strong>What to Ask:</strong> "How important is this compared to other initiatives?" "What's driving this need?"</li>
                <li><strong>Goal:</strong> Understand urgency and competitive priorities</li>
                <li><strong>Indicators:</strong> High priority with clear business impact</li>
                <li><strong>Red Flags:</strong> Low priority or no clear business driver</li>
              </ul>

              <h6>P - Plan</h6>
              <ul>
                <li><strong>What to Ask:</strong> "What's your timeline?" "What needs to happen next?"</li>
                <li><strong>Goal:</strong> Understand their buying process and timeline</li>
                <li><strong>Indicators:</strong> Realistic timeline with clear next steps</li>
                <li><strong>Red Flags:</strong> No timeline or unrealistic expectations</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 CHAMP Advantage:</strong> More collaborative and less interrogative than traditional BANT. Focuses on understanding rather than just checking boxes.
              </div>
            </div>
          `,
        },
        {
          title: 'MEDDIC Sales Qualification',
          content: `
            <div class="meddic-framework">
              <h5>🎯 MEDDIC: Enterprise Sales Qualification</h5>
              <p>MEDDIC is a comprehensive qualification methodology specifically designed for complex B2B sales cycles.</p>

              <h6>M - Metrics</h6>
              <ul>
                <li><strong>Definition:</strong> Quantifiable business outcomes the customer expects</li>
                <li><strong>Questions:</strong> "How will you measure success?" "What KPIs matter?"</li>
                <li><strong>Indicators:</strong> Clear, measurable success criteria</li>
                <li><strong>Red Flags:</strong> No clear metrics or vague expectations</li>
              </ul>

              <h6>E - Economic Buyer</h6>
              <ul>
                <li><strong>Definition:</strong> Person with budget authority who can say yes</li>
                <li><strong>Questions:</strong> "Who controls the budget?" "Who can approve this purchase?"</li>
                <li><strong>Indicators:</strong> Direct access to budget holder</li>
                <li><strong>Red Flags:</strong> No clear economic buyer identified</li>
              </ul>

              <h6>D - Decision Criteria</h6>
              <ul>
                <li><strong>Definition:</strong> Specific requirements that must be met</li>
                <li><strong>Questions:</strong> "What are your must-have requirements?" "How will you evaluate options?"</li>
                <li><strong>Indicators:</strong> Clear evaluation criteria defined</li>
                <li><strong>Red Flags:</strong> No defined decision criteria</li>
              </ul>

              <h6>D - Decision Process</h6>
              <ul>
                <li><strong>Definition:</strong> How the buying decision will be made</li>
                <li><strong>Questions:</strong> "What's your typical decision process?" "Who needs to be involved?"</li>
                <li><strong>Indicators:</strong> Clear understanding of buying process</li>
                <li><strong>Red Flags:</strong> Uncertain or complex decision process</li>
              </ul>

              <h6>I - Identify Pain</h6>
              <ul>
                <li><strong>Definition:</strong> Quantified problems that need solving</li>
                <li><strong>Questions:</strong> "What's costing you time/money?" "What happens if you don't fix this?"</li>
                <li><strong>Indicators:</strong> Clear, quantifiable pain points</li>
                <li><strong>Red Flags:</strong> No significant pain or vague problems</li>
              </ul>

              <h6>C - Champion</h6>
              <ul>
                <li><strong>Definition:</strong> Internal advocate who will push for your solution</li>
                <li><strong>Questions:</strong> "Who would benefit most from this?" "Who might advocate for this internally?"</li>
                <li><strong>Indicators:</strong> Clear internal champion identified</li>
                <li><strong>Red Flags:</strong> No internal advocates or support</li>
              </ul>

              <div class="alert alert-warning">
                <strong>⚠️ MEDDIC Complexity:</strong> Best suited for enterprise sales with longer, more complex sales cycles. May be overkill for simpler transactions.
              </div>
            </div>
          `,
        },
        {
          title: 'GPCTBA/C&I Framework',
          content: `
            <div class="gpctba-framework">
              <h5>🚀 GPCTBA/C&I: Modern Qualification Method</h5>
              <p>This comprehensive framework combines traditional qualification with modern sales insights.</p>

              <h6>G - Goals</h6>
              <ul>
                <li><strong>Current Goals:</strong> What they're trying to achieve now</li>
                <li><strong>Future Goals:</strong> Where they want to be in 6-12 months</li>
                <li><strong>Gap Analysis:</strong> Difference between current and desired state</li>
              </ul>

              <h6>P - Plans</h6>
              <ul>
                <li><strong>Current Plans:</strong> How they currently address their goals</li>
                <li><strong>Future Plans:</strong> What they plan to do to achieve goals</li>
                <li><strong>Plan Effectiveness:</strong> How well current plans are working</li>
              </ul>

              <h6>C - Challenges</h6>
              <ul>
                <li><strong>Obstacles:</strong> What's preventing goal achievement</li>
                <li><strong>Frustrations:</strong> What's causing pain or difficulty</li>
                <li><strong>Consequences:</strong> What happens if challenges aren't addressed</li>
              </ul>

              <h6>T - Timeline</h6>
              <ul>
                <li><strong>Urgency:</strong> When they need to achieve their goals</li>
                <li><strong>Triggers:</strong> Events that might accelerate timeline</li>
                <li><strong>Decision Timeline:</strong> When they need to make purchasing decisions</li>
              </ul>

              <h6>B - Budget</h6>
              <ul>
                <li><strong>Financial Resources:</strong> Available budget for solutions</li>
                <li><strong>Budget Process:</strong> How budget decisions are made</li>
                <li><strong>Investment Mindset:</strong> Willingness to invest in solutions</li>
              </ul>

              <h6>A - Authority</h6>
              <ul>
                <li><strong>Decision Makers:</strong> Who has final say in purchasing decisions</li>
                <li><strong>Buying Process:</strong> How decisions are typically made</li>
                <li><strong>Stakeholders:</strong> All parties involved in the decision</li>
              </ul>

              <h6>N - Negative Consequences</h6>
              <ul>
                <li><strong>Risks of Inaction:</strong> What happens if they don't solve the problem</li>
                <li><strong>Opportunity Cost:</strong> What they're missing by not acting</li>
                <li><strong>Business Impact:</strong> Quantified consequences of current situation</li>
              </ul>

              <h6>I - Positive Implications</h6>
              <ul>
                <li><strong>Benefits of Success:</strong> What they gain by solving the problem</li>
                <li><strong>ROI Potential:</strong> Return on investment expectations</li>
                <li><strong>Strategic Value:</strong> Long-term benefits of the solution</li>
              </ul>
            </div>
          `,
        },
      ],
    },
    {
      title: 'Qualification Questions That Work',
      description: 'Strategic questions to assess prospect fit and uncover opportunities',
      type: 'list',
      items: [
        {
          icon: cilCenterFocus,
          title: 'Need-Based Questions',
          description:
            'Questions that uncover pain points, challenges, and requirements. Focus on understanding their current situation and desired outcomes.',
        },
        {
          icon: cilMoney,
          title: 'Budget & Investment Questions',
          description:
            'Tactful ways to discuss financial aspects and confirm budget availability without being pushy or presumptuous.',
        },
        {
          icon: cilPeople,
          title: 'Authority & Decision Process Questions',
          description:
            'Understanding who makes decisions, how they make them, and what criteria they use to evaluate options.',
        },
        {
          icon: cilClock,
          title: 'Timeline & Urgency Questions',
          description:
            'Determining when they need a solution and what factors influence their buying timeline.',
        },
        {
          icon: cilBalanceScale,
          title: 'Priority & Impact Questions',
          description:
            'Assessing how important this is compared to other initiatives and the potential impact on their business.',
        },
        {
          icon: cilBuilding,
          title: 'Company & Market Questions',
          description:
            'Understanding their business context, industry challenges, and how they compare to competitors.',
        },
      ],
    },
    {
      title: 'Red Flags & Disqualification',
      description: 'When to continue investing time and when to gracefully exit',
      type: 'text',
      content: `
        <div class="disqualification-section">
          <h3>🚩 Knowing When to Walk Away</h3>
          <p>Not every prospect is a good fit. Professional salespeople know when to persist and when to redirect their efforts to better opportunities.</p>

          <h4>🔴 Clear Disqualification Signals</h4>

          <div class="red-flags">
            <h5>Budget Issues</h5>
            <ul>
              <li><strong>No Budget:</strong> They genuinely don't have money allocated</li>
              <li><strong>Wrong Budget:</strong> Their budget is completely unrealistic</li>
              <li><strong>Budget Process:</strong> No clear process for budget approval</li>
              <li><strong>Free Alternative:</strong> They can solve the problem without spending</li>
            </ul>

            <h5>Authority Issues</h5>
            <ul>
              <li><strong>Wrong Person:</strong> You're not speaking to a decision-maker</li>
              <li><strong>Complex Process:</strong> Too many people involved with conflicting interests</li>
              <li><strong>No Influence:</strong> The contact has no ability to influence the decision</li>
              <li><strong>Stalled Process:</strong> Decision process is unclear or nonexistent</li>
            </ul>

            <h5>Need Issues</h5>
            <ul>
              <li><strong>No Pain:</strong> They don't have a significant problem to solve</li>
              <li><strong>Wrong Problem:</strong> Their problem isn't something you can solve</li>
              <li><strong>Low Priority:</strong> The issue isn't important enough to address</li>
              <li><strong>Content with Status Quo:</strong> They're happy with current situation</li>
            </ul>

            <h5>Timeline Issues</h5>
            <ul>
              <li><strong>No Timeline:</strong> They have no specific timeframe for action</li>
              <li><strong>Too Long:</strong> Timeline extends beyond your sales cycle</li>
              <li><strong>External Dependencies:</strong> Waiting for events outside their control</li>
              <li><strong>Seasonal Factors:</strong> Timing conflicts with business cycles</li>
            </ul>
          </div>

          <h4>✅ When to Persist</h4>

          <div class="green-lights">
            <h5>Continue When You See</h5>
            <ul>
              <li><strong>Genuine Interest:</strong> They ask detailed questions about your solution</li>
              <li><strong>Clear Pain Points:</strong> They express specific challenges and frustrations</li>
              <li><strong>Budget Discussion:</strong> They engage in budget conversations positively</li>
              <li><strong>Next Steps:</strong> They suggest or agree to specific follow-up actions</li>
              <li><strong>Internal Advocacy:</strong> They mention involving others in the decision</li>
              <li><strong>ROI Focus:</strong> They ask about return on investment and outcomes</li>
            </ul>
          </div>
        </div>
      `,
    },
    {
      title: 'Qualification in Practice',
      description: 'Real-world scenarios and role-playing exercises',
      type: 'steps',
      items: [
        {
          title: 'Initial Phone Screening',
          description:
            "Quick qualification during first contact to determine if it's worth investing more time.",
          image: '/src/assets/images/phone-screening.png',
        },
        {
          title: 'Discovery Meeting Qualification',
          description: 'Deep dive qualification during face-to-face or detailed phone meetings.',
          image: '/src/assets/images/discovery-qualification.png',
        },
        {
          title: 'Proposal Stage Qualification',
          description:
            'Final qualification before presenting formal proposals to ensure alignment.',
          image: '/src/assets/images/proposal-qualification.png',
        },
        {
          title: 'Nurturing Unqualified Leads',
          description:
            "How to maintain relationships with prospects who aren't ready now but might be in the future.",
          image: '/src/assets/images/lead-nurturing.png',
        },
      ],
    },
    {
      title: 'Lead Scoring & Prioritization',
      description: 'Systematic methods for ranking and prioritizing qualified leads',
      type: 'accordion',
      items: [
        {
          title: 'The Lead Scoring System',
          content: `
            <div class="lead-scoring">
              <h5>📊 What is Lead Scoring?</h5>
              <p>Lead scoring assigns numerical values to prospects based on their qualification criteria and behavior, helping sales teams prioritize their efforts.</p>

              <h6>Scoring Criteria</h6>
              <table class="table table-striped">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Criteria</th>
                    <th>Points</th>
                    <th>Explanation</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Demographics</strong></td>
                    <td>Company size, industry, job title</td>
                    <td>0-25</td>
                    <td>Fit with ideal customer profile</td>
                  </tr>
                  <tr>
                    <td><strong>Budget</strong></td>
                    <td>Budget availability and size</td>
                    <td>0-25</td>
                    <td>Financial capability and willingness</td>
                  </tr>
                  <tr>
                    <td><strong>Authority</strong></td>
                    <td>Decision-making power</td>
                    <td>0-20</td>
                    <td>Ability to influence or make decisions</td>
                  </tr>
                  <tr>
                    <td><strong>Need</strong></td>
                    <td>Pain points and urgency</td>
                    <td>0-20</td>
                    <td>Problem severity and solution fit</td>
                  </tr>
                  <tr>
                    <td><strong>Timeline</strong></td>
                    <td>Buying timeline</td>
                    <td>0-10</td>
                    <td>Urgency and decision timeframe</td>
                  </tr>
                  <tr>
                    <td><strong>Engagement</strong></td>
                    <td>Response time, questions asked</td>
                    <td>0-10</td>
                    <td>Level of interest and engagement</td>
                  </tr>
                </tbody>
              </table>

              <h6>🎯 Score Interpretation</h6>
              <ul>
                <li><strong>80-100:</strong> Hot lead - immediate follow-up required</li>
                <li><strong>60-79:</strong> Warm lead - schedule follow-up within 1 week</li>
                <li><strong>40-59:</strong> Cool lead - nurture over time</li>
                <li><strong>0-39:</strong> Disqualify or move to long-term nurturing</li>
              </ul>

              <h6>⚙️ Implementing Lead Scoring</h6>
              <ol>
                <li><strong>Define Criteria:</strong> Based on your ideal customer profile</li>
                <li><strong>Assign Points:</strong> Weight based on importance to your business</li>
                <li><strong>Test & Refine:</strong> Monitor results and adjust scoring</li>
                <li><strong>Automate:</strong> Use CRM to automatically score leads</li>
                <li><strong>Review Regularly:</strong> Update criteria as business needs change</li>
              </ol>
            </div>
          `,
        },
        {
          title: 'Behavioral Lead Scoring',
          content: `
            <div class="behavioral-scoring">
              <h5>👀 Tracking Prospect Behavior</h5>
              <p>Behavioral scoring adds points based on how prospects interact with your content and communications.</p>

              <h6>📧 Email Engagement</h6>
              <ul>
                <li><strong>Opens:</strong> +5 points (shows interest)</li>
                <li><strong>Clicks:</strong> +10 points (active engagement)</li>
                <li><strong>Replies:</strong> +15 points (high engagement)</li>
                <li><strong>Unsubscribes:</strong> -10 points (negative signal)</li>
              </ul>

              <h6>🌐 Website Activity</h6>
              <ul>
                <li><strong>Page Views:</strong> +2 points per relevant page</li>
                <li><strong>Time on Site:</strong> +5 points for >2 minutes</li>
                <li><strong>Downloads:</strong> +15 points for resources</li>
                <li><strong>Form Submissions:</strong> +20 points for contact forms</li>
              </ul>

              <h6>📞 Phone & Meeting Behavior</h6>
              <ul>
                <li><strong>Call Attendance:</strong> +20 points for scheduled calls</li>
                <li><strong>Questions Asked:</strong> +10 points for detailed questions</li>
                <li><strong>Meeting Requests:</strong> +25 points for follow-up meetings</li>
                <li><strong>Referrals:</strong> +30 points for providing referrals</li>
              </ul>

              <h6>📱 Social Media Engagement</h6>
              <ul>
                <li><strong>Follows:</strong> +5 points for following company</li>
                <li><strong>Likes/Shares:</strong> +10 points for content engagement</li>
                <li><strong>Comments:</strong> +15 points for meaningful interaction</li>
                <li><strong>Direct Messages:</strong> +20 points for initiating contact</li>
              </ul>

              <div class="alert alert-info">
                <strong>💡 Behavioral Insight:</strong> Actions speak louder than words. A prospect who engages frequently is often more qualified than one who just says they're interested.
              </div>
            </div>
          `,
        },
      ],
    },
    {
      title: 'Common Qualification Mistakes',
      description: 'Pitfalls to avoid and how to overcome them',
      type: 'warning',
      content: `
        <h4>❌ Critical Qualification Errors</h4>

        <div class="qualification-mistakes">
          <h5>Assuming Interest Equals Qualification</h5>
          <ul>
            <li><strong>Problem:</strong> Mistaking politeness or curiosity for genuine buying intent</li>
            <li><strong>Reality:</strong> Many prospects are just gathering information</li>
            <li><strong>Solution:</strong> Always verify interest with specific questions</li>
            <li><strong>Impact:</strong> Wasting time on prospects who will never buy</li>
          </ul>

          <h5>Being Afraid to Ask Tough Questions</h5>
          <ul>
            <li><strong>Problem:</strong> Avoiding budget or timeline discussions to prevent confrontation</li>
            <li><strong>Reality:</strong> These conversations are necessary for qualification</li>
            <li><strong>Solution:</strong> Ask direct questions professionally and confidently</li>
            <li><strong>Impact:</strong> Missing critical qualification information</li>
          </ul>

          <h5>Over-Qualifying</h5>
          <ul>
            <li><strong>Problem:</strong> Being too rigid with qualification criteria</li>
            <li><strong>Reality:</strong> Some great customers don't fit the perfect profile</li>
            <li><strong>Solution:</strong> Use qualification as a guide, not a rigid rule</li>
            <li><strong>Impact:</strong> Missing good opportunities</li>
          </ul>

          <h5>Under-Qualifying</h5>
          <ul>
            <li><strong>Problem:</strong> Moving forward with clearly unqualified prospects</li>
            <li><strong>Reality:</strong> Hope is not a qualification strategy</li>
            <li><strong>Solution:</strong> Be honest about fit and redirect when appropriate</li>
            <li><strong>Impact:</strong> Wasting time and resources on bad opportunities</li>
          </ul>

          <h5>Ignoring Red Flags</h5>
          <ul>
            <li><strong>Problem:</strong> Continuing with prospects despite clear disqualification signals</li>
            <li><strong>Reality:</strong> Some prospects will never buy regardless of effort</li>
            <li><strong>Solution:</strong> Know when to cut losses and move on</li>
            <li><strong>Impact:</strong> Opportunity cost of missing better prospects</li>
          </ul>
        </div>

        <h4>✅ Professional Qualification Practices</h4>

        <div class="best-practices">
          <h5>Always Do This</h5>
          <ul>
            <li><strong>Ask Open-Ended Questions:</strong> Encourage detailed responses</li>
            <li><strong>Listen More Than You Talk:</strong> Let them reveal their needs</li>
            <li><strong>Verify Information:</strong> Confirm understanding with paraphrasing</li>
            <li><strong>Document Everything:</strong> Record qualification data in CRM</li>
            <li><strong>Be Honest About Fit:</strong> Don't oversell capabilities</li>
            <li><strong>Follow Up Appropriately:</strong> Maintain contact based on qualification level</li>
          </ul>

          <h5>Questions to Always Ask</h5>
          <ul>
            <li>"What are you trying to achieve?" (Goals)</li>
            <li>"What's not working well?" (Pain points)</li>
            <li>"Who else is involved in this decision?" (Authority)</li>
            <li>"When do you need to have this resolved?" (Timeline)</li>
            <li>"What's your budget range for this type of solution?" (Budget)</li>
          </ul>
        </div>

        <div class="alert alert-success">
          <strong>💡 Key Insight:</strong> Qualification is a continuous process, not a one-time event. Re-qualify prospects as you learn more about their situation and needs.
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
      title: 'Customer Psychology',
      path: '/help/customer-psychology',
      icon: cilPeople,
    },
    {
      title: 'Call Structure & Flow',
      path: '/help/call-structure',
      icon: cilPhone,
    },
  ]

  const breadcrumbs = ['تدريب المبيعات الهاتفية', 'التأهيل']

  const relatedTopicsAr = [
    {
      title: 'أساسيات المبيعات',
      path: '/help/sales-fundamentals',
      icon: cilCheckCircle,
    },
    {
      title: 'سيكولوجية العميل',
      path: '/help/customer-psychology',
      icon: cilPeople,
    },
    {
      title: 'بنية وتدفق المكالمة',
      path: '/help/call-structure',
      icon: cilPhone,
    },
  ]

  return (
    <HelpPageTemplate
      title="عملية تأهيل العملاء المحتملين"
      subtitle="أتقن فن تأهيل العملاء المحتملين - تعلم الأطر المثبتة لتحديد العملاء عاليي الجودة وتركيز جهودك بفعالية"
      heroIcon={cilCheckCircle}
      sections={sections}
      breadcrumbs={breadcrumbs}
      relatedTopics={relatedTopicsAr}
      difficulty="متقدم"
      estimatedTime="30 دقيقة"
      lastUpdated="2024"
      language="ar"
    />
  )
}

export default LeadQualification
