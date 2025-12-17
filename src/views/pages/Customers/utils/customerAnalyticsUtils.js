/**
 * Customer Analytics Utilities
 * Calculates visit statistics, customer status, and engagement metrics
 */

import { parseDateString, formatDateForDisplay } from './dateUtils.js';

/**
 * Calculate visit statistics for a customer
 * @param {object} customer - Customer object
 * @param {array} visits - Array of visit records
 * @param {array} crmActivities - Array of CRM activity records
 * @returns {object} Visit statistics including counts, dates, and engagement metrics
 */
export function getCustomerVisitStats(customer, visits, crmActivities) {
  const customerId = customer.CustomerID;
  const customerName = customer.CustomerName || customer['Customer Name'];
  
  // Filter visits for this customer - try multiple field names
  const customerVisits = (visits || []).filter(v => {
    const visitCustomerId = v.CustomerID || v['Customer ID'];
    const visitName = v.CustomerName || v['Customer Name'];
    return (visitCustomerId && visitCustomerId === customerId) || 
           (visitName && visitName === customerName);
  });
  
  // Filter CRM activities for this customer - try multiple field names
  const customerCrm = (crmActivities || []).filter(a => {
    const activityCustomerId = a.CustomerID || a['Customer ID'];
    const activityName = a.CustomerName || a['Customer Name'];
    return (activityCustomerId && activityCustomerId === customerId) || 
           (activityName && activityName === customerName);
  });
  
  // Get all interactions sorted by date with proper date parsing
  const allInteractions = [
    ...customerVisits.map(v => ({
      type: 'visit',
      date: parseDateString(v.Date || v.date || v.Timestamp),
      record: v
    })),
    ...customerCrm.map(a => ({
      type: 'crm',
      date: parseDateString(a.Date || a.date || a.Timestamp),
      record: a
    }))
  ].filter(i => i.date !== null && !isNaN(i.date.getTime()))
    .sort((a, b) => b.date - a.date);
  
  const visitCount = customerVisits.length;
  const crmCount = customerCrm.length;
  const totalInteractions = visitCount + crmCount;
  
  // Get last interaction date (from both visits and CRM)
  const lastInteraction = allInteractions.length > 0 ? allInteractions[0].date : null;
  
  // Calculate lastVisit - try to parse dates from visits
  let lastVisitRaw = null;
  if (customerVisits.length > 0) {
    // Sort visits by date
    const sortedVisits = [...customerVisits]
      .map(v => ({
        ...v,
        parsedDate: parseDateString(v.Date || v.date || v.Timestamp)
      }))
      .filter(v => v.parsedDate !== null && !isNaN(v.parsedDate.getTime()))
      .sort((a, b) => b.parsedDate - a.parsedDate);
    
    if (sortedVisits.length > 0) {
      lastVisitRaw = sortedVisits[0];
    }
  }
  
  // Store both the raw visit object and the parsed date for display
  const lastVisit = lastVisitRaw ? {
    ...lastVisitRaw,
    timestamp: lastVisitRaw.parsedDate,
    date: lastVisitRaw.parsedDate
  } : null;
  
  // Calculate days since last interaction
  const now = new Date();
  let daysSinceLastInteraction = null;
  if (lastInteraction) {
    const diffMs = now - lastInteraction;
    daysSinceLastInteraction = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }
  
  return {
    visitCount,
    crmCount,
    totalInteractions,
    lastInteraction,
    lastVisit,
    daysSinceLastInteraction,
    hasRecentActivity: daysSinceLastInteraction !== null && daysSinceLastInteraction <= 30
  };
}

/**
 * Determine customer status and engagement level
 * @param {object} customer - Customer object
 * @param {object} visitStats - Visit statistics from getCustomerVisitStats
 * @param {array} formsData - Forms/orders data
 * @returns {object} Status information with label, color, and icon
 */
export function getCustomerStatus(customer, visitStats, formsData) {
  const { visitCount, crmCount, totalInteractions, daysSinceLastInteraction, hasRecentActivity } = visitStats;
  const customerClass = customer.Class || 'NA';
  
  // Check for orders
  const customerOrders = (formsData || []).filter(f => 
    (f.CustomerID && f.CustomerID === customer.CustomerID) ||
    (f.Customer && f.Customer === customer.CustomerName)
  );
  const hasOrders = customerOrders.length > 0;
  const recentOrders = customerOrders.filter(f => {
    const orderDate = parseDateString(f.Date || f.date);
    const now = new Date();
    return orderDate && (now - orderDate) / (1000 * 60 * 60 * 24) <= 30;
  }).length;
  
  // High engagement: Many interactions, recent activity, has orders
  if (totalInteractions >= 5 && hasRecentActivity && hasOrders) {
    return {
      status: 'high-engagement',
      label: 'High Engagement',
      labelAr: 'تفاعل عالي',
      color: '#10b981',
      bgColor: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      icon: '⭐'
    };
  }
  
  // Active: Recent activity, some interactions
  if (hasRecentActivity && totalInteractions >= 2) {
    return {
      status: 'active',
      label: 'Active',
      labelAr: 'نشط',
      color: '#3b82f6',
      bgColor: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      icon: '✓'
    };
  }
  
  // Potential: Class A/B, some interactions but not recent
  if (['A', 'B'].includes(customerClass) && totalInteractions > 0 && !hasRecentActivity) {
    return {
      status: 'potential',
      label: 'Potential',
      labelAr: 'محتمل',
      color: '#f59e0b',
      bgColor: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      icon: '→'
    };
  }
  
  // New: Few or no interactions
  if (totalInteractions === 0 || (totalInteractions === 1 && daysSinceLastInteraction > 30)) {
    return {
      status: 'new',
      label: 'New',
      labelAr: 'جديد',
      color: '#8b5cf6',
      bgColor: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      icon: '◆'
    };
  }
  
  // Idle: No recent activity, but had interactions before
  if (!hasRecentActivity && totalInteractions > 0 && daysSinceLastInteraction > 60) {
    return {
      status: 'idle',
      label: 'Idle',
      labelAr: 'خامل',
      color: '#ef4444',
      bgColor: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      icon: '⊘'
    };
  }
  
  // Default: Regular
  return {
    status: 'regular',
    label: 'Regular',
    labelAr: 'عادي',
    color: '#6366f1',
    bgColor: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
    icon: '•'
  };
}
