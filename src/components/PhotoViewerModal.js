import React, { useState, useEffect } from 'react';

const PhotoViewerModal = ({ isOpen, onClose, visit, visitTime }) => {
  const [photoUrl, setPhotoUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [iframeUrl, setIframeUrl] = useState(null);
  const [originalPhotoUrl, setOriginalPhotoUrl] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [isPdf, setIsPdf] = useState(false);
  const [showDriveLink, setShowDriveLink] = useState(false);
  const [isDriveFile, setIsDriveFile] = useState(false);
  const [currentUrlIndex, setCurrentUrlIndex] = useState(0);
  const [fallbackUrls, setFallbackUrls] = useState([]);

  useEffect(() => {
    if (isOpen && visit && visitTime) {
      // Reset state when modal opens
      setImgFailed(false);
      setCurrentUrlIndex(0);
      setFallbackUrls([]);
      fetchVisitPhoto();
    }
  }, [isOpen, visit, visitTime]);

  // Function to try the next fallback URL
  const tryNextFallbackUrl = () => {
    if (fallbackUrls.length > 0 && currentUrlIndex < fallbackUrls.length - 1) {
      const nextIndex = currentUrlIndex + 1;
      const nextUrl = fallbackUrls[nextIndex];
      console.log(`Trying fallback URL ${nextIndex + 1}/${fallbackUrls.length}:`, nextUrl);
      setPhotoUrl(nextUrl);
      setCurrentUrlIndex(nextIndex);
      setImgFailed(false);
      
      // Auto-try next URL after a short delay if this one also fails
      setTimeout(() => {
        if (currentUrlIndex === nextIndex && fallbackUrls.length > nextIndex + 1) {
          console.log('Auto-trying next URL...');
          tryNextFallbackUrl();
        }
      }, 2000); // Wait 2 seconds before auto-trying next
    } else {
      console.log('All fallback URLs exhausted, showing Google Drive link');
      setImgFailed(true);
      if (isDriveFile) {
        setShowDriveLink(true);
      } else {
        setError('Unable to load image preview');
      }
    }
  };

  // Debug flag to enable verbose logging for photo fetches
  const DEBUG_PHOTO = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debugPhoto') === '1';

  // Always log the visit details for debugging
  if (DEBUG_PHOTO && visit && visitTime) {
    console.log('Photo search debug info:', {
      visit: visit,
      visitTime: visitTime,
      repEmail: visit?.Assignee || visit?.Rep || '',
      expectedFileName: `${visit?.Assignee || visit?.Rep || ''}_${visitTime.toISOString().replace(/[-:]/g, '').replace('T', 'T').replace(/\.\d{3}Z$/, '')}_________________`,
      possiblePhotoFields: {
        photoUrl: visit?.photoUrl,
        PhotoUrl: visit?.PhotoUrl,
        photo: visit?.photo,
        Photo: visit?.Photo,
        imageUrl: visit?.imageUrl,
        ImageUrl: visit?.ImageUrl,
        locationstamp: visit?.locationstamp,
        Location: visit?.Location
      }
    });
  }

  // Function to detect and convert PDF URLs to viewable format
  const convertPdfToViewable = (url) => {
    if (!url) return { imgSrc: url, iframeSrc: null, isPdf: false };
    
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname.toLowerCase();
      const searchParams = urlObj.searchParams;
      
      // Extract Google Drive file ID from various URL formats
      const fileIdMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const idParam = searchParams.get('id');
      const fileId = fileIdMatch ? fileIdMatch[1] : idParam;
      
      // Check if  it is a PDF file
      const isPdfFile = pathname.includes('.pdf') || 
                       searchParams.get('format') === 'pdf' ||
                       searchParams.get('export') === 'pdf' ||
                       url.toLowerCase().includes('.pdf');
      
      if (fileId) {
        console.log('Google Drive file ID found:', fileId);
        
        // For Google Drive files, avoid iframe due to CSP restrictions
        if (isPdfFile) {
          return {
            imgSrc: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`,
            iframeSrc: null, // Do not use iframe due to CSP restrictions
            isPdf: true
          };
        } else {
          // For images, try multiple Google Drive image formats
          return {
            imgSrc: `https://drive.google.com/uc?export=view&id=${fileId}`,
            iframeSrc: null, // Do not use iframe due to CSP restrictions
            isPdf: false
          };
        }
      }
      
      if (isPdfFile) {
        // For other PDF URLs, try to convert to image format
        return {
          imgSrc: url.replace(/\.pdf$/i, '.jpg').replace(/format=pdf/i, 'format=jpg'),
          iframeSrc: url,
          isPdf: true
        };
      }
      
      return { imgSrc: url, iframeSrc: null, isPdf: false };
    } catch (e) {
      console.warn('Error parsing URL:', url, e);
      return { imgSrc: url, iframeSrc: null, isPdf: false };
    }
  };

  const fetchVisitPhoto = async () => {
    setLoading(true);
    setError(null);
    setPhotoUrl(null);

    try {
      // Debug: Log the entire visit object to see what fields are available
      console.log('🔍 DEBUG: Full visit object:', visit);
      console.log('🔍 DEBUG: Visit keys:', Object.keys(visit || {}));
      console.log('🔍 DEBUG: Looking for photo_id fields:', {
        'visit.photo_id': visit?.photo_id,
        'visit.Photo_ID': visit?.Photo_ID,
        'visit.photoId': visit?.photoId
      });
      
      // Check all possible photo_id field variations
      const possiblePhotoIdFields = [
        'photo_id', 'Photo_ID', 'photoId', 'PhotoId', 'PHOTO_ID',
        'photo-id', 'photoId', 'photo_id', 'Photo_ID'
      ];
      
      let foundPhotoId = null;
      for (const field of possiblePhotoIdFields) {
        if (visit?.[field]) {
          foundPhotoId = visit[field];
          console.log(`✅ Found photo_id in field '${field}':`, foundPhotoId);
          break;
        }
      }
      
      // First priority: Check for photo_id in visit data (column K)
      if (foundPhotoId) {
        console.log('✅ Found photo_id in visit data:', foundPhotoId);
        
        // Try to construct Google Drive URL from photo_id
        const driveUrl = `https://drive.google.com/file/d/${foundPhotoId}/view`;
        console.log('🔗 Constructing Google Drive URL from photo_id:', driveUrl);
        
        // Try multiple Google Drive URL formats for better compatibility
        // Reordered based on user feedback: URL #4 (thumbnail) works best
        const driveUrls = [
          `https://drive.google.com/thumbnail?id=${foundPhotoId}`, // This one works!
          `https://drive.google.com/uc?export=view&id=${foundPhotoId}`,
          `https://drive.google.com/uc?id=${foundPhotoId}`,
          `https://drive.google.com/uc?export=download&id=${foundPhotoId}`,
          `https://drive.google.com/uc?export=view&id=${foundPhotoId}&sz=w1000`,
          `https://drive.google.com/uc?export=view&id=${foundPhotoId}&sz=w2000`,
          driveUrl // Original URL as fallback
        ];
        
        console.log('🔄 Trying multiple Google Drive URL formats:', driveUrls);
        
        // Set up fallback URLs for automatic retry
        setFallbackUrls(driveUrls);
        setCurrentUrlIndex(0);
        
        const { imgSrc, iframeSrc, isPdf } = convertPdfToViewable(driveUrls[0]);
        setPhotoUrl(imgSrc);
        setIframeUrl(iframeSrc);
        setIsPdf(isPdf);
        setOriginalPhotoUrl(driveUrl);
        setIsDriveFile(true);
        setShowDriveLink(true);
        setLoading(false);
        
        // Add a test button for debugging
        console.log('🧪 Test these URLs manually in browser:');
        driveUrls.forEach((url, index) => {
          console.log(`${index + 1}. ${url}`);
        });
        
        // Add specific instructions for Google Drive sharing
        console.log('📋 If images fail to load, check Google Drive sharing settings:');
        console.log('1. Go to https://drive.google.com');
        console.log(`2. Search for file ID: ${foundPhotoId}`);
        console.log('3. Right-click → Share → Change to "Anyone with the link" → Viewer');
        console.log('4. Save and try again');
        
        return;
      } else {
        console.log('❌ No photo_id found in visit data');
      }
      
      // Second priority: Check if the visit already contains a valid photo URL
      const possibleUrls = [
        visit?.photoUrl, 
        visit?.PhotoUrl, 
        visit?.photo, 
        visit?.Photo, 
        visit?.imageUrl, 
        visit?.ImageUrl
      ].filter(Boolean);
      
      // Filter out coordinate strings and other non-URL data
      const validPhotoUrls = possibleUrls.filter(url => {
        if (!url || typeof url !== 'string') return false;
        const trimmedUrl = url.trim();
        
        // Skip coordinate strings (lat,lng format)
        if (/^-?\d+\.?\d*,-?\d+\.?\d*$/.test(trimmedUrl)) {
          console.log('Skipping coordinate string:', trimmedUrl);
          return false;
        }
        
        // Skip if it looks like coordinates with spaces
        if (/^-?\d+\.?\d*\s*,\s*-?\d+\.?\d*$/.test(trimmedUrl)) {
          console.log('Skipping coordinate string with spaces:', trimmedUrl);
          return false;
        }
        
        // Skip locationstamp if  it is just coordinates
        if (url === visit?.locationstamp && /^-?\d+\.?\d*,-?\d+\.?\d*$/.test(trimmedUrl)) {
          console.log('Skipping locationstamp coordinates:', trimmedUrl);
          return false;
        }
        
        // Must contain a valid URL pattern
        return trimmedUrl.includes('http') || 
               trimmedUrl.includes('drive.google.com') || 
               trimmedUrl.includes('docs.google.com') ||
               trimmedUrl.includes('photos.google.com') ||
               trimmedUrl.includes('.jpg') ||
               trimmedUrl.includes('.jpeg') ||
               trimmedUrl.includes('.png') ||
               trimmedUrl.includes('.gif') ||
               trimmedUrl.includes('.pdf');
      });
      
      if (validPhotoUrls.length > 0) {
        const existingUrl = validPhotoUrls[0];
        console.log('Found valid photo URL:', existingUrl);
        
        // Try multiple Google Drive URL formats for better compatibility
        if (existingUrl.includes('drive.google.com')) {
          const fileIdMatch = existingUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
          if (fileIdMatch) {
            const fileId = fileIdMatch[1];
            console.log('Google Drive file ID:', fileId);
            
            // Try multiple Google Drive image formats with different parameters
            // Reordered based on user feedback: thumbnail format works best
            const driveUrls = [
              `https://drive.google.com/thumbnail?id=${fileId}`, // This one works best!
              `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`,
              `https://drive.google.com/thumbnail?id=${fileId}&sz=w2000`,
              `https://drive.google.com/uc?export=view&id=${fileId}`,
              `https://drive.google.com/uc?id=${fileId}`,
              `https://drive.google.com/uc?export=download&id=${fileId}`,
              `https://drive.google.com/uc?export=view&id=${fileId}&sz=w1000`,
              `https://drive.google.com/uc?export=view&id=${fileId}&sz=w2000`,
              existingUrl // Original URL as fallback
            ];
            
            setFallbackUrls(driveUrls);
            setCurrentUrlIndex(0);
            setPhotoUrl(driveUrls[0]); // Start with the first URL
            setIframeUrl(null); // Do not use iframe due to CSP restrictions
            setIsPdf(false);
            setOriginalPhotoUrl(existingUrl);
            setIsDriveFile(true);
            setShowDriveLink(true);
            setLoading(false);
            return;
          }
        }
        
        // For non-Google Drive URLs, use the original conversion
        const { imgSrc, iframeSrc, isPdf } = convertPdfToViewable(existingUrl);
        setPhotoUrl(imgSrc);
        setIframeUrl(iframeSrc);
        setIsPdf(isPdf);
        setOriginalPhotoUrl(existingUrl);
        setIsDriveFile(existingUrl.includes('drive.google.com'));
        setShowDriveLink(existingUrl.includes('drive.google.com'));
        setLoading(false);
        return;
      }

      // If no valid photo URL found, try to fetch from Google Apps Script
      if (!visitTime) {
        setError('No visit time provided');
        setLoading(false);
        return;
      }

      console.log('No valid photo URL found in visit data, searching Google Drive...');
      console.log('🔍 This is an existing visit without photo_id. Consider running the photo_id update script.');

  const originalTime = new Date(visitTime.getTime());

      const buildTimeFormats = (time) => {
        const year = time.getFullYear();
        const month = String(time.getMonth() + 1).padStart(2, '0');
        const day = String(time.getDate()).padStart(2, '0');
        const hours = String(time.getHours()).padStart(2, '0');
        const minutes = String(time.getMinutes()).padStart(2, '0');
        const seconds = String(time.getSeconds()).padStart(2, '0');
        
        // Add tolerance for time differences (±5 seconds)
        const timeWithTolerance = new Date(time.getTime() + 5000); // Add 5 seconds
        const timeWithToleranceMinus = new Date(time.getTime() - 5000); // Subtract 5 seconds
        
        return {
          timeString1: `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`,
          timeString2: `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
          timeString3: `${year}-${month}-${day}T${hours}-${minutes}-${seconds}`,
          timeString4: `${year}-${month}-${day}T${hours}-${minutes}-${String(parseInt(seconds) + 1).padStart(2, '0')}`,
          timeString5: `${year}-${month}-${day}T${hours}-${minutes}-${String(parseInt(seconds) - 1).padStart(2, '0')}`,
          timeString6: `${year}-${month}-${day}T${hours}-${minutes}-${String(parseInt(seconds) + 2).padStart(2, '0')}`,
          timeString7: `${year}-${month}-${day}T${hours}-${minutes}-${String(parseInt(seconds) - 2).padStart(2, '0')}`,
          timeString8: `${year}-${month}-${day}T${hours}-${minutes}-${String(parseInt(seconds) + 3).padStart(2, '0')}`,
          timeString9: `${year}-${month}-${day}T${hours}-${minutes}-${String(parseInt(seconds) - 3).padStart(2, '0')}`,
          timestamp: time.getTime(),
          timestampPlus: timeWithTolerance.getTime(),
          timestampMinus: timeWithToleranceMinus.getTime()
        };
      };

      const strategies = [originalTime];
      let lastError = null;

      for (const t of strategies) {
        const { 
          timeString1, timeString2, timeString3, timeString4, timeString5, 
          timeString6, timeString7, timeString8, timeString9, 
          timestamp, timestampPlus, timestampMinus 
        } = buildTimeFormats(t);

        // Try multiple time formats to match the Drive file naming pattern
        // Based on the pattern: m.shaaban_2025-10-04T10-02-55_________________
        const timeFormats = [
          timeString3, // YYYY-MM-DDTHH-MM-SS (exact match)
          timeString4, // YYYY-MM-DDTHH-MM-SS+1
          timeString5, // YYYY-MM-DDTHH-MM-SS-1
          timeString6, // YYYY-MM-DDTHH-MM-SS+2
          timeString7, // YYYY-MM-DDTHH-MM-SS-2
          timeString8, // YYYY-MM-DDTHH-MM-SS+3
          timeString9, // YYYY-MM-DDTHH-MM-SS-3
          timeString1, // DD/MM/YYYY HH:MM:SS
          timeString2, // YYYY-MM-DD HH:MM:SS
        ];
        
        console.log('Searching with time formats:', timeFormats);

        for (const timeFormat of timeFormats) {
        const params = new URLSearchParams({
          action: 'searchByRepAndTime',
            repEmail: visit?.Assignee || visit?.Rep || '',
            timestamp: timeFormat,
            // Also try alternative time formats for flexibility
            timestampAlt: timeString2,
            timestampPlus: String(timestampPlus),
            timestampMinus: String(timestampMinus)
          });

        const fetchUrl = `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec?${params.toString()}`;
          
          console.log('🔍 Searching Google Drive with:', {
            repEmail: visit?.Assignee || visit?.Rep || '',
            timestamp: timeFormat,
            fetchUrl: fetchUrl
          });

          try {
            const response = await fetch(fetchUrl, {
              method: 'GET',
              mode: 'cors',
              headers: {
                'Accept': 'application/json',
              }
            });
            
        if (!response.ok) {
          lastError = `Server returned ${response.status}`;
          console.warn('Photo fetch non-OK response', response.status);
          continue;
        }

        let result;
        try {
          result = await response.json();
        } catch (e) {
          const text = await response.text().catch(() => '');
          lastError = `Invalid JSON response: ${text}`;
          console.warn('Invalid JSON response while fetching photo', e, text);
          continue;
            }

          console.log('📥 Google Apps Script response:', result);
            
          if (result && result.success && result.photoUrl) {
              console.log('Photo found successfully with time format:', timeFormat);
              console.log('Photo URL from API:', result.photoUrl);
              console.log('Expected file to contain rep:', visit?.Assignee || visit?.Rep || '', 'and timestamp:', timeFormat);
              
              // Check if the file ID matches the expected pattern
              const fileIdMatch = result.photoUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
              if (fileIdMatch) {
                const fileId = fileIdMatch[1];
                console.log('File ID from API:', fileId);
                
                // Check if this looks like the right file based on rep and timestamp
                const repEmail = visit?.Assignee || visit?.Rep || '';
                const actualFileName = result.fileName || '';
                
                // Reject files that do not contain the rep email or timestamp
                if (actualFileName.includes('visit_photo_') || 
                    actualFileName.includes('generic') ||
                    !actualFileName.includes(repEmail) ||
                    !actualFileName.includes(timeFormat)) {
                  console.warn('❌ Rejecting file - does not contain rep email or timestamp');
                  console.warn('Expected to contain rep:', repEmail);
                  console.warn('Expected to contain timestamp:', timeFormat);
                  console.warn('Actual file name:', actualFileName);
                  console.warn('This appears to be a generic/fallback file, continuing search...');
                  lastError = `Found generic file instead of expected file. Expected rep: ${repEmail}, timestamp: ${timeFormat}`;
                  continue; // Try next time format
                }
                
                if (result.photoUrl.includes(expectedPattern) || actualFileName.includes(expectedPattern)) {
                  console.log('✅ File ID matches expected pattern');
                } else {
                  console.warn('⚠️ File ID may not match expected pattern. Expected:', expectedPattern);
                  console.warn('Actual file name or URL:', actualFileName);
                }
              }
              
              const { imgSrc, iframeSrc, isPdf } = convertPdfToViewable(result.photoUrl);
              setPhotoUrl(imgSrc);
              setIframeUrl(iframeSrc);
              setIsPdf(isPdf);
              setOriginalPhotoUrl(result.photoUrl);
              setIsDriveFile(result.photoUrl.includes('drive.google.com'));
              setShowDriveLink(result.photoUrl.includes('drive.google.com'));
              setLoading(false);
              return;
            }

            lastError = result?.message || 'No photo found for this visit time.';
          console.log('❌ No photo found for time format:', timeFormat, 'Error:', lastError);
          } catch (fetchError) {
            console.error('Fetch error:', fetchError);
            lastError = `Network error: ${fetchError.message}`;
          }
        }
      }

      // If we reach here, none of the strategies succeeded
      // Try one more approach: construct the Drive URL directly based on the naming pattern
      try {
        const { timeString3 } = buildTimeFormats(originalTime);
        const repEmail = visit?.Assignee || visit?.Rep || '';
        const fileName = `${repEmail}_${timeString3}_________________`;
        
        if (DEBUG_PHOTO) console.log('Trying direct Drive search for file:', fileName);
        
        // Try to search for the file directly in Google Drive using rep and timestamp only
        const directSearchUrl = `https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec?action=searchByRepAndTime&repEmail=${encodeURIComponent(repEmail)}&timestamp=${encodeURIComponent(timeString3)}`;
        
        const response = await fetch(directSearchUrl, {
          method: 'GET',
          mode: 'cors',
          headers: {
            'Accept': 'application/json',
          }
        });
        
        if (response.ok) {
          const result = await response.json();
          if (result && result.success && result.photoUrl) {
            console.log('Photo found using direct file name search:', fileName);
            console.log('Direct search result:', result);
            
            // Validate the file name contains rep email and timestamp
            if (result.fileName && result.fileName.includes(repEmail) && result.fileName.includes(timeString3)) {
              console.log('✅ Direct search found matching file name');
            } else {
              console.warn('⚠️ Direct search file name may not match:', result.fileName);
              console.warn('Expected to contain rep:', repEmail, 'and timestamp:', timeString3);
              // Do not use this file if it does not contain the required elements
              throw new Error('File name does not contain rep email or timestamp');
            }
            
            const { imgSrc, iframeSrc, isPdf } = convertPdfToViewable(result.photoUrl);
            setPhotoUrl(imgSrc);
            setIframeUrl(iframeSrc);
            setIsPdf(isPdf);
            setOriginalPhotoUrl(result.photoUrl);
            setIsDriveFile(result.photoUrl.includes('drive.google.com'));
            setShowDriveLink(result.photoUrl.includes('drive.google.com'));
            setLoading(false);
            return;
          }
        }
      } catch (directSearchError) {
        console.warn('Direct file name search failed:', directSearchError);
      }
      
      // Provide more specific error message
      let errorMessage = validPhotoUrls.length === 0 
        ? 'No photo_id or photo URL found in visit data. Please ensure the visit has a photo_id in column K of the Visits sheet.'
        : lastError || 'No photo found for this visit time. Please check if photos are available for this visit.';
      
      // Add specific message about file ID mismatch
      if (lastError && lastError.includes('Found generic file instead of expected file')) {
        errorMessage = `The system found a generic photo file instead of the expected file. Expected file name should contain rep email "${visit?.Assignee || visit?.Rep || ''}" and timestamp "2025-10-04T15-02-07". Please check if the correct photo exists in Google Drive with the proper naming convention.`;
      } else if (lastError && lastError.includes('Photo found successfully')) {
        errorMessage = 'Photo found but may not be the correct file. The Google Drive file does not contain the expected rep email or timestamp. Please check if the correct photo exists in Google Drive.';
      }
      
      setError(errorMessage);
    } catch (err) {
      console.error('Error fetching visit photo:', err);
      setError('Failed to load photo. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="photo-viewer-overlay" onClick={onClose}>
      <div className="photo-viewer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="photo-viewer-header">
          <h3>Visit Photo - {visit?.Customer}</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="photo-viewer-content">
          {loading && (
            <div className="photo-loading">
              <div className="loading-spinner"></div>
              <p>Loading photo...</p>
            </div>
          )}
          
          {error && (
            <div className="photo-error">
              <div className="error-icon">📷</div>
              <p>{error}</p>
              <div className="error-actions">
              <button className="retry-button" onClick={fetchVisitPhoto}>
                Try Again
              </button>
                {fallbackUrls.length > 0 && currentUrlIndex < fallbackUrls.length - 1 && (
                  <button className="retry-button secondary" onClick={tryNextFallbackUrl}>
                    Try Next URL ({currentUrlIndex + 1}/{fallbackUrls.length})
                  </button>
                )}
                <button 
                  className="retry-button secondary" 
                  onClick={() => {
                    setError(null);
                    setPhotoUrl('placeholder');
                  }}
                >
                  Show Placeholder
                </button>
              </div>
            </div>
          )}
          
          {!loading && !error && !photoUrl && (
            <div className="photo-placeholder">
              <div className="error-icon">📷</div>
              <p>No photo available for this visit</p>
              <p><strong>Customer:</strong> {visit?.Customer}</p>
              <p><strong>Time:</strong> {visitTime ? visitTime.toLocaleString() : 'Unknown'}</p>
              <p><strong>Rep:</strong> {visit?.Assignee || visit?.Rep || 'Unknown'}</p>
              <div className="visit-data-info">
                <p><strong>Visit Data:</strong></p>
                <ul>
                  <li>Location: {visit?.locationstamp || visit?.Location || 'Not available'}</li>
                  <li>Notes: {visit?.Notes || 'No notes'}</li>
                  <li>Status: {visit?.Status || 'Unknown'}</li>
                </ul>
              </div>
            </div>
          )}
          
          {photoUrl && (
            <div className="photo-container">
              {photoUrl === 'placeholder' ? (
                <div className="photo-placeholder">
                  <div className="error-icon">📷</div>
                  <p>Photo placeholder</p>
                  <p><strong>Customer:</strong> {visit?.Customer}</p>
                  <p><strong>Time:</strong> {visitTime ? visitTime.toLocaleString() : 'Unknown'}</p>
                  <p><strong>Rep:</strong> {visit?.Assignee || visit?.Rep || 'Unknown'}</p>
                </div>
              ) : !imgFailed ? (
                <img
                  src={photoUrl}
                  alt={`Visit photo for ${visit?.Customer}`}
                  className="visit-photo"
                  onError={() => {
                    console.log('Image failed to load, trying fallback URLs...');
                    if (fallbackUrls.length > 0) {
                      // Try next URL immediately
                      setTimeout(() => tryNextFallbackUrl(), 100);
                    } else {
                    setImgFailed(true);
                    if (isDriveFile) {
                      setShowDriveLink(true);
                    } else {
                      setError('Unable to load image preview');
                    }
                    }
                  }}
                  onLoad={() => {
                    console.log('Image loaded successfully:', photoUrl);
                  }}
                />
              ) : isDriveFile && originalPhotoUrl ? (
                <div className="photo-placeholder">
                  <div className="error-icon">📷</div>
                  <p>Image preview not available</p>
                  <p style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
                    This may be due to Google Drive sharing settings. 
                    The file needs to be set to "Anyone with the link" to view.
                  </p>
                  <p><strong>Customer:</strong> {visit?.Customer}</p>
                  <p><strong>Time:</strong> {visitTime ? visitTime.toLocaleString() : 'Unknown'}</p>
                  <p><strong>Rep:</strong> {visit?.Assignee || visit?.Rep || 'Unknown'}</p>
                  <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <a 
                      href={originalPhotoUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-block',
                        padding: '12px 24px',
                        backgroundColor: '#4285f4',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseOver={(e) => e.target.style.backgroundColor = '#3367d6'}
                      onMouseOut={(e) => e.target.style.backgroundColor = '#4285f4'}
                    >
                      📁 Open in Google Drive
                    </a>
                  </div>
                </div>
              ) : (
                <div className="photo-placeholder">
                  <div className="error-icon">📷</div>
                  <p>Unable to preview {isPdf ? 'document' : 'image'}</p>
                  <p><strong>Customer:</strong> {visit?.Customer}</p>
                  {originalPhotoUrl && (
                    <div style={{ marginTop: 16, textAlign: 'center' }}>
                      <a 
                        href={originalPhotoUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-block',
                          padding: '12px 24px',
                          backgroundColor: '#4285f4',
                          color: 'white',
                          textDecoration: 'none',
                          borderRadius: '8px',
                          fontWeight: '600',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#3367d6'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#4285f4'}
                      >
                        📁 Open in Google Drive
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .photo-viewer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          padding: 16px;
          animation: fadeIn 0.3s ease;
        }
        
        /* Account for sidebar width when sidebar is visible */
        @media (min-width: 992px) {
          .photo-viewer-overlay {
            left: var(--cui-sidebar-occupy-start, 0);
            right: var(--cui-sidebar-occupy-end, 0);
          }
        }
        
        .photo-viewer-modal {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 20px;
          max-width: 600px;
          width: 100%;
          max-height: 85vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 
            0 25px 50px rgba(0, 0, 0, 0.25),
            0 0 0 1px rgba(255, 255, 255, 0.05);
          animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }
        
        .photo-viewer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 24px;
          border-bottom: 1px solid rgba(233, 236, 239, 0.8);
          background: linear-gradient(135deg, rgba(248, 249, 250, 0.8) 0%, rgba(255, 255, 255, 0.9) 100%);
          backdrop-filter: blur(10px);
          flex-shrink: 0;
        }
        
        .photo-viewer-header h3 {
          margin: 0;
          color: #333;
          font-size: 1.25rem;
          font-weight: 600;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .close-button {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #6c757d;
          padding: 8px;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s ease;
        }
        
        .close-button:hover {
          background: rgba(108, 117, 125, 0.1);
          color: #495057;
          transform: scale(1.1);
        }
        
        .photo-viewer-content {
          padding: 20px 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 16px;
          flex: 1 1 auto;
          overflow-y: auto;
          min-height: 0;
        }
        
        .photo-loading {
          padding: 60px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        
        .loading-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid rgba(102, 126, 234, 0.1);
          border-top: 4px solid #667eea;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .photo-error {
          padding: 60px 20px;
          color: #6c757d;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        
        .error-icon {
          font-size: 64px;
          margin-bottom: 20px;
          opacity: 0.7;
        }
        
        .retry-button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          margin-top: 20px;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }
        
        .retry-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
        }
        
        .retry-button.secondary {
          background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
          box-shadow: 0 4px 15px rgba(108, 117, 125, 0.4);
          margin-left: 12px;
        }
        
        .retry-button.secondary:hover {
          box-shadow: 0 8px 25px rgba(108, 117, 125, 0.6);
        }
        
        .error-actions {
          display: flex;
          gap: 12px;
          justify-content: center;
          margin-top: 20px;
        }
        
        .photo-container {
          max-width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
        }
        
        .visit-photo {
          max-width: 100%;
          max-height: 70vh;
          width: 100%;
          height: auto;
          object-fit: cover;
          border-radius: 0;
          box-shadow: none;
          margin-bottom: 16px;
          background: transparent;
        }
        
        .visit-photo-iframe {
          width: 100%;
          height: 70vh;
          border-radius: 0;
          margin-bottom: 16px;
          box-shadow: none;
          background: white;
        }
        
        .iframe-wrapper {
          width: 100%;
          height: 70vh;
          position: relative;
          overflow: hidden;
        }
        
        .photo-placeholder {
          padding: 60px 20px;
          color: #6c757d;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        
        .visit-data-info {
          margin-top: 20px;
          padding: 16px;
          background: rgba(248, 249, 250, 0.8);
          border-radius: 8px;
          border: 1px solid rgba(222, 226, 230, 0.5);
          text-align: left;
          max-width: 400px;
        }
        
        .visit-data-info p {
          margin: 0 0 8px 0;
          font-weight: 600;
          color: #495057;
        }
        
        .visit-data-info ul {
          margin: 0;
          padding-left: 16px;
          color: #6c757d;
        }
        
        .visit-data-info li {
          margin: 4px 0;
          font-size: 0.9rem;
        }
        
        .photo-info {
          text-align: left;
          background: linear-gradient(135deg, rgba(248, 249, 250, 0.8) 0%, rgba(255, 255, 255, 0.9) 100%);
          backdrop-filter: blur(10px);
          padding: 20px;
          border-radius: 12px;
          margin-top: 20px;
          border: 1px solid rgba(222, 226, 230, 0.5);
          width: 100%;
        }
        
        .photo-info p {
          margin: 12px 0;
          color: #555;
          font-size: 0.95rem;
          line-height: 1.5;
        }
        
        .photo-info strong {
          color: #333;
          font-weight: 600;
        }
        
        .photo-info a {
          color: #667eea;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s ease;
        }
        
        .photo-info a:hover {
          color: #764ba2;
          text-decoration: underline;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .photo-viewer-overlay {
            padding: 12px;
          }
          
          .photo-viewer-modal {
            max-width: 100%;
            max-height: 90vh;
            border-radius: 16px;
          }
          
          .photo-viewer-header {
            padding: 16px 20px;
          }
          
          .photo-viewer-header h3 {
            font-size: 1.1rem;
          }
          
          .photo-viewer-content {
            padding: 16px 20px;
          }
          
          .visit-photo {
            max-height: 60vh;
          }
          
          .visit-photo-iframe {
            height: 60vh;
          }
          
          .iframe-wrapper {
            height: 60vh;
          }
          
          .photo-info {
            padding: 16px;
            margin-top: 16px;
          }
          
          .photo-info p {
            font-size: 0.9rem;
            margin: 10px 0;
          }
        }
        
        @media (max-width: 480px) {
          .photo-viewer-overlay {
            padding: 8px;
          }
          
          .photo-viewer-modal {
            max-height: 95vh;
            border-radius: 12px;
          }
          
          .photo-viewer-header {
            padding: 12px 16px;
          }
          
          .photo-viewer-header h3 {
            font-size: 1rem;
          }
          
          .photo-viewer-content {
            padding: 12px 16px;
          }
          
          .visit-photo {
            max-height: 55vh;
          }
          
          .visit-photo-iframe {
            height: 55vh;
          }
          
          .iframe-wrapper {
            height: 55vh;
          }
          
          .photo-info {
            padding: 12px;
            margin-top: 12px;
          }
        }
        
        /* Animation keyframes */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default PhotoViewerModal;
