// Name mapping utility - maps emails to names using Targets sheet (same as KPI leaderboard)
import { fetchData } from '../../../utils/unifiedDataService'

const isDev = import.meta.env.MODE === 'development'

let nameMappingCache = null
let cacheTimestamp = null
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

/**
 * Build email to name mapping from Targets sheet
 * @returns {Promise<Object>} Object mapping email -> name
 */
export async function buildEmailToNameMapping() {
  // Check cache first
  if (nameMappingCache && cacheTimestamp && Date.now() - cacheTimestamp < CACHE_DURATION) {
    return nameMappingCache
  }

  try {
    if (isDev) {
      console.log('📋 Building email to name mapping from Targets (unified data service)...')
    }

    // Fetch targets using unified data service (Google Sheets only)
    const targets = await fetchData(
      'targets',
      {
        select: '*',
        order: { column: 'email', ascending: true },
      },
      'fetchTargets' // Google Sheets fallback action
    )
    
    if (!targets || !Array.isArray(targets)) {
      if (isDev) console.warn('⚠️ No targets data found')
      return {}
    }

    // Build mapping: email -> name
    const emailToName = {}
    targets.forEach(target => {
      const email = (target.email || target.Email || '').toString().trim().toLowerCase()
      const name = (target.user || target.User || target.name || '').toString().trim()
      
      if (email && name) {
        emailToName[email] = name
        // Also map without dots and spaces for better matching
        emailToName[email.replace(/[.\s]/g, '')] = name
      }
    })

    // Cache the result
    nameMappingCache = emailToName
    cacheTimestamp = Date.now()

    if (isDev) {
      console.log(`✅ Built email to name mapping: ${Object.keys(emailToName).length} entries`)
    }

    return emailToName
  } catch (error) {
    if (isDev) {
      console.error('❌ Error building email to name mapping:', error)
    }
    return {}
  }
}

/**
 * Get display name for a user (email or name)
 * @param {string} userIdentifier - Email or name
 * @param {Object} emailToNameMapping - Optional pre-built mapping
 * @returns {Promise<string>} Display name
 */
export async function getUserDisplayName(userIdentifier, emailToNameMapping = null) {
  if (!userIdentifier) return 'Unknown'

  const mapping = emailToNameMapping || await buildEmailToNameMapping()
  
  // If it's an email, try to map it
  if (userIdentifier.includes('@')) {
    const email = userIdentifier.toLowerCase().trim()
    const name = mapping[email] || mapping[email.replace(/[.\s]/g, '')]
    if (name) return name
    // Fallback: use part before @
    return email.split('@')[0]
  }

  // If it's already a name, check if we have a mapping (reverse lookup)
  // Otherwise return as-is
  return userIdentifier
}

/**
 * Get display name synchronously (uses cache if available)
 * @param {string} userIdentifier - Email or name
 * @returns {string} Display name
 */
export function getUserDisplayNameSync(userIdentifier) {
  if (!userIdentifier) return 'Unknown'

  // Use cache if available
  if (nameMappingCache) {
    if (userIdentifier.includes('@')) {
      const email = userIdentifier.toLowerCase().trim()
      const name = nameMappingCache[email] || nameMappingCache[email.replace(/[.\s]/g, '')]
      if (name) return name
      return email.split('@')[0]
    }
    return userIdentifier
  }

  // If no cache, fallback to simple extraction
  if (userIdentifier.includes('@')) {
    return userIdentifier.split('@')[0]
  }
  return userIdentifier
}

