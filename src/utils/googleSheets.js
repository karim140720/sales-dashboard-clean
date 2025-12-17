// Utility to fetch and parse Google Sheets CSV as array of objects
import Papa from 'papaparse'

export async function fetchGoogleSheetData(sheetCsvUrl, tabGid) {
  let url = sheetCsvUrl
  if (tabGid) {
    url += `&gid=${tabGid}`
  }
  const res = await fetch(url)
  const csv = await res.text()
  
  // Temporarily suppress Papa Parse duplicate headers warnings
  const originalWarn = console.warn
  console.warn = (...args) => {
    // Only suppress the specific duplicate headers warning
    if (args[0] && typeof args[0] === 'string' && args[0].includes('Duplicate headers found and renamed')) {
      return
    }
    originalWarn.apply(console, args)
  }
  
  try {
    const parsed = Papa.parse(csv, { 
      header: true, 
      skipEmptyLines: true
    })
    return parsed.data
  } finally {
    // Restore original console.warn
    console.warn = originalWarn
  }
}
