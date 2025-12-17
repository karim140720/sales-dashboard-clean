import { useMemo, useCallback } from 'react'
import { useGlobalLocation } from '../context/GlobalLocationContext'

/**
 * useLocationAwareValidation
 * Integrates location tracking data with CRM validation for enhanced fraud detection
 * and performance insights based on field coverage and movement patterns
 */
export function useLocationAwareValidation() {
  const { liveTrackingPoints } = useGlobalLocation()

  /**
   * Analyze location patterns for geographic coverage
   */
  const analyzeLocationCoverage = useCallback((agentEmail, timeWindow = 24 * 60) => {
    const agentLocations = liveTrackingPoints.filter(
      p => p.Rep && p.Rep.toLowerCase() === (agentEmail || '').toLowerCase()
    )

    if (agentLocations.length === 0) {
      return {
        coverage: 'NO_DATA',
        points: 0,
        distance: 0,
        riskLevel: 'UNKNOWN',
        insights: ['No location data available for this agent']
      }
    }

    // Sort by timestamp
    const sorted = [...agentLocations].sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    )

    // Calculate geographic bounds
    const lats = sorted.map(p => p.lat)
    const lngs = sorted.map(p => p.lng)
    const bounds = {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs),
      centerLat: (Math.min(...lats) + Math.max(...lats)) / 2,
      centerLng: (Math.min(...lngs) + Math.max(...lngs)) / 2
    }

    // Calculate coverage area in km²
    const coverageAreaKm2 = calculateHaversineArea(bounds)

    // Calculate total distance traveled
    let totalDistance = 0
    for (let i = 1; i < sorted.length; i++) {
      totalDistance += calculateDistance(
        sorted[i - 1].lat,
        sorted[i - 1].lng,
        sorted[i].lat,
        sorted[i].lng
      )
    }

    // Analyze movement patterns
    const insights = []
    const movementPatterns = analyzeMovementPatterns(sorted)

    if (coverageAreaKm2 > 100) {
      insights.push(`Wide geographic coverage: ${coverageAreaKm2.toFixed(1)} km²`)
    } else if (coverageAreaKm2 > 10) {
      insights.push(`Moderate geographic coverage: ${coverageAreaKm2.toFixed(1)} km²`)
    } else {
      insights.push(`Concentrated area coverage: ${coverageAreaKm2.toFixed(2)} km²`)
    }

    if (totalDistance > 100) {
      insights.push(`High travel distance: ${totalDistance.toFixed(1)} km in ${timeWindow} hours`)
    }

    // Risk assessment based on patterns
    let riskLevel = 'LOW'
    if (movementPatterns.impossibleTravelDetected) {
      riskLevel = 'CRITICAL'
      insights.push('⚠️ IMPOSSIBLE TRAVEL DETECTED: Agent moved between distant locations too quickly')
    } else if (movementPatterns.stationaryDetected) {
      riskLevel = 'MEDIUM'
      insights.push('📍 Agent remained in same location for extended period')
    } else if (movementPatterns.regularPattern) {
      riskLevel = 'LOW'
      insights.push('✓ Normal travel pattern detected')
    }

    return {
      coverage: 'COMPLETE',
      points: sorted.length,
      distance: totalDistance,
      coverageArea: coverageAreaKm2,
      bounds,
      riskLevel,
      insights,
      patterns: movementPatterns,
      lastUpdate: sorted[sorted.length - 1].timestamp
    }
  }, [liveTrackingPoints])

  /**
   * Calculate haversine distance between two points (in km)
   */
  const calculateDistance = useCallback((lat1, lng1, lat2, lng2) => {
    const R = 6371 // Earth radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180)
    const dLng = (lng2 - lng1) * (Math.PI / 180)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }, [])

  /**
   * Detect impossible travel scenarios
   */
  const detectImpossibleTravel = useCallback(
    (locations, maxSpeedKmH = 200) => {
      const issues = []

      for (let i = 1; i < locations.length; i++) {
        const prev = locations[i - 1]
        const curr = locations[i]

        const distance = calculateDistance(prev.lat, prev.lng, curr.lat, curr.lng)
        const timeMinutes = (new Date(curr.timestamp) - new Date(prev.timestamp)) / 60000
        const timeHours = timeMinutes / 60

        // Calculate required speed
        const requiredSpeed = distance / timeHours

        if (requiredSpeed > maxSpeedKmH && distance > 5) {
          // More than 5km away, traveling faster than max allowed
          issues.push({
            type: 'IMPOSSIBLE_TRAVEL',
            severity: 'CRITICAL',
            distance: distance.toFixed(2),
            timeMinutes: timeMinutes.toFixed(0),
            requiredSpeed: requiredSpeed.toFixed(1),
            maxAllowed: maxSpeedKmH,
            timestamp: curr.timestamp,
            message: `Travel speed of ${requiredSpeed.toFixed(1)} km/h exceeds max ${maxSpeedKmH} km/h for ${distance.toFixed(2)} km in ${timeMinutes.toFixed(0)} min`
          })
        }
      }

      return {
        hasIssues: issues.length > 0,
        issues,
        fraudIndicator: issues.length > 0,
        convictionRate: issues.length > 0 ? 0.98 : 0
      }
    },
    [calculateDistance]
  )

  /**
   * Analyze overall movement patterns
   */
  const analyzeMovementPatterns = useCallback((locations) => {
    if (locations.length < 2) {
      return {
        pattern: 'INSUFFICIENT_DATA',
        impossibleTravelDetected: false,
        stationaryDetected: false,
        regularPattern: false
      }
    }

    // Check for impossible travel
    const travelCheck = detectImpossibleTravel(locations)
    const impossibleTravelDetected = travelCheck.hasIssues && travelCheck.issues.some(
      i => i.type === 'IMPOSSIBLE_TRAVEL'
    )

    // Check for stationary behavior (same location for > 2 hours)
    let stationaryDetected = false
    for (let i = 1; i < locations.length; i++) {
      const distance = calculateDistance(
        locations[i - 1].lat,
        locations[i - 1].lng,
        locations[i].lat,
        locations[i].lng
      )
      const timeHours = (new Date(locations[i].timestamp) - new Date(locations[i - 1].timestamp)) / (1000 * 60 * 60)

      if (distance < 0.1 && timeHours > 2) {
        stationaryDetected = true
        break
      }
    }

    // Check for regular pattern (consistent time intervals)
    let regularPattern = false
    if (locations.length >= 3) {
      const intervals = []
      for (let i = 1; i < locations.length; i++) {
        intervals.push((new Date(locations[i].timestamp) - new Date(locations[i - 1].timestamp)) / 60000) // minutes
      }

      const avgInterval = intervals.reduce((a, b) => a + b) / intervals.length
      const variance = intervals.reduce((sum, v) => sum + Math.pow(v - avgInterval, 2), 0) / intervals.length
      const stdDev = Math.sqrt(variance)

      // Regular pattern if standard deviation is < 50% of average
      regularPattern = stdDev / avgInterval < 0.5
    }

    return {
      pattern: regularPattern ? 'REGULAR' : impossibleTravelDetected ? 'ANOMALOUS' : stationaryDetected ? 'STATIONARY' : 'VARIABLE',
      impossibleTravelDetected,
      stationaryDetected,
      regularPattern,
      details: travelCheck
    }
  }, [calculateDistance, detectImpossibleTravel])

  /**
   * Calculate approximate area from geographic bounds
   */
  const calculateHaversineArea = useCallback((bounds) => {
    const latDist = calculateDistance(bounds.minLat, bounds.minLng, bounds.maxLat, bounds.minLng)
    const lngDist = calculateDistance(bounds.minLat, bounds.minLng, bounds.minLat, bounds.maxLng)
    return (latDist * lngDist) / 1 // Very rough approximation in km²
  }, [calculateDistance])

  /**
   * Validate CRM entry against location patterns
   */
  const validateLocationConsistency = useCallback(
    (agentEmail, timestamp, expectedLocation = null) => {
      const agentLocations = liveTrackingPoints.filter(
        p => p.Rep && p.Rep.toLowerCase() === (agentEmail || '').toLowerCase()
      )

      if (agentLocations.length === 0) {
        return {
          isConsistent: null,
          issues: ['No location data available for validation'],
          confidence: 0,
          recommendation: 'Enable location tracking for agent'
        }
      }

      // Find location nearest to timestamp
      const nearestLocation = agentLocations.reduce((prev, curr) => {
        const prevDiff = Math.abs(new Date(prev.timestamp) - new Date(timestamp))
        const currDiff = Math.abs(new Date(curr.timestamp) - new Date(timestamp))
        return currDiff < prevDiff ? curr : prev
      })

      const timeDiff = Math.abs(new Date(nearestLocation.timestamp) - new Date(timestamp)) / 60000 // minutes

      const issues = []
      let isConsistent = true
      let confidence = 0.95

      if (timeDiff > 30) {
        issues.push(`Location data is ${timeDiff.toFixed(0)} minutes old, not current`)
        confidence -= 0.3
        isConsistent = null // Uncertain
      }

      if (expectedLocation && nearestLocation.hasValidCoords) {
        const distance = calculateDistance(
          nearestLocation.lat,
          nearestLocation.lng,
          expectedLocation.lat,
          expectedLocation.lng
        )

        if (distance > 5) {
          issues.push(`Agent location is ${distance.toFixed(1)} km away from expected location`)
          isConsistent = false
          confidence = 0.1
        } else if (distance > 1) {
          issues.push(`Agent location is ${distance.toFixed(1)} km from expected location (minor discrepancy)`)
          confidence -= 0.1
        }
      }

      return {
        isConsistent: isConsistent !== false ? true : false,
        nearestLocation,
        timeDiff,
        issues: issues.length > 0 ? issues : ['Location consistent with entry timestamp'],
        confidence: Math.max(0, Math.min(1, confidence))
      }
    },
    [liveTrackingPoints, calculateDistance]
  )

  /**
   * Generate location-based fraud score addition
   */
  const getLocationFraudAddition = useCallback(
    (agentEmail, callTimestamp) => {
      const coverage = analyzeLocationCoverage(agentEmail)
      let fraudAddition = 0
      const findings = []

      // Critical: Impossible travel
      if (coverage.patterns?.impossibleTravelDetected) {
        fraudAddition += 35
        findings.push({
          type: 'IMPOSSIBLE_TRAVEL',
          severity: 'CRITICAL',
          message: 'Agent movement indicates impossible travel speed',
          fraudIndicator: true,
          convictionRate: 0.98
        })
      }

      // High: No location data during work hours
      if (coverage.coverage === 'NO_DATA') {
        fraudAddition += 15
        findings.push({
          type: 'LOCATION_TRACKING_DISABLED',
          severity: 'MEDIUM',
          message: 'Agent has no active location tracking during claimed call',
          fraudIndicator: true,
          convictionRate: 0.75
        })
      }

      // Medium: Stationary for too long
      if (coverage.patterns?.stationaryDetected) {
        fraudAddition += 8
        findings.push({
          type: 'EXTENDED_STATIONARY',
          severity: 'LOW',
          message: 'Agent remained stationary for extended period',
          fraudIndicator: false,
          convictionRate: 0.4
        })
      }

      return {
        fraudAddition,
        findings,
        coverage,
        recommendation: fraudAddition > 20 ? 'Flag for manual review' : fraudAddition > 10 ? 'Monitor agent' : 'No location concerns'
      }
    },
    [analyzeLocationCoverage]
  )

  return {
    analyzeLocationCoverage,
    calculateDistance,
    detectImpossibleTravel,
    analyzeMovementPatterns,
    validateLocationConsistency,
    getLocationFraudAddition,
    hasTrackingData: liveTrackingPoints.length > 0,
    trackingPointCount: liveTrackingPoints.length
  }
}
