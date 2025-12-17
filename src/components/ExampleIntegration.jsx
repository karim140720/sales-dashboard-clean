/**
 * EXAMPLE: Real-World Integration
 * Complete working example of ValidationAgent in a React dashboard
 * 
 * Copy & adapt this code into your project
 */

import React, { useState, useEffect } from 'react';
import { useValidationAgent, useRealtimeValidation } from '../hooks/useValidationAgent';

/**
 * EXAMPLE 1: Agent Performance Dashboard
 * Shows all metrics and insights for a single agent's visits
 */
export function AgentPerformanceDashboard({ 
  visits = [], 
  selectedAgent = 'agent@company.com',
  dateRange = null 
}) {
  const { 
    validateAndAnalyze, 
    isAnalyzing, 
    lastError,
    getInsightsForUI,
    getSummaryMetrics,
    exportAsJSON,
    exportAsCSV
  } = useValidationAgent();

  const [analysis, setAnalysis] = useState(null);
  const [insights, setInsights] = useState([]);
  const [metrics, setMetrics] = useState(null);

  // Run analysis when agent or date changes
  useEffect(() => {
    if (selectedAgent && visits.length > 0) {
      handleAnalyze();
    }
  }, [selectedAgent, dateRange]);

  const handleAnalyze = async () => {
    try {
      const result = await validateAndAnalyze(
        visits,
        selectedAgent,
        dateRange
      );

      setAnalysis(result);
      setInsights(getInsightsForUI(result));
      setMetrics(getSummaryMetrics(result));
    } catch (error) {
      console.error('Analysis failed:', error);
    }
  };

  if (isAnalyzing) {
    return (
      <div className="dashboard-loading">
        <div className="spinner" />
        <p>Analyzing visits...</p>
      </div>
    );
  }

  if (lastError) {
    return (
      <div className="dashboard-error">
        <h3>Analysis Error</h3>
        <p>{lastError.message}</p>
        <button onClick={handleAnalyze}>Retry</button>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="dashboard-empty">
        <p>Select an agent and date range to analyze visits</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* HEADER */}
      <div className="dashboard-header">
        <div className="agent-info">
          <h1>{selectedAgent}</h1>
          <p className="date-range">
            {dateRange ? `${dateRange.start} to ${dateRange.end}` : 'All dates'}
          </p>
        </div>

        <div className="dashboard-actions">
          <button 
            onClick={() => exportAsJSON(analysis)}
            className="btn-secondary"
          >
            📥 Export JSON
          </button>
          <button 
            onClick={() => exportAsCSV(analysis)}
            className="btn-secondary"
          >
            📥 Export CSV
          </button>
          <button 
            onClick={handleAnalyze}
            className="btn-primary"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* SEVERITY SUMMARY */}
      <div className="severity-summary">
        <SeverityBuckets buckets={metrics.severityBuckets} />
      </div>

      {/* KEY METRICS */}
      <div className="metrics-grid">
        <MetricCard 
          label="Total Visits" 
          value={metrics.totalVisits}
          icon="📊"
        />
        <MetricCard 
          label="Geographic Zones" 
          value={metrics.clusters}
          icon="📍"
        />
        <MetricCard 
          label="Route Efficiency" 
          value={metrics.routeEfficiency}
          icon="🛣️"
          type="percentage"
        />
        <MetricCard 
          label="Wasted Time" 
          value={`${metrics.wastedTime} min`}
          icon="⏰"
        />
        <MetricCard 
          label="Decision Makers" 
          value={metrics.decisionMakers}
          icon="👤"
          type="percentage"
        />
        <MetricCard 
          label="Quote Requests" 
          value={metrics.quoteRate}
          icon="💬"
          type="percentage"
        />
        <MetricCard 
          label="Best Time" 
          value={metrics.bestTime || 'N/A'}
          icon="🕐"
        />
        <MetricCard 
          label="Total Insights" 
          value={insights.length}
          icon="💡"
        />
      </div>

      {/* MAIN INSIGHTS */}
      <div className="insights-section">
        <h2>Key Insights</h2>
        
        {insights.length === 0 ? (
          <p className="no-insights">No insights generated for this period</p>
        ) : (
          <div className="insights-list">
            {insights.map((insight, index) => (
              <InsightCard 
                key={insight.id}
                insight={insight}
                rank={index + 1}
              />
            ))}
          </div>
        )}
      </div>

      {/* DETAILED ANALYSIS TABS */}
      <div className="detailed-analysis">
        <AnalysisTabs analysis={analysis.analysis} />
      </div>
    </div>
  );
}

/**
 * EXAMPLE 2: Visit Form with Real-Time Validation
 * Validates each field as user types
 */
