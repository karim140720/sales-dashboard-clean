import React from 'react';
import { CCard, CCardBody, CCol, CRow } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { 
  cilCart, 
  cilSettings, 
  cilInfo 
} from '@coreui/icons';

const RecommendationsSummary = ({ summary, suggestions }) => {
  const { totalServices, totalProducts, totalItems } = summary || {};
  
  return (
    <div className="recommendations-summary mb-4">
      <CRow>
        <CCol md={4}>
          <CCard className="summary-card">
            <CCardBody className="text-center">
              <CIcon icon={cilCart} size="3xl" className="text-primary mb-2" />
              <h3 className="mb-1">{totalProducts || 0}</h3>
              <p className="text-muted mb-0">Recommended Products</p>
            </CCardBody>
          </CCard>
        </CCol>
        
        <CCol md={4}>
          <CCard className="summary-card">
            <CCardBody className="text-center">
              <CIcon icon={cilSettings} size="3xl" className="text-success mb-2" />
              <h3 className="mb-1">{totalServices || 0}</h3>
              <p className="text-muted mb-0">Recommended Services</p>
            </CCardBody>
          </CCard>
        </CCol>
        
        <CCol md={4}>
          <CCard className="summary-card">
            <CCardBody className="text-center">
              <CIcon icon={cilInfo} size="3xl" className="text-info mb-2" />
              <h3 className="mb-1">{totalItems || 0}</h3>
              <p className="text-muted mb-0">Total Recommendations</p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  );
};

export default RecommendationsSummary;

