import React, { useState, useEffect } from 'react';
import { 
  CCard, 
  CCardBody, 
  CCardHeader, 
  CButton, 
  CBadge, 
  CAlert, 
  CSpinner,
  CFormSelect,
  CFormLabel,
  CButtonGroup,
  CCol,
  CRow,
  CContainer
} from '@coreui/react';
import { generateBundleRecommendations, applyBundleToQuotation, getBundleStatistics } from '../utils/bundleRecommendation';
import { generateCustomerSpecificBundles, getCustomerClassInfo } from '../utils/customerBundleRecommendation';
import CustomerSelectionModal from './CustomerSelectionModal';
// import { useLanguage } from '../context/LanguageContext';

const BundleRecommendations = ({ 
  selectedCompanies, 
  selectedProducts, 
  products, 
  onApplyBundle,
  customerData = [],
  lang = 'ar' 
}) => {
  // const { t } = useLanguage();
  // Fallback: identity function for t
  const t = (en, ar) => en;
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [appliedBundles, setAppliedBundles] = useState(new Set());
  const [showDetails, setShowDetails] = useState({});
  const [statistics, setStatistics] = useState(null);
  
  // Customer selection state
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [bundleFrequency, setBundleFrequency] = useState('monthly');
  const [bundleType, setBundleType] = useState('intelligent'); // 'intelligent' or 'standard'

  useEffect(() => {
    // Load bundles regardless of company selection for step 0
    loadBundles();
  }, [selectedCompanies, selectedProducts, selectedCustomer, bundleFrequency, bundleType]);

  const loadBundles = async () => {
    setLoading(true);
    try {
      // Generate bundles for all companies if none selected (for step 0)
      const targetCompanies = selectedCompanies.length > 0 ? selectedCompanies : [];
      
      // Use setTimeout to make loading feel faster
      await new Promise(resolve => setTimeout(resolve, 100));
      
      let recommendations = [];
      
      if (bundleType === 'intelligent' && selectedCustomer) {
        // Generate intelligent customer-specific bundles
        recommendations = generateCustomerSpecificBundles(
          selectedCustomer, 
          products, 
          targetCompanies, 
          bundleFrequency
        );
      } else {
        // Generate standard bundles
        recommendations = generateBundleRecommendations(targetCompanies, selectedProducts, products);
      }
      
      setBundles(recommendations);
      const stats = getBundleStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Error loading bundles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyBundle = (bundle) => {
    const result = applyBundleToQuotation(bundle, selectedProducts, {});
    onApplyBundle(result);
    setAppliedBundles(prev => new Set([...prev, bundle.id]));
  };

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
    setShowCustomerModal(false);
  };

  const handleCustomerClear = () => {
    setSelectedCustomer(null);
  };

  const toggleDetails = (bundleId) => {
    setShowDetails(prev => ({
      ...prev,
      [bundleId]: !prev[bundleId]
    }));
  };

  const getBundleTypeColor = (type) => {
    const colors = {
      'top_selling': 'primary',
      'top_products': 'success',
      'market_research': 'info',
      'co_purchasing': 'warning',
      'customer_specific': 'danger'
    };
    return colors[type] || 'secondary';
  };

  const getBundleTypeLabel = (type) => {
    const labels = {
      'top_selling': t('Top Selling', 'الأكثر مبيعاً'),
      'top_products': t('Top Products', 'أفضل المنتجات'),
      'market_research': t('Market Research', 'بحث السوق'),
      'co_purchasing': t('Frequently Bought Together', 'يُشترى معاً'),
      'customer_specific': t('Customer-Specific', 'مخصص للعميل')
    };
    return labels[type] || type;
  };

  const formatValue = (value) => {
    return value.toLocaleString() + ' ' + t('SAR', 'ر.س');
  };

  // Remove the company requirement check for step 0

  return (
    <div className="bundle-recommendations">
      <CCard className="border-primary shadow-lg">
        <CCardHeader className="bg-primary text-white">
          <div className="d-flex justify-content-between align-items-center">
            <h4 className="mb-0">
              <i className="bi bi-lightning-charge me-2"></i>
              {t('Smart Bundle Recommendations', 'توصيات الحزم الذكية')}
            </h4>
            <CBadge color="light" className="text-dark fs-6">
              {t('AI-Powered', 'مدعوم بالذكاء الاصطناعي')}
            </CBadge>
          </div>
        </CCardHeader>
        <CCardBody className="p-4">
          {/* Customer Selection and Controls */}
          <div className="mb-4 p-4 bg-light rounded-3">
            <div className="row align-items-center">
              <div className="col-md-4">
                <CFormLabel className="fw-bold">
                  <i className="bi bi-person-badge me-2"></i>
                  {t('Bundle Type', 'نوع الحزمة')}
                </CFormLabel>
                <CButtonGroup className="w-100">
                  <CButton
                    color={bundleType === 'intelligent' ? 'primary' : 'outline-primary'}
                    onClick={() => setBundleType('intelligent')}
                    size="sm"
                  >
                    <i className="bi bi-cpu me-1"></i>
                    {t('Intelligent', 'ذكي')}
                  </CButton>
                  <CButton
                    color={bundleType === 'standard' ? 'primary' : 'outline-primary'}
                    onClick={() => setBundleType('standard')}
                    size="sm"
                  >
                    <i className="bi bi-list-ul me-1"></i>
                    {t('Standard', 'عادي')}
                  </CButton>
                </CButtonGroup>
              </div>
              
              {bundleType === 'intelligent' && (
                <>
                  <div className="col-md-4">
                    <CFormLabel className="fw-bold">
                      <i className="bi bi-building me-2"></i>
                      {t('Customer', 'العميل')}
                    </CFormLabel>
                    <div className="d-flex gap-2">
                      <CButton
                        color="outline-primary"
                        onClick={() => setShowCustomerModal(true)}
                        className="flex-grow-1"
                        size="sm"
                      >
                        {selectedCustomer ? (
                          <>
                            <i className="bi bi-check-circle me-1"></i>
                            {selectedCustomer['Customer Name']}
                          </>
                        ) : (
                          <>
                            <i className="bi bi-plus-circle me-1"></i>
                            {t('Select Customer', 'اختيار العميل')}
                          </>
                        )}
                      </CButton>
                      {selectedCustomer && (
                        <CButton
                          color="outline-danger"
                          onClick={handleCustomerClear}
                          size="sm"
                        >
                          <i className="bi bi-x-circle"></i>
                        </CButton>
                      )}
                    </div>
                  </div>
                  
                  <div className="col-md-4">
                    <CFormLabel className="fw-bold">
                      <i className="bi bi-calendar me-2"></i>
                      {t('Frequency', 'التكرار')}
                    </CFormLabel>
                    <CFormSelect
                      value={bundleFrequency}
                      onChange={(e) => setBundleFrequency(e.target.value)}
                      size="sm"
                    >
                      <option value="weekly">{t('Weekly', 'أسبوعي')}</option>
                      <option value="monthly">{t('Monthly', 'شهري')}</option>
                    </CFormSelect>
                  </div>
                </>
              )}
            </div>
            
            {/* Selected Customer Info */}
            {selectedCustomer && (
              <div className="mt-3 p-3 bg-white rounded border">
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="mb-1">{t('Selected Customer', 'العميل المحدد')}</h6>
                    <p className="mb-1"><strong>{selectedCustomer['Customer Name']}</strong></p>
                    <p className="mb-0 text-muted small">
                      {t('Class', 'الفئة')}: <CBadge color="primary">{selectedCustomer['Class']}</CBadge> | 
                      {t('Occupancy', 'الإشغال')}: {selectedCustomer['AVG Occupency']}% | 
                      {t('Apartments', 'الشقق')}: {selectedCustomer['AVG Apart_Count']}
                    </p>
                  </div>
                  <div className="col-md-6">
                    <h6 className="mb-1">{t('Bundle Configuration', 'إعدادات الحزمة')}</h6>
                    <p className="mb-0 text-muted small">
                      {t('Frequency', 'التكرار')}: <CBadge color="info">{bundleFrequency === 'weekly' ? t('Weekly', 'أسبوعي') : t('Monthly', 'شهري')}</CBadge> | 
                      {t('Type', 'النوع')}: <CBadge color="success">{t('Intelligent', 'ذكي')}</CBadge>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Statistics Header */}
          {statistics && (
            <div className="mb-4 p-4 bg-light rounded-3">
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="fw-bold text-primary fs-3">{statistics.totalBundles}</div>
                  <small className="text-muted fs-6">{t('Available Bundles', 'الحزم المتاحة')}</small>
                </div>
                <div className="col-md-3">
                  <div className="fw-bold text-success fs-3">{formatValue(statistics.avgBundleValue)}</div>
                  <small className="text-muted fs-6">{t('Avg Bundle Value', 'متوسط قيمة الحزمة')}</small>
                </div>
                <div className="col-md-3">
                  <div className="fw-bold text-info fs-3">{statistics.topCategories.length}</div>
                  <small className="text-muted fs-6">{t('Categories', 'الفئات')}</small>
                </div>
                <div className="col-md-3">
              <div className="fw-bold text-warning">{statistics.mostPopularBundle}</div>
              <small className="text-muted">{t('Most Popular', 'الأكثر شعبية')}</small>
            </div>
          </div>
        </div>
      )}

          {/* Bundle Recommendations */}
          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="mb-0">
                <i className="bi bi-lightning-charge text-warning me-2"></i>
                {t('Recommended Bundles', 'الحزم الموصى بها')}
              </h5>
              <CButton 
                color="outline-primary" 
                size="lg" 
                onClick={loadBundles}
                disabled={loading}
                style={{ fontWeight: 600, borderRadius: 8 }}
              >
                {loading ? <CSpinner size="sm" /> : <i className="bi bi-arrow-clockwise me-1"></i>}
                {t('Refresh', 'تحديث')}
              </CButton>
            </div>

        {loading ? (
          <div className="text-center py-4">
            <CSpinner />
            <div className="mt-2">{t('Loading recommendations...', 'جاري تحميل التوصيات...')}</div>
          </div>
        ) : bundles.length === 0 ? (
          <CAlert color="warning">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {t('No bundle recommendations available for selected companies.', 'لا توجد توصيات حزم متاحة للشركات المحددة.')}
          </CAlert>
        ) : (
          <div className="row g-4">
            {bundles.map((bundle) => (
              <div key={bundle.id} className="col-md-6 col-lg-4">
                <CCard className="h-100 bundle-card border-2">
                  <CCardHeader className="pb-3 bg-light">
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h5 className="mb-2 fw-bold text-primary">{bundle.name}</h5>
                        <CBadge color={getBundleTypeColor(bundle.type)} className="me-2">
                          {getBundleTypeLabel(bundle.type)}
                        </CBadge>
                        <CBadge color="outline-secondary" className="me-2">
                          {bundle.products.length} {t('Products', 'منتج')}
                        </CBadge>
                        <CBadge color="outline-info">
                          {bundle.companies.length} {t('Companies', 'شركة')}
                        </CBadge>
                      </div>
                      <CButton
                        color="link"
                        size="sm"
                        onClick={() => toggleDetails(bundle.id)}
                        className="p-0"
                      >
                        <i className={`bi bi-chevron-${showDetails[bundle.id] ? 'up' : 'down'}`}></i>
                      </CButton>
                    </div>
                  </CCardHeader>
                  
                  <CCardBody className="pt-2">
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold text-primary">
                          {formatValue(bundle.estimatedValue)}
                        </span>
                        <div className="text-end">
                          <div className="small text-muted">
                            {t('Confidence', 'الثقة')}: {Math.round(bundle.confidence * 100)}%
                          </div>
                          <div className="small text-muted">
                            {t('Relevance', 'الصلة')}: {Math.round(bundle.relevanceScore)}%
                          </div>
                        </div>
                      </div>
                      
                      <div className="progress mb-2" style={{ height: '6px' }}>
                        <div 
                          className="progress-bar bg-primary" 
                          style={{ width: `${bundle.confidence * 100}%` }}
                        ></div>
                      </div>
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
                          +{bundle.newProducts}
                        </div>
                        <div className="small text-muted">
                          {t('New Products', 'منتجات جديدة')}
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="small text-info fw-bold">
                          {bundle.alreadySelected}
                        </div>
                        <div className="small text-muted">
                          {t('Already Selected', 'محدد مسبقاً')}
                        </div>
                      </div>
                    </div>

                    {/* Product List (Collapsible) */}
                    {showDetails[bundle.id] && (
                      <div className="mb-3">
                        <div className="small text-muted mb-2">
                          {t('Products in this bundle', 'المنتجات في هذه الحزمة')}:
                        </div>
                        <div className="bundle-products-list">
                          {bundle.products.map((product, index) => (
                            <div key={index} className="d-flex align-items-center mb-1">
                              <i className="bi bi-check-circle-fill text-success me-2"></i>
                              <span className="small">{product}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="d-flex gap-2">
                      <CButton
                        color="primary"
                        size="lg"
                        className="flex-grow-1"
                        onClick={() => handleApplyBundle(bundle)}
                        disabled={appliedBundles.has(bundle.id)}
                        style={{ fontWeight: 600, borderRadius: 8 }}
                      >
                        {appliedBundles.has(bundle.id) ? (
                          <>
                            <i className="bi bi-check-circle me-1"></i>
                            {t('Applied', 'تم التطبيق')}
                          </>
                        ) : (
                          <>
                            <i className="bi bi-plus-circle me-1"></i>
                            {t('Apply Bundle', 'تطبيق الحزمة')}
                          </>
                        )}
                      </CButton>
                    </div>
                  </CCardBody>
                </CCard>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bundle Rules Info */}
      <CAlert color="info" className="mt-3">
        <div className="fw-bold mb-2">
          <i className="bi bi-info-circle me-2"></i>
          {t('Bundle Rules', 'قواعد الحزم')}:
        </div>
        <ul className="mb-0 small">
          <li>{t('Minimum 3 different products per bundle', 'الحد الأدنى 3 منتجات مختلفة لكل حزمة')}</li>
          <li>{t('Maximum 2 companies per bundle', 'الحد الأقصى شركتين لكل حزمة')}</li>
          <li>{t('Minimum 500 SAR bundle value', 'الحد الأدنى 500 ريال قيمة الحزمة')}</li>
          <li>{t('Based on real sales data and market research', 'مبني على بيانات المبيعات الحقيقية وبحث السوق')}</li>
        </ul>
      </CAlert>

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
          padding: 8px;
        }
        
        .progress {
          background-color: #e9ecef;
        }
        
        .bundle-card .card-header {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-bottom: 1px solid #dee2e6;
        }
      `}</style>
        </CCardBody>
      </CCard>
      
      {/* Customer Selection Modal */}
      <CustomerSelectionModal
        isVisible={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        onSelectCustomer={handleCustomerSelect}
        customerData={customerData}
      />
    </div>
  );
};

export default BundleRecommendations;
