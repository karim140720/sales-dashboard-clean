// Customer analysis utilities
import { parseDateString } from './date';
import { areCoordinatesSimilar } from './geo';
import { getDistanceMeters } from './geo';
/**
 * Determine if a customer is visited based on:
 * 1. Customer location matches any visit's "Customer Location" field (within 50m tolerance)
 * 2. Customer is within 100-200 meters of user's location tracking points (proximity check)
 * @param {object} customer - Customer object
 * @param {Map} visitsMap - Pre-indexed visits map for O(1) lookup
 * @param {Array} userLocationTrackingPoints - User's location tracking points
 * @returns {boolean} True if customer is considered visited
 */
export function isCustomerVisited(customer, visitsMap, userLocationTrackingPoints) {
  if (!customer.CustomerLocation) return false
  
  // Check 1: Match with visit locations
  const customerId = String(customer.CustomerID || '').trim();
  const customerName = String(customer.CustomerName || customer['Customer Name'] || '').trim().toLowerCase();
  
  const visits = visitsMap.get(customerId) || visitsMap.get(customerName) || [];
  if (visits.length > 0) {
    for (const visit of visits) {
      const visitLocation = visit['Customer Location'] || visit['CustomerLocation'] || ''
      if (visitLocation && areCoordinatesSimilar(customer.CustomerLocation, visitLocation, 50)) {
        return true
      }
    }
  }
  
  // Check 2: Proximity to any of user's location tracking points (within 100-200 meters)
  if (Array.isArray(userLocationTrackingPoints) && userLocationTrackingPoints.length > 0) {
    for (const point of userLocationTrackingPoints) {
      try {
        const distance = getDistanceMeters(point, customer.CustomerLocation)
        // Customer is within 100-200 meters of a tracking point - probably visited before
        if (distance >= 100 && distance <= 200) {
          return true
        }
      } catch {
        // Ignore errors for this point, try next
      }
    }
  }
  
  return false
}

/**
 * Calculate visit statistics for a customer
 * @param {object} customer - Customer object
 * @param {Map} visitsMap - Pre-indexed visits map
 * @param {Map} crmMap - Pre-indexed CRM activities map
 * @returns {object} Visit statistics including visit count, last interaction date, etc.
 */
export function getCustomerVisitStats(customer, visitsMap, crmMap) {
  const customerId = customer.CustomerID
  const customerName = customer.CustomerName || customer['Customer Name']
  
  // Get pre-indexed visits and CRM activities (already filtered once)
  const customerVisits = visitsMap.get(String(customerId).trim()) || visitsMap.get(String(customerName || '').trim().toLowerCase()) || [];
  const customerCrm = crmMap.get(String(customerId).trim()) || crmMap.get(String(customerName || '').trim().toLowerCase()) || [];
  
  // Get all interactions sorted by date with proper date parsing
  const allInteractions = [
    ...customerVisits.map(v => {
      const timestamp = v.timestamp || v.Timestamp || v['timestamp'] || v.Date || v['Date'] || v.date
      const parsedDate = parseDateString(timestamp)
      return { type: 'visit', date: parsedDate, raw: v }
    }),
    ...customerCrm.map(a => {
      const timestamp = a.timestamp || a.Timestamp || a['timestamp'] || a.Date || a['Date'] || a.date
      const parsedDate = parseDateString(timestamp)
      return { type: 'crm', date: parsedDate, raw: a }
    })
  ].filter(i => i.date !== null && !isNaN(i.date.getTime()))
    .sort((a, b) => b.date - a.date)
  
  const visitCount = customerVisits.length
  const crmCount = customerCrm.length
  const totalInteractions = visitCount + crmCount
  
  // Get last interaction date (from both visits and CRM)
  const lastInteraction = allInteractions.length > 0 ? allInteractions[0].date : null
  
  // Calculate lastVisit - try to parse dates from visits
  let lastVisitRaw = null
  if (customerVisits.length > 0) {
    const visitsWithDates = customerVisits
      .map(v => {
        const timestamp = v.timestamp || v.Timestamp || v['timestamp'] || v.Date || v['Date'] || v.date || v['Visit Date'] || v.visit_date
        const parsedDate = parseDateString(timestamp)
        return { ...v, parsedDate, originalTimestamp: timestamp }
      })
      .filter(v => v.parsedDate !== null && !isNaN(v.parsedDate.getTime()))
    
    if (visitsWithDates.length > 0) {
      lastVisitRaw = visitsWithDates.sort((a, b) => b.parsedDate - a.parsedDate)[0]
    } else if (lastInteraction && allInteractions[0]?.type === 'visit') {
      lastVisitRaw = {
        ...allInteractions[0].raw,
        parsedDate: lastInteraction,
        originalTimestamp: null
      }
    } else if (customerVisits.length > 0) {
      const visitInteraction = allInteractions.find(i => i.type === 'visit')
      if (visitInteraction && visitInteraction.date) {
        lastVisitRaw = {
          ...visitInteraction.raw,
          parsedDate: visitInteraction.date,
          originalTimestamp: null
        }
      } else {
        lastVisitRaw = { 
          ...customerVisits[0], 
          parsedDate: new Date(), 
          originalTimestamp: null 
        }
      }
    }
  }
  
  // Store both the raw visit object and the parsed date for display
  const lastVisit = lastVisitRaw ? {
    ...lastVisitRaw,
    timestamp: lastVisitRaw.parsedDate,
    date: lastVisitRaw.parsedDate
  } : null
  
  // Calculate days since last interaction
  const now = new Date()
  let daysSinceLastInteraction = null
  if (lastInteraction) {
    const diffMs = now - lastInteraction
    daysSinceLastInteraction = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    // If date is in future, treat as very recent (0 days) to avoid incorrect "idle" status
    if (daysSinceLastInteraction < 0) {
      daysSinceLastInteraction = 0
    }
  }
  
  return {
    visitCount,
    crmCount,
    totalInteractions,
    lastInteraction,
    lastVisit,
    daysSinceLastInteraction,
    hasRecentActivity: daysSinceLastInteraction !== null && daysSinceLastInteraction <= 30
  }
}

/**
 * Determine customer status based on interactions, class, and activity
 * @param {object} customer - Customer object
 * @param {object} visitStats - Visit statistics from getCustomerVisitStats
 * @param {Map} formsDataMap - Pre-indexed forms/orders map
 * @returns {object} Customer status with label, color, and icon
 */
export function getCustomerStatus(customer) {
  // Attempt to read the class/type from multiple possible keys produced by different data sources
  const classType = customer.ClassType || customer.Class_type || customer.Class || customer.class_type || 'Unclassified'
  
  return {
    status: classType,
    label: classType,
    labelAr: classType,
    color: '#6366f1',
    bgColor: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
    icon: '•'
  }
}
