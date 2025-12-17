import React, { useState, useEffect } from 'react';
import { CCard, CCardBody, CCardHeader, CButton, CAlert, CSpinner, CFormInput, CFormSelect, CModal, CModalHeader, CModalBody, CModalFooter, CTable, CBadge } from '@coreui/react';
import { generateFixedValueOrder, generateOrderOptions } from '../utils/bundleRecommendation';

const FixedValueOrderGenerator = ({ 
  selectedCompanies, 
  products, 
  onApplyOrder,
  lang = 'ar' 
}) => {
  const [targetValue, setTargetValue] = useState(2000);
  const [strategy, setStrategy] = useState('Balanced Approach');
  const [generatedOrder, setGeneratedOrder] = useState(null);
  const [orderOptions, setOrderOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const t = (en, ar) => lang === 'ar' ? ar : en;

  const strategies = [
    { value: 'Top Selling Focus', label: t('Top Selling Focus', 'التركيز على الأكثر مبيعاً') },
    { value: 'Most Ordered Focus', label: t('Most Ordered Focus', 'التركيز على الأكثر طلباً') },
    { value: 'Balanced Approach', label: t('Balanced Approach', 'النهج المتوازن') },
    { value: 'Value Optimized', label: t('Value Optimized', 'محسن القيمة') }
  ];

  const generateOrder = async () => {
    if (targetValue < 500) {
      setError(t('Target value must be at least 500 SAR', 'يجب أن تكون القيمة المستهدفة 500 ريال على الأقل'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Generate single order
      const order = generateFixedValueOrder(targetValue, selectedCompanies, products, {
        maxCompanies: 2,
        minValue: 500,
        preferTopSelling: strategy.includes('Top Selling'),
        preferMostOrdered: strategy.includes('Most Ordered'),
        maxProducts: 20
      });

      setGeneratedOrder(order);

      // Generate multiple options for comparison
      const options = generateOrderOptions(targetValue, selectedCompanies, products);
      setOrderOptions(options);

    } catch (err) {
      setError(err.message);
      setGeneratedOrder(null);
      setOrderOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyOrder = (order) => {
    const result = {
      selectedProducts: order.products.map(p => p.product),
      quantities: order.products.reduce((acc, p) => {
        acc[p.product] = p.quantity;
        return acc;
      }, {})
    };
    
    onApplyOrder(result);
    setShowModal(false);
  };

  const formatValue = (value) => {
    return value.toLocaleString() + ' ' + t('SAR', 'ر.س');
  };

  const getEfficiencyColor = (efficiency) => {
    if (efficiency >= 90) return 'success';
    if (efficiency >= 80) return 'warning';
    return 'danger';
  };

  const getEfficiencyLabel = (efficiency) => {
    if (efficiency >= 90) return t('Excellent', 'ممتاز');
    if (efficiency >= 80) return t('Good', 'جيد');
    return t('Needs Improvement', 'يحتاج تحسين');
  };

  return (
    <div className="fixed-value-order-generator">
      <CCard>
        <CCardHeader>
          <h5 className="mb-0">
            <i className="bi bi-calculator text-primary me-2"></i>
            {t('Fixed Value Order Generator', 'مولد الطلبات بقيمة ثابتة')}
          </h5>
        </CCardHeader>
        <CCardBody>
          {/* Configuration Form */}
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <label className="form-label fw-bold">
                {t('Target Value (SAR)', 'القيمة المستهدفة (ريال)')}
              </label>
              <CFormInput
                type="number"
                min="500"
                step="100"
                value={targetValue}
                onChange={(e) => setTargetValue(parseInt(e.target.value) || 0)}
                placeholder="2000"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-bold">
                {t('Strategy', 'الاستراتيجية')}
              </label>
              <CFormSelect
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
              >
                {strategies.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <CButton
                color="primary"
                onClick={generateOrder}
                disabled={loading || selectedCompanies.length === 0}
                className="w-100"
              >
                {loading ? (
                  <>
                    <CSpinner size="sm" className="me-2" />
                    {t('Generating...', 'جاري التوليد...')}
                  </>
                ) : (
                  <>
                    <i className="bi bi-lightning-charge me-2"></i>
                    {t('Generate Order', 'توليد الطلب')}
                  </>
                )}
              </CButton>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <CAlert color="danger" className="mb-3">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </CAlert>
          )}

          {/* Generated Order Display */}
          {generatedOrder && (
            <div className="mb-4">
              <CCard className="border-success">
                <CCardHeader className="bg-success text-white">
                  <div className="d-flex justify-content-between align-items-center">
                    <h6 className="mb-0">
                      <i className="bi bi-check-circle me-2"></i>
                      {t('Generated Order', 'الطلب المُولد')}
                    </h6>
                    <CBadge color="light" className="text-dark">
                      {t('Efficiency', 'الكفاءة')}: {generatedOrder.efficiency}%
                    </CBadge>
                  </div>
                </CCardHeader>
                <CCardBody>
                  <div className="row mb-3">
                    <div className="col-md-3">
                      <div className="text-center">
                        <div className="fw-bold text-primary fs-4">
                          {formatValue(generatedOrder.actualValue)}
                        </div>
                        <small className="text-muted">
                          {t('Actual Value', 'القيمة الفعلية')}
                        </small>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="text-center">
                        <div className="fw-bold text-info fs-5">
                          {generatedOrder.productCount}
                        </div>
                        <small className="text-muted">
                          {t('Products', 'منتجات')}
                        </small>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="text-center">
                        <div className="fw-bold text-warning fs-5">
                          {generatedOrder.companyCount}
                        </div>
                        <small className="text-muted">
                          {t('Companies', 'شركات')}
                        </small>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="text-center">
                        <div className={`fw-bold fs-5 text-${getEfficiencyColor(generatedOrder.efficiency)}`}>
                          {getEfficiencyLabel(generatedOrder.efficiency)}
                        </div>
                        <small className="text-muted">
                          {t('Quality', 'الجودة')}
                        </small>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <CButton
                      color="success"
                      onClick={() => handleApplyOrder(generatedOrder)}
                    >
                      <i className="bi bi-check-circle me-2"></i>
                      {t('Apply This Order', 'تطبيق هذا الطلب')}
                    </CButton>
                    <CButton
                      color="outline-primary"
                      onClick={() => setShowModal(true)}
                    >
                      <i className="bi bi-list-ul me-2"></i>
                      {t('View All Options', 'عرض جميع الخيارات')}
                    </CButton>
                  </div>
                </CCardBody>
              </CCard>
            </div>
          )}

          {/* Order Options Modal */}
          <CModal visible={showModal} onClose={() => setShowModal(false)} size="xl">
            <CModalHeader>
              <h5 className="mb-0">
                <i className="bi bi-list-ul me-2"></i>
                {t('Order Generation Options', 'خيارات توليد الطلبات')}
              </h5>
            </CModalHeader>
            <CModalBody>
              {orderOptions.length > 0 ? (
                <CTable responsive striped>
                  <thead>
                    <tr>
                      <th>{t('Strategy', 'الاستراتيجية')}</th>
                      <th>{t('Value', 'القيمة')}</th>
                      <th>{t('Products', 'المنتجات')}</th>
                      <th>{t('Companies', 'الشركات')}</th>
                      <th>{t('Score', 'النقاط')}</th>
                      <th>{t('Actions', 'الإجراءات')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderOptions.map((option, index) => (
                      <tr key={index}>
                        <td>
                          <strong>{option.strategy}</strong>
                          {option.isOptimal && (
                            <CBadge color="success" className="ms-2">
                              {t('Optimal', 'مثالي')}
                            </CBadge>
                          )}
                        </td>
                        <td>
                          <div className="fw-bold text-primary">
                            {formatValue(option.actualValue)}
                          </div>
                          <small className="text-muted">
                            {t('Target', 'مستهدف')}: {formatValue(option.targetValue)}
                          </small>
                        </td>
                        <td>
                          <span className="fw-bold">{option.productCount}</span>
                        </td>
                        <td>
                          <span className="fw-bold">{option.companyCount}</span>
                          <div className="small text-muted">
                            {option.companies.join(', ')}
                          </div>
                        </td>
                        <td>
                          <CBadge color={getEfficiencyColor(option.efficiency)}>
                            {option.score}%
                          </CBadge>
                        </td>
                        <td>
                          <CButton
                            color="primary"
                            size="sm"
                            onClick={() => handleApplyOrder(option)}
                          >
                            <i className="bi bi-check-circle me-1"></i>
                            {t('Apply', 'تطبيق')}
                          </CButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </CTable>
              ) : (
                <div className="text-center py-4">
                  <i className="bi bi-info-circle text-muted" style={{ fontSize: '2rem' }}></i>
                  <div className="mt-2 text-muted">
                    {t('No order options available', 'لا توجد خيارات طلب متاحة')}
                  </div>
                </div>
              )}
            </CModalBody>
            <CModalFooter>
              <CButton color="secondary" onClick={() => setShowModal(false)}>
                {t('Close', 'إغلاق')}
              </CButton>
            </CModalFooter>
          </CModal>

          {/* Rules Info */}
          <CAlert color="info" className="mt-3">
            <div className="fw-bold mb-2">
              <i className="bi bi-info-circle me-2"></i>
              {t('Order Generation Rules', 'قواعد توليد الطلبات')}:
            </div>
            <ul className="mb-0 small">
              <li>{t('Minimum 500 SAR order value', 'الحد الأدنى 500 ريال قيمة الطلب')}</li>
              <li>{t('Maximum 2 companies per order', 'الحد الأقصى شركتين لكل طلب')}</li>
              <li>{t('Minimum 3 different products', 'الحد الأدنى 3 منتجات مختلفة')}</li>
              <li>{t('Prioritizes most ordered and top-selling products', 'يُفضل المنتجات الأكثر طلباً ومبيعاً')}</li>
              <li>{t('Optimizes for target value accuracy', 'يحسن دقة القيمة المستهدفة')}</li>
            </ul>
          </CAlert>
        </CCardBody>
      </CCard>

      <style>{`
        .fixed-value-order-generator .card {
          transition: all 0.3s ease;
        }
        
        .fixed-value-order-generator .card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .fixed-value-order-generator .table th {
          background-color: #f8f9fa;
          font-weight: 600;
        }
        
        .fixed-value-order-generator .badge {
          font-size: 0.75rem;
        }
      `}</style>
    </div>
  );
};

export default FixedValueOrderGenerator;
