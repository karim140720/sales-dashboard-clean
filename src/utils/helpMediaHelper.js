/**
 * Help Media Helper - Utilities for Audio/Video Content in Help Pages
 * 
 * This helper provides functions to manage and display audio/video content
 * stored in Google Drive for the help center learning materials.
 */

// Google Drive folder ID for knowledge base media files
export const KBASE_FOLDER_ID = '1gOh3CVUts_rluL30mqf7TjAj1mmoKaEx'

/**
 * Convert Google Drive file ID to a viewable/direct download URL
 * @param {string} fileId - Google Drive file ID
 * @param {string} type - Media type ('audio', 'video', 'image')
 * @returns {string} - Direct URL for the media file
 */
export const getDriveMediaUrl = (fileId, type = 'video') => {
  if (!fileId) return null

  // For videos and audio, try multiple URL formats
  if (type === 'video') {
    return `https://drive.google.com/uc?export=download&id=${fileId}`
  } else if (type === 'audio') {
    return `https://drive.google.com/uc?export=download&id=${fileId}`
  } else if (type === 'image') {
    return `https://drive.google.com/uc?export=view&id=${fileId}`
  }

  return null
}

/**
 * Generate embeddable iframe URL for Google Drive files
 * @param {string} fileId - Google Drive file ID
 * @returns {string} - Embeddable iframe URL
 */
export const getDriveEmbedUrl = (fileId) => {
  if (!fileId) return null
  return `https://drive.google.com/file/d/${fileId}/preview`
}

/**
 * Generate multiple fallback URLs for better compatibility
 * @param {string} fileId - Google Drive file ID
 * @param {string} type - Media type
 * @returns {string[]} - Array of fallback URLs
 */
export const getFallbackUrls = (fileId, type = 'video') => {
  if (!fileId) return []

  const urls = []

  if (type === 'video' || type === 'audio') {
    urls.push(
      `https://drive.google.com/uc?export=download&id=${fileId}`,
      `https://drive.google.com/uc?id=${fileId}`,
      `https://drive.google.com/uc?export=view&id=${fileId}`,
    )
  } else if (type === 'image') {
    urls.push(
      `https://drive.google.com/uc?export=view&id=${fileId}`,
      `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`,
      `https://lh3.googleusercontent.com/d/${fileId}`
    )
  }

  return urls
}

/**
 * Get Google Drive preview URL (thumbnail)
 * @param {string} fileId - Google Drive file ID
 * @param {string} size - Size of thumbnail ('small', 'medium', 'large')
 * @returns {string} - Thumbnail URL
 */
export const getDriveThumbnailUrl = (fileId, size = 'medium') => {
  if (!fileId) return null

  const sizes = {
    small: 'w150',
    medium: 'w500',
    large: 'w1000'
  }

  return `https://drive.google.com/thumbnail?id=${fileId}&sz=${sizes[size]}`
}

/**
 * Validate if a string looks like a Google Drive file ID
 * @param {string} str - String to validate
 * @returns {boolean} - True if it looks like a file ID
 */
export const isValidDriveFileId = (str) => {
  if (!str || typeof str !== 'string') return false
  // Google Drive file IDs are typically 28-33 alphanumeric characters
  return /^[a-zA-Z0-9_-]{28,}$/.test(str)
}

/**
 * Check if media content is enabled for a section
 * @param {object} section - Section configuration
 * @returns {boolean} - True if media is enabled
 */
export const isMediaEnabled = (section) => {
  return section?.media?.enabled === true && 
         (section?.media?.fileId || section?.media?.url)
}

/**
 * Extract file ID from a Google Drive URL
 * @param {string} url - Google Drive URL
 * @returns {string|null} - File ID or null
 */
