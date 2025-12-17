// googleSheets.js
import Papa from 'papaparse'
import { MAIN_SHEET } from '../../config/googleSheetsConfig'

// Use centralized configuration
const SHEET_BASE_URL = MAIN_SHEET.CSV_EXPORT_BASE_URL
const SHEET_GIDS = MAIN_SHEET.SHEET_GIDS

// Simple in-memory cache for sheet data
const sheetCache = new Map()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

function getCachedData(sheetName) {
  const cached = sheetCache.get(sheetName)
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log(`Using cached data for ${sheetName}`)
    return cached.data
  }
  return null
}

function setCachedData(sheetName, data) {
  // Limit cache size to prevent memory issues
  if (sheetCache.size > 10) {
    const firstKey = sheetCache.keys().next().value
    sheetCache.delete(firstKey)
  }

  sheetCache.set(sheetName, {
    data,
    timestamp: Date.now()
  })
}

async function getSheetData(_, sheetName) {
  try {
    // Check cache first
    const cachedData = getCachedData(sheetName)
    if (cachedData) {
      return cachedData
    }

    const gid = SHEET_GIDS[sheetName] || '0'
    const url = `${SHEET_BASE_URL}&gid=${gid}`

    console.log(`Fetching sheet data for: ${sheetName} (GID: ${gid})`)

    // Add timeout to prevent hanging requests (reduced from 10s to 5s for faster failure)
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Cache-Control': 'no-cache'
      }
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      console.error(`Failed to fetch sheet data for ${sheetName}:`, {
        status: response.status,
        statusText: response.statusText,
        url: url
      })

      // Return empty array for 400/403 errors (likely permission issues)
      if (response.status === 400 || response.status === 403) {
        console.warn(`Sheet "${sheetName}" is not accessible. This might be due to sharing permissions.`)
        return []
      }

      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const csv = await response.text()

    // Check if CSV is empty or contains error message
    if (!csv || csv.trim().length === 0) {
      console.warn(`Sheet "${sheetName}" returned empty data`)
      return []
    }

    // Temporarily suppress Papa Parse duplicate headers warnings
    const originalWarn = console.warn
    console.warn = (...args) => {
      // Only suppress the specific duplicate headers warning
      if (args[0] && typeof args[0] === 'string' && args[0].includes('Duplicate headers found and renamed')) {
        return
      }
      originalWarn.apply(console, args)
    }

    return new Promise((resolve) => {
      Papa.parse(csv, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          // Restore original console.warn
          console.warn = originalWarn
          console.log(`Successfully parsed ${results.data.length} rows from sheet "${sheetName}"`)

          // Cache the results
          setCachedData(sheetName, results.data)
          resolve(results.data)
        },
        error: (error) => {
          console.error(`Error parsing CSV for sheet "${sheetName}":`, error)
          console.warn = originalWarn
          resolve([])
        }
      })
    })
  } catch (error) {
    // Don't log AbortError as errors - they're expected during cleanup/unmount
    if (error.name === 'AbortError') {
      console.debug(`Request aborted for "${sheetName}" (component unmounted or timeout)`)
      return [] // Return empty array instead of throwing
    }
    console.error(`Error fetching sheet data for "${sheetName}":`, error)
    return []
  }
}

// Batch fetch multiple sheets efficiently
export async function getMultipleSheets(sheetNames) {
  console.log('Batch fetching sheets:', sheetNames)

  // Check cache for already loaded sheets
  const uncachedSheets = sheetNames.filter(name => !getCachedData(name))

  if (uncachedSheets.length === 0) {
    // All sheets are cached
    console.log('All requested sheets are cached')
    return sheetNames.map(name => getCachedData(name))
  }

  try {
    // Fetch uncached sheets in parallel
    const fetchPromises = uncachedSheets.map(async (sheetName) => {
      try {
        const data = await getSheetData(null, sheetName)
        return { sheetName, data }
      } catch (error) {
        console.error(`Failed to fetch ${sheetName}:`, error)
        return { sheetName, data: [] }
      }
    })

    const results = await Promise.all(fetchPromises)

    // Return results in the same order as requested
    return sheetNames.map(name => {
      const result = results.find(r => r.sheetName === name)
      return result ? result.data : getCachedData(name) || []
    })
  } catch (error) {
    console.error('Error in batch fetch:', error)
    return sheetNames.map(name => getCachedData(name) || [])
  }
}

// Named export for getSheetData
export { getSheetData }

// Default export for backward compatibility
export default { getSheetData }