export function VisitFormWithValidation({ onSubmit }) {
  const { validateSingleVisit } = useRealtimeValidation();
  const [visit, setVisit] = useState({
    CustomerName: '',
    _dt: '',
    _tm: '',
    VisitResult: '',
    Latitude: '',
    Longitude: '',
    Notes: ''
  });
  const [validation, setValidation] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = (field, value) => {
    const updated = { ...visit, [field]: value };
    setVisit(updated);

    // Real-time validation
    const result = validateSingleVisit(updated, 'agent@company.com');
    setValidation(result);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validation || !validation.isValid) {
      alert('Please fix validation errors before submitting');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(visit);
      setVisit({
        CustomerName: '',
        _dt: '',
        _tm: '',
        VisitResult: '',
        Latitude: '',
        Longitude: '',
        Notes: ''
      });
      setValidation(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFieldError = (fieldName) => {
    return validation?.issues.find(i => i.field === fieldName);
  };

  return (
    <form onSubmit={handleSubmit} className="visit-form">
      <h3>Record New Visit</h3>

      {/* Customer Name */}
      <div className="form-group">
        <label>Customer Name *</label>
        <input
          type="text"
          value={visit.CustomerName}
          onChange={(e) => handleFieldChange('CustomerName', e.target.value)}
          className={getFieldError('CustomerName') ? 'error' : ''}
          placeholder="Enter customer name"
        />
        {getFieldError('CustomerName') && (
          <span className="error-message">
            {getFieldError('CustomerName').message}
          </span>
        )}
      </div>

      {/* Date */}
      <div className="form-group">
        <label>Visit Date *</label>
        <input
          type="date"
          value={visit._dt}
          onChange={(e) => handleFieldChange('_dt', e.target.value)}
          className={getFieldError('_dt') ? 'error' : ''}
        />
        {getFieldError('_dt') && (
          <span className="error-message">
            {getFieldError('_dt').message}
          </span>
        )}
      </div>

      {/* Time */}
      <div className="form-group">
        <label>Visit Time *</label>
        <input
          type="time"
          value={visit._tm}
          onChange={(e) => handleFieldChange('_tm', e.target.value)}
          className={getFieldError('_tm') ? 'error' : ''}
        />
        {getFieldError('_tm') && (
          <span className="error-message">
            {getFieldError('_tm').message}
          </span>
        )}
      </div>

      {/* Visit Result */}
      <div className="form-group">
        <label>Visit Result *</label>
        <select
          value={visit.VisitResult}
          onChange={(e) => handleFieldChange('VisitResult', e.target.value)}
          className={getFieldError('VisitResult') ? 'error' : ''}
        >
          <option value="">Select result...</option>
          <option value="Quote Requested">Quote Requested</option>
          <option value="Pending">Pending</option>
          <option value="Forwarded to Management">Forwarded to Management</option>
          <option value="Not Interested">Not Interested</option>
        </select>
      </div>

      {/* GPS Coordinates */}
      <div className="form-row">
        <div className="form-group">
          <label>Latitude</label>
          <input
            type="number"
            step="0.001"
            value={visit.Latitude}
            onChange={(e) => handleFieldChange('Latitude', e.target.value)}
            className={getFieldError('GPS') ? 'error' : ''}
            placeholder="24.7136"
          />
          {getFieldError('GPS') && (
            <span className="error-message">
              {getFieldError('GPS').message}
            </span>
          )}
        </div>

        <div className="form-group">
          <label>Longitude</label>
          <input
            type="number"
            step="0.001"
            value={visit.Longitude}
            onChange={(e) => handleFieldChange('Longitude', e.target.value)}
            className={getFieldError('GPS') ? 'error' : ''}
            placeholder="46.6753"
          />
        </div>
      </div>

      {/* Notes */}
      <div className="form-group">
        <label>Visit Notes</label>
        <textarea
          value={visit.Notes}
          onChange={(e) => handleFieldChange('Notes', e.target.value)}
          className={getFieldError('Notes') ? 'error' : ''}
          placeholder="Customer feedback, next steps, etc."
          rows="4"
        />
        {getFieldError('Notes') && (
          <span className="error-message">
            {getFieldError('Notes').message}
          </span>
        )}
      </div>

      {/* Validation Status */}
      {validation && (
        <div className={`validation-status ${validation.isValid ? 'valid' : 'invalid'}`}>
          {validation.isValid ? (
            <p>✅ All fields valid - ready to submit</p>
          ) : (
            <div>
              <p>❌ {validation.issueCount} issues found:</p>
              <ul>
                {validation.issues.map((issue, i) => (
                  <li key={i}>{issue.message}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!validation || !validation.isValid || isSubmitting}
        className="btn-primary"
      >
        {isSubmitting ? '💾 Saving...' : '💾 Save Visit'}
      </button>
    </form>
  );
}

/**
 * EXAMPLE 3: Agent Comparison View
 * Compare performance across multiple agents
 */
export function AgentComparisonView({ visits }) {
  const { compareAgentPatterns } = useValidationAgent();
  const [comparison, setComparison] = useState(null);

  useEffect(() => {
    const result = compareAgentPatterns(visits);
    setComparison(result);
  }, [visits]);

  if (!comparison) return <div>Loading comparison...</div>;

  const agents = Object.entries(comparison.patterns);

  return (
    <div className="comparison-view">
      <h2>Team Performance Comparison</h2>

      {/* Anomalies Alert */}
      {comparison.anomalies.length > 0 && (
        <div className="anomalies-alert">
          <h3>⚠️ Anomalies Detected</h3>
          <div className="anomaly-list">
            {comparison.anomalies.map((anomaly, i) => (
              <div key={i} className={`anomaly anomaly-${anomaly.severity}`}>
                <span className="agent">{anomaly.agent}</span>
                <span className="message">{anomaly.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comparison Table */}
      <div className="comparison-table">
        <table>
          <thead>
            <tr>
              <th>Agent</th>
              <th>Visits</th>
              <th>Route Efficiency</th>
              <th>Decision Makers</th>
              <th>Quote Rate</th>
              <th>Best Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {agents.map(([agent, data]) => {
              const anomaly = comparison.anomalies.find(a => a.agent === agent);
              return (
                <tr key={agent} className={anomaly ? 'anomaly-row' : ''}>
                  <td className="agent-name">{agent}</td>
                  <td>{data.spatial.visits}</td>
                  <td>{(data.route.efficiency * 100).toFixed(0)}%</td>
                  <td>{(data.quality.decisionMakerRate * 100).toFixed(0)}%</td>
                  <td>{(data.quality.quoteRequestRate * 100).toFixed(0)}%</td>
                  <td>{data.temporal.bestTimeWindow || 'N/A'}</td>
                  <td>
                    {anomaly ? (
                      <span className="badge-warning">⚠️ Review</span>
                    ) : (
                      <span className="badge-success">✓ Normal</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Performance Leader */}
      {agents.length > 0 && (
        <div className="leaderboard">
          <h3>Top Performers</h3>
          <div className="leaders">
            {agents
              .map(([agent, data]) => ({
                agent,
                score: (data.route.efficiency + data.quality.decisionMakerRate + data.quality.quoteRequestRate) / 3
              }))
              .sort((a, b) => b.score - a.score)
              .slice(0, 3)
              .map((leader, i) => (
                <div key={leader.agent} className="leader">
                  <span className="rank">#{i + 1}</span>
                  <span className="name">{leader.agent}</span>
                  <span className="score">{(leader.score * 100).toFixed(0)}%</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * HELPER COMPONENTS
 */

function SeverityBuckets({ buckets }) {
  return (
    <div className="severity-buckets">
      {Object.entries(buckets).map(([severity, count]) => (
        <div key={severity} className={`bucket severity-${severity}`}>
          <span className="count">{count}</span>
          <span className="label">{severity}</span>
        </div>
      ))}
    </div>
  );
}

function MetricCard({ label, value, icon = '📊', type = 'number' }) {
  let displayValue = value;
  if (type === 'percentage') {
    displayValue = `${(parseFloat(value) * 100).toFixed(0)}%`;
  }

  return (
    <div className="metric-card">
      <span className="icon">{icon}</span>
      <span className="label">{label}</span>
      <span className="value">{displayValue}</span>
    </div>
  );
}

function InsightCard({ insight, rank }) {
  return (
    <div className={`insight-card severity-${insight.severity}`}>
      <div className="insight-header">
        <div className="rank-badge">#{rank}</div>
        <h3 className="insight-title">{insight.title}</h3>
        <span className={`severity-badge severity-${insight.severity}`}>
          {insight.severity}
        </span>
      </div>

      <p className="insight-narrative">{insight.text}</p>

      {insight.data && (
        <div className="insight-metrics">
          {Object.entries(insight.data)
            .filter(([k]) => k !== 'action')
            .slice(0, 3)
            .map(([key, value]) => (
              <div key={key} className="metric">
                <span className="key">{key}:</span>
                <span className="value">{String(value).substring(0, 30)}</span>
              </div>
            ))}
        </div>
      )}

      {insight.data?.action && (
        <div className="insight-action">
          <strong>Action:</strong> {insight.data.action}
        </div>
      )}

      <div className="insight-actions">
        {insight.actionButtons?.map((btn) => (
          <button
            key={btn.action}
            className={`btn btn-${btn.variant}`}
            onClick={() => console.log(`Action: ${btn.action}`)}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function AnalysisTabs({ analysis }) {
  const [activeTab, setActiveTab] = React.useState('spatial');

  const tabs = {
    spatial: {
      title: '📍 Geographic Analysis',
      content: <SpatialAnalysisTab data={analysis.spatial} />
    },
    route: {
      title: '🛣️  Route Analysis',
      content: <RouteAnalysisTab data={analysis.route} />
    },
    quality: {
      title: '👥 Lead Quality',
      content: <QualityAnalysisTab data={analysis.quality} />
    },
    temporal: {
      title: '⏰ Temporal Patterns',
      content: <TemporalAnalysisTab data={analysis.temporal} />
    }
  };

  return (
    <div className="analysis-tabs">
      <div className="tab-buttons">
        {Object.entries(tabs).map(([key, tab]) => (
          <button
            key={key}
            className={`tab-btn ${activeTab === key ? 'active' : ''}`}
            onClick={() => setActiveTab(key)}
          >
            {tab.title}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {tabs[activeTab].content}
      </div>
    </div>
  );
}

function SpatialAnalysisTab({ data }) {
  return (
    <div className="tab-pane">
      <h4>Identified Clusters</h4>
      {data.clusters.length === 0 ? (
        <p>No geographic clusters identified</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Territory</th>
              <th>Visits</th>
              <th>Radius (km)</th>
              <th>Efficiency</th>
              <th>Time Window</th>
            </tr>
          </thead>
          <tbody>
            {data.clusters.map((cluster) => (
              <tr key={cluster.id}>
                <td>{cluster.name}</td>
                <td>{cluster.visitCount}</td>
                <td>{cluster.radius.toFixed(2)}</td>
                <td>{(cluster.efficiency * 100).toFixed(0)}%</td>
                <td>{cluster.timeWindow || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function RouteAnalysisTab({ data }) {
  return (
    <div className="tab-pane">
      <div className="route-summary">
        <div className="stat">
          <label>Total Distance</label>
          <value>{data.totalDistance?.toFixed(1)} km</value>
        </div>
        <div className="stat">
          <label>Optimal Distance</label>
          <value>{data.optimalDistance?.toFixed(1)} km</value>
        </div>
        <div className="stat">
          <label>Efficiency</label>
          <value>{(data.efficiency * 100).toFixed(0)}%</value>
        </div>
        <div className="stat">
          <label>Wasted Distance</label>
          <value className="warning">{data.wastedDistance?.toFixed(1)} km</value>
        </div>
        <div className="stat">
          <label>Wasted Time</label>
          <value className="warning">{data.wastedTimeMinutes} min</value>
        </div>
      </div>
    </div>
  );
}

function QualityAnalysisTab({ data }) {
  return (
    <div className="tab-pane">
      <div className="quality-summary">
        <div className="chart">
          <h4>Contact Level Distribution</h4>
          <div className="bar-chart">
            <div className="bar-item">
              <label>Decision Makers</label>
              <div className="bar">
                <div className="fill" style={{ width: `${data.decisionMakerRate * 100}%` }} />
              </div>
              <value>{(data.decisionMakerRate * 100).toFixed(0)}%</value>
            </div>
            <div className="bar-item">
              <label>Gatekeepers</label>
              <div className="bar">
                <div className="fill" style={{ width: `${data.gateKeeperRate * 100}%` }} />
              </div>
              <value>{(data.gateKeeperRate * 100).toFixed(0)}%</value>
            </div>
          </div>
        </div>

        {data.realLeads && data.realLeads.length > 0 && (
          <div className="real-leads">
            <h4>Real Leads (Quotes Requested)</h4>
            <ul>
              {data.realLeads.map((lead) => (
                <li key={lead}>✓ {lead}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function TemporalAnalysisTab({ data }) {
  return (
    <div className="tab-pane">
      <div className="temporal-summary">
        {data.bestTimeWindow && (
          <div className="stat">
            <label>Best Time Window</label>
            <value>{data.bestTimeWindow}</value>
          </div>
        )}
        {data.peakHour !== undefined && (
          <div className="stat">
            <label>Peak Hour</label>
            <value>{data.peakHour}:00</value>
          </div>
        )}
        {data.patterns && (
          <div className="patterns">
            <h4>Efficiency by Time</h4>
            <div className="stat">
              <label>Morning Efficiency</label>
              <value>{(data.patterns.morningEfficiency * 100).toFixed(0)}%</value>
            </div>
            <div className="stat">
              <label>Afternoon Efficiency</label>
              <value>{(data.patterns.afternoonEfficiency * 100).toFixed(0)}%</value>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AgentPerformanceDashboard;
