// ============================================================================
// KPI REASON SUBMISSION MODAL COMPONENT
// ============================================================================
// Modal component for submitting reasons when KPI targets are not met
// Integrates with limitation controller to enforce dashboard access rules
// ============================================================================

import React, { useState, useEffect } from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CForm,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CFormInput,
  CAlert,
  CSpinner,
  CRow,
  CCol,
  CProgress
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { 
  cilWarning, 
    cilInfo, 
  cilPaperPlane,
   
} from '@coreui/icons';
import { useAuth } from '../context/AuthContext';
import limitationController from '../services/limitationController';
import { logKpiAction, logError } from '../utils/audit';

const KpiReasonModal = ({
  visible,
  onClose,
  onReasonSubmitted,
  kpiType,
  targetValue,
  actualValue,
  achievementPercentage,
  currentStep = 1,
  totalSteps = 1,
  pendingKpis = null  // If provided, show all KPIs in one modal
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    reason_category: '',
    detailed_reason: '',
    supporting_evidence: '',
    improvement_plan: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [kpiTargets, setKpiTargets] = useState([]);

  // Reason categories in Arabic
  const reasonCategories = [
    'ظروف السوق',
    'مشاكل العملاء',
    'تحديات تشغيلية',
    'مشاكل تقنية',
    'قيود الموارد',
    'عوامل خارجية',
    'صحية/طارئة',
    'تدريب مطلوب',
    'مشاكل النظام',
    'أخرى'
  ];

  // Load user's KPI targets
  useEffect(() => {
    if (visible && user) {
      loadKpiTargets();
    }
  }, [visible, user]);

  // Reset form when KPI type changes (new KPI reason) or when pendingKpis changes
  useEffect(() => {
    setFormData({
      reason_category: '',
      detailed_reason: '',
      supporting_evidence: '',
      improvement_plan: ''
    });
    setError('');
    setSuccess('');
    setLoading(false);
  }, [kpiType, pendingKpis]);

  const loadKpiTargets = async () => {
    try {
      const targets = await limitationController.getKpiTargets(user.role);
      setKpiTargets(targets);
    } catch (error) {
      console.error('Failed to load KPI targets:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError('');
    setSuccess('');
  };

  const validateForm = () => {
    if (!formData.reason_category) {
      setError('اختر فئة السبب');
      return false;
    }
    if (!formData.detailed_reason.trim()) {
      setError('قدم السبب المفصل');
      return false;
    }
    if (formData.detailed_reason.length < 20) {
      setError('يجب أن يكون السبب 20 حرف على الأقل');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Get yesterday's date for the reason
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayDate = yesterday.toISOString().split('T')[0];

      // Check if we're in combined mode (submitting for all KPIs at once)
      if (pendingKpis && pendingKpis.length > 0) {
        console.log(`📤 [KpiReasonModal] Submitting combined reason for ${pendingKpis.length} KPIs`);
        
        // Submit sequentially to avoid conflicts
        const results = [];
        for (let i = 0; i < pendingKpis.length; i++) {
          const kpi = pendingKpis[i];
          console.log(`📤 [KpiReasonModal] Submitting reason ${i + 1}/${pendingKpis.length} for ${kpi.kpi_type}`);
          
          const reasonData = {
            reason_category: formData.reason_category,
            detailed_reason: formData.detailed_reason,
            supporting_evidence: formData.supporting_evidence,
            improvement_plan: formData.improvement_plan,
            actual_achievement: kpi.actual_value,
            target_value: kpi.target_value,
            achievement_percentage: kpi.achievement_percentage
          };

          const result = await limitationController.submitKpiReason(
            user.username,
            kpi.kpi_type,
            yesterdayDate,
            reasonData
          );
          
          console.log(`✅ [KpiReasonModal] Result for ${kpi.kpi_type}:`, result);
          results.push(result);
          
          // Small delay to avoid race conditions
          if (i < pendingKpis.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }

        const allSuccess = results.every(r => r && r.success);
        
        console.log(`📊 [KpiReasonModal] All submissions complete. All success? ${allSuccess}`);
        results.forEach((r, i) => {
          console.log(`  ${pendingKpis[i].kpi_type}: ${r && r.success ? '✅' : '❌'}`);
        });

        if (allSuccess) {
          setSuccess(`تم إرسال الأسباب بنجاح لـ ${pendingKpis.length} مؤشر!`);
          
          // Notify parent component with actual success status
          if (onReasonSubmitted) {
            await onReasonSubmitted({ success: true, results: results });
          }
        } else {
          const failedKpis = results
            .map((r, i) => !r || !r.success ? pendingKpis[i].kpi_type : null)
            .filter(k => k !== null);
          
          // Notify parent component about failure
          if (onReasonSubmitted) {
            await onReasonSubmitted({ success: false, failedKpis: failedKpis, results: results });
          }
          
          throw new Error(`فشل إرسال أسباب لـ: ${failedKpis.join(', ')}`);
        }

      } else {
        // Original single KPI mode
        const reasonData = {
          reason_category: formData.reason_category,
          detailed_reason: formData.detailed_reason,
          supporting_evidence: formData.supporting_evidence,
          improvement_plan: formData.improvement_plan,
          actual_achievement: actualValue,
          target_value: targetValue,
          achievement_percentage: achievementPercentage
        };

        const result = await limitationController.submitKpiReason(
          user.username,
          kpiType,
          yesterdayDate,
          reasonData
        );

        if (result.success) {
          setSuccess('تم إرسال السبب بنجاح!');
          
          if (onReasonSubmitted) {
            await onReasonSubmitted(result);
          }
        } else {
          throw new Error(result.message || 'فشل إرسال السبب');
        }
      }

    } catch (error) {
      console.error('Reason submission failed:', error);

      // Log the error
      await logError(user.username, {
        error_type: 'KPI_REASON_SUBMISSION_ERROR',
        error_message: error.message,
        component: 'KpiReasonModal',
        context: {
          kpi_type: kpiType,
          reason_category: formData.reason_category
        }
      });

      setError(error.message || 'فشل إرسال السبب. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      reason_category: '',
      detailed_reason: '',
      supporting_evidence: '',
      improvement_plan: ''
    });
    setError('');
    setSuccess('');
    onClose();
  };

  const currentKpiTarget = kpiTargets.find(target => target.kpi_type === kpiType);

  return (
    <>
      <style>{`
        @keyframes slideIn {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.02);
          }
        }
      `}</style>
      <CModal
        visible={visible}
        onClose={() => {}} // Prevent closing
        size="lg"
        backdrop="static"
        keyboard={false}
      >
        <CModalHeader closeButton={false} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <CModalTitle style={{ color: 'white', fontWeight: 'bold' }}>
            <CIcon icon={cilWarning} className="me-2" />
            تقديم سبب
          </CModalTitle>
        </CModalHeader>

        <CForm onSubmit={handleSubmit}>
          <CModalBody style={{ padding: '30px' }}>
            {/* Minimal Progress Summary */}
          <div className="mb-4" style={{
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #e0e0e0'
          }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
              </div>
              <div style={{
                background: '#dc3545',
                color: 'white',
                padding: '8px 15px',
                borderRadius: '20px',
                fontWeight: 'bold',
                fontSize: '14px'
              }}>
                {pendingKpis && pendingKpis.length > 0 
                  ? (
                        <>
                      {pendingKpis.map((kpi) => <span key={kpi.kpi_type} style={{ marginRight: '5px', fontWeight: 'bold' }}>{kpi.kpi_type}</span>)}
                      <CIcon icon={cilInfo} className="me-2" style={{ color: '#dc3545', fontSize: '16px' }} />
                      </>
                    )
                  : `${(achievementPercentage || 0).toFixed(0)}%`
                }
              </div>
            </div>
            
            {/* Single Progress Bar */}
            <CProgress
              color="danger"
              style={{ 
                height: '10px',
                borderRadius: '10px',
                animation: 'slideIn 0.6s ease-out'
              }}
              value={pendingKpis && pendingKpis.length > 0 
                ? pendingKpis.reduce((acc, kpi) => acc + (kpi.achievement_percentage || 0), 0) / pendingKpis.length
                : (achievementPercentage || 0)
              }
            />
            
            <div className="mt-2 text-center">
              <small className="text-muted">
                قدم سبباً مختصراً يوضح سبب عدم تحقيق الأهداف اليوم الماضي
              </small>
            </div>
          </div>

          {/* Error and Success Messages */}
          {error && (
            <CAlert color="danger" className="mb-3">
              {error}
            </CAlert>
          )}

          {success && (
            <CAlert color="success" className="mb-3">
              {success}
            </CAlert>
          )}

          {/* Essential Form Fields */}
          <div className="mb-3">
            <CFormLabel htmlFor="reason_category" style={{ fontWeight: 'bold' }}>
              فئة السبب <span className="text-danger">*</span>
            </CFormLabel>
            <CFormSelect
              id="reason_category"
              value={formData.reason_category}
              onChange={(e) => handleInputChange('reason_category', e.target.value)}
              required
              style={{ 
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
                transition: 'all 0.3s ease'
              }}
            >
              <option value="">اختر السبب...</option>
              {reasonCategories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </CFormSelect>
          </div>

          <div className="mb-3">
            <CFormLabel htmlFor="detailed_reason" style={{ fontWeight: 'bold' }}>
              تفاصيل  <span className="text-danger">*</span>
            </CFormLabel>
            <CFormTextarea
              id="detailed_reason"
              rows={5}
              value={formData.detailed_reason}
              onChange={(e) => handleInputChange('detailed_reason', e.target.value)}
              placeholder="اكتب السبب بشكل مختصر وواضح..."
              required
              style={{ 
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
                transition: 'all 0.3s ease'
              }}
            />
            <div className="d-flex justify-content-between mt-1">
              <small className="text-muted">
              </small>
              <small className={`${formData.detailed_reason.length >= 20 ? 'text-success' : 'text-muted'}`}>
                {formData.detailed_reason.length}/20
              </small>
            </div>
          </div>

          {/* Minimal Notice */}
          <CAlert color="danger" className="mb-3" style={{ 
            borderRadius: '8px',
            border: 'none',
            animation: 'fadeIn 0.4s ease-in'
          }}>
            <div className="d-flex align-items-center">
              <CIcon icon={cilWarning} className="me-2" />
              <small style={{ fontWeight: '500' }}>
                <strong></strong> سيتم مراجعة السبب من قبل المدير المباشر
              </small>
            </div>
          </CAlert>
        </CModalBody>

        <CModalFooter style={{ 
          display: 'flex', 
          justifyContent: 'flex-end',
          borderTop: '1px solid #e0e0e0',
          padding: '20px 30px'
        }}>
          <CButton
            color="primary"
            type="submit"
            disabled={loading || !formData.reason_category || !formData.detailed_reason.trim() || formData.detailed_reason.length < 20}
            style={{
              borderRadius: '8px',
              padding: '10px 30px',
              fontSize: '16px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              transition: 'all 0.3s ease',
              animation: 'pulse 2s infinite'
            }}
          >
            {loading ? (
              <>
                <CSpinner size="sm" className="me-2" />
                جاري الإرسال...
              </>
            ) : (
              <>
                <CIcon icon={cilPaperPlane} className="me-2" />
                إرسال السبب
              </>
            )}
          </CButton>
        </CModalFooter>
      </CForm>
    </CModal>
    </>
  );
};

export default KpiReasonModal;
