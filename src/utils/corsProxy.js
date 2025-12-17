// CORS Proxy Utility
// This provides a workaround for CORS issues with Google Apps Script
// until the Apps Script is properly deployed with CORS headers

const CORS_PROXY_URL = 'https://cors-anywhere.herokuapp.com/';
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwGYE-wGLdBME9b0sVkOFQebzdyKNiBYZ74i1CufX4Ho0GVqxHUOqMtBIBeoNt9qhgm4A/exec';

// Alternative CORS proxy services (ordered by reliability)
const CORS_PROXY_SERVICES = [
  // AllOrigins raw returns the target response directly with proper CORS
  'https://api.allorigins.win/raw?url=',
  // AllOrigins get wraps content as { contents, status }
  'https://api.allorigins.win/get?url=',
  // Generic proxy
  'https://corsproxy.io/?'
];

export function createCorsProxyUrl(params) {
  const url = new URL(GOOGLE_APPS_SCRIPT_URL);
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== '') {
      url.searchParams.append(key, params[key]);
    }
  });
  
  return `${CORS_PROXY_URL}${url.toString()}`;
}

export async function fetchWithCorsProxy(params) {
  try {
    const proxyUrl = createCorsProxyUrl(params);
    
    const response = await fetch(proxyUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn('CORS proxy failed, falling back to direct request:', error);
    
    // Fallback to direct request (will likely fail due to CORS)
    const url = new URL(GOOGLE_APPS_SCRIPT_URL);
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== '') {
        url.searchParams.append(key, params[key]);
      }
    });
    
    const response = await fetch(url.toString());
    return await response.json();
  }
}

// Alternative: Use a different CORS proxy service
export function createAlternativeCorsUrl(params) {
  const url = new URL(GOOGLE_APPS_SCRIPT_URL);
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== '') {
      url.searchParams.append(key, params[key]);
    }
  });
  
  // Use allorigins.win as alternative CORS proxy
  return `https://api.allorigins.win/get?url=${encodeURIComponent(url.toString())}`;
}

export async function fetchWithAllOrigins(params) {
  // Try multiple CORS proxy services
  for (let i = 0; i < CORS_PROXY_SERVICES.length; i++) {
    try {
      const service = CORS_PROXY_SERVICES[i];
      let proxyUrl;
      
      // Build target and proxy URLs
      const targetUrl = createTargetUrl(params);
      if (service.includes('allorigins.win/get')) {
        // AllOrigins GET variant that wraps response
        proxyUrl = `${service}${encodeURIComponent(targetUrl)}`;
      } else {
        // RAW or generic proxy which expects the encoded URL appended
        proxyUrl = `${service}${encodeURIComponent(targetUrl)}`;
      }
      
      console.log(`Trying CORS proxy service ${i + 1}/${CORS_PROXY_SERVICES.length}:`, service);
      
      // Per-request timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(proxyUrl, { signal: controller.signal });
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // Try to parse JSON; if content-type is text/html, skip
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        console.warn(`CORS proxy service ${i + 1} returned HTML; trying next`);
        continue;
      }
      const data = await response.json();
      
      // Handle different response formats
      let jsonData;
      if (data && typeof data === 'object' && 'contents' in data) {
        // AllOrigins format
        jsonData = data.contents;
      } else if (data && typeof data === 'object' && 'data' in data) {
        // Some proxies return data in a 'data' field
        jsonData = data.data;
      } else {
        // Direct JSON response
        jsonData = data;
      }
      
      // Check if contents is valid JSON
      try {
        const result = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
        
        // Validate that we got a proper response
        if (result && (result.success !== false || result.results !== undefined)) {
          console.log(`CORS proxy service ${i + 1} succeeded`);
          return result;
        }
        
        throw new Error('Invalid response format');
      } catch (parseError) {
        console.error(`Failed to parse JSON from CORS proxy service ${i + 1}:`, parseError);
        console.error('Raw contents:', jsonData);
        
        // If the contents look like HTML (error page), try next service
        if (typeof jsonData === 'string' && (jsonData.includes('<!DOCTYPE') || jsonData.includes('<html'))) {
          console.warn(`CORS proxy service ${i + 1} returned HTML error page, trying next service`);
          continue;
        }
        
        throw parseError;
      }
    } catch (error) {
      console.warn(`CORS proxy service ${i + 1} failed:`, error);
      
      // If this is the last service, return fallback
      if (i === CORS_PROXY_SERVICES.length - 1) {
        console.warn('All CORS proxy services failed, using fallback');
        return {
          success: false,
          message: 'API temporarily unavailable - all CORS proxies failed',
          results: [],
          total_count: 0,
          page: 1,
          limit: 50,
          total_pages: 0,
          timestamp: new Date()
        };
      }
    }
  }
}

// Helper function to create target URL
function createTargetUrl(params) {
  const url = new URL(GOOGLE_APPS_SCRIPT_URL);
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== '') {
      url.searchParams.append(key, params[key]);
    }
  });
  return url.toString();
}
