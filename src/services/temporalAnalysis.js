/**
 * Temporal Pattern Analysis Engine
 * Analyzes when visits happened to identify best/worst times for engagement
 */

/**
 * Parse date string in various formats
 */
function parseDate(dateStr) {
  if (!dateStr) return null;

  // Handle "DD/MM/YYYY HH:mm:ss" format
  if (dateStr.includes('/')) {
    const parts = dateStr.split(' ');
    const datePart = parts[0];
    const [d, m, y] = datePart.split('/').map(Number);

    if (!d || !m || !y) return null;

    let h = 0,
      min = 0,
      s = 0;
    if (parts[1]) {
      const timeParts = parts[1].split(':');
      h = parseInt(timeParts[0]) || 0;
      min = parseInt(timeParts[1]) || 0;
      s = parseInt(timeParts[2]) || 0;
    }

    return new Date(y, m - 1, d, h, min, s);
  }

  // Handle ISO format
  try {
    return new Date(dateStr);
  } catch (e) {
    return null;
  }
}

/**
 * Extract time from various date formats
 */
function extractTime(dateStr) {
  if (!dateStr) return '00:00';

  if (dateStr.includes(' ')) {
    const parts = dateStr.split(' ');
    if (parts[1]) return parts[1].substring(0, 5);
  }

  if (dateStr.includes('T')) {
    return dateStr.split('T')[1].substring(0, 5);
  }

  return '00:00';
}

/**
 * Extract hour from time string
 */
function extractHour(dateStr) {
  const time = extractTime(dateStr);
  const [h] = time.split(':').map(Number);
  return h || 0;
}

/**
 * Get day of week
 */
function getDayOfWeek(date) {
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];
  return days[date.getDay()];
}

/**
 * Filter visits by time range
 */
function filterByTimeRange(visits, startHour, endHour) {
  return visits.filter(v => {
    const hour = v.hour || extractHour(v.VisitDate);
    if (startHour < endHour) {
      return hour >= startHour && hour < endHour;
    } else {
      // Handle midnight crossing
      return hour >= startHour || hour < endHour;
    }
  });
}

/**
 * Calculate success rate from visits
 */
function calculateSuccessRate(visits) {
  if (visits.length === 0) return 0;

  const successful = visits.filter(v =>
    ['Interested', 'Pending'].includes(v.VisitResult)
  ).length;

  return (successful / visits.length).toFixed(2);
}

/**
 * Calculate average duration
 */
function calculateAvgDuration(visits) {
  if (visits.length === 0) return 0;

  const total = visits.reduce((sum, v) => {
    const dur = parseInt(v.Duration) || 0;
    return sum + dur;
  }, 0);

  return Math.round(total / visits.length);
}

/**
 * Calculate decision-maker rate
 */
function calculateDMRate(visits) {
  if (visits.length === 0) return 0;

  const dmKeywords = [
    'manager',
    'owner',
    'director',
    'مدير',
    'صاحب'
  ];

  const withDM = visits.filter(v => {
    const note = (v.VisitNote || '').toLowerCase();
    return dmKeywords.some(kw => note.includes(kw.toLowerCase()));
  }).length;

  return (withDM / visits.length).toFixed(2);
}

/**
 * Find best hour in array
 */
function findBestHour(visits) {
  if (visits.length === 0) return '00:00';

  const hourMap = {};
  visits.forEach(v => {
    const hour = v.hour || extractHour(v.VisitDate);
    if (!hourMap[hour]) hourMap[hour] = [];
    hourMap[hour].push(v);
  });

  let bestHour = 0;
  let bestRate = -1;

  Object.entries(hourMap).forEach(([hour, hourVisits]) => {
    const rate = calculateSuccessRate(hourVisits);
    if (parseFloat(rate) > bestRate) {
      bestRate = parseFloat(rate);
      bestHour = parseInt(hour);
    }
  });

  return `${bestHour.toString().padStart(2, '0')}:00`;
}

/**
 * Find worst hour in array
 */
function findWorstHour(visits) {
  if (visits.length === 0) return '00:00';

  const hourMap = {};
  visits.forEach(v => {
    const hour = v.hour || extractHour(v.VisitDate);
    if (!hourMap[hour]) hourMap[hour] = [];
    hourMap[hour].push(v);
  });

  let worstHour = 0;
  let worstRate = 2;

  Object.entries(hourMap).forEach(([hour, hourVisits]) => {
    const rate = calculateSuccessRate(hourVisits);
    if (parseFloat(rate) < worstRate) {
      worstRate = parseFloat(rate);
      worstHour = parseInt(hour);
    }
  });

  return `${worstHour.toString().padStart(2, '0')}:00`;
}

/**
 * Find best time window
 */
function findBestTimeWindow(timeWindows) {
  let best = 'UNKNOWN';
  let bestRate = -1;

  Object.entries(timeWindows).forEach(([period, data]) => {
    const rate = parseFloat(data.successRate || 0);
    if (rate > bestRate) {
      bestRate = rate;
      best = period;
    }
  });

  return best;
}

/**
 * Find worst time window
 */
