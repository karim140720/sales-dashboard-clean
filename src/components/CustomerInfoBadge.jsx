import React from 'react';
import { FaInfoCircle } from 'react-icons/fa';

/**
 * Customer Info Badge - Click to open modal with analytics
 * Premium, modern design matching the sales app style
 */
const CustomerInfoBadge = ({ 
  customer, 
  customerInfo, 
  onClick, 
  lang = 'en',
  variant = 'button', // 'button' | 'badge' | 'inline'
  size = 'md', // 'sm' | 'md' | 'lg'
}) => {
  const t = (en, ar) => lang === 'ar' ? ar : en;

  // Parse to get quick stats
  const getQuickStats = () => {
    if (!customerInfo) return null;
    
    try {
      let parsed;
      
      // If it's already an object/array, use it directly
      if (typeof customerInfo !== 'string') {
        parsed = customerInfo;
      } else {
        // Try to parse as JSON string
        // First, try to clean up common JSON issues
        let cleaned = customerInfo.trim();
        
        // Remove any leading/trailing whitespace or quotes
        if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || 
            (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
          cleaned = cleaned.slice(1, -1);
        }
        
        // Try to fix common JSON issues
        if (cleaned.startsWith('[') || cleaned.startsWith('{')) {
          try {
            parsed = JSON.parse(cleaned);
          } catch (parseError) {
            // Fix missing commas between array/object elements (e.g., }{ -> },{)
            try {
              cleaned = cleaned.replace(/}\s*{/g, '},{');
              parsed = JSON.parse(cleaned);
            } catch (commaFixError) {
              // Try replacing single quotes with double quotes
              try {
                cleaned = cleaned.replace(/'/g, '"');
                parsed = JSON.parse(cleaned);
              } catch (quoteFixError) {
                // Last resort: try to extract valid JSON portion
                const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
                if (jsonMatch) {
                  try {
                    const extracted = jsonMatch[0].replace(/}\s*{/g, '},{');
                    parsed = JSON.parse(extracted);
                  } catch (extractError) {
                    throw parseError; // Throw original error
                  }
                } else {
                  throw parseError; // Throw original error
                }
              }
            }
          }
        } else {
          parsed = JSON.parse(cleaned);
        }
      }
      
      if (Array.isArray(parsed) && parsed.length > 0) {
        return {
          hasData: true,
          ordersCount: parsed.find(m => m.key === 'orders_count')?.value || 0,
          visits: parsed.find(m => m.key === 'visits')?.value || 0,
          calls: parsed.find(m => m.key === 'calls')?.value || 0,
        };
      }
    } catch (e) {
      // Silently fail - don't log to console to avoid spam
      // Only log if it's a development environment
      if (process.env.NODE_ENV === 'development') {
        console.warn('Failed to parse customerInfo:', e.message, 'Raw value:', customerInfo?.substring(0, 100));
      }
    }
    return null;
  };

  const stats = getQuickStats();

  // Button variant
  if (variant === 'button') {
    const sizeStyles = {
      sm: { padding: '6px 12px', fontSize: '0.85em' },
      md: { padding: '8px 16px', fontSize: '0.95em' },
      lg: { padding: '10px 20px', fontSize: '1.05em' },
    };

    return (
      <button
        className="modern-btn modern-btn-primary"
        style={{
          ...sizeStyles[size],
          background: 'linear-gradient(135deg, #6366f1 0%, #8b7bb8 100%)',
          color: '#ffffff',
          border: 'none',
          borderRadius: '8px',
          fontWeight: 600,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'all 0.3s ease',
          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
        }}
        onClick={onClick}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(99, 102, 241, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(99, 102, 241, 0.3)';
        }}
        title={t('View Customer Info', 'عرض معلومات العميل')}
      >
        <FaInfoCircle />
        <span>{t('Info', 'معلومات')}</span>
      </button>
    );
  }

  // Badge variant
  if (variant === 'badge') {
    if (!stats || !stats.hasData) {
      return (
        <span
          style={{
            display: 'inline-block',
            background: '#e2e8f0',
            color: '#64748b',
            borderRadius: '6px',
            padding: '4px 10px',
            fontSize: '0.8em',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onClick={onClick}
          title={t('No data', 'لا توجد بيانات')}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#cbd5e1';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#e2e8f0';
          }}
        >
          -
        </span>
      );
    }

    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          borderRadius: '8px',
          padding: '6px 10px',
          cursor: 'pointer',
          border: '1.5px solid #e2e8f0',
          transition: 'all 0.2s ease',
        }}
        onClick={onClick}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#6366f1';
          e.currentTarget.style.background = 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(99, 102, 241, 0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = '#e2e8f0';
          e.currentTarget.style.background = 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        title={t('Click to view analytics', 'انقر لعرض التحليلات')}
      >
        <FaInfoCircle style={{ color: '#6366f1', fontSize: '0.9em' }} />
        <div style={{ fontSize: '0.85em', fontWeight: 600, color: '#1e293b' }}>
          <div style={{ lineHeight: 1.2, minWidth: '45px' }}>
            {stats.ordersCount} {t('Orders', 'طلبات')}
          </div>
          <div style={{ lineHeight: 1.2, fontSize: '0.8em', color: '#64748b' }}>
            {stats.visits} V • {stats.calls} C
          </div>
        </div>
      </div>
    );
  }

  // Inline variant - minimal
  if (variant === 'inline') {
    if (!stats || !stats.hasData) return null;

    return (
      <button
        style={{
          background: 'none',
          border: 'none',
          padding: '4px 8px',
          cursor: 'pointer',
          color: '#6366f1',
          fontSize: '1.1em',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s ease',
        }}
        onClick={onClick}
        title={`${stats.ordersCount} orders, ${stats.visits} visits, ${stats.calls} calls`}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.2)';
          e.currentTarget.style.color = '#4f46e5';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.color = '#6366f1';
        }}
      >
        <FaInfoCircle />
      </button>
    );
  }

  return null;
};

export default CustomerInfoBadge;
