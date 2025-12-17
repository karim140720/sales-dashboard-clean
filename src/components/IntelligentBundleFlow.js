import React, { useState } from 'react';
import { CCard, CCardBody, CCardHeader, CButton, CBadge, CAlert, CSpinner, CFormSelect, CFormLabel, CButtonGroup, CCol, CRow, CContainer, CProgress, CListGroup, CListGroupItem, CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter } from '@coreui/react';

import { generateCustomerSpecificBundles, getCustomerClassInfo, calculateDailyConsumption } from '../utils/customerBundleRecommendation';
// import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { logAudit } from '../utils/audit';
import googleSheets from '../views/dashboard/googleSheets';
import html2pdf from 'html2pdf.js';

const IntelligentBundleFlow = ({ 
  products, 
  onApplyBundle,
  customerData = [],
  onBack,
  preSelectedCustomer = null // New prop for direct customer selection
}) => {
  // const { t } = useLanguage();
  // Fallback: identity function for t - returns the English value by default
  const t = (en, ar) => en;

  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(preSelectedCustomer ? 1 : 1); // 1: Customer Summary/Selection, 2: Configuration, 3: Bundles
  const [selectedCustomer, setSelectedCustomer] = useState(preSelectedCustomer);
  const [bundleFrequency, setBundleFrequency] = useState('monthly');
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [consumptionData, setConsumptionData] = useState(null);
  const [selectedBundles, setSelectedBundles] = useState([]);
  const [loadingPDF, setLoadingPDF] = useState(false);

  // Helper: Upload PDF to Google Apps Script
  async function uploadQuotationPDF({ pdfBlob, user, userEmail, customer, phone, filename }) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async function() {
        const base64 = reader.result.split(',')[1];
        const form = new FormData();
        form.append('action', 'uploadQuotationPDF');
        form.append('user', user);
        form.append('userEmail', userEmail);
        form.append('customer', customer);
        form.append('phone', phone);
        form.append('filename', filename);
        form.append('fileBase64', base64);
        try {
          const response = await fetch('https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec', {
            method: 'POST',
            mode: 'cors',
            headers: {
              'Accept': 'application/json',
            },
            body: form
          });
          const result = await response.json();
          resolve(result);
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsDataURL(pdfBlob);
    });
  }

  // Hardcoded class data for accurate calculations
  const classData = {
    'A': { occupancy: 82.7, apartments: 103, rate: 248.69, quality: 'Premium', description: 'High-end serviced apartments with premium amenities' },
    'B': { occupancy: 65.8, apartments: 70, rate: 196.39, quality: 'Upper-Mid', description: 'Quality serviced apartments with good amenities' },
    'C': { occupancy: 47.3, apartments: 55, rate: 163.88, quality: 'Mid-Tier', description: 'Standard serviced apartments with basic amenities' },
    'D': { occupancy: 25.6, apartments: 22, rate: 190.20, quality: 'Budget', description: 'Economy serviced apartments with essential amenities' },
    'NA': { occupancy: 50, apartments: 50, rate: 200, quality: 'Standard', description: 'Standard serviced apartments' }
  };

  // Step 1: Customer Summary (when preSelectedCustomer is provided) or Customer Selection
  const renderCustomerSummary = () => {
    if (!selectedCustomer) return null;

    const customerClassKey = selectedCustomer.Class || selectedCustomer['Class'] || 'NA' || selectedCustomer['Class'] || 'NA';
    const classInfo = classData[customerClassKey] || classData['NA'];
    const dailyOccupiedRooms = Math.round((classInfo.occupancy / 100) * classInfo.apartments);
    
    return (
      <div className="text-center">
        <div className="mb-4">
          <i className="bi bi-person-check text-primary" style={{ fontSize: '4rem' }}></i>
          <h3 className="mt-3">{t('Customer Summary', 'ملخص العميل')}</h3>
          <p className="text-muted fs-5">
            {t('Review customer details and generate intelligent bundles', 'راجع تفاصيل العميل وولّد حزم ذكية')}
          </p>
        </div>

        <CCard className="mt-4">
          <CCardHeader className="bg-primary text-white">
            <h5 className="mb-0">
              <i className="bi bi-building me-2"></i>
              {selectedCustomer.CustomerName}
            </h5>
          </CCardHeader>
          <CCardBody>
            <div className="row text-start">
              <div className="col-md-6">
                <h6 className="text-primary">{t('Company Information', 'معلومات الشركة')}</h6>
                <p><strong>{t('Company', 'الشركة')}:</strong> {selectedCustomer.CustomerName}</p>
                <p><strong>{t('ID', 'الرقم')}:</strong> {selectedCustomer.CustomerID}</p>
                <p><strong>{t('Class', 'الفئة')}:</strong> 
                  <CBadge color="primary" className="ms-2">{selectedCustomer.Class || selectedCustomer['Class'] || 'NA'}</CBadge>
                </p>
                <p><strong>{t('District', 'الحي')}:</strong> {selectedCustomer.District}</p>
                <p><strong>{t('City', 'المدينة')}:</strong> {selectedCustomer.City}</p>
              </div>
              <div className="col-md-6">
                <h6 className="text-primary">{t('Property Details', 'تفاصيل العقار')}</h6>
                <p><strong>{t('Total Apartments', 'إجمالي الشقق')}:</strong> {classInfo.apartments}</p>
                <p><strong>{t('Occupancy Rate', 'معدل الإشغال')}:</strong> {classInfo.occupancy}%</p>
                <p><strong>{t('Daily Occupied', 'المشغول يومياً')}:</strong> {dailyOccupiedRooms} {t('rooms', 'غرفة')}</p>
                <p><strong>{t('Avg Rate', 'متوسط السعر')}:</strong> SAR {classInfo.rate}</p>
                <p><strong>{t('Quality Level', 'مستوى الجودة')}:</strong> 
                  <CBadge color="success" className="ms-2">{classInfo.quality}</CBadge>
                </p>
              </div>
            </div>
            
            <div className="mt-3">
              <h6 className="text-primary">{t('Class Description', 'وصف الفئة')}</h6>
              <p className="text-muted">{classInfo.description}</p>
            </div>

            <div className="mt-4">
              <CButton
                color="success"
                size="lg"
                onClick={() => setCurrentStep(2)}
                className="me-3"
              >
                <i className="bi bi-gear me-2"></i>
                {t('Configure Bundle Settings', 'إعدادات الحزمة')}
              </CButton>
              <CButton
                color="primary"
                size="lg"
                onClick={() => {
                  setCurrentStep(3);
                  loadBundles();
                }}
              >
                <i className="bi bi-lightning-charge me-2"></i>
                {t('Generate Bundles Now', 'توليد الحزم الآن')}
              </CButton>
            </div>
          </CCardBody>
        </CCard>
      </div>
    );
  };

  // Step 1: Customer Selection (when no preSelectedCustomer)
  const renderCustomerSelection = () => (
    <div className="text-center">
      <div className="mb-4">
        <i className="bi bi-person-badge text-primary" style={{ fontSize: '4rem' }}></i>
        <h3 className="mt-3">{t('Select Your Customer', 'اختر عميلك')}</h3>
        <p className="text-muted fs-5">
          {t('Choose a customer to generate intelligent bundles based on their class and usage patterns', 'اختر عميلاً لتوليد حزم ذكية بناءً على فئتهم وأنماط الاستخدام')}
        </p>
      </div>

      <div className="row justify-content-center">
        <div className="col-md-8">
          <CFormSelect
            size="lg"
            value={selectedCustomer ? selectedCustomer.CustomerID : ''}
            onChange={(e) => {
              const customerId = e.target.value;
              const customer = customerData.find(c => c.CustomerID === customerId);
              setSelectedCustomer(customer || null);
            }}
            className="mb-4"
          >
            <option value="">{t('Select a customer...', 'اختر عميلاً...')}</option>
            {customerData.map((customer) => (
              <option key={customer.CustomerID} value={customer.CustomerID}>
                {customer.CustomerName} - {customer.Class} - {customer.District} - {customer.Assignee}
              </option>
            ))}
          </CFormSelect>
        </div>
      </div>

      {selectedCustomer && (
        <CCard className="mt-4">
          <CCardBody>
            <h5>{t('Selected Customer', 'العميل المحدد')}</h5>
            <div className="row text-start">
              <div className="col-md-6">
                <p><strong>{t('Company', 'الشركة')}:</strong> {selectedCustomer.CustomerName}</p>
                <p><strong>{t('ID', 'الرقم')}:</strong> {selectedCustomer.CustomerID}</p>
                <p><strong>{t('Class', 'الفئة')}:</strong> 
                  <CBadge color="primary" className="ms-2">{selectedCustomer.Class || selectedCustomer['Class'] || 'NA'}</CBadge>
                </p>
                <p><strong>{t('District', 'الحي')}:</strong> {selectedCustomer.District}</p>
              </div>
              <div className="col-md-6">
                <p><strong>{t('Assignee', 'المسؤول')}:</strong> {selectedCustomer.Assignee}</p>
                <p><strong>{t('City', 'المدينة')}:</strong> {selectedCustomer.City}</p>
                <p><strong>{t('Phone', 'الهاتف')}:</strong> {selectedCustomer.Phone_Number}</p>
                <p><strong>{t('Building Type', 'نوع المبنى')}:</strong> {selectedCustomer.BuildingType || 'N/A'}</p>
              </div>
            </div>
            <CButton
              color="success"
              size="lg"
              onClick={() => setCurrentStep(2)}
              className="mt-3"
            >
              <i className="bi bi-arrow-right me-2"></i>
              {t('Continue to Configuration', 'المتابعة للإعدادات')}
            </CButton>
          </CCardBody>
        </CCard>
      )}
    </div>
  );

  // Step 2: Configuration
  const renderConfiguration = () => {
    const customerClass = getCustomerClassInfo(selectedCustomer.Class || selectedCustomer['Class'] || 'NA');
    const classInfo = classData[selectedCustomer.Class || selectedCustomer['Class'] || 'NA'] || classData['NA'];
    const dailyOccupiedRooms = Math.round((classInfo.occupancy / 100) * classInfo.apartments);
    
    return (
      <div>
        <div className="text-center mb-4">
          <i className="bi bi-gear text-success" style={{ fontSize: '4rem' }}></i>
          <h3 className="mt-3">{t('Bundle Configuration', 'إعدادات الحزمة')}</h3>
          <p className="text-muted fs-5">
            {t('Configure your bundle preferences for', 'قم بإعداد تفضيلات الحزمة لـ')} <strong>{selectedCustomer.CustomerName}</strong>
          </p>
        </div>

        <CCard className="mb-4">
          <CCardHeader>
            <h5>{t('Customer Information', 'معلومات العميل')}</h5>
          </CCardHeader>
          <CCardBody>
            <div className="row">
              <div className="col-md-4">
                <h6>{t('Property Details', 'تفاصيل العقار')}</h6>
                <p><strong>{t('Total Apartments', 'إجمالي الشقق')}:</strong> {classInfo.apartments}</p>
                <p><strong>{t('Occupancy Rate', 'معدل الإشغال')}:</strong> {classInfo.occupancy}%</p>
                <p><strong>{t('Daily Occupied', 'المشغول يومياً')}:</strong> {dailyOccupiedRooms} {t('rooms', 'غرفة')}</p>
                <p><strong>{t('Avg Rate', 'متوسط السعر')}:</strong> SAR {classInfo.rate}</p>
              </div>
              <div className="col-md-4">
                <h6>{t('Class Information', 'معلومات الفئة')}</h6>
                <p><strong>{t('Quality Level', 'مستوى الجودة')}:</strong> 
                  <CBadge color="primary" className="ms-2">{classInfo.quality}</CBadge>
                </p>
                <p><strong>{t('Description', 'الوصف')}:</strong></p>
                <small className="text-muted">{classInfo.description}</small>
              </div>
              <div className="col-md-4">
                <h6>{t('Consumption Calculation', 'حساب الاستهلاك')}</h6>
                <p><strong>{t('Frequency', 'التكرار')}:</strong> 
                  <CBadge color="info" className="ms-2">
                    {bundleFrequency === 'weekly' ? t('Weekly', 'أسبوعي') : t('Monthly', 'شهري')}
                  </CBadge>
                </p>
                <p><strong>{t('Total Rooms', 'إجمالي الغرف')}:</strong> {classInfo.apartments}</p>
                <p><strong>{t('Occupied Rooms', 'الغرف المشغولة')}:</strong> {dailyOccupiedRooms}</p>
              </div>
            </div>
          </CCardBody>
        </CCard>

        <CCard className="mb-4">
          <CCardHeader>
            <h5>{t('Bundle Settings', 'إعدادات الحزمة')}</h5>
          </CCardHeader>
          <CCardBody>
            <div className="row">
              <div className="col-md-6">
                <CFormLabel className="fw-bold">
                  <i className="bi bi-calendar me-2"></i>
                  {t('Bundle Frequency', 'تكرار الحزمة')}
                </CFormLabel>
                <CFormSelect
                  value={bundleFrequency}
                  onChange={(e) => setBundleFrequency(e.target.value)}
                  size="lg"
                >
                  <option value="weekly">{t('Weekly Supply', 'إمداد أسبوعي')}</option>
                  <option value="monthly">{t('Monthly Supply', 'إمداد شهري')}</option>
                </CFormSelect>
                <small className="text-muted">
                  {t('Choose how often you want to receive supplies', 'اختر عدد مرات استلام الإمدادات')}
                </small>
              </div>
              <div className="col-md-6">
                <CFormLabel className="fw-bold">
                  <i className="bi bi-cpu me-2"></i>
                  {t('Bundle Type', 'نوع الحزمة')}
                </CFormLabel>
                <div className="p-3 bg-light rounded">
                  <CBadge color="success" className="fs-6">
                    <i className="bi bi-lightning-charge me-1"></i>
                    {t('Intelligent Bundles', 'حزم ذكية')}
                  </CBadge>
                  <p className="mt-2 mb-0 small text-muted">
                    {t('AI-powered bundles based on customer data and usage patterns', 'حزم مدعومة بالذكاء الاصطناعي بناءً على بيانات العميل وأنماط الاستخدام')}
                  </p>
                </div>
              </div>
            </div>
          </CCardBody>
        </CCard>

        <div className="text-center">
          <CButton
            color="outline-secondary"
            onClick={() => setCurrentStep(1)}
            className="me-3"
          >
            <i className="bi bi-arrow-left me-2"></i>
            {t('Back', 'رجوع')}
          </CButton>
          <CButton
            color="success"
            size="lg"
            onClick={() => {
              setCurrentStep(3);
              loadBundles();
            }}
          >
            <i className="bi bi-lightning-charge me-2"></i>
            {t('Generate Intelligent Bundles', 'توليد الحزم الذكية')}
          </CButton>
        </div>
      </div>
    );
  };

  // Step 3: Bundle Results
  const renderBundleResults = () => (
    <div>
      <div className="text-center mb-4">
        <i className="bi bi-check-circle text-success" style={{ fontSize: '4rem' }}></i>
        <h3 className="mt-3">{t('Your Intelligent Bundles', 'حزمك الذكية')}</h3>
        <p className="text-muted fs-5">
        {t('Generated for', 'مولدة لـ')} <strong>{selectedCustomer.CustomerName}</strong> - {t('Class', 'الفئة')} <CBadge color="primary">{selectedCustomer.Class || selectedCustomer['Class'] || 'NA'}</CBadge>
        </p>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <CSpinner size="sm" />
          <div className="mt-3">
            <h5>{t('Generating Intelligent Bundles...', 'جاري توليد الحزم الذكية...')}</h5>
            <p className="text-muted">{t('Analyzing customer data and calculating optimal quantities', 'تحليل بيانات العميل وحساب الكميات المثلى')}</p>
          </div>
        </div>
      ) : bundles.length === 0 ? (
        <CAlert color="warning" className="text-center">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {t('No bundles could be generated for this customer.', 'لا يمكن توليد حزم لهذا العميل.')}
        </CAlert>
      ) : (
        <div className="row g-4">
          {bundles.map((bundle, index) => (
            <div key={bundle.id} className="col-md-6 col-lg-4">
              <CCard className="h-100 bundle-card border-2">
                <CCardHeader className="pb-3 bg-light">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <h5 className="mb-2 fw-bold text-primary">{bundle.name}</h5>
                      <CBadge color="danger" className="me-2">
                        <i className="bi bi-cpu me-1"></i>
                        {t('Intelligent', 'ذكي')}
                      </CBadge>
                      <CBadge color="outline-secondary" className="me-2">
                        {bundle.products.length} {t('Products', 'منتج')}
                      </CBadge>
                      <CBadge color="outline-info">
                        {bundle.companies.length} {t('Companies', 'شركة')}
                      </CBadge>
                    </div>
                  </div>
                </CCardHeader>
                
                <CCardBody className="pt-2">
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-bold text-primary fs-4">
                        {formatValue(bundle.estimatedValue)}
                      </span>
                      <div className="text-end">
                        <div className="small text-muted">
                          {t('Confidence', 'الثقة')}: {Math.round(bundle.confidence * 100)}%
                        </div>
                      </div>
                    </div>
                    
                    <CProgress 
                      value={bundle.confidence * 100} 
                      color="primary" 
                      className="mb-2"
                      style={{ height: '8px' }}
                    />
                  </div>

                  <div className="mb-3">
                    <div className="small text-muted mb-1">
                      {t('Description', 'الوصف')}:
                    </div>
                    <div className="small">{bundle.description}</div>
                  </div>

                  {/* Bundle Stats */}
                  <div className="row text-center mb-3">
                    <div className="col-6">
                      <div className="small text-success fw-bold">
                        {bundle.occupiedRooms}
                      </div>
                      <div className="small text-muted">
                        {t('Occupied Rooms', 'غرف مشغولة')}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="small text-info fw-bold">
                        {bundle.frequency === 'weekly' ? t('Weekly', 'أسبوعي') : t('Monthly', 'شهري')}
                      </div>
                      <div className="small text-muted">
                        {t('Frequency', 'التكرار')}
                      </div>
                    </div>
                  </div>

                  {/* Product List */}
                  <div className="mb-3">
                    <div className="small text-muted mb-2">
                      {t('Products in this bundle', 'المنتجات في هذه الحزمة')}:
                    </div>
                    <CListGroup className="bundle-products-list">
                      {bundle.products.slice(0, 3).map((product, idx) => (
                        <CListGroupItem key={idx} className="small py-1">
                          <i className="bi bi-check-circle-fill text-success me-2"></i>
                          {product}
                        </CListGroupItem>
                      ))}
                      {bundle.products.length > 3 && (
                        <CListGroupItem className="small py-1 text-muted">
                          <i className="bi bi-three-dots me-2"></i>
                          +{bundle.products.length - 3} {t('more products', 'منتجات أخرى')}
                        </CListGroupItem>
                      )}
                    </CListGroup>
                  </div>


                  {/* Action Button */}
                  <CButton
                    color={isBundleSelected(bundle) ? "success" : "primary"}
                    size="lg"
                    className="w-100 no-pdf"
                    onClick={() => handleSelectBundle(bundle)}
                    style={{ fontWeight: 600, borderRadius: 8 }}
                  >
                    <i className={`bi ${isBundleSelected(bundle) ? 'bi-check-circle' : 'bi-plus-circle'} me-1`}></i>
                    {isBundleSelected(bundle) ? t('Selected', 'محدد') : t('Select Bundle', 'اختيار الحزمة')}
                  </CButton>
                </CCardBody>
              </CCard>
            </div>
          ))}
        </div>
      )}

      <div className="text-center mt-4">
        <CButton
          color="outline-secondary"
          onClick={() => setCurrentStep(2)}
          className="me-3 no-pdf"
        >
          <i className="bi bi-arrow-left me-2"></i>
          {t('Back to Configuration', 'رجوع للإعدادات')}
        </CButton>
        <CButton
          color="success"
          onClick={generateQuotation}
          className="me-3 no-pdf"
          disabled={selectedBundles.length === 0 || loadingPDF}
        >
          {loadingPDF ? (
            <>
              <CSpinner size="sm" className="me-2" />
              {t('Generating...', 'جاري التوليد...')}
            </>
          ) : (
            <>
              <i className="bi bi-file-earmark-text me-2"></i>
              {t('Generate Quotation', 'توليد عرض السعر')}
              {selectedBundles.length > 0 && ` (${selectedBundles.length})`}
            </>
          )}
        </CButton>
        <CButton
          color="outline-primary"
          onClick={() => {
            setCurrentStep(1);
            setSelectedCustomer(null);
            setBundles([]);
            setSelectedBundles([]);
          }}
          className="no-pdf"
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          {t('Start Over', 'بدء من جديد')}
        </CButton>
      </div>
    </div>
  );

  const loadBundles = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate AI processing
      
      // Create a customer object with hardcoded values for bundle generation
      const customerForBundles = {
        ...selectedCustomer,
        Class: selectedCustomer.Class || selectedCustomer['Class'] || 'NA' || selectedCustomer['Class'] || 'NA',
        AVG_Occupency: classData[selectedCustomer.Class || selectedCustomer['Class'] || 'NA' || selectedCustomer['Class'] || 'NA']?.occupancy || 50,
        AVG_Apart_Count: classData[selectedCustomer.Class || selectedCustomer['Class'] || 'NA' || selectedCustomer['Class'] || 'NA']?.apartments || 50,
        AVG_Rate: classData[selectedCustomer.Class || selectedCustomer['Class'] || 'NA' || selectedCustomer['Class'] || 'NA']?.rate || 200
      };
      
      const recommendations = generateCustomerSpecificBundles(
        customerForBundles, 
        products, 
        [], 
        bundleFrequency
      );
      
      setBundles(recommendations);
    } catch (error) {
      console.error('Error loading bundles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBundle = (bundle) => {
    const isSelected = selectedBundles.some(b => b.id === bundle.id);
    if (isSelected) {
      setSelectedBundles(selectedBundles.filter(b => b.id !== bundle.id));
    } else {
      setSelectedBundles([...selectedBundles, bundle]);
    }
  };

  const isBundleSelected = (bundle) => {
    return selectedBundles.some(b => b.id === bundle.id);
  };


  const generateQuotation = async () => {
    console.log('Generate Quotation clicked, selected bundles:', selectedBundles.length);

    if (selectedBundles.length === 0) {
      alert(t('Please select at least one bundle', 'يرجى اختيار حزمة واحدة على الأقل'));
      return;
    }

    console.log('Starting PDF generation...', { selectedBundles, selectedCustomer, user });
    setLoadingPDF(true);

    try {
      // Dynamically import html2pdf to avoid bundling issues
      const html2pdf = (await import('html2pdf.js')).default;

      // Create a hidden div with the quotation content
      const quotationDiv = document.createElement('div');
      quotationDiv.id = 'bundle-quotation-preview';
      quotationDiv.style.position = 'absolute';
      quotationDiv.style.left = '-9999px';
      quotationDiv.style.top = '-9999px';
      quotationDiv.style.width = '1100px';
      quotationDiv.style.backgroundColor = 'white';
      quotationDiv.style.padding = '20px';
      quotationDiv.style.fontFamily = 'Arial, sans-serif';
      quotationDiv.style.direction = 'rtl';

      console.log('Creating quotation HTML...');
      const htmlContent = generateQuotationHTML();
      console.log('HTML created, length:', htmlContent.length);
      
      // Extract body content and styles from the full HTML document
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');
      const bodyContent = doc.body.innerHTML;
      
      // Extract only the style content, not the entire head
      const styleElement = doc.querySelector('style');
      const styles = styleElement ? styleElement.innerHTML : '';
      
      console.log('Body content extracted, length:', bodyContent.length);
      console.log('Styles extracted, length:', styles.length);
      console.log('Styles content preview:', styles.substring(0, 200));
      
      // Create a style element and add it to the document head
      const newStyleElement = document.createElement('style');
      newStyleElement.setAttribute('data-quotation-styles', 'true');
      newStyleElement.innerHTML = styles;
      document.head.appendChild(newStyleElement);
      
      quotationDiv.innerHTML = bodyContent;
      
      // Also add styles directly to the quotation div as a fallback
      if (styles) {
        const inlineStyleElement = document.createElement('style');
        inlineStyleElement.innerHTML = styles;
        quotationDiv.appendChild(inlineStyleElement);
        console.log('Added inline styles as fallback');
      }

      document.body.appendChild(quotationDiv);
      console.log('Quotation div added to DOM');

      // Use requestAnimationFrame with a small delay to reduce performance impact
      requestAnimationFrame(() => {
        // Add a longer delay when in modal to ensure DOM is fully rendered
        const delay = quotationDiv.closest('.modal, [role="dialog"]') ? 1000 : 200; // Increased delay for Google Fonts
      setTimeout(() => {
          // Check if weareinside a modal and handle accordingly
          const isInModal = quotationDiv.closest('.modal, [role="dialog"]');
          if (isInModal) {
            console.log('⚠️ PDF generation inside modal detected - ensuring proper rendering');
            // Temporarily move the quotation div to body for better PDF generation
            const originalParent = quotationDiv.parentNode;
            document.body.appendChild(quotationDiv);
            
            // Also temporarily hide the modal to prevent interference
            const modal = quotationDiv.closest('.modal, [role="dialog"]');
            if (modal) {
              modal.style.display = 'none';
              // Restore modal visibility after PDF generation
              setTimeout(() => {
                modal.style.display = '';
              }, 2000);
            }
            
            // Restore after PDF generation
            setTimeout(() => {
              if (originalParent && originalParent !== document.body) {
                originalParent.appendChild(quotationDiv);
              }
            }, 1000);
          }
          
          console.log('Starting PDF generation...');
        const preview = document.getElementById('bundle-quotation-preview');
        console.log('Preview element found:', !!preview);
        if (!preview) {
          console.error('Preview element not found!');
          setLoadingPDF(false);
          return;
        }

        // Hide elements not needed in PDF
        const actions = preview.querySelectorAll('.no-pdf, .no-pdf *');
        const prevDisplays = [];
        actions.forEach(el => {
          prevDisplays.push(el.style.display);
          el.style.display = 'none';
        });

        // Set preview and table to fixed width for PDF (1100px)
        const oldPreviewWidth = preview.style.width;
        const oldPreviewMinWidth = preview.style.minWidth;
        const oldPreviewMaxWidth = preview.style.maxWidth;
        preview.style.width = '1100px';
        preview.style.minWidth = '1100px';
        preview.style.maxWidth = '1100px';

        const table = preview.querySelector('table');
        let oldTableLayout = null;
        if (table) {
          oldTableLayout = table.style.tableLayout;
          table.style.tableLayout = 'fixed';
          // Set explicit widths for columns
          const ths = table.querySelectorAll('th');
          if (ths.length === 8) {
            ths[0].style.width = '50px';
            ths[1].style.width = '320px';
            ths[2].style.width = '80px';
            ths[3].style.width = '110px';
            ths[4].style.width = '110px';
            ths[5].style.width = '110px';
            ths[6].style.width = '85px';
            ths[7].style.width = '110px';
          }
        }

        // Remove overflow for PDF
        const tableWrapper = preview.querySelector('.table-responsive');
        let oldOverflow = null;
        if (tableWrapper) {
          oldOverflow = tableWrapper.style.overflowX;
          tableWrapper.style.overflowX = 'visible';
        }

        // Use standard A4 size for PDF and let html2pdf paginate
        const padding = 0;
        const contentWidth = 1100;

        // PDF filename: customer name + date
        const dateStr = new Date().toLocaleDateString('ar-SA').replace(/\//g, '-');
        const safeName = selectedCustomer.CustomerName.trim().replace(/[^\w\d\u0600-\u06FF\s-]/g, '').replace(/\s+/g, '_');
        const filename = `${safeName || 'quotation'}_${dateStr}.pdf`;

        // Force a reflow to ensure styles are applied before PDF generation
        preview.offsetHeight;
        
        // Debug: Log the actual content that will be converted to PDF
        console.log('Preview element content length:', preview.innerHTML.length);
        console.log('Preview element dimensions:', {
          width: preview.offsetWidth,
          height: preview.offsetHeight,
          scrollHeight: preview.scrollHeight
        });
        
        // Debug: Check if content is visible
        const hasVisibleContent = preview.querySelector('.container, .header, .bundle-card');
        console.log('Has visible content elements:', !!hasVisibleContent);
        
        // DEBUG: Check what's actually visible in the preview
        console.log('🔍 DETAILED CONTENT DEBUG:');
        console.log('Preview HTML (first 1000 chars):', preview.innerHTML.substring(0, 1000));
        console.log('Preview text content (first 500 chars):', preview.textContent.substring(0, 500));
        
        // Check for specific elements
        const bundleCards = preview.querySelectorAll('.bundle-card, .product-item, .quotation-item');
        console.log('Bundle cards found:', bundleCards.length);
        bundleCards.forEach((card, index) => {
          console.log(`Card ${index}:`, {
            tagName: card.tagName,
            className: card.className,
            textContent: card.textContent.substring(0, 100),
            offsetHeight: card.offsetHeight,
            offsetWidth: card.offsetWidth
          });
        });
        
        // Check computed styles
        const computedStyle = window.getComputedStyle(preview);
        console.log('Preview computed styles:', {
          display: computedStyle.display,
          visibility: computedStyle.visibility,
          opacity: computedStyle.opacity,
          position: computedStyle.position,
          zIndex: computedStyle.zIndex
        });
        
        // Check if styles are properly applied
        const styleElement = document.querySelector('style[data-quotation-styles]');
        console.log('Style element found:', !!styleElement);
        if (styleElement) {
          console.log('Style element content length:', styleElement.innerHTML.length);
          console.log('Style element content (first 500 chars):', styleElement.innerHTML.substring(0, 500));
        }
        
        // Force a reflow to ensure styles are applied
        preview.offsetHeight; // This forces a reflow
        console.log('Forced reflow - dimensions after:', {
          width: preview.offsetWidth,
          height: preview.offsetHeight
        });
        
        // CRITICAL FIX: Ensure the preview element is properly positioned for html2canvas
        console.log('🔧 FIXING PREVIEW POSITIONING FOR HTML2CANVAS:');
        const originalPosition = preview.style.position;
        const originalTop = preview.style.top;
        const originalLeft = preview.style.left;
        const originalZIndex = preview.style.zIndex;
        
        // Set explicit positioning for html2canvas
        preview.style.position = 'static';
        preview.style.top = 'auto';
        preview.style.left = 'auto';
        preview.style.zIndex = 'auto';
        preview.style.transform = 'none';
        preview.style.margin = '0';
        preview.style.padding = '20px';
        preview.style.backgroundColor = '#ffffff';
        preview.style.color = '#000000';
        preview.style.fontFamily = 'Arial, sans-serif';
        preview.style.fontSize = '14px';
        preview.style.lineHeight = '1.4';
        preview.style.width = contentWidth + 'px';
        preview.style.minWidth = contentWidth + 'px';
        preview.style.maxWidth = contentWidth + 'px';
        preview.style.height = 'auto';
        preview.style.minHeight = 'auto';
        preview.style.maxHeight = 'none';
        preview.style.overflow = 'visible';
        preview.style.display = 'block';
        preview.style.visibility = 'visible';
        preview.style.opacity = '1';
        
        console.log('Preview positioning fixed:', {
          position: preview.style.position,
          top: preview.style.top,
          left: preview.style.left,
          zIndex: preview.style.zIndex,
          width: preview.offsetWidth,
          height: preview.offsetHeight
        });

        const opt = {
          margin: [0.3, 0.3, 0.3, 0.3],
          filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: 0.8, // Further reduced scale to prevent cropping
            useCORS: true,
            allowTaint: true,
            scrollY: 0,
            scrollX: 0,
            windowWidth: contentWidth + 100, // Add extra width
            windowHeight: preview.scrollHeight + 300, // Add extra height
            backgroundColor: '#ffffff',
            logging: false,
            removeContainer: true,
            foreignObjectRendering: false,
            x: 0,
            y: 0,
            width: contentWidth + 100, // Add extra width
            height: preview.scrollHeight + 100, // Add extra height
            ignoreElements: (element) => {
              // Skip elements that might cause performance issues
              return element.classList.contains('no-pdf') || 
                     element.style.display === 'none' ||
                     element.offsetHeight === 0;
            },
            onclone: (clonedDoc) => {
              console.log('🔍 HTML2CANVAS CLONE DEBUG:');
              console.log('Cloned document:', clonedDoc);
              
              // Optimize the cloned document for better performance
              const clonedBody = clonedDoc.body;
              if (clonedBody) {
                console.log('Cloned body found:', !!clonedBody);
                
                // Check the preview element in the cloned document
                const clonedPreview = clonedDoc.getElementById('bundle-quotation-preview');
                if (clonedPreview) {
                  console.log('Cloned preview element found:', !!clonedPreview);
                  console.log('Cloned preview dimensions:', {
                    width: clonedPreview.offsetWidth,
                    height: clonedPreview.offsetHeight,
                    scrollHeight: clonedPreview.scrollHeight
                  });
                  console.log('Cloned preview content length:', clonedPreview.innerHTML.length);
                  console.log('Cloned preview text content length:', clonedPreview.textContent.length);
                  
                  // Check if styles are applied in the cloned document
                  const clonedStyles = clonedDoc.querySelectorAll('style');
                  console.log('Cloned document styles count:', clonedStyles.length);
                  clonedStyles.forEach((style, index) => {
                    console.log(`Cloned style ${index} length:`, style.innerHTML.length);
                  });
                  
                  // CRITICAL FIX: Re-inject the full styles into the cloned document
                  if (styles && styles.length > 0) {
                    console.log('🔧 RE-INJECTING FULL STYLES INTO CLONED DOCUMENT');
                    
                    // Ensure the cloned document has a head element
                    if (!clonedDoc.head) {
                      const headElement = clonedDoc.createElement('head');
                      clonedDoc.documentElement.insertBefore(headElement, clonedDoc.body);
                      console.log('Created head element in cloned document');
                    }
                    
                    // Try to add styles to head, fallback to body if head is still null
                    const newStyleElement = clonedDoc.createElement('style');
                    newStyleElement.innerHTML = styles;
                    
                    if (clonedDoc.head) {
                      clonedDoc.head.appendChild(newStyleElement);
                      console.log('Full styles re-injected to head, new length:', newStyleElement.innerHTML.length);
                    } else {
                      // Fallback: add to body
                      clonedDoc.body.insertBefore(newStyleElement, clonedDoc.body.firstChild);
                      console.log('Full styles re-injected to body (fallback), new length:', newStyleElement.innerHTML.length);
                    }
                    
                    // Also add to the preview element as backup
                    const previewStyleElement = clonedDoc.createElement('style');
                    previewStyleElement.innerHTML = styles;
                    clonedPreview.appendChild(previewStyleElement);
                    console.log('Styles also added to preview element');
                  }
                  
                  // Ensure proper styling
                  clonedPreview.style.width = contentWidth + 'px';
                  clonedPreview.style.minWidth = contentWidth + 'px';
                  clonedPreview.style.maxWidth = contentWidth + 'px';
                  clonedPreview.style.backgroundColor = '#ffffff';
                  clonedPreview.style.color = '#634e9b';
                  clonedPreview.style.fontFamily = 'Arial, sans-serif';
                  clonedPreview.style.fontSize = '14px';
                  clonedPreview.style.lineHeight = '1.4';
                  clonedPreview.style.padding = '20px';
                  clonedPreview.style.margin = '0';
                  clonedPreview.style.border = 'none';
                  clonedPreview.style.boxShadow = 'none';
                  clonedPreview.style.outline = 'none';
                  
                  // Force styling on all child elements with QuotationGenerator styling
                  const allElements = clonedPreview.querySelectorAll('*');
                  allElements.forEach(el => {
                    el.style.fontFamily = "'Cairo', 'Tajawal', Arial, sans-serif";
                    el.style.color = '#634e9b';
                    el.style.display = 'block';
                    el.style.visibility = 'visible';
                    el.style.opacity = '1';
                    
                    // Apply specific styling based on element class
                    if (el.classList.contains('header')) {
                      el.style.textAlign = 'center';
                      el.style.marginBottom = '40px';
                      el.style.padding = '30px 0';
                      el.style.borderBottom = '2px solid #634e9b';
                      el.style.background = '#f8f9fa';
                      el.style.borderRadius = '16px';
                    }
                    
                    if (el.classList.contains('info-card')) {
                      el.style.background = '#fff';
                      el.style.borderRadius = '16px';
                      el.style.padding = '28px';
                      el.style.boxShadow = '0 2px 12px rgba(60,72,88,0.06)';
                      el.style.border = '1px solid #e3e6ea';
                      el.style.marginBottom = '30px';
                    }
                    
                    if (el.classList.contains('bundle-card')) {
                      el.style.border = '1px solid #e3e6ea';
                      el.style.borderRadius = '16px';
                      el.style.marginBottom = '25px';
                      el.style.overflow = 'hidden';
                      el.style.boxShadow = '0 2px 12px rgba(60,72,88,0.06)';
                      el.style.background = '#fff';
                    }
                    
                    if (el.classList.contains('bundle-header')) {
                      el.style.background = '#f4f6fa';
                      el.style.color = '#222';
                      el.style.padding = '20px';
                      el.style.borderBottom = '1px solid #e3e6ea';
                    }
                    
                    if (el.classList.contains('bundle-body')) {
                      el.style.padding = '25px';
                      el.style.background = '#fff';
                    }
                    
                    if (el.classList.contains('product-item')) {
                      el.style.background = '#f7f9fb';
                      el.style.marginBottom = '8px';
                      el.style.padding = '12px 15px';
                      el.style.borderRadius = '6px';
                      el.style.borderRight = '3px solid #634e9b';
                      el.style.display = 'flex';
                      el.style.justifyContent = 'space-between';
                      el.style.alignItems = 'center';
                    }
                    
                    if (el.classList.contains('total-section')) {
                      el.style.background = '#f4f6fa';
                      el.style.borderRadius = '16px';
                      el.style.padding = '28px';
                      el.style.marginTop = '30px';
                      el.style.boxShadow = '0 2px 12px rgba(60,72,88,0.06)';
                      el.style.border = '1px solid #e3e6ea';
                    }
                    
                    // Apply font weights
                    if (el.tagName === 'H1' || el.tagName === 'H2' || el.tagName === 'H3') {
                      el.style.fontWeight = '900';
                    }
                    
                    if (el.classList.contains('info-label') || el.classList.contains('product-name')) {
                      el.style.fontWeight = '700';
                    }
                  });
                  
                  // Force a reflow in the cloned document
                  clonedPreview.offsetHeight;
                  
                  console.log('After styling - cloned preview dimensions:', {
                    width: clonedPreview.offsetWidth,
                    height: clonedPreview.offsetHeight,
                    scrollHeight: clonedPreview.scrollHeight
                  });
                } else {
                  console.error('❌ Cloned preview element not found!');
                }
                
                // Remove any elements that might cause issues
                const problematicElements = clonedBody.querySelectorAll('.no-pdf, [style*="display: none"]');
                console.log('Removing problematic elements:', problematicElements.length);
                problematicElements.forEach(el => el.remove());
              } else {
                console.error('❌ Cloned body not found!');
              }
            }
          },
          jsPDF: {
            unit: 'in',
            format: 'a4',
            orientation: 'portrait',
            compress: true
          },
          pagebreak: { mode: 'avoid-all', before: '.page-break' }
        };

        console.log('Starting html2pdf generation...');
        html2pdf().set(opt).from(preview).outputPdf('blob').then(async (pdfBlob) => {
          console.log('PDF blob size:', pdfBlob.size, 'bytes');
          console.log('PDF blob type:', pdfBlob.type);
          if (pdfBlob.size === 0) {
            console.error('❌ Generated PDF is empty!');
            setLoadingPDF(false);
            return;
          }
          console.log('PDF blob generated successfully');
          
          // Additional blob validation
          if (pdfBlob.type !== 'application/pdf') {
            console.warn('⚠️ PDF blob type is not application/pdf:', pdfBlob.type);
          }
          // Upload to Google Drive & log audit
          let pdfDriveUrl = '';
          try {
            console.log('Uploading PDF...', { user, selectedCustomer });
            const result = await uploadQuotationPDF({
              pdfBlob,
              user: user?.name || user?.email || '',
              userEmail: user?.email || '',
              customer: selectedCustomer.CustomerName,
              phone: selectedCustomer.Phone_Number || '',
              filename
            });
            pdfDriveUrl = result.pdfUrl || '';
          } catch (err) {
            // Optionally handle upload error
          }

          // --- AUDIT LOGGING ---
          try {
            // Compose details for UI and sheet
            const bundleNames = selectedBundles.map(b => b.name).join(', ');
            const total = selectedBundles.reduce((sum, bundle) => sum + bundle.estimatedValue, 0);
            const details = `Customer: ${selectedCustomer.CustomerName} | Bundles: ${bundleNames} | Total: ${total} SAR`;

            // Log locally for UI
            logAudit({
              username: user?.email || user?.name || 'Unknown',
              action: 'Generated Bundle Quotation',
              details
            });

            // Also send to Google Apps Script for audit sheet
            fetch('https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec' +
              '?action=addQuotationAudit'
              + '&date=' + encodeURIComponent(new Date().toISOString())
              + '&user=' + encodeURIComponent(user?.name || user?.email || '')
              + '&userEmail=' + encodeURIComponent(user?.email || '')
              + '&actionName=Generated%20Bundle%20Quotation'
              + '&customer=' + encodeURIComponent(selectedCustomer.CustomerName)
              + '&phone=' + encodeURIComponent(selectedCustomer.Phone_Number || '')
              + '&pdfName=' + encodeURIComponent(filename)
              + '&pdfUrl=' + encodeURIComponent(pdfDriveUrl)
              + '&details=' + encodeURIComponent(details),
              { 
                method: 'GET',
                mode: 'cors',
                headers: {
                  'Accept': 'application/json',
                }
              }
            );
          } catch (e) {
            // Optionally handle logging error
          }

          // Download the PDF for the user using the already generated blob
          console.log('Saving PDF file:', filename);
          console.log('Using blob for download - size:', pdfBlob.size, 'type:', pdfBlob.type);
          
          // Validate blob before download
          if (pdfBlob.size === 0) {
            console.error('❌ PDF blob is empty, cannot download');
            setLoadingPDF(false);
            return;
          }
          
          // Additional blob validation
          console.log('🔍 BLOB VALIDATION:');
          console.log('Blob size:', pdfBlob.size, 'bytes');
          console.log('Blob type:', pdfBlob.type);
          console.log('Blob constructor:', pdfBlob.constructor.name);
          
          // Test if we can read the blob content
          const testReader = new FileReader();
          testReader.onload = function() {
            const arrayBuffer = testReader.result;
            const uint8Array = new Uint8Array(arrayBuffer);
            console.log('Blob content preview (first 20 bytes):', Array.from(uint8Array.slice(0, 20)));
            console.log('Blob content preview (last 20 bytes):', Array.from(uint8Array.slice(-20)));
            
            // Check if it starts with PDF header
            const pdfHeader = String.fromCharCode(...uint8Array.slice(0, 4));
            console.log('PDF header check:', pdfHeader === '%PDF' ? '✅ Valid PDF header' : '❌ Invalid PDF header');
          };
          testReader.readAsArrayBuffer(pdfBlob);
          
          // Create a more robust download mechanism
          const downloadPDF = () => {
            try {
              // Method 1: Direct blob download with proper MIME type
              const url = URL.createObjectURL(new Blob([pdfBlob], { type: 'application/pdf' }));
              console.log('Created blob URL:', url);
              
              const link = document.createElement('a');
              link.href = url;
              link.download = filename;
              link.style.display = 'none';
              link.setAttribute('target', '_blank');
              
              // Add to DOM, click, and remove
              document.body.appendChild(link);
              console.log('Triggering download...');
              
              // Use a small delay to ensure the link is ready
              setTimeout(() => {
                link.click();
                document.body.removeChild(link);
                
                // Clean up the blob URL after a delay
                setTimeout(() => {
                  URL.revokeObjectURL(url);
                  console.log('Blob URL revoked');
                }, 1000);
                
            console.log('PDF saved successfully');
              }, 100);
              
            } catch (downloadError) {
              console.error('❌ Error downloading PDF:', downloadError);
              // Fallback to alternative download method
              console.log('Attempting alternative download method...');
              try {
                // Alternative method using FileReader and data URL
                const reader = new FileReader();
                reader.onload = function() {
                  const dataUrl = reader.result;
                  const link = document.createElement('a');
                  link.href = dataUrl;
                  link.download = filename;
                  link.style.display = 'none';
                  link.setAttribute('target', '_blank');
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  console.log('PDF saved successfully (alternative method)');
                };
                reader.onerror = function() {
                  console.error('❌ FileReader failed');
                  // Final fallback to html2pdf save method
                  console.log('Attempting final fallback with html2pdf...');
                  html2pdf().set(opt).from(preview).save(filename).then(() => {
                    console.log('PDF saved successfully (final fallback)');
                  }).catch((fallbackError) => {
                    console.error('❌ All download methods failed:', fallbackError);
                  });
                };
                reader.readAsDataURL(pdfBlob);
              } catch (alternativeError) {
                console.error('❌ Alternative download failed:', alternativeError);
                // Final fallback to html2pdf save method
                console.log('Attempting final fallback with html2pdf...');
                html2pdf().set(opt).from(preview).save(filename).then(() => {
                  console.log('PDF saved successfully (final fallback)');
                }).catch((fallbackError) => {
                  console.error('❌ All download methods failed:', fallbackError);
                });
              }
            }
          };
          
          // Execute download
          downloadPDF();
          
            // Clean up the created div
            document.body.removeChild(quotationDiv);
          
          // Clean up the added style element
          const addedStyle = document.querySelector('style[data-quotation-styles]');
          if (addedStyle) {
            document.head.removeChild(addedStyle);
          }

            // Restore preview/table widths and layout
            preview.style.width = oldPreviewWidth || '';
            preview.style.minWidth = oldPreviewMinWidth || '';
            preview.style.maxWidth = oldPreviewMaxWidth || '';
          
          // Restore original preview positioning (if we modified it)
          if (typeof originalPosition !== 'undefined') {
            preview.style.position = originalPosition;
            preview.style.top = originalTop;
            preview.style.left = originalLeft;
            preview.style.zIndex = originalZIndex;
          }
            if (table) {
              table.style.tableLayout = oldTableLayout || '';
              const ths = table.querySelectorAll('th');
              ths.forEach(th => th.style.width = '');
            }
            if (tableWrapper) tableWrapper.style.overflowX = oldOverflow;
            actions.forEach((el, i) => el.style.display = prevDisplays[i]);
            setLoadingPDF(false);
        }).catch((error) => {
          console.error('❌ Error generating PDF blob:', error);
            setLoadingPDF(false);
          });
        }, delay); // Dynamic delay based on context to reduce performance impact
        });
    } catch (error) {
      console.error('Error in generateQuotation:', error);
      setLoadingPDF(false);
      // Clean up the created div in case of error
      const preview = document.getElementById('bundle-quotation-preview');
      if (preview && preview.parentNode) {
        document.body.removeChild(preview);
      }
    }
  };

  const generateQuotationHTML = () => {
    console.log('Generating quotation HTML for bundles:', selectedBundles);
    console.log('Selected customer:', selectedCustomer);

    if (!selectedCustomer || !selectedCustomer.CustomerName) {
      console.error('Selected customer is missing or invalid:', selectedCustomer);
      throw new Error('Selected customer data is invalid');
    }

    // Calculate totals from actual table data
    let calculatedTotal = 0;
    const allProducts = selectedBundles.flatMap(bundle =>
      (bundle.productDetails || bundle.products.map((product, idx) => ({
        product: product,
        quantity: 1,
        price: bundle.estimatedValue / bundle.products.length
      }))).map(productDetail => {
        const quantity = productDetail.quantity || 1;
        const unitPrice = parseFloat(productDetail.price) || (bundle.estimatedValue / bundle.products.length);
        const totalPrice = unitPrice * quantity;
        calculatedTotal += totalPrice;
        return { quantity, unitPrice, totalPrice };
      })
    );

    const dateStr = new Date().toLocaleDateString('ar-SA');

    return `
        <style>
      @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&family=Tajawal:wght@400;700;900&display=swap');

      /* ----------- 1. تنسيقات عامة ----------- */
      #bundle-quotation-preview {
        font-family: 'Cairo', 'Tajawal', Arial, sans-serif;
        border-radius: 24px;
        color: #634e9b;
                margin: 0 auto;
      }

      #bundle-quotation-preview .info-cards-row {
        display: flex;
        flex-direction: row;
        gap: 32px;
        justify-content: center;
        align-items: stretch;
                margin-bottom: 40px;
      }

      #bundle-quotation-preview .info-card {
        background: #fff;
        border-radius: 16px;
        padding: 28px;
        box-shadow: 0 2px 12px rgba(60,72,88,0.06);
        border: 1px solid #e3e6ea;
                display: flex;
        flex-direction: column;
        justify-content: center;
        flex: 1 1 0;
      }

      #bundle-quotation-preview .info-title {
        font-weight: 900;
        color: #634e9b;
                margin-bottom: 10px;
        font-size: 20px;
      }

      #bundle-quotation-preview .info-main {
        font-weight: 700;
        font-size: 17px;
      }

      #bundle-quotation-preview .info-secondary {
        color: #444;
        font-size: 15px;
      }

      #bundle-quotation-preview .info-contact {
        color: #634e9b;
        font-weight: 700;
        font-size: 15px;
      }

      #bundle-quotation-preview .info-meta {
        font-size: 13px;
        color: #888;
      }

      /* جدول المنتجات */
      #bundle-quotation-preview table {
        width: 100%;
        min-width: 800px;
        max-width: 100%;
        border-collapse: separate;
        border-spacing: 0;
        background: #fff;
        border-radius: 16px;
                overflow: hidden;
        box-shadow: 0 2px 12px rgba(60,72,88,0.06);
        margin-bottom: 32px;
        font-size: 14px;
        table-layout: fixed;
      }

      #bundle-quotation-preview th,
      #bundle-quotation-preview td {
        padding: 12px 8px;
        vertical-align: middle;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Column widths to prevent cropping */
      #bundle-quotation-preview th:nth-child(1), #bundle-quotation-preview td:nth-child(1) { width: 5%; }
      #bundle-quotation-preview th:nth-child(2), #bundle-quotation-preview td:nth-child(2) { width: 30%; }
      #bundle-quotation-preview th:nth-child(3), #bundle-quotation-preview td:nth-child(3) { width: 10%; }
      #bundle-quotation-preview th:nth-child(4), #bundle-quotation-preview td:nth-child(4) { width: 12%; }
      #bundle-quotation-preview th:nth-child(5), #bundle-quotation-preview td:nth-child(5) { width: 12%; }
      #bundle-quotation-preview th:nth-child(6), #bundle-quotation-preview td:nth-child(6) { width: 10%; }
      #bundle-quotation-preview th:nth-child(7), #bundle-quotation-preview td:nth-child(7) { width: 8%; }
      #bundle-quotation-preview th:nth-child(8), #bundle-quotation-preview td:nth-child(8) { width: 13%; }

      /* محاذاة الأعمدة */
      #bundle-quotation-preview th {
        text-align: center;
        font-weight: 900;
      }
      #bundle-quotation-preview td:nth-child(1) { text-align: center; }
      #bundle-quotation-preview td:nth-child(n+2) { text-align: center; }

      /* صفوف الجدول */
      #bundle-quotation-preview thead tr {
        background: #f4f6fa;
        color: #222;
      }
      #bundle-quotation-preview tbody tr:nth-child(even) {
        background: #f7f9fb;
      }

      /* صندوق الإجمالي */
      #bundle-quotation-preview .totals-box {
        max-width: 420px;
        background: #f4f6fa;
        color: #222;
        border-radius: 16px;
        padding: 28px;
        box-shadow: 0 2px 12px rgba(60,72,88,0.06);
        border: 1px solid #e3e6ea;
      }
      #bundle-quotation-preview .totals-box span {
        font-size: 17px;
      }
      #bundle-quotation-preview .final-total {
        font-weight: 900;
        font-size: 30px;
        color: #634e9b;
      }
      #bundle-quotation-preview .final-label {
        font-weight: 900;
        font-size: 22px;
      }
      @media screen {
        .print-value {
          display: none;
        }
      }
      /* ----------- 2. وضع الشاشة (Responsive) ----------- */
      @media (max-width: 600px) {
        #bundle-quotation-preview {
          padding: 10px;
        }
        #bundle-quotation-preview .d-flex.justify-content-between.align-items-center.mb-5 {
          flex-direction: column !important;
          gap: 12px !important;
          text-align: center !important;
        }
        #bundle-quotation-preview .d-flex.justify-content-between.align-items-center.mb-5 > div.text-end {
          min-width: 0 !important;
          width: 100% !important;
          text-align: left !important;
        }
        #bundle-quotation-preview .info-cards-row {
          flex-direction: column;
          gap: 20px;
          align-items: stretch;
        }
        #bundle-quotation-preview .info-card {
          min-width: 0;
          max-width: 100%;
          width: 100%;
        }
        #bundle-quotation-preview table {
                font-size: 14px;
            }
        #bundle-quotation-preview th,
        #bundle-quotation-preview td {
          padding: 8px 4px;
          font-size: 14px;
                text-align: center;
        }
        #bundle-quotation-preview td:nth-child(1) { text-align: center; }
        .table-responsive {
          width: 100%;
          overflow-x: auto;
        }
        #bundle-quotation-preview .totals-box {
          max-width: 100%;
          padding: 16px;
        }
      }

      /* ----------- 3. وضع الطباعة / PDF ----------- */
            @media print {
        .no-pdf, .no-pdf * { display: none; }
        body, html {
          background: #fff !important;
        }
        .page-break-row {
          page-break-before: always;
          break-before: always;
          border: none !important;
          background: transparent !important;
          height: 0 !important;
          min-height: 0 !important;
          max-height: 0 !important;
          visibility: hidden !important;
        }
        #bundle-quotation-preview {
          box-shadow: none !important;
          border-radius: 0 !important;
          width: 1100px !important;
          min-width: 1100px !important;
          max-width: 1100px !important;
          margin: 0 auto !important;
          padding: 0 !important;
        }
        #bundle-quotation-preview .info-card, #bundle-quotation-preview .totals-box {
          box-shadow: none !important;
          border-radius: 0 !important;
          border: 1px solid #e3e6ea !important;
        }
        #bundle-quotation-preview table {
          table-layout: fixed;
          width: 100%;
          box-shadow: none !important;
          border-radius: 0 !important;
        }
        #bundle-quotation-preview .info-main {
          display: inline !important;
        }
        #bundle-quotation-preview th,
        #bundle-quotation-preview td {
          padding: 12px 6px;
          font-size: 15px;
        }
        #bundle-quotation-preview th:nth-child(1), #bundle-quotation-preview td:nth-child(1) { width: 8%; }
        #bundle-quotation-preview th:nth-child(2), #bundle-quotation-preview td:nth-child(2) { width: 25%; }
        #bundle-quotation-preview th:nth-child(3), #bundle-quotation-preview td:nth-child(3) { width: 10%; }
        #bundle-quotation-preview th:nth-child(4), #bundle-quotation-preview td:nth-child(4) { width: 15%; }
        #bundle-quotation-preview th:nth-child(5), #bundle-quotation-preview td:nth-child(5) { width: 12%; }
        #bundle-quotation-preview th:nth-child(6), #bundle-quotation-preview td:nth-child(6) { width: 10%; }
        #bundle-quotation-preview th:nth-child(7), #bundle-quotation-preview td:nth-child(7) { width: 10%; }
        #bundle-quotation-preview th:nth-child(8), #bundle-quotation-preview td:nth-child(8) { width: 10%; }
            }
        </style>
    <div class="card-body" style="max-width: 1200px; width: 100%; margin: 0px auto;">
      <div dir="ltr" style="direction: ltr;">
        <div id="bundle-quotation-preview" class="quotation-preview" style="margin: 0px auto;">
          <div class="d-flex justify-content-between align-items-center mb-5">
            <div>
              <img src="/src/views/pages/image.png" alt="DhyafaTech" style="height: 60px; border-radius: 10px; background: transparent;">
            </div>
            <div class="text-end" style="min-width: 220px;">
              <div dir="ltr" style="font-weight: 900; font-size: 30px; color: rgb(99, 78, 155); text-align: center; direction: ltr; font-family: Cairo, Tajawal, Arial, sans-serif; unicode-bidi: isolate;">Bundle Quotation</div>
              <div style="font-size: 16px; color: rgb(136, 136, 136); font-weight: 700; text-align: center;">Date: ${dateStr}</div>
                    </div>
                    </div>
          
          <div class="info-cards-row" dir="ltr" style="direction: ltr;">
            <div class="info-card info-card-seller">
              <div class="info-main">DhyafaTech Digital Hospitality Co</div>
              <div class="info-secondary">Imam Saud bin Faisal Rd</div>
              <div class="info-secondary">Riyadh 13518, Saudi Arabia</div>
              <div class="info-contact">0555943069</div>
              <div class="info-meta">CR: 1010953578</div>
              <div class="info-meta">VAT: 311918839100003</div>
                    </div>
            <div class="info-card info-card-buyer">
              <div class="info-title">Customer Details</div>
              <div style="display: flex; flex-direction: column; gap: 10px; height: 100%; justify-content: center;">
                <div class="info-main" style="margin-bottom: 6px; color: rgb(99, 78, 155);">Customer Name: ${selectedCustomer.CustomerName}</div>
                <div class="info-main" style="color: rgb(99, 78, 155);">Phone Number: ${selectedCustomer.Mobile || 'N/A'}</div>
                <div class="info-main" style="color: rgb(99, 78, 155);">Customer ID: ${selectedCustomer.CustomerID}</div>
                <div class="info-main" style="color: rgb(99, 78, 155);">Class: ${selectedCustomer.Class || selectedCustomer['Class'] || 'NA'}</div>
                    </div>
                </div>
            </div>

          <hr style="border-top: 2px solid rgb(227, 230, 234); border-right: none; border-bottom: none; border-left: none; border-image: initial; margin: 32px 0px 24px;">
          
          <div class="table-responsive">
            <table style="color: rgb(34, 34, 34); width: 100%; table-layout: fixed; direction: ltr; border-collapse: collapse;">
              <thead>
                <tr>
                  <th style="width: 50px; padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;">#</th>
                  <th style="width: 250px; padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;">Product</th>
                  <th style="width: 80px; padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;">Code</th>
                  <th style="width: 110px; padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;">Original Price</th>
                  <th style="width: 110px; padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;">Price After Discount</th>
                  <th style="width: 110px; padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;">Discount %</th>
                  <th style="width: 85px; padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;">Quantity</th>
                  <th style="width: 110px; padding: 8px; border: 1px solid #ddd; background-color: #f5f5f5;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${selectedBundles.map((bundle, bundleIndex) => {
                  // Use productDetails if available, otherwise fall back to products array
                  const productsToShow = bundle.productDetails || bundle.products.map((product, idx) => ({
                    product: product,
                    quantity: 1, // Default quantity if not specified
                    price: bundle.estimatedValue / bundle.products.length // Distribute bundle value
                  }));

                  return productsToShow.map((productDetail, productIndex) => {
                    const currentIndex = productIndex + 1;
                    const quantity = productDetail.quantity || 1;
                    const unitPrice = parseFloat(productDetail.price) || (bundle.estimatedValue / productsToShow.length);
                    const totalPrice = unitPrice * quantity;

                    // Calculate discount based on actual price difference
                    const originalPrice = productDetail.price ? parseFloat(productDetail.price) : unitPrice;
                    const discountPercent = originalPrice > 0 ? Math.round(((originalPrice - unitPrice) / originalPrice) * 100) : 0;
                    const discountedPrice = unitPrice;

                    return `
                      <tr>
                        <td style="width: 50px; padding: 8px; border: 1px solid #ddd; font-weight: 700; text-align: center;">${currentIndex}</td>
                        <td style="width: 250px; padding: 8px; border: 1px solid #ddd; word-wrap: break-word; overflow-wrap: break-word; word-break: break-word; hyphens: auto;">
                          <span style="font-weight: 700; color: rgb(99, 78, 155); display: block;">${productDetail.product}</span>
                        </td>
                        <td style="width: 80px; padding: 8px; border: 1px solid #ddd;">${productDetail.product_code || `Bundle-${bundleIndex + 1}`}</td>
                        <td style="width: 110px; padding: 8px; border: 1px solid #ddd; white-space: nowrap;">${originalPrice.toFixed(2)} SAR</td>
                        <td style="width: 110px; padding: 8px; border: 1px solid #ddd; white-space: nowrap;">${discountedPrice.toFixed(2)} SAR</td>
                        <td style="width: 110px; padding: 8px; border: 1px solid #ddd; white-space: nowrap;">${discountPercent}%</td>
                        <td style="width: 85px; padding: 8px; border: 1px solid #ddd; white-space: nowrap;">${quantity}</td>
                        <td style="width: 110px; padding: 8px; border: 1px solid #ddd; white-space: nowrap;">${totalPrice.toFixed(2)} SAR</td>
                      </tr>
                    `;
                  }).join('');
                }).join('')}
              </tbody>
            </table>
                            </div>

          <div class="totals-box" style="direction: ltr;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Discount</span>
              <span style="font-weight: 700; white-space: nowrap;">${(calculatedTotal * 0.23).toFixed(2)} SAR</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Total After Discount</span>
              <span style="font-weight: 700; white-space: nowrap;">${(calculatedTotal * 0.77).toFixed(2)} SAR</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>VAT (15%)</span>
              <span style="font-weight: 700; white-space: nowrap;">${(calculatedTotal * 0.77 * 0.15).toFixed(2)} SAR</span>
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 10px; gap: 10px;">
              <input type="checkbox" id="enable-extra-discount" class="no-pdf" style="width: 18px; height: 18px; accent-color: rgb(99, 78, 155); margin-right: 8px;">
              <label for="enable-extra-discount" class="no-pdf" style="font-weight: 700; font-size: 15px; color: rgb(99, 78, 155); cursor: pointer; margin-bottom: 0px;">Apply Extra Discount (%)</label>
            </div>
            <hr style="border-top: 2px solid rgb(227, 230, 234); border-right: none; border-bottom: none; border-left: none; border-image: initial; margin: 16px 0px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="final-label">Total after VAT & Discount</span>
              <span class="final-total" style="white-space: nowrap;">${(calculatedTotal * 0.77 * 1.15).toFixed(2)} SAR</span>
            </div>
            </div>

          <div style="color: rgb(99, 78, 155); font-weight: 700; margin-bottom: 8px; margin-left: 10px;">Bundle quotation is valid for 7 days from the creation date</div>
          
          <div class="signature-section" style="margin-top: 40px; margin-bottom: 16px; display: flex; flex-direction: column; gap: 12px;">
            <div style="font-weight: 700; font-size: 18px; color: rgb(99, 78, 155); margin-left: 10px;">Sales Specialist</div>
            <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
              <span class="print-value info-main" style="color: rgb(99, 78, 155); min-width: 180px; margin-left: 10px;">Name: [Sales Rep Name]</span>
              <span class="print-value info-main" style="color: rgb(99, 78, 155); min-width: 180px; margin-left: 10px;">Phone: [Sales Rep Phone]</span>
            </div>
        </div>
        </div>
      </div>
    </div>`;
  };


  const formatValue = (value) => {
    return value.toLocaleString() + ' ' + t('SAR', 'ر.س');
  };


  return (
    <div className="intelligent-bundle-flow">
      {/* Progress Indicator */}
      <div className="mb-4">
        <CProgress className="mb-3" style={{ height: '8px' }}>
          <CProgress 
            value={(currentStep / 3) * 100} 
            color="primary" 
            animated 
          />
        </CProgress>
        <div className="d-flex justify-content-between">
          <small className={currentStep >= 1 ? 'text-primary fw-bold' : 'text-muted'}>
            <i className={preSelectedCustomer ? 'bi bi-person-check me-1' : 'bi bi-person-badge me-1'}></i>
            {preSelectedCustomer ? t('Customer Summary', 'ملخص العميل') : t('Select Customer', 'اختيار العميل')}
          </small>
          <small className={currentStep >= 2 ? 'text-primary fw-bold' : 'text-muted'}>
            <i className="bi bi-gear me-1"></i>
            {t('Configure', 'إعداد')}
          </small>
          <small className={currentStep >= 3 ? 'text-primary fw-bold' : 'text-muted'}>
            <i className="bi bi-lightning-charge me-1"></i>
            {t('Generate Bundles', 'توليد الحزم')}
          </small>
        </div>
      </div>

      {/* Step Content */}
      {currentStep === 1 && (preSelectedCustomer ? renderCustomerSummary() : renderCustomerSelection())}
      {currentStep === 2 && renderConfiguration()}
      {currentStep === 3 && renderBundleResults()}



      <style>{`
        .bundle-card {
          transition: all 0.3s ease;
          border: 1px solid #e3e6ea;
        }
        
        .bundle-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .bundle-products-list {
          max-height: 150px;
          overflow-y: auto;
          background: #f8f9fa;
          border-radius: 6px;
        }
        
        .bundle-card .card-header {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-bottom: 1px solid #dee2e6;
        }
      `}</style>
    </div>  
    );
};

export default IntelligentBundleFlow;