function findWorstTimeWindow(timeWindows) {
  let worst = 'UNKNOWN';
  let worstRate = 2;

  Object.entries(timeWindows).forEach(([period, data]) => {
    const rate = parseFloat(data.successRate || 0);
    if (rate < worstRate) {
      worstRate = rate;
      worst = period;
    }
  });

  return worst;
}

/**
 * Find best day of week
 */
function findBestDayOfWeek(visits) {
  if (visits.length === 0) return 'Unknown';

  const dayMap = {};
  visits.forEach(v => {
    const day = v.dayOfWeek || getDayOfWeek(v.date);
    if (!dayMap[day]) dayMap[day] = [];
    dayMap[day].push(v);
  });

  let bestDay = 'Unknown';
  let bestRate = -1;

  Object.entries(dayMap).forEach(([day, dayVisits]) => {
    const rate = parseFloat(calculateSuccessRate(dayVisits));
    if (rate > bestRate) {
      bestRate = rate;
      bestDay = day;
    }
  });

  return bestDay;
}

/**
 * Find worst day of week
 */
function findWorstDayOfWeek(visits) {
  if (visits.length === 0) return 'Unknown';

  const dayMap = {};
  visits.forEach(v => {
    const day = v.dayOfWeek || getDayOfWeek(v.date);
    if (!dayMap[day]) dayMap[day] = [];
    dayMap[day].push(v);
  });

  let worstDay = 'Unknown';
  let worstRate = 2;

  Object.entries(dayMap).forEach(([day, dayVisits]) => {
    const rate = parseFloat(calculateSuccessRate(dayVisits));
    if (rate < worstRate) {
      worstRate = rate;
      worstDay = day;
    }
  });

  return worstDay;
}

/**
 * Analyze temporal patterns
 * @param {Array} visits - Array of visit objects
 * @param {Array} clusters - Array of cluster objects (optional)
 * @returns {Object} Temporal analysis result
 */
export function analyzeTemporalPatterns(visits, clusters = []) {
  // Parse all timestamps
  const withTimes = (visits || [])
    .map((v, idx) => ({
      ...v,
      date: parseDate(v.VisitDate),
      time: extractTime(v.VisitDate),
      hour: extractHour(v.VisitDate),
      dayOfWeek: getDayOfWeek(parseDate(v.VisitDate) || new Date())
    }))
    .filter(v => v.date && v.time);

  if (withTimes.length === 0) {
    return {
      timeWindows: {},
      hourlyBreakdown: {},
      optimalTiming: {
        bestTime: 'UNKNOWN',
        bestDay: 'UNKNOWN',
        worstTime: 'UNKNOWN',
        worstDay: 'UNKNOWN'
      }
    };
  }

  // Categorize into time windows
  const timeWindows = {
    morning: filterByTimeRange(withTimes, 6, 12),
    afternoon: filterByTimeRange(withTimes, 12, 17),
    evening: filterByTimeRange(withTimes, 17, 21),
    night: filterByTimeRange(withTimes, 21, 6)
  };

  // Calculate metrics for each window
  const analysis = {};
  Object.entries(timeWindows).forEach(([period, visits]) => {
    if (visits.length > 0) {
      analysis[period] = {
        visitCount: visits.length,
        successRate: calculateSuccessRate(visits),
        avgDuration: calculateAvgDuration(visits),
        decisionMakerRate: calculateDMRate(visits),
        bestHour: findBestHour(visits),
        worstHour: findWorstHour(visits)
      };
    } else {
      analysis[period] = {
        visitCount: 0,
        successRate: '0.00',
        avgDuration: 0,
        decisionMakerRate: '0.00',
        bestHour: 'N/A',
        worstHour: 'N/A'
      };
    }
  });

  // Hour-by-hour breakdown
  const hourlyBreakdown = {};
  for (let hour = 0; hour < 24; hour++) {
    const hourVisits = withTimes.filter(v => v.hour === hour);
    if (hourVisits.length > 0) {
      hourlyBreakdown[hour] = {
        visits: hourVisits.length,
        successRate: calculateSuccessRate(hourVisits),
        avgDuration: calculateAvgDuration(hourVisits),
        label: `${hour.toString().padStart(2, '0')}:00-${(hour + 1).toString().padStart(2, '0')}:59`
      };
    }
  }

  // Day of week breakdown
  const dayBreakdown = {};
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];
  days.forEach(day => {
    const dayVisits = withTimes.filter(v => v.dayOfWeek === day);
    if (dayVisits.length > 0) {
      dayBreakdown[day] = {
        visits: dayVisits.length,
        successRate: calculateSuccessRate(dayVisits),
        avgDuration: calculateAvgDuration(dayVisits)
      };
    }
  });

  return {
    timeWindows: analysis,
    hourlyBreakdown,
    dayBreakdown,
    optimalTiming: {
      bestTime: findBestTimeWindow(analysis),
      bestDay: findBestDayOfWeek(withTimes),
      worstTime: findWorstTimeWindow(analysis),
      worstDay: findWorstDayOfWeek(withTimes),
      reasoning: 'Based on success rates and decision-maker accessibility'
    },
    summary: {
      totalVisitsAnalyzed: withTimes.length,
      mostProductivePeriod: findBestTimeWindow(analysis),
      leastProductivePeriod: findWorstTimeWindow(analysis)
    }
  };
}

export default {
  analyzeTemporalPatterns
};
