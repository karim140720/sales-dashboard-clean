import React, { useMemo, useState, useEffect, useCallback } from 'react'
import { startOfDay, endOfDay } from 'date-fns'
import { useVisitsValidation } from '../../hooks/useVisitsValidation'
import DateRangePicker from '../../components/RepRoutes/EnhancedDateRangePicker'
import { parseDDMMYYYY } from '../../utils/dateUtils'
import './VisitsInsightsPanel.css'

/**
 * VisitsInsightsPanel
 * Real-time analysis and insights about visits patterns, repetitions, anomalies
 */
export function VisitsInsightsPanel({ visits = [], selectedReps = [], dateRange = {}, analysisResult = null }) {
  // Hooks must be declared unconditionally
  const [showDebug, setShowDebug] = useState(false);
  const visitsValidator = useVisitsValidation();

  // Helper to check if date range includes now
  const dateIncludesNow = useCallback((dr) => {
    if (!dr || (!dr.start && !dr.end)) return false
    const start = dr.start instanceof Date ? dr.start : (dr.start ? new Date(dr.start) : null)
    const end = dr.end instanceof Date ? dr.end : (dr.end ? new Date(dr.end) : null)
    if (!start || !end || isNaN(start) || isNaN(end)) return false
    const now = new Date()
    return now >= start && now <= end
  }, [])

  // Default to today's range (live insights) unless the supplied `dateRange` explicitly includes today
  const now = new Date();
  const computedDefaultRange = useMemo(() => {
    return dateIncludesNow(dateRange)
      ? dateRange
      : { start: startOfDay(now), end: endOfDay(now) }
  }, [dateIncludesNow, dateRange, now])

  const [selectedRange, setSelectedRange] = useState(computedDefaultRange)

  // Keep local range in sync if parent supplies an explicit dateRange that includes today
  useEffect(() => {
    if (dateIncludesNow(dateRange)) {
      setSelectedRange(dateRange)
    }
  }, [dateRange, dateIncludesNow])

  // Handler from the embedded date picker
  const handleDateRangeChange = (newRange) => {
    setSelectedRange(newRange || { start: null, end: null })
  }

  // Safe date range conversion
  const getSafeRange = useCallback((range) => {
    if (!range) return { start: new Date(), end: new Date() }
    return {
      start: range.start instanceof Date ? range.start : (range.start ? new Date(range.start) : new Date()),
      end: range.end instanceof Date ? range.end : (range.end ? new Date(range.end) : new Date())
    }
  }, [])

  // Generate all insights using selectedRange (hooks must be declared before any early return)
  const allInsights = useMemo(() => {
    if (!visits || visits.length === 0) {
      console.log(`[VisitsInsightsPanel] ⚠️  No visits provided to insights panel`);
      return [];
    }

    console.log(`[VisitsInsightsPanel] 📊 Processing ${visits.length} visits for insights`);

    // Parse all visit dates robustly before passing to validator
    const parsedVisits = visits.map(v => {
      let parsedDate = v._dt;
      if (typeof parsedDate === 'string') {
        const tryParse = parseDDMMYYYY(parsedDate);
        parsedDate = tryParse && !isNaN(tryParse) ? tryParse : new Date(parsedDate);
      }
      return { ...v, _dt: parsedDate };
    });

    // Ensure selectedRange is always local Date objects
    const safeRange = getSafeRange(selectedRange);

    const insights = [];

    try {
      // Analyze each selected rep
      selectedReps.forEach(rep => {
        console.log(`[VisitsInsightsPanel] 🔍 Generating insights for rep: ${rep}`);
        const repInsights = visitsValidator.generateInsights(parsedVisits, rep, safeRange);
        console.log(`[VisitsInsightsPanel]   → Generated ${repInsights.length} insights for ${rep}`);
        insights.push(...(repInsights || []));
      });

      // If no specific reps selected, analyze all
      if (selectedReps.length === 0) {
        const uniqueReps = [...new Set(parsedVisits.map(v => v.Assignee).filter(Boolean))];
        console.log(`[VisitsInsightsPanel] 📍 Unique reps found: ${uniqueReps.length} - ${uniqueReps.join(', ')}`);
        uniqueReps.forEach(rep => {
          console.log(`[VisitsInsightsPanel] 🔍 Generating insights for rep: ${rep}`);
          const repInsights = visitsValidator.generateInsights(parsedVisits, rep, safeRange);
          console.log(`[VisitsInsightsPanel]   → Generated ${repInsights.length} insights for ${rep}`);
          insights.push(...(repInsights || []));
        });
      }
    } catch (error) {
      console.error('[VisitsInsightsPanel] ❌ Error generating insights:', error);
    }

    console.log(`[VisitsInsightsPanel] ✅ TOTAL: ${insights.length} insights from ${visits.length} visits`);
    if (insights.length > 0) {
      console.log('[VisitsInsightsPanel] 📋 Insight Types:', insights.map(i => `${i.type}(${i.severity})`).join(', '));
    }
    return insights.sort((a, b) => {
      const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, POSITIVE: 4, INFO: 5 };
      return (severityOrder[a.severity] || 5) - (severityOrder[b.severity] || 5);
    });
  }, [visits, selectedReps, visitsValidator, selectedRange, getSafeRange])

  // Group insights by type
  const groupedInsights = useMemo(() => {
    const grouped = {}
    allInsights.forEach(insight => {
      if (!grouped[insight.type]) {
        grouped[insight.type] = []
      }
      grouped[insight.type].push(insight)
    })
    return grouped
  }, [allInsights])

  // Summary stats - optimized single pass
  const summaryStats = useMemo(() => {
    if (!allInsights || allInsights.length === 0) {
      return {
        totalInsights: 0,
        critical: 0,
        high: 0,
        medium: 0,
        actionRequired: 0,
        positive: 0
      }
    }

    // Single pass through insights
    let stats = {
      totalInsights: allInsights.length,
      critical: 0,
      high: 0,
      medium: 0,
      actionRequired: 0,
      positive: 0
    };

    allInsights.forEach(insight => {
      if (insight.severity === 'CRITICAL') stats.critical++;
      else if (insight.severity === 'HIGH') stats.high++;
      else if (insight.severity === 'MEDIUM') stats.medium++;
      else if (insight.severity === 'POSITIVE') stats.positive++;

      if (insight.actionRequired) stats.actionRequired++;
    });

    return stats;
  }, [allInsights])

  // If precomputed analysis is available, render a concise summary and allow drill-in
  if (analysisResult && analysisResult.analysis && analysisResult.analysis.quality) {
    const q = analysisResult.analysis.quality;
    
    // Determine if filters are active
    const hasRepFilter = selectedReps && selectedReps.length > 0;
    const hasDateFilter = dateRange && dateRange.start && dateRange.end;
    
    // Compute filtered metrics if filters are applied
    let displayedMetrics = q;
    if (hasRepFilter || hasDateFilter) {
      // Filter visits based on current selections
      const filteredVisitsForMetrics = visits.filter(v => {
        // Check date range
        if (hasDateFilter) {
          let visitDate = v._dt;
          if (typeof visitDate === 'string') {
            const tryParse = parseDDMMYYYY(visitDate);
            visitDate = tryParse && !isNaN(tryParse) ? tryParse : new Date(visitDate);
          }
          if (!visitDate || isNaN(visitDate)) return false;
          const inRange = visitDate >= startOfDay(dateRange.start) && visitDate <= endOfDay(dateRange.end);
          if (!inRange) return false;
        }
        // Check assignee filter
        if (hasRepFilter) {
          const repMatch = selectedReps.some(rep => {
            const repLower = rep.toLowerCase();
            const assigneeLower = (v.Assignee || '').toLowerCase();
            return assigneeLower === repLower || assigneeLower.includes(repLower) || repLower.includes(assigneeLower);
          });
          if (!repMatch) return false;
        }
        return true;
      });
      
      // Recompute metrics for filtered visits
      const quotesInFiltered = filteredVisitsForMetrics.filter(v => {
        const notes = (v.Notes || v.VisitNote || '').toLowerCase();
        return notes.includes('عرض سعر') || notes.includes('quote') || notes.includes('طلب عرض');
      }).length;
      
      const gatekeepersInFiltered = filteredVisitsForMetrics.filter(v => {
        const notes = (v.Notes || v.VisitNote || '').toLowerCase();
        const status = (v.VisitSuccessStatus || '').toLowerCase();
        return notes.includes('استقبال') || notes.includes('receptionist') || status.includes('استقبال') || status.includes('gatekeeper');
      }).length;
      
      const gatekeeperRateFiltered = filteredVisitsForMetrics.length > 0 
        ? Math.round((gatekeepersInFiltered / filteredVisitsForMetrics.length) * 100)
        : 0;
      
      displayedMetrics = {
        ...q,
        summary: { 
          ...q.summary, 
          quotesRequested: quotesInFiltered,
          totalVisits: filteredVisitsForMetrics.length
        },
        analysis: {
          ...q.analysis,
          gatekeeperRate: String(gatekeeperRateFiltered)
        }
      };
    }

    // Helper to safely get punchlines array
    const getPunchlines = () => {
      if (!analysisResult?.analysis?.punchlines) return [];
      const punchlines = analysisResult.analysis.punchlines;
      return Array.isArray(punchlines) ? punchlines : (punchlines.punchlines || []);
    };

    const punchlines = getPunchlines();
    
    return (
      <div className="visits-insights-panel">
        <div className="insights-header">
          <h3>Visits Analysis (Precomputed)</h3>
          <div className="insights-controls">
            <DateRangePicker
              dateRange={selectedRange}
              onDateRangeChange={handleDateRangeChange}
              onClear={() => handleDateRangeChange(null)}
            />
          </div>
        </div>
        <div className="precomputed-summary">
          {(hasRepFilter || hasDateFilter) && (
            <div style={{fontSize:13,color:'#666',marginBottom:8,padding:8,background:'#f0f4f8',borderRadius:4}}>
              📊 Showing metrics for selected {hasRepFilter && selectedReps.length > 0 ? `reps: ${selectedReps.join(', ')}` : ''}{hasRepFilter && hasDateFilter ? ' · ' : ''}{hasDateFilter && dateRange.start && dateRange.end ? `${dateRange.start.toDateString()} to ${dateRange.end.toDateString()}` : ''}
            </div>
          )}
          <p><strong>Total Visits Analyzed:</strong> {displayedMetrics.summary?.totalVisits || analysisResult.visitCount || 'N/A'}</p>
          <p><strong>Quotes Requested:</strong> {displayedMetrics.summary ? displayedMetrics.summary.quotesRequested : (displayedMetrics.quotesRequested || 0)}</p>
          <p><strong>Gatekeeper Rate:</strong> {displayedMetrics.analysis ? displayedMetrics.analysis.gatekeeperRate + '%' : (displayedMetrics.gateKeeperRate ? displayedMetrics.gateKeeperRate + '%' : 'N/A')}</p>
          <p><strong>Decision Maker Rate:</strong> {displayedMetrics.decisionMakerMetrics ? (parseFloat(displayedMetrics.decisionMakerMetrics.rate) * 100).toFixed(0) + '%' : (displayedMetrics.decisionMakerRate ? displayedMetrics.decisionMakerRate + '%' : 'N/A')}</p>
          <p><strong>Punchlines:</strong> {punchlines.length}</p>

          {/* Render precomputed punchlines details */}
          {punchlines.length > 0 && (
            <div className="precomputed-punchlines" style={{marginTop:12}}>
              <h4 style={{margin: '8px 0'}}>Top Insights{(hasRepFilter || hasDateFilter) ? ' (Filtered)' : ''}</h4>
              {punchlines.slice(0, 12).map((p, i) => (
                <div key={`punchline-${i}`} className="punchline-card" style={{padding:10,border:'1px solid #e9ecef',borderRadius:6,marginBottom:8,background:'#fff'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}>
                    <strong style={{fontSize:14}}>{p.title || p.type}</strong>
                    <span style={{fontSize:12,color:'#6c757d'}}>{p.severity} • conf {Math.round((p.confidence||0)*100)}%</span>
                  </div>
                  {p.narrative && <p style={{margin:'6px 0 8px',color:'#333'}}>{p.narrative}</p>}
                  {p.action && <div style={{fontSize:13,marginTop:6}}><strong>Action:</strong> {p.action}</div>}
                </div>
              ))}
              {(punchlines.length > 12) && (
                <div style={{textAlign:'center',marginTop:6,fontSize:13,color:'#6c757d'}}>Showing 12 of {punchlines.length} punchlines</div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }
  

  // Icon mapping
  const getInsightIcon = (type, severity) => {
    if (severity === 'CRITICAL') return '🚨'
    if (severity === 'HIGH') return '❌'
    if (severity === 'MEDIUM') return '⚠️'
    if (severity === 'LOW') return '📋'
    if (severity === 'POSITIVE') return '✅'

    switch (type) {
      case 'REPETITION_WARNING':
        return '🔄'
      case 'NOTE_QUALITY_LOW':
        return '📝'
      case 'NOTE_QUALITY_HIGH':
        return '✓'
      case 'DURATION_ANOMALY':
        return '⏱️'
      case 'LOCATION_MISMATCH':
        return '📍'
      case 'DAILY_BATCH_PATTERN':
        return '📦'
      case 'SEQUENCE_ANOMALY':
        return '🔁'
      default:
        return 'ℹ️'
    }
  }

  // Color mapping
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return '#dc3545'
      case 'HIGH':
        return '#fd7e14'
      case 'MEDIUM':
        return '#ffc107'
      case 'LOW':
        return '#17a2b8'
      case 'POSITIVE':
        return '#28a745'
      default:
        return '#6c757d'
    }
  }

  if (allInsights.length === 0) {
    return (
      <div className="visits-insights-panel">
        <div className="insights-header">
          <h3>Visits Analysis & Insights</h3>
          <div className="insights-controls">
            <DateRangePicker
              dateRange={selectedRange}
              onDateRangeChange={handleDateRangeChange}
              onClear={() => handleDateRangeChange(null)}
            />
            <button style={{marginLeft:8}} onClick={()=>setShowDebug(v=>!v)}>
              {showDebug ? 'Hide Debug' : 'Show Debug'}
            </button>
          </div>
        </div>

        <div className="insights-empty-state">
          <div className="empty-icon">🎯</div>
          <h3>No Insights Available</h3>
          <p>Select representatives or adjust the date range to see visit analysis and insights</p>
        </div>

        {showDebug && (
          <div style={{background:'#f8f9fa',border:'1px solid #eee',borderRadius:8,padding:16,marginTop:16}}>
            <h4>Debug Info</h4>
            <div><b>Date Range:</b> {selectedRange.start?.toString()} to {selectedRange.end?.toString()}</div>
            <div><b>Analyzed Reps:</b> {selectedReps.length > 0 ? selectedReps.join(', ') : '[All reps]'} </div>
            <div><b>Visits Passed:</b> {visits.length}</div>
            <div><b>Parsed Visits:</b> {visits.filter(v => {
              let parsedDate = v._dt;
              if (typeof parsedDate === 'string') {
                const tryParse = parseDDMMYYYY(parsedDate);
                parsedDate = tryParse && !isNaN(tryParse) ? tryParse : new Date(parsedDate);
              }
              return parsedDate instanceof Date && !isNaN(parsedDate);
            }).length}</div>
            <div><b>Unique Assignees:</b> {[...new Set(visits.map(v=>v.Assignee).filter(Boolean))].join(', ')}</div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="visits-insights-panel">
      {/* Header with summary */}
      <div className="insights-header">
        <h3>Visits Analysis & Insights</h3>
        <div className="insights-controls">
          <DateRangePicker
            dateRange={selectedRange}
            onDateRangeChange={handleDateRangeChange}
            onClear={() => handleDateRangeChange(null)}
          />
        </div>
        <div className="insights-summary">
          <div className="summary-stat critical">
            <span className="stat-number">{summaryStats.critical}</span>
            <span className="stat-label">Critical</span>
          </div>
          <div className="summary-stat high">
            <span className="stat-number">{summaryStats.high}</span>
            <span className="stat-label">High</span>
          </div>
          <div className="summary-stat medium">
            <span className="stat-number">{summaryStats.medium}</span>
            <span className="stat-label">Medium</span>
          </div>
          <div className="summary-stat positive">
            <span className="stat-number">{summaryStats.positive}</span>
            <span className="stat-label">Positive</span>
          </div>
          <div className="summary-stat action">
            <span className="stat-number">{summaryStats.actionRequired}</span>
            <span className="stat-label">Action Required</span>
          </div>
        </div>
      </div>

      {/* Insights list */}
      <div className="insights-list">
        {allInsights.map((insight, idx) => (
          <div
            key={`insight-${idx}-${insight.type}-${insight.severity}`}
            className={`insight-card severity-${insight.severity?.toLowerCase() || 'info'}`}
            style={{ borderLeftColor: getSeverityColor(insight.severity) }}
          >
            <div className="insight-header">
              <span className="insight-icon">{getInsightIcon(insight.type, insight.severity)}</span>
              <div className="insight-title-section">
                <h4 className="insight-title">{insight.type.replace(/_/g, ' ')}</h4>
                {insight.actionRequired && <span className="action-badge">ACTION REQUIRED</span>}
              </div>
              <span className={`severity-badge ${insight.severity?.toLowerCase() || 'info'}`}>
                {insight.severity}
              </span>
            </div>

            <div className="insight-body">
              <p className="insight-text">{insight.text}</p>

              {insight.data && (
                <div className="insight-details">
                  {insight.data.customer && (
                    <p>
                      <strong>Customer:</strong> {insight.data.customer}
                    </p>
                  )}
                  {insight.data.visitCount && (
                    <p>
                      <strong>Visits:</strong> {insight.data.visitCount}
                    </p>
                  )}
                  {insight.data.result && (
                    <p>
                      <strong>Result:</strong> {insight.data.result}
                    </p>
                  )}
                  {insight.data.message && (
                    <p>
                      <strong>Details:</strong> {insight.data.message}
                    </p>
                  )}
                  {insight.data.points && (
                    <p>
                      <strong>Fraud Score:</strong> +{insight.data.points} points
                    </p>
                  )}
                </div>
              )}
            </div>

            {insight.actionRequired && (
              <div className="insight-actions">
                <button className="action-button primary">Review</button>
                <button className="action-button secondary">Dismiss</button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Detailed analysis section */}
      {Object.keys(groupedInsights).length > 0 && (
        <div className="insights-breakdown">
          <h4>Analysis by Type</h4>
          <div className="breakdown-grid">
            {Object.entries(groupedInsights).map(([type, insights]) => (
              <div key={type} className="breakdown-item">
                <h5>{type.replace(/_/g, ' ')}</h5>
                <span className="breakdown-count">{insights.length} findings</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default VisitsInsightsPanel