export const extractDriveFileId = (url) => {
  if (!url || typeof url !== 'string') return null

  // Match different Google Drive URL formats
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,           // /file/d/FILE_ID
    /\/open\?id=([a-zA-Z0-9_-]+)/,           // /open?id=FILE_ID
    /[?&]id=([a-zA-Z0-9_-]+)/,               // ?id=FILE_ID
    /d\/([a-zA-Z0-9_-]+)/,                   // d/FILE_ID
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) return match[1]
  }

  // If no pattern matches, check if it's already a file ID
  if (isValidDriveFileId(url)) return url

  return null
}

/**
 * Get media configuration for rendering
 * @param {object} media - Media configuration object
 * @returns {object} - Processed media configuration
 */
export const getMediaConfig = (media) => {
  if (!media) return null

  let fileId = media.fileId
  let url = media.url

  // Extract file ID from URL if provided
  if (!fileId && url) {
    fileId = extractDriveFileId(url)
  }

  // Validate file ID
  if (fileId && !isValidDriveFileId(fileId)) {
    console.warn('Invalid Google Drive file ID:', fileId)
    fileId = null
  }

  const type = media.type || 'video'
  
  return {
    enabled: media.enabled !== false,
    fileId,
    url: url || (fileId ? getDriveMediaUrl(fileId, type) : null),
    embedUrl: fileId ? getDriveEmbedUrl(fileId) : null,
    fallbackUrls: fileId ? getFallbackUrls(fileId, type) : [],
    type: type,
    title: media.title || '',
    description: media.description || '',
    thumbnail: media.thumbnail || (fileId ? getDriveThumbnailUrl(fileId, 'large') : null),
    controls: media.controls !== false,
    autoplay: media.autoplay === true,
    loop: media.loop === true,
    muted: media.muted === true,
    poster: media.poster || null,
  }
}

/**
 * Generate HTML for media player
 * @param {object} config - Media configuration
 * @returns {string} - HTML string for media element
 */
export const generateMediaHTML = (config) => {
  if (!config || !config.enabled) return ''

  const { type, url, title, description, controls, autoplay, loop, muted, poster } = config

  if (!url) {
    console.warn('No URL available for media:', config)
    return ''
  }

  let mediaHTML = ''

  if (type === 'video') {
    mediaHTML = `
      <div class="help-media-container help-video-container">
        <video 
          class="help-media-player"
          controls
          ${autoplay ? 'autoplay' : ''}
          ${loop ? 'loop' : ''}
          ${muted ? 'muted' : ''}
          ${poster ? `poster="${poster}"` : ''}
          ${!controls ? 'disablePictureInPicture' : ''}
        >
          <source src="${url}" type="video/mp4">
          <p>Your browser does not support the video tag.</p>
        </video>
        ${title ? `<h4 class="help-media-title">${title}</h4>` : ''}
        ${description ? `<p class="help-media-description">${description}</p>` : ''}
      </div>
    `
  } else if (type === 'audio') {
    mediaHTML = `
      <div class="help-media-container help-audio-container">
        <audio 
          class="help-media-player"
          controls
          ${autoplay ? 'autoplay' : ''}
          ${loop ? 'loop' : ''}
          ${muted ? 'muted' : ''}
        >
          <source src="${url}" type="audio/mpeg">
          Your browser does not support the audio element.
        </audio>
        ${title ? `<h4 class="help-media-title">${title}</h4>` : ''}
        ${description ? `<p class="help-media-description">${description}</p>` : ''}
      </div>
    `
  } else if (type === 'image') {
    mediaHTML = `
      <div class="help-media-container help-image-container">
        <img 
          class="help-media-image"
          src="${url}" 
          alt="${title || 'Content image'}"
          loading="lazy"
        />
        ${title ? `<h4 class="help-media-title">${title}</h4>` : ''}
        ${description ? `<p class="help-media-description">${description}</p>` : ''}
      </div>
    `
  }

  return mediaHTML
}

export default {
  KBASE_FOLDER_ID,
  getDriveMediaUrl,
  getDriveEmbedUrl,
  getFallbackUrls,
  getDriveThumbnailUrl,
  isValidDriveFileId,
  isMediaEnabled,
  extractDriveFileId,
  getMediaConfig,
  generateMediaHTML,
}
