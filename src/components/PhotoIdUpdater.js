import React, { useState } from 'react';
import { CButton, CForm, CFormInput, CFormLabel, CAlert, CSpinner, CCard, CCardBody, CCardHeader } from '@coreui/react';
import { updatePhotoId, extractFileIdFromUrl } from '../utils/updatePhotoId';

const PhotoIdUpdater = ({ visitId, onSuccess, onError }) => {
  const [photoId, setPhotoId] = useState('');
  const [driveUrl, setDriveUrl] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [result, setResult] = useState(null);

  const handleUpdatePhotoId = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setResult(null);

    try {
      let fileId = photoId;
      
      // If user provided a Google Drive URL, extract the file ID
      if (driveUrl && !photoId) {
        fileId = extractFileIdFromUrl(driveUrl);
        if (!fileId) {
          throw new Error('Invalid Google Drive URL. Could not extract file ID.');
        }
      }

      if (!fileId) {
        throw new Error('Please provide either a photo ID or Google Drive URL.');
      }

      const response = await updatePhotoId(visitId, fileId);
      
      if (response.success) {
        setResult({ type: 'success', message: response.message });
        if (onSuccess) onSuccess(response);
      } else {
        setResult({ type: 'danger', message: response.message });
        if (onError) onError(response);
      }
    } catch (error) {
      const errorMessage = error.message || 'Failed to update photo ID';
      setResult({ type: 'danger', message: errorMessage });
      if (onError) onError({ success: false, message: errorMessage });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <CCard>
      <CCardHeader>
        <h5>Update Photo ID for Visit #{visitId}</h5>
      </CCardHeader>
      <CCardBody>
        <CForm onSubmit={handleUpdatePhotoId}>
          <div className="mb-3">
            <CFormLabel htmlFor="photoId">Photo ID (Google Drive File ID)</CFormLabel>
            <CFormInput
              id="photoId"
              type="text"
              value={photoId}
              onChange={(e) => setPhotoId(e.target.value)}
              placeholder="e.g., 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
              disabled={isUpdating}
            />
          </div>
          
          <div className="mb-3">
            <CFormLabel htmlFor="driveUrl">Or Google Drive URL</CFormLabel>
            <CFormInput
              id="driveUrl"
              type="url"
              value={driveUrl}
              onChange={(e) => setDriveUrl(e.target.value)}
              placeholder="https://drive.google.com/file/d/your-file-id/view"
              disabled={isUpdating}
            />
          </div>

          {result && (
            <CAlert color={result.type} className="mb-3">
              {result.message}
            </CAlert>
          )}

          <CButton 
            type="submit" 
            color="primary" 
            disabled={isUpdating || (!photoId && !driveUrl)}
          >
            {isUpdating ? (
              <>
                <CSpinner size="sm" className="me-2" />
                Updating...
              </>
            ) : (
              'Update Photo ID'
            )}
          </CButton>
        </CForm>
      </CCardBody>
    </CCard>
  );
};

export default PhotoIdUpdater;
