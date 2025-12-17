// Simple SHA-256 hashing utility for passwords
export async function hashPassword(password) {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const encoder = new TextEncoder()
    const data = encoder.encode(password)
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  } else if (typeof require !== 'undefined') {
    // Node.js fallback for SSR or build tools
    const crypto = require('crypto')
    return crypto.createHash('sha256').update(password).digest('hex')
  } else {
    throw new Error('No crypto support for hashing')
  }
}
