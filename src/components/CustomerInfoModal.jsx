import React, { useState } from 'react';
import {
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
  CButton,
} from '@coreui/react';
import { FaTimes, FaChartLine, FaPhone, FaCalendarAlt, FaArrowUp } from 'react-icons/fa';

/**
 * Premium Customer Info Modal - Displays analytics and metrics
 * Supports multi-language (EN/AR)
 */
const CustomerInfoModal = ({ visible, onClose, customer, customerInfo, lang = 'en' }) => {
  const t = (en, ar) => lang === 'ar' ? ar : en;

  // Enhanced: Parse Customer_Info robustly, handle double-encoded JSON, empty, or invalid data
  const getMetrics = () => {
    if (!customerInfo) return [];
    let raw = customerInfo;
    let parsed = raw;
    let attempts = 0;
    // Debug log for troubleshooting
    if (typeof window !== 'undefined') {
      // Only log in browser
      // eslint-disable-next-line no-console
      console.log('[CustomerInfoModal] Raw customerInfo:', raw);
    }
    try {
      // Try parsing up to 2 times if string (handle double-encoded JSON)
      while (typeof parsed === 'string' && attempts < 2) {
        parsed = JSON.parse(parsed);
        attempts++;
      }
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      if (typeof window !== 'undefined') {
        // eslint-disable-next-line no-console
        console.warn('[CustomerInfoModal] Failed to parse customerInfo:', e, raw);
      }
    }
    return [];
  };

  const metrics = getMetrics();

  // Get specific metric by key
  const getMetric = (key) => {
    return metrics.find(m => m.key === key);
  };

  // Format metric display
  const formatMetricValue = (value, key) => {
    if (typeof value === 'number') {
      if (key === 'avg_order_value') {
        return `${value.toFixed(2)} SAR`;
      }
      if (key === 'days_since_last_interaction') {
        return `${value} ${t('days ago', 'أيام مضت')}`;
      }
      return value.toString();
    }
    return String(value);
  };

  // Get badge color based on relation
  const getRelationColor = (rel) => {
    switch (rel) {
      case 'above_avg':
        return '#10b981'; // Green - Good
      case 'below_avg':
        return '#f59e0b'; // Amber - Warning
      case 'average':
        return '#6366f1'; // Indigo - Normal
      default:
        return '#6b7280'; // Gray - Unknown
    }
  };

  // Get relation label
  const getRelationLabel = (rel) => {
    switch (rel) {
      case 'above_avg':
        return t('Above Average', 'أعلى من المتوسط');
      case 'below_avg':
        return t('Below Average', 'أقل من المتوسط');
      case 'average':
        return t('Average', 'متوسط');
      default:
        return '';
    }
  };

  return (
    <CModal
      visible={visible}
      onClose={onClose}
      size="lg"
      backdrop="static"
      className="customer-info-modal"
    >
      <CModalHeader closeButton className="customer-info-modal-header" style={{
        background: 'linear-gradient(135deg, #6366f1 0%, #8b7bb8 100%)',
        color: 'white',
        borderRadius: '8px 8px 0 0',
      }}>
        <CModalTitle style={{ fontSize: '1.3em', fontWeight: 700 }}>
          {customer?.CustomerName || 'Customer Info'}
        </CModalTitle>
      </CModalHeader>
      <CModalBody style={{ padding: '24px' }}>
        {metrics.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#9ca3af',
            fontSize: '1em',
          }}>
            <FaArrowUp style={{ fontSize: '2.5em', marginBottom: '12px', opacity: 0.5 }} />
            <p>{t('No analytics data available', 'لا توجد بيانات تحليلية متاحة')}</p>
            {customerInfo && typeof customerInfo === 'string' && customerInfo.trim() !== '' && (
              <div style={{ color: '#ef4444', fontSize: '0.95em', marginTop: 12 }}>
                {t('Data could not be parsed. Please check the Customer_Info format.', 'تعذر قراءة البيانات. يرجى التحقق من تنسيق Customer_Info.')}
              </div>
            )}
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
          }}>
            {metrics.map((metric, idx) => {
              const metricLabel = {
                orders_count: t('Total Orders', 'إجمالي الطلبات'),
                avg_order_value: t('Avg Order Value', 'متوسط قيمة الطلب'),
                visits: t('Visits', 'الزيارات'),
                calls: t('Calls', 'المكالمات'),
                days_since_last_interaction: t('Days Since Last Interaction', 'أيام منذ آخر تفاعل'),
              };

              const metricIcon = {
                orders_count: <FaChartLine />,
                avg_order_value: <FaArrowUp />,
                visits: <FaCalendarAlt />,
                calls: <FaPhone />,
                days_since_last_interaction: <FaCalendarAlt />,
              };

              const relationColor = getRelationColor(metric.rel);

              return (
                <div
                  key={idx}
                  style={{
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                    borderRadius: '12px',
                    padding: '20px',
                    border: `2px solid ${relationColor}30`,
                    boxShadow: `0 4px 12px rgba(0,0,0,0.08)`,
                    transition: 'all 0.3s ease',
                    cursor: 'default',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = `0 8px 20px rgba(0,0,0,0.12)`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = `0 4px 12px rgba(0,0,0,0.08)`;
                  }}
                >
                  {/* Accent bar */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '4px',
                    background: `linear-gradient(90deg, ${relationColor} 0%, ${relationColor}80 100%)`,
                  }} />

                  {/* Icon and Label */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '12px',
                    marginTop: '8px',
                  }}>
                    <div style={{
                      fontSize: '1.5em',
                      color: relationColor,
                    }}>
                      {metricIcon[metric.key] || <FaArrowUp />}
                    </div>
                    <span style={{
                      fontWeight: 600,
                      fontSize: '0.95em',
                      color: '#1e293b',
                    }}>
                      {metricLabel[metric.key] || metric.key}
                    </span>
                  </div>

                  {/* Value */}
                  <div style={{
                    fontSize: '2em',
                    fontWeight: 700,
                    color: relationColor,
                    marginBottom: '8px',
                    lineHeight: 1,
                  }}>
                    {formatMetricValue(metric.value, metric.key)}
                  </div>

                  {/* Relation Badge */}
                  {metric.rel && (
                    <div style={{
                      display: 'inline-block',
                      background: relationColor,
                      color: 'white',
                      borderRadius: '6px',
                      padding: '4px 10px',
                      fontSize: '0.8em',
                      fontWeight: 600,
                      marginBottom: '8px',
                    }}>
                      {getRelationLabel(metric.rel)}
                    </div>
                  )}

                  {/* Note */}
                  {metric.note && (
                    <div style={{
                      fontSize: '0.8em',
                      color: '#64748b',
                      marginTop: '8px',
                      fontStyle: 'italic',
                      lineHeight: 1.4,
                    }}>
                      {metric.note}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CModalBody>
    </CModal>
  );
};

export default CustomerInfoModal;
