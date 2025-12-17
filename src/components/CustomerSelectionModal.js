import React, { useState, useEffect } from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CFormInput,
  CTable,
  CBadge,
  CSpinner,
  CAlert,
  CCard,
  CCardBody,
  CCardHeader,
  CCardTitle
} from '@coreui/react';
// import { useLanguage } from '../context/LanguageContext';

const CustomerSelectionModal = ({ 
  isVisible, 
  onClose, 
  onSelectCustomer, 
  customerData = [] 
}) => {
  // const { t } = useLanguage();
  // Fallback: identity function for t
  const t = (en, ar) => en;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filter customers based on search term
  useEffect(() => {
    if (!customerData || customerData.length === 0) {
      setFilteredCustomers([]);
      return;
    }

    const filtered = customerData.filter(customer => {
      const searchLower = searchTerm.toLowerCase();
      return (
        customer.CustomerName?.toLowerCase().includes(searchLower) ||
        customer.CustomerID?.toString().includes(searchLower) ||
            customer.Class?.toLowerCase().includes(searchLower) ||
        customer.District?.toLowerCase().includes(searchLower) ||
        customer.City?.toLowerCase().includes(searchLower) ||
        customer.Phone_Number?.toString().includes(searchLower) ||
        customer.AVG_Occupency?.toString().includes(searchLower) ||
        customer.AVG_Apart_Count?.toString().includes(searchLower) ||
        customer.AVG_Rate?.toString().includes(searchLower)
      );
    });

    setFilteredCustomers(filtered);
  }, [searchTerm, customerData]);

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
  };

  const handleConfirmSelection = () => {
    if (selectedCustomer) {
      onSelectCustomer(selectedCustomer);
      setSelectedCustomer(null);
      setSearchTerm('');
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedCustomer(null);
    setSearchTerm('');
    onClose();
  };

  const getClassBadgeColor = (customerClass) => {
    switch (customerClass) {
      case 'A': return 'success';
      case 'B': return 'primary';
      case 'C': return 'warning';
      case 'D': return 'secondary';
      default: return 'light';
    }
  };

  const getClassDescription = (customerClass) => {
    switch (customerClass) {
      case 'A': return 'Premium (82.7% occupancy, 103 apartments, ~249 avg rate)';
      case 'B': return 'Upper-Mid (65.8% occupancy, 70 apartments, ~196 avg rate)';
      case 'C': return 'Mid-Tier (47.3% occupancy, 55 apartments, ~164 avg rate)';
      case 'D': return 'Budget (25.6% occupancy, 22 apartments, ~190 avg rate)';
      default: return 'Standard (Classification pending)';
    }
  };

  return (
    <CModal 
      visible={isVisible} 
      onClose={handleClose}
      size="xl"
      backdrop="static"
    >
      <CModalHeader>
        <CModalTitle>
          <i className="bi bi-building me-2"></i>
          {t('Select Customer', 'اختيار العميل')}
        </CModalTitle>
      </CModalHeader>
      
      <CModalBody>
        {/* Search Section */}
        <div className="mb-4">
          <CFormInput
            type="text"
            placeholder={t('Search by company name, ID, class, or occupancy...', 'البحث بالاسم، الرقم، الفئة، أو معدل الإشغال...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="mb-3"
          />
          
          {loading && (
            <div className="text-center">
              <CSpinner size="sm" className="me-2" />
              {t('Loading customers...', 'جاري تحميل العملاء...')}
            </div>
          )}
        </div>

        {/* Customer List */}
        {filteredCustomers.length === 0 && !loading ? (
          <CAlert color="info" className="text-center">
            <i className="bi bi-info-circle me-2"></i>
            {t('No customers found matching your search criteria.', 'لم يتم العثور على عملاء يطابقون معايير البحث.')}
          </CAlert>
        ) : (
          <div className="table-responsive">
            <CTable hover striped>
              <thead>
                <tr>
                  <th>{t('Select', 'اختيار')}</th>
                  <th>{t('Company Name', 'اسم الشركة')}</th>
                  <th>{t('Company ID', 'رقم الشركة')}</th>
                  <th>{t('Class', 'الفئة')}</th>
                  <th>{t('Occupancy', 'معدل الإشغال')}</th>
                  <th>{t('Apartments', 'الشقق')}</th>
                  <th>{t('Avg Rate', 'متوسط السعر')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer, index) => (
                  <tr 
                    key={index}
                    className={selectedCustomer === customer ? 'table-primary' : ''}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleCustomerSelect(customer)}
                  >
                    <td>
                      <input
                        type="radio"
                        name="customer"
                        checked={selectedCustomer === customer}
                        onChange={() => handleCustomerSelect(customer)}
                        className="form-check-input"
                      />
                    </td>
                    <td>
                    <strong>{customer.CustomerName || 'N/A'}</strong>   
                    </td>
                    <td>
                      <code>{customer.CustomerID || 'N/A'}</code>
                    </td>
                    <td>
                      <CBadge color={getClassBadgeColor(customer.Class)}>
                        {customer.Class || 'NA'}
                      </CBadge>
                    </td>
                    <td>
                      {customer.AVG_Occupency ? `${customer.AVG_Occupency}%` : 'N/A'}
                    </td>
                    <td>
                      {customer.AVG_Apart_Count || 'N/A'}
                    </td>
                    <td>
                      {customer.AVG_Rate ? `SAR ${customer.AVG_Rate}` : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </CTable>
          </div>
        )}

        {/* Selected Customer Details */}
        {selectedCustomer && (
          <CCard className="mt-4">
            <CCardHeader>
              <CCardTitle className="mb-0">
                <i className="bi bi-check-circle text-success me-2"></i>
                {t('Selected Customer Details', 'تفاصيل العميل المحدد')}
              </CCardTitle>
            </CCardHeader>
            <CCardBody>
              <div className="row">
                <div className="col-md-6">
                  <h6>{t('Company Information', 'معلومات الشركة')}</h6>
                  <p><strong>{t('Name', 'الاسم')}:</strong> {selectedCustomer['Customer Name']}</p>
                  <p><strong>{t('ID', 'الرقم')}:</strong> {selectedCustomer['CustomerID']}</p>
                  <p><strong>{t('Class', 'الفئة')}:</strong> 
                    <CBadge color={getClassBadgeColor(selectedCustomer['Class'])} className="ms-2">
                      {selectedCustomer['Class']}  
                    </CBadge>
                  </p>
                </div>
                <div className="col-md-6">
                  <h6>{t('Property Information', 'معلومات العقار')}</h6>
                  <p><strong>{t('Occupancy Rate', 'معدل الإشغال')}:</strong> {selectedCustomer['AVG Occupency']}%</p>
                  <p><strong>{t('Apartment Count', 'عدد الشقق')}:</strong> {selectedCustomer['AVG Apart_Count']}</p>
                  <p><strong>{t('Average Rate', 'متوسط السعر')}:</strong> SAR {selectedCustomer['avg rate']}</p>
                </div>
              </div>
              <div className="mt-3">
                <h6>{t('Class Description', 'وصف الفئة')}</h6>
                <p className="text-muted">{getClassDescription(selectedCustomer['Class'])}</p>
              </div>
            </CCardBody>
          </CCard>
        )}
      </CModalBody>
      
      <CModalFooter>
        <CButton color="secondary" onClick={handleClose}>
          {t('Cancel', 'إلغاء')}
        </CButton>
        <CButton 
          color="primary" 
          onClick={handleConfirmSelection}
          disabled={!selectedCustomer}
        >
          <i className="bi bi-check-lg me-2"></i>
          {t('Select Customer', 'اختيار العميل')}
        </CButton>
      </CModalFooter>
    </CModal>
  );
};

export default CustomerSelectionModal;
