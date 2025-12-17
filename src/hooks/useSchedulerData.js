import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import googleSheets from '../views/dashboard/googleSheets';
import { extractTrackingCoords } from '../views/pages/Customers/utils/locationUtils';

/**
 * Custom hook for fetching and managing scheduler data
 * Integrates with existing customer, visit, and CRM data
 */
export function useSchedulerData() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [visits, setVisits] = useState([]);
  const [crmActivities, setCrmActivities] = useState([]);
  const [formsData, setFormsData] = useState([]);
  const [userLocationTrackingPoints, setUserLocationTrackingPoints] = useState([]);
  const [todaysTargetCustomerIds, setTodaysTargetCustomerIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const responseCacheRef = useRef(new Map());

  // Fetch all customers
const fetchCustomers = useCallback(async () => {
    try {
        // Try fetching customers from the central Google Sheet (GID 0 / Current Active Customers)
        const cached = responseCacheRef.current.get('customers');
        if (cached) return cached;

        const sheetRows = await googleSheets.getSheetData(null, 'Current Active Customers');
        let customerList = Array.isArray(sheetRows) ? sheetRows : [];

        // If sheetRows is empty, fall back to Apps Script endpoint
        if (!customerList || customerList.length === 0) {
          try {
            const BASE_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';
            const response = await fetch(
              `${BASE_URL}?action=getAllCustomers&uid=${user?.uid || 'unknown'}`,
              { method: 'GET' }
            );
            if (response.ok) {
              const data = await response.json();
              customerList = data.data || [];
            }
          } catch (err) {
            console.warn('Apps Script fallback for customers failed:', err);
            customerList = [];
          }
        }

        const mapped = customerList
          .filter((row) => row && (row['Customer Name'] || row.CustomerName || row.name))
          .map((c, idx) => {
            // try to parse latitude/longitude from common fields or from combined 'Customer Location'
            const rawLat = c.Latitude || c.lat || c.Lat || c['Lat'] || '';
            const rawLng = c.Longitude || c.lng || c.Lng || c['Lng'] || '';
            let lat = parseFloat(rawLat);
            let lng = parseFloat(rawLng);

            // if lat/lng not valid, try parsing combined Customer Location (e.g., '24.5980473,46.7365921')
            const combined = c['Customer Location'] || c.CustomerLocation || c['Customer Location (LatLng)'] || '';
            if ((!isFinite(lat) || !isFinite(lng)) && combined && typeof combined === 'string') {
              const parts = combined.split(',').map(p => p && p.trim()).filter(Boolean);
              if (parts.length >= 2) {
                const pLat = parseFloat(parts[0]);
                const pLng = parseFloat(parts[1]);
                if (isFinite(pLat) && isFinite(pLng)) {
                  lat = pLat;
                  lng = pLng;
                }
              }
            }

            // final fallbacks
            const finalLat = isFinite(lat) ? lat : null;
            const finalLng = isFinite(lng) ? lng : null;

            return {
              id: c.CustomerID || c['Customer ID'] || idx,
              CustomerName: c['Customer Name'] || c.CustomerName || c.name || 'Unknown',
              Latitude: finalLat,
              Longitude: finalLng,
              District: c.District || c.Districts || 'N/A',
              grade: c['Class'] || c['Class_type'] || c.grade || c.Class || 'C',
              Area: c['City'] || c.Area || '',
              Assignee: c.Assignee || c.AssignedTo || 'Unassigned',
              Phone: c['Phone Number'] || c.Phone || '',
              Email: c.Email || '',
              CustomerLocation: combined || '',
              Target: c.Target || '',
              visit_date: c.visit_date || c['Visit Date'] || '',
              Customer_Info: c.Customer_Info || c['Customer Info'] || '',
              ...c,
            };
          });

        responseCacheRef.current.set('customers', mapped);
        return mapped;
    } catch (err) {
        console.error('Error fetching customers:', err);
        setError('Failed to fetch customers');
        return [];
    }
}, [user]);

  // Fetch all visits for analysis
  const fetchVisits = useCallback(async () => {
    try {
      const BASE_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';
      
      const response = await fetch(
        `${BASE_URL}?action=getAllVisits&uid=${user?.uid || 'unknown'}`,
        { method: 'GET' }
      );
      
      if (!response.ok) throw new Error('Failed to fetch visits');
      
      const data = await response.json();
      return data.data || [];
    } catch (err) {
      console.error('Error fetching visits:', err);
      return [];
    }
  }, [user]);

  // Fetch CRM activities
  const fetchCrmActivities = useCallback(async () => {
    try {
        const BASE_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';
        
      const response = await fetch(
        `${BASE_URL}?action=getCRMActivities&uid=${user?.uid || 'unknown'}`,
        { method: 'GET' }
      );
      
      if (!response.ok) throw new Error('Failed to fetch CRM activities');
      
      const data = await response.json();
      return data.data || [];
    } catch (err) {
      console.error('Error fetching CRM activities:', err);
      return [];
    }
  }, [user]);

  // Load all data on component mount
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const loadAllData = async () => {
      setLoading(true);
      setError(null);

      try {
        // PHASE 0: fetch customers (critical for UI) using existing API
        const customerData = await fetchCustomers();
        setCustomers(customerData || []);

        // PHASE 1: fetch visits / crm / forms (use cached values when available)
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';

        const cachedVisits = responseCacheRef.current.get('visits');
        const cachedCrm = responseCacheRef.current.get('crm');
        const cachedForms = responseCacheRef.current.get('forms');

        let visitsData = cachedVisits;
        let crmData = cachedCrm;
        let forms = cachedForms;

        const fetchPromises = [];

        if (!cachedVisits) {
          fetchPromises.push(
            googleSheets.getSheetData(spreadsheetId, 'Visits')
              .then((data) => {
                visitsData = Array.isArray(data) ? data : [];
                responseCacheRef.current.set('visits', visitsData);
                return visitsData;
              })
              .catch(() => [])
          );
        }

        if (!cachedCrm) {
          fetchPromises.push(
            googleSheets.getSheetData(spreadsheetId, 'CRM')
              .then((data) => {
                crmData = Array.isArray(data) ? data : [];
                responseCacheRef.current.set('crm', crmData);
                return crmData;
              })
              .catch(() => [])
          );
        }

        if (!cachedForms) {
          fetchPromises.push(
            googleSheets.getSheetData(spreadsheetId, 'Forms')
              .then((data) => {
                forms = Array.isArray(data) ? data : [];
                responseCacheRef.current.set('forms', forms);
                return forms;
              })
              .catch(() => [])
          );
        }

        if (fetchPromises.length > 0) {
          await Promise.all(fetchPromises);
        }

        setVisits(visitsData || []);
        setCrmActivities(crmData || []);
        setFormsData(forms || []);

        // PHASE 2: background fetch location tracking (low priority)
        setTimeout(async () => {
          try {
            const cachedTracking = responseCacheRef.current.get('tracking');
            let trackingData = cachedTracking;

            if (!cachedTracking) {
              const [tracking1, tracking2] = await Promise.all([
                googleSheets.getSheetData(spreadsheetId, 'Location Tracking').catch(() => null),
                googleSheets.getSheetData(spreadsheetId, 'Locations').catch(() => null),
              ]);

              trackingData = tracking1 || tracking2 || [];
              responseCacheRef.current.set('tracking', trackingData);
            }

            if (user && Array.isArray(trackingData) && trackingData.length > 0) {
              const userEmail = (user.email || user.username || '').trim().toLowerCase();
              const userRole = (user.role || '').toLowerCase();

              const filteredTracking = trackingData.filter((track) => {
                if (userRole === 'admin' || userRole === 'supervisor' || userRole === 'manager') {
                  return true;
                }
                const trackRep = (track.Rep || track['Rep Email'] || track['repEmail'] || '').trim().toLowerCase();
                return trackRep === userEmail;
              });

              const trackingPoints = filteredTracking
                .map((t) => extractTrackingCoords(t))
                .filter((coord) => coord !== null);

              setUserLocationTrackingPoints(trackingPoints);
            } else {
              setUserLocationTrackingPoints([]);
            }
          } catch (err) {
            console.error('Error fetching tracking data:', err);
            setUserLocationTrackingPoints([]);
          }
        }, 500);

      } catch (err) {
        console.error('Error loading scheduler data:', err);
        setError('Failed to load scheduler data');
      } finally {
        setLoading(false);
      }
    };

    loadAllData();
  }, [user, fetchCustomers]);

  // Load today's target customers from Google Sheets - extracted as useCallback for reusability
  const loadTodaysTargets = useCallback(async (skipCache = false) => {
    try {
      const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

      // Check if Today's Target sheet exists and fetch data
      let todaysTargets = null;

      if (!skipCache) {
        const cachedTargets = responseCacheRef.current.get('todaysTargets');
        if (cachedTargets) {
          todaysTargets = cachedTargets;
        }
      }

      if (!todaysTargets) {
        try {
          // Use the correct sheet name that maps to GID 1009658752
          todaysTargets = await googleSheets.getSheetData(spreadsheetId, "Today's Target");
          responseCacheRef.current.set('todaysTargets', todaysTargets || []);

          if (todaysTargets && todaysTargets.length > 0) {
            console.log(`✅ Loaded ${todaysTargets.length} rows from Today's Target sheet (GID: 1009658752)`);
            console.log('Sample row:', todaysTargets[0]);
          }
        } catch (err) {
          console.error("❌ Today's Target sheet not found or error reading:", err);
          console.warn("Make sure \"Today's Target\" sheet exists with GID 1009658752");
          todaysTargets = [];
        }
      }

      if (!Array.isArray(todaysTargets) || todaysTargets.length === 0) {
        setTodaysTargetCustomerIds(new Set());
        return;
      }

      // Filter for today's date and current user (if not admin)
      const userRole = (user?.role || '').toLowerCase();
      const userEmail = (user?.email || user?.username || '').trim().toLowerCase();

      const firstFewRows = todaysTargets.slice(0, 5).map(r => ({ 
        Date: r.Date, 
        Assignee: r.Assignee || r['Assignee'],
        'Customer ID': r['Customer ID'] || r.CustomerID,
        'Customer Name': r['Customer Name']
      }));

      console.log('🔍 DEBUG loadTodaysTargets:', { 
        todayStr, 
        totalRows: todaysTargets.length,
        userRole,
        userEmail,
        firstFewRows: JSON.stringify(firstFewRows, null, 2)
      });

      const filtered = todaysTargets.filter((row, idx) => {
        const rowDate = row.Date || row['Date'];
        if (!rowDate) {
          if (idx < 5) console.log(`❌ Row ${idx}: No date field`);
          return false;
        }

        let rowDateStr = '';
        if (rowDate instanceof Date) {
          rowDateStr = rowDate.toISOString().split('T')[0];
        } else if (typeof rowDate === 'string') {
          if (rowDate.includes('T')) {
            rowDateStr = rowDate.split('T')[0];
          } else if (rowDate.match(/^\d{4}-\d{2}-\d{2}/)) {
            rowDateStr = rowDate.split(' ')[0];
          } else if (rowDate.match(/^\d{2}\/\d{2}\/\d{4}/)) {
            const [d, m, y] = rowDate.split('/');
            rowDateStr = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
          }
        }

        const dateMatches = rowDateStr === todayStr;
        if (idx < 5) console.log(`Row ${idx}: Date="${rowDate}" -> "${rowDateStr}", matches=${dateMatches}, today="${todayStr}"`);

        if (!dateMatches) return false;

        if (userRole !== 'admin' && userRole !== 'supervisor') {
          const rowAssignee = (row.Assignee || row['Assignee'] || '').trim().toLowerCase();
          if (rowAssignee && rowAssignee !== userEmail && rowAssignee !== (user?.username || '').trim().toLowerCase()) {
            if (idx < 5) console.log(`Row ${idx}: Assignee mismatch - "${rowAssignee}" !== "${userEmail}"`);
            return false;
          }
        }

        if (idx < 5) console.log(`✅ Row ${idx} PASSED all filters`);
        return true;
      });

      const customerIds = new Set();
      filtered.forEach(row => {
        const customerId = row['Customer ID'] || row.CustomerID || row['Customer Name'];
        if (customerId) {
          customerIds.add(String(customerId).trim());
        }
      });

      const uniqueDates = [...new Set(todaysTargets
        .map(r => {
          const d = r.Date || r['Date'];
          if (!d) return null;
          if (typeof d === 'string') {
            if (d.includes('T')) return d.split('T')[0];
            if (d.match(/^\d{4}-\d{2}-\d{2}/)) return d.split(' ')[0];
            if (d.match(/^\d{2}\/\d{2}\/\d{4}/)) {
              const [day, month, year] = d.split('/');
              return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
            }
          }
          return null;
        })
        .filter(Boolean)
      )].sort().slice(-10);

      console.log('📌 Today\'s targets loaded:', { 
        date: todayStr, 
        count: customerIds.size, 
        customerIds: Array.from(customerIds).slice(0, 10),
        totalRowsInSheet: todaysTargets.length,
        filteredRows: filtered.length,
        recentDatesInSheet: uniqueDates,
        userRole,
        userEmail
      });
      setTodaysTargetCustomerIds(customerIds);
    } catch (err) {
      console.error("Error loading today's targets:", err);
      setTodaysTargetCustomerIds(new Set());
    }
  }, [user]);

  // Load today's targets on component mount and when user changes
  useEffect(() => {
    if (user) {
      loadTodaysTargets();
    }
  }, [user, loadTodaysTargets]);

  return {
    customers,
    visits,
    crmActivities,
    formsData,
    userLocationTrackingPoints,
    todaysTargetCustomerIds,
    loading,
    error,
    refetch: async () => {
      setLoading(true);
      try {
        const customerData = await fetchCustomers();
        // clear caches to force refetch
        responseCacheRef.current.delete('visits');
        responseCacheRef.current.delete('crm');
        responseCacheRef.current.delete('forms');
        const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';

        const [visData, crmData, forms] = await Promise.all([
          googleSheets.getSheetData(spreadsheetId, 'Visits').catch(() => []),
          googleSheets.getSheetData(spreadsheetId, 'CRM').catch(() => []),
          googleSheets.getSheetData(spreadsheetId, 'Forms').catch(() => []),
        ]);

        responseCacheRef.current.set('visits', visData || []);
        responseCacheRef.current.set('crm', crmData || []);
        responseCacheRef.current.set('forms', forms || []);

        setCustomers(customerData || []);
        setVisits(visData || []);
        setCrmActivities(crmData || []);
        setFormsData(forms || []);
      } finally {
        setLoading(false);
      }
    },
  };
}
