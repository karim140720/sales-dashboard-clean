// Data service for Google Sheets integration
import Papa from 'papaparse';
import { CONFIG } from '../config/constants';

async function fetchSheet({ sheetId, gid, headers, keepAllFields = false }) {
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  // Debug logging: enable by adding ?debugRepRoutes=1 to the URL
  // debug logging removed
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error fetching sheet: ${res.status}`);
  const text = await res.text();
  
  // Temporarily suppress Papa Parse duplicate headers warnings
  const originalWarn = console.warn;
  console.warn = (...args) => {
    // Only suppress the specific duplicate headers warning
    if (args[0] && typeof args[0] === 'string' && args[0].includes('Duplicate headers found and renamed')) {
      return;
    }
    originalWarn.apply(console, args);
  };
  
  return new Promise((resolve, reject) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        // Restore original console.warn
        console.warn = originalWarn;
        if (results.errors.length) {
          reject(results.errors);
        } else {
          // If caller asked to keep all parsed fields, return raw parsed rows
          if (keepAllFields) {
            console.log(`[fetchSheet] 📥 Returning ${results.data.length} raw rows with all fields`);
            resolve(results.data);
            return;
          }

          const data = results.data.map(row => {
            const newRow = {};
            headers.forEach(h => {
              newRow[h] = row[h] || '';
            });
            return newRow;
          });
          console.log(`[fetchSheet] 📥 Returning ${data.length} rows with ${headers.length} selected fields`);
          resolve(data);
        }
      },
      error: (err) => {
        // Restore original console.warn
        console.warn = originalWarn;
        reject(err);
      },
    });
  });
}

export async function fetchVisitsData() {
  try {
    const data = await fetchSheet({ 
      sheetId: CONFIG.SHEETS.ID, 
      gid: CONFIG.SHEETS.VISITS_GID, 
      headers: CONFIG.VISIT_HEADERS 
    });
    return data;
  } catch (error) {
    console.error('Error fetching visits data:', error);
    throw error;
  }
}

export async function fetchTrackingData() {
  try {
    console.log('[fetchTrackingData] 🔍 Fetching tracking data from GID:', CONFIG.SHEETS.TRACKING_GID);
    // Try primary tracking GID first, then fall back to a small list of likely GIDs
    const candidateGids = Array.from(new Set([
      CONFIG.SHEETS.TRACKING_GID,
      '1227186636', // common Customers/related tab (fallback) // CRM tab gid (fallback)
      '0'
    ]));

    let data = [];
    for (const gid of candidateGids) {
        console.log(`[fetchTrackingData] Trying GID: ${gid}`);
        const attempt = await fetchSheet({
          sheetId: CONFIG.SHEETS.ID,
          gid,
          headers: CONFIG.TRACKING_HEADERS,
          keepAllFields: true
        });
        if (attempt && attempt.length > 0) {
          console.log(`[fetchTrackingData] ✅ Found ${attempt.length} rows in GID ${gid}`);
          console.log(`[fetchTrackingData] Sample row:`, attempt[0]);
          data = attempt;
          break;
        } else {
          console.log(`[fetchTrackingData] ⚠️ No data found in GID ${gid}`);
        }
    }
    if (data.length === 0) {
      console.error('[fetchTrackingData] ❌ No tracking data found in any candidate GID');
      throw new Error('No tracking data found in any candidate GID');
    }
    console.log(`[fetchTrackingData] ✅ Returning ${data.length} tracking data points`);
    return data;
  } catch (error) {
    console.error('[fetchTrackingData] ❌ Error fetching tracking data:', error);
    throw error;
  }
}

export async function fetchAllData() {
  try {
    const [visitsData, trackingData] = await Promise.all([
      fetchVisitsData(),
      fetchTrackingData()
    ]);
    return { visitsData, trackingData };
  } catch (error) {
    console.error('Error fetching all data:', error);
    throw error;
  }
}

// Special function for RepRoutes that includes photo_id field
export async function fetchRepRoutesData() {
  try {
    const [visitsData, trackingData] = await Promise.all([
      fetchSheet({ 
        sheetId: CONFIG.SHEETS.ID, 
        gid: CONFIG.SHEETS.VISITS_GID, 
        headers: [...CONFIG.VISIT_HEADERS, 'photo_id'] // Add photo_id to headers
      }),
      fetchTrackingData()
    ]);
    return { visitsData, trackingData };
  } catch (error) {
    console.error('Error fetching RepRoutes data:', error);
    throw error;
  }
}

//TODAY'S TARGETS
export async function fetchTodayTargets() {
  try {
    const data = await fetchSheet({
      sheetId: CONFIG.SHEETS.ID,
      gid: CONFIG.SHEETS.TARGETS_GID,
      headers: CONFIG.TARGET_HEADERS
    });
    return data;
  } catch (error) {
    console.error('Error fetching today targets:', error);
    throw error;
  }
}