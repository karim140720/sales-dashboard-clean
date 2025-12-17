// Custom hook for map data and route calculation
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { parseLatLng, getDistance } from '../utils/mapUtils';
import { CONFIG } from '../config/constants';

export function useMapData(visits, selectedAssignee, dateRange) {
  const [routeLine, setRouteLine] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceTimeoutRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Calculate route points from visits
  const routePoints = useMemo(() => {
    return visits.map(v => parseLatLng(v._loc)).filter(Boolean);
  }, [visits]);

  // Debounced route calculation function
  const getORSRoute = useCallback(async () => {
    // Clear previous timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setRouteLine([]);
    if (routePoints.length < 2) return;
    
    setLoading(true);
    
    try {
      let coords = routePoints
        .filter(p => p && !isNaN(p.lat) && !isNaN(p.lng))
        .map(p => [p.lng, p.lat]);
      
      if (coords.length < 2) return;
      
      // Limit coordinates for API performance
      if (coords.length > 50) {
        const sampled = [];
        const step = (coords.length - 1) / 49;
        for (let i = 0; i < 50; i++) {
          sampled.push(coords[Math.round(i * step)]);
        }
        coords = sampled;
      }

        // Skip Netlify function in development, use direct API
        let res;
        try {
          // For local development, skip the proxy and go directly to ORS API
          res = await fetch(
            'https://api.openrouteservice.org/v2/directions/driving-car/geojson',
            {
              method: 'POST',
              headers: { 
                Authorization: CONFIG.API_KEYS.ORS, 
                'Content-Type': 'application/json' 
              },
              body: JSON.stringify({ coordinates: coords }),
              signal: abortControllerRef.current.signal,
            }
          );
          console.log('Direct ORS API response status:', res.status);
        } catch (directError) {
          if (directError.name === 'AbortError') return;
          console.error('ORS API failed:', directError);
          throw directError;
        }
      
      if (!res.ok) throw new Error(`ORS error: ${res.status}`);
      
      const data = await res.json();
      if (data.features && data.features[0] && data.features[0].geometry) {
        const line = data.features[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        setRouteLine(line);
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Error calculating route:', error);
        setRouteLine([]);
      }
    } finally {
      setLoading(false);
    }
  }, [routePoints]);

  // Calculate route with debouncing
  useEffect(() => {
    // Debounce the route calculation by 500ms
    debounceTimeoutRef.current = setTimeout(() => {
      getORSRoute();
    }, 500);

    // Cleanup function
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [getORSRoute]);

  // Calculate visit statistics with performance optimization
  const visitStats = useMemo(() => {
    if (visits.length === 0) return null;

    let totalIdle = 0;
    let totalDistance = 0;
    const timeline = [];

    // Limit processing to avoid performance issues
    const maxVisits = 1000;
    const visitsToProcess = visits.slice(0, maxVisits);

    visitsToProcess.forEach((visit, i) => {
      let idleMins = null;
      let distKm = null;

      if (i > 0) {
        const prevVisit = visitsToProcess[i - 1];
        idleMins = (visit._dt - prevVisit._dt) / 60000;
        
        const prevLoc = parseLatLng(prevVisit._loc);
        const currLoc = parseLatLng(visit._loc);
        
        if (prevLoc && currLoc) {
          distKm = getDistance(prevLoc.lat, prevLoc.lng, currLoc.lat, currLoc.lng);
          totalDistance += distKm;
        }
        
        if (!isNaN(idleMins)) totalIdle += idleMins;
      }

      timeline.push({ ...visit, idleMins, distKm });
    });

    const firstVisit = timeline[0];
    const lastVisit = timeline[timeline.length - 1];
    const totalDayMins = firstVisit && lastVisit ? (lastVisit._dt - firstVisit._dt) / 60000 : 0;
    const avgIdle = timeline.length > 1 ? totalIdle / (timeline.length - 1) : 0;
    const idlePeriods = timeline.filter(v => v.idleMins && v.idleMins > 60).length;

    return {
      timeline,
      firstVisit,
      lastVisit,
      totalDayMins,
      avgIdle,
      idlePeriods,
      totalDistance
    };
  }, [visits]);

  // Calculate visits per hour for chart
  const chartData = useMemo(() => {
    if (!visitStats) return null;

    const hours = Array.from({ length: 24 }, (_, i) => i);
    const visitsPerHour = hours.map(h => 
      visitStats.timeline.filter(v => v._dt.getHours() === h).length
    );

    return {
      labels: hours.map(h => `${h}:00`),
      datasets: [
        {
          label: 'عدد الزيارات',
          data: visitsPerHour,
          fill: true,
          backgroundColor: 'rgba(0,123,255,0.2)',
          borderColor: '#0d6efd',
          pointBackgroundColor: '#0d6efd',
          tension: 0.4,
          pointRadius: 5,
        },
      ],
    };
  }, [visitStats]);

  return {
    routePoints,
    routeLine,
    visitStats,
    chartData,
    loading
  };
}
