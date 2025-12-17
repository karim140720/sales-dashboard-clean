import React, { useState, useEffect } from 'react';
// import { useLanguage } from '../context/LanguageContext';

const SimplePhotoViewer = ({ isOpen, onClose, visit, visitTime }) => {
  // const { t } = useLanguage();
  // Fallback: identity function for t
  const t = (en, ar) => en;
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get photo ID from visit data - check multiple possible field names
  const photoId = visit?.photo_id || 
                  visit?.Photo_ID || 
                  visit?.['Photo ID'] || 
                  visit?.photoId ||
                  visit?.PhotoId ||
                  visit?.['photo_id'] ||
                  visit?.['Photo_ID'] ||
                  visit?.k || // Column K
                  visit?.K;   // Column K uppercase

  // Generate Google Drive image URL for direct display
  const generateImageUrl = (photoId) => {
    // Try different Google Drive image URL formats
    return `https://drive.google.com/file/d/${photoId}/preview`;
  };

  // Alternative URL formats for fallback
  const getAlternativeUrls = (photoId) => [
    `https://drive.google.com/uc?export=view&id=${photoId}`,
    `https://drive.google.com/thumbnail?id=${photoId}&sz=w1000`,
    `https://lh3.googleusercontent.com/d/${photoId}`,
    `https://drive.google.com/file/d/${photoId}/preview`
  ];

  // Load the image when modal opens
  useEffect(() => {
    if (isOpen && photoId) {
      setLoading(true);
      setError(null);
      
      const urls = getAlternativeUrls(photoId);
      let currentIndex = 0;
      let isMounted = true;
      
      const tryNextUrl = () => {
        if (!isMounted) return;
        
        if (currentIndex >= urls.length) {
          if (isMounted) {
            setLoading(false);
            setError('Failed to load image. The photo may not be publicly accessible or the file ID is invalid.');
          }
          return;
        }
        
        const currentUrl = urls[currentIndex];
        if (isMounted) {
          setImageUrl(currentUrl);
        }
        
        const img = new Image();
        img.onload = () => {
          if (isMounted) {
            setLoading(false);
            setError(null);
          }
        };
        img.onerror = () => {
          if (isMounted) {
            currentIndex++;
            tryNextUrl();
          }
        };
        img.src = currentUrl;
      };
      
      tryNextUrl();
      
      // Cleanup function
      return () => {
        isMounted = false;
      };
    }
  }, [isOpen, photoId]);

  // Early return after all hooks
  if (!isOpen || !visit) return null;

  // Create direct Google Drive view URL
  const driveUrl = `https://drive.google.com/file/d/${photoId}/preview`;
  
  // Open photo directly in new tab
  const openPhoto = () => {
    window.open(driveUrl, '_blank');
  };

  // Copy photo ID to clipboard
  const copyPhotoId = () => {
    navigator.clipboard.writeText(photoId).then(() => {
      console.log('Photo ID copied to clipboard');
    });
  };

  // Copy Google Drive URL to clipboard
  const copyDriveUrl = () => {
    navigator.clipboard.writeText(driveUrl).then(() => {
      console.log('Google Drive URL copied to clipboard');
    });
  };
  
  if (!photoId) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>{visit.customer_name || visit.Customer || 'Visit Photo'}</h3>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          <div className="modal-body">
            <div className="error-message">
              <div className="error-icon">📷</div>
              <p>No photo ID found in visit data.</p>
              <p>Please ensure the visit has a photo_id in the sheet.</p>
            </div>
            <div className="modal-actions">
              <button className="btn-primary" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content photo-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{visit.customer_name || visit.Customer || 'Visit Photo'}</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="photo-container">
            {loading && (
              <div className="photo-loading">
                <div className="loading-spinner"></div>
                <p>Loading photo...</p>
              </div>
            )}
            
            {error && (
              <div className="photo-error">
                <div className="error-icon">⚠️</div>
                <p>{error}</p>
                <button className="btn-primary" onClick={openPhoto}>
                  Open in Google Drive
                </button>
              </div>
            )}
            
            {imageUrl && !loading && !error && (
              <div className="photo-display">
                <img 
                  src={imageUrl} 
                  alt="Visit Photo" 
                  className="photo-image"
                  onError={() => setError('Failed to load image. The photo may not be publicly accessible.')}
                />
                <div className="photo-info">
                  <p><strong>Photo ID:</strong> <code>{photoId}</code></p>
                </div>
              </div>
            )}
          </div>
          
          <div className="modal-actions">
            <button className="btn-primary" onClick={openPhoto}>
              🔗 Open in Google Drive
            </button>
            <button className="btn-copy" onClick={copyPhotoId} title="Copy Photo ID">
              📋 Copy Photo ID
            </button>
            <button className="btn-copy" onClick={copyDriveUrl} title="Copy Google Drive URL">
              🔗 Copy URL
            </button>
            <button className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimplePhotoViewer;
