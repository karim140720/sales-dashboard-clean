// Utility function to update photo_id for existing visits
import { CONFIG } from '../config/constants';

const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';

/**
 * Update photo_id for an existing visit
 * @param {number} visitId - Row number in the Visits sheet
 * @param {string} photoId - Google Drive file ID
 * @returns {Promise<Object>} - Success/error response
 */
export const updatePhotoId = async (visitId, photoId) => {
  try {
    console.log('🔄 Updating photo_id for visit:', visitId, 'with photoId:', photoId);
    
    const params = new URLSearchParams({
      action: 'updatePhotoId',
      visitId: visitId.toString(),
      photoId: photoId
    });
    
    const url = `${GOOGLE_APPS_SCRIPT_URL}?${params.toString()}`;
    
    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Photo ID updated successfully:', result);
      return { success: true, message: result.message, photoId: result.photoId };
    } else {
      console.error('❌ Failed to update photo_id:', result.message);
      return { success: false, message: result.message };
    }
    
  } catch (error) {
    console.error('❌ Error updating photo_id:', error);
    return { 
      success: false, 
      message: `Failed to update photo_id: ${error.message}` 
    };
  }
};

/**
 * Extract file ID from Google Drive URL
 * @param {string} url - Google Drive URL
 * @returns {string|null} - File ID or null if not found
 */
export const extractFileIdFromUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
};

/**
 * Update photo_id for a visit using a Google Drive URL
 * @param {number} visitId - Row number in the Visits sheet
 * @param {string} driveUrl - Google Drive URL
 * @returns {Promise<Object>} - Success/error response
 */
export const updatePhotoIdFromUrl = async (visitId, driveUrl) => {
  const fileId = extractFileIdFromUrl(driveUrl);
  
  if (!fileId) {
    return {
      success: false,
      message: 'Invalid Google Drive URL. Could not extract file ID.'
    };
  }
  
  return await updatePhotoId(visitId, fileId);
};

// Export for use in components
export default {
  updatePhotoId,
  extractFileIdFromUrl,
  updatePhotoIdFromUrl
};
