// Custom hook for managing rep data and visits
import { useState, useEffect, useMemo } from 'react';
import { fetchRepRoutesData } from '../utils/dataService';
import { parseTimestamp, isDateInRange } from '../utils/dateUtils';

const DEBUG_REP_ROUTES = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debugRepRoutes') === '1';
import { detectFraudInVisits } from '../utils/fraudDetection';
import { parseLatLng, getDistance } from '../utils/mapUtils';
import { CONFIG, FRAUD_REASONS } from '../config/constants';


export function useRepData() {
  const [visits, setVisits] = useState([]);
  const [trackingData, setTrackingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const { visitsData, trackingData } = await fetchRepRoutesData();
        
        // Process visits data
        console.log(`[useRepData] 📥 Processing ${visitsData.length} raw visits from sheet`);
        const processedVisits = visitsData
          .map(visit => {
            // Try all possible timestamp field names
            const tsFields = ['timestamp', 'Timestamp', 'Date', 'date', 'visitDate', 'VisitDate', 'وقت الزيارة'];
            let tsValue = null;
            for (const field of tsFields) {
              if (visit[field]) {
                tsValue = visit[field];
                break;
              }
            }
            // Fallback: try to find a field with a date-like value
            if (!tsValue) {
              for (const key in visit) {
                if (typeof visit[key] === 'string' && visit[key].match(/\d{1,2}\/\d{1,2}\/\d{4}/)) {
                  tsValue = visit[key];
                  break;
                }
              }
            }
            const parsedTimestamp = parseTimestamp(tsValue);
            if (!parsedTimestamp) {
              // Skip visits with no valid timestamp - don't include them
              console.debug(`[useRepData] ⏭️  Skipping visit with empty/invalid timestamp:`, { customer: visit.Customer, assignee: visit.Assignee, rawTs: tsValue });
              return null;
            }
            return {
              ...visit,
              _dt: parsedTimestamp,
              _loc: visit.locationstamp || visit['Customer Location']
            };
          })
          .filter(Boolean); // Remove null entries (visits with no valid timestamp)
        
        console.log(`[useRepData] ✅ Processed ${processedVisits.length} visits with valid timestamps (filtered from ${visitsData.length})`);
        if (processedVisits.length < visitsData.length) {
          const skippedCount = visitsData.length - processedVisits.length;
          console.warn(`[useRepData] ⚠️  ${skippedCount} visits were skipped due to missing/invalid timestamps`);
        }

        // Process ALL tracking data without filtering - preserve complete tracking history
        const extractCoords = (trackRow) => {
          // Try explicit Lat / Lng fields first
          const latCandidates = ['Lat', 'lat', 'LAT', 'latitude', 'Latitude', 'Latitude', 'LATITUDE'];
          const lngCandidates = ['Lng', 'lng', 'LNG', 'longitude', 'Longitude', 'LONGITUDE'];

          for (let i = 0; i < latCandidates.length; i++) {
            const latField = trackRow[latCandidates[i]];
            const lngField = trackRow[lngCandidates[i]];
            if (latField && lngField) {
              const latVal = parseFloat(latField);
              const lngVal = parseFloat(lngField);
              if (!isNaN(latVal) && !isNaN(lngVal)) return { lat: latVal, lng: lngVal };
            }
          }

          // Fallback: combined field like 'lat_lng' or 'LatLng' or 'coords'
          const combinedKeys = Object.keys(trackRow).filter(k => /lat.*[, _]?lng|lat_lng|latlng|coords|location|الموقع|موقع|latitud|longitud|coordinates|coordinate/i.test(k));
          for (const key of combinedKeys) {
            const v = (trackRow[key] || '').toString();
            // Try comma separated or space separated values
            const parts = v.split(/,|\s+/).map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
              const latVal = parseFloat(parts[0]);
              const lngVal = parseFloat(parts[1]);
              if (!isNaN(latVal) && !isNaN(lngVal)) return { lat: latVal, lng: lngVal };
            }
            // Also try to match lat,lng inside a longer string using regex
            const pairMatch = v.match(/(-?\d{1,3}\.\d+)[^0-9\-]+(-?\d{1,3}\.\d+)/);
            if (pairMatch) {
              const latVal = parseFloat(pairMatch[1]);
              const lngVal = parseFloat(pairMatch[2]);
              if (!isNaN(latVal) && !isNaN(lngVal)) return { lat: latVal, lng: lngVal };
            }
          }

          // Try scanning all values for a lat,lng pattern (covers unexpected column names)
          for (const val of Object.values(trackRow)) {
            const s = (val || '').toString();
            const pm = s.match(/(-?\d{1,3}\.\d+)[^0-9\-]+(-?\d{1,3}\.\d+)/);
            if (pm) {
              const latVal = parseFloat(pm[1]);
              const lngVal = parseFloat(pm[2]);
              if (!isNaN(latVal) && !isNaN(lngVal)) return { lat: latVal, lng: lngVal };
            }
          }

          // Last resort: look for any numeric-like fields that look like coords
          const numericVals = Object.values(trackRow).map(v => parseFloat((v||'').toString().replace(/[^0-9.\-]/g, ''))).filter(n => !isNaN(n));
          if (numericVals.length >= 2) {
            return { lat: numericVals[0], lng: numericVals[1] };
          }

          return { lat: null, lng: null };
        };

        const processedTrackingData = trackingData.map(track => {
          // Normalize Rep field - handle both 'Rep' and 'Rep Email'
          const repField = track.Rep || track['Rep Email'] || track['repEmail'] || '';
          
          // Normalize timestamp field - handle multiple possible field names
          const timestampField = track['MIN of Timestamp'] || track.timestamp || track.Timestamp || track['Timestamp'];
          const parsedTimestamp = parseTimestamp(timestampField);
          
          if (!parsedTimestamp) {
            return { ...track, Rep: repField, timestamp: null, hasValidTimestamp: false, hasValidCoords: false, parseError: 'Invalid timestamp' };
          }
          
          const coords = extractCoords(track);
          const hasValidCoords = coords.lat !== null && coords.lng !== null && !isNaN(coords.lat) && !isNaN(coords.lng);
          
          return {
            ...track,
            Rep: repField, // Normalize to 'Rep' for consistency
            timestamp: parsedTimestamp,
            hasValidTimestamp: true,
            hasValidCoords,
            lat: coords.lat,
            lng: coords.lng,
            parseError: hasValidCoords ? null : 'Invalid or missing coordinates'
          };
        });

        // Always log tracking data status for heatmap troubleshooting
        console.log(`[useRepData] 📊 Tracking data loaded: ${trackingData.length} raw points`);
        const validCoordsCount = processedTrackingData.filter(t => t.hasValidCoords).length;
        console.log(`[useRepData] 📊 Valid coordinates: ${validCoordsCount} / ${processedTrackingData.length} points`);
        
        if (DEBUG_REP_ROUTES || typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debugHeatmap') === '1') {
          console.log(`[useRepData] 📊 Points with valid timestamps: ${processedTrackingData.filter(t => t.hasValidTimestamp).length}`);
          console.log(`[useRepData] 📊 Points with parse errors: ${processedTrackingData.filter(t => t.parseError).length}`);
          if (trackingData.length > 0) {
            console.log('[useRepData] Sample raw tracking data:', trackingData[0]);
            const validPoints = processedTrackingData.filter(t => t.hasValidCoords);
            if (validPoints.length > 0) {
              console.log('[useRepData] Sample processed point with coords:', validPoints[0]);
            } else {
              console.warn('[useRepData] ⚠️ No valid coordinates found in tracking data!');
              console.log('[useRepData] First few raw rows:', trackingData.slice(0, 3));
            }
          }
        }
        
        if (validCoordsCount === 0 && trackingData.length > 0) {
          console.warn('[useRepData] ⚠️ WARNING: Tracking data loaded but no valid coordinates found!');
          console.warn('[useRepData] This will prevent the heatmap from displaying.');
          console.log('[useRepData] Sample raw tracking row:', trackingData[0]);
        }

        setVisits(processedVisits);
        // debug logging removed

        setTrackingData(
          processedTrackingData.sort((a, b) => {
            // Handle null timestamps by putting them at the end
            if (!a.timestamp && !b.timestamp) return 0;
            if (!a.timestamp) return 1;
            if (!b.timestamp) return -1;
            return a.timestamp - b.timestamp;
          })
        );
      } catch (err) {
        setError(err.message);
        setVisits([]);
        setTrackingData([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return {
    visits,
    trackingData,
    loading,
    error,
    refetch: () => {
      setLoading(true);
      // Re-trigger useEffect
      setVisits([]);
      setTrackingData([]);
      setError(null);
      
    }
  };
}

export function useFilteredVisits(visits, selectedAssignee, dateRange) {
  return useMemo(() => {
    let filtered = visits.filter(v => !selectedAssignee || v.Assignee === selectedAssignee);
    
    if (dateRange.start && dateRange.end) {
      filtered = filtered.filter(v => isDateInRange(v._dt, dateRange.start, dateRange.end));
    }
    
    return filtered.sort((a, b) => a._dt - b._dt);
  }, [visits, selectedAssignee, dateRange]);
}

export function useFraudDetection(visits) {
  return useMemo(() => {
    const visitsWithFraud = visits.map(visit => {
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
      } else {
        return { ...visit, fraudReason: null };
      }

      // 2. Check for duplicate or very close locations within time window
      // ...additional fraud detection logic...

      return { ...visit, fraudReason: reason };
    }).filter(Boolean);

    return visitsWithFraud;
  }, [visits]);
}
