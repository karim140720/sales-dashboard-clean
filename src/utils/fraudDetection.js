// Fraud detection utilities
import { getDistance } from './mapUtils';
import { parseLatLng } from './mapUtils';
import { FRAUD_REASONS, CONFIG } from '../config/constants';

export function detectFraudInVisits(visits) {
  return visits.map((visit, index, arr) => {
    let reason = null;

    // 1. Check if locationstamp is far from customer location
    if (visit.locationstamp && visit['Customer Location']) {
      const repLocation = parseLatLng(visit.locationstamp);
      const customerLocation = parseLatLng(visit['Customer Location']);

      if (!repLocation || !customerLocation) {
        console.error('Invalid location data for fraud detection:', visit);
        return { ...visit, fraudReason: null };
      }

      const distance = getDistance(
        repLocation.lat, 
        repLocation.lng, 
        customerLocation.lat, 
        customerLocation.lng
      );

      if (distance >= CONFIG.FRAUD_THRESHOLDS.LOCATION_DISTANCE) {
        reason = FRAUD_REASONS.LOCATION_VALIDATION;
      }
    }

    // 2. Check for duplicate or very close locations within time window
    if (!reason && visit.locationstamp && visit._dt) {
      const repLocation = parseLatLng(visit.locationstamp);

      if (!repLocation) {
        console.error('Invalid rep location for proximity check:', visit);
        return { ...visit, fraudReason: null };
      }

      for (let j = 0; j < arr.length; j++) {
        if (index === j) continue;

        const otherVisit = arr[j];
        if (otherVisit.locationstamp && otherVisit._dt) {
          const otherLocation = parseLatLng(otherVisit.locationstamp);

          if (!otherLocation) {
            console.error('Invalid other visit location for proximity check:', otherVisit);
            continue;
          }

          const distance = getDistance(
            repLocation.lat, 
            repLocation.lng, 
            otherLocation.lat, 
            otherLocation.lng
          );

          const timeDiff = Math.abs((visit._dt - otherVisit._dt) / 60000); // in minutes

          if (distance <= CONFIG.FRAUD_THRESHOLDS.LOCATION_PROXIMITY && 
              timeDiff <= CONFIG.FRAUD_THRESHOLDS.TIME_WINDOW) {
            reason = FRAUD_REASONS.VISIT_DURATION;
            break;
          }
        }
      }
    }

    return { ...visit, fraudReason: reason };
  });
}

export function getFraudStats(visits) {
  const fraudVisits = visits.filter(v => v.fraudReason);
  const totalVisits = visits.length;
  const fraudRate = totalVisits > 0 ? (fraudVisits.length / totalVisits) * 100 : 0;
  
  return {
    totalVisits,
    fraudVisits: fraudVisits.length,
    fraudRate: Math.round(fraudRate * 100) / 100,
    fraudByReason: fraudVisits.reduce((acc, visit) => {
      acc[visit.fraudReason] = (acc[visit.fraudReason] || 0) + 1;
      return acc;
    }, {})
  };
}
