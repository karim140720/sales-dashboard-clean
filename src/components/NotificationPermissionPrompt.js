import React, { useState, useEffect } from 'react';
import {
  CButton,
  CAlert,
  CSpinner,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilBell, cilCheckCircle, cilWarning, cilX } from '@coreui/icons';
import notificationService from '../utils/notificationService';
// import { useLanguage } from '../context/LanguageContext';

const NotificationPermissionPrompt = ({
  visible = false,
  onClose,
  onPermissionGranted,
  showAsBanner = false
}) => {
  // const { t } = useLanguage();
  // Fallback: identity function for t
  const t = (en, ar) => en;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [permissionStatus, setPermissionStatus] = useState(notificationService.getPermissionStatus());

  // Listen for permission changes
  useEffect(() => {
    const unsubscribe = notificationService.onPermissionChange((newPermission) => {
      setPermissionStatus(notificationService.getPermissionStatus());

      if (newPermission === 'granted' && onPermissionGranted) {
        onPermissionGranted();
      }
    });

    return unsubscribe;
  }, [onPermissionGranted]);

  // Update permission status when modal opens
  useEffect(() => {
    if (visible) {
      setPermissionStatus(notificationService.getPermissionStatus());
    }
  }, [visible]);

  const handleRequestPermission = async () => {
    setLoading(true);
    setError('');

    try {
      await notificationService.requestPermission();
      // Permission granted callback will be handled by the useEffect listener
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  // If showing as banner (not modal)
  if (showAsBanner) {
    if (permissionStatus.permission === 'granted') {
      return null; // Do not show banner if permission already granted
    }

    return (
      <div className="notification-permission-banner bg-primary text-white p-3 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center">
          <CIcon icon={cilBell} className="me-3" size="lg" />
          <div>
            <h6 className="mb-1">{t('Enable Notifications', 'تفعيل الإشعارات')}</h6>
            <small className="opacity-75">
              {t('Stay updated with live notifications on your desktop and mobile', 'ابقَ على اطلاع دائم بالإشعارات الحية على سطح المكتب والهاتف')}
            </small>
          </div>
        </div>
        <div className="d-flex gap-2">
          <CButton
            color="light"
            size="sm"
            variant="outline"
            onClick={handleClose}
            className="text-primary"
          >
            <CIcon icon={cilX} />
          </CButton>
          <CButton
            color="light"
            size="sm"
            onClick={handleRequestPermission}
            disabled={loading}
            className="text-primary"
          >
            {loading ? <CSpinner size="sm" /> : t('Enable', 'تفعيل')}
          </CButton>
        </div>
      </div>
    );
  }

  // Modal version
  return (
    <CModal
      visible={visible}
      onClose={handleClose}
      className="notification-permission-modal"
      size="lg"
      centered
    >
      <CModalHeader className="bg-primary text-white border-0">
        <CModalTitle className="d-flex align-items-center">
          <CIcon icon={cilBell} className="me-2" />
          {t('Notification Settings', 'إعدادات الإشعارات')}
        </CModalTitle>
      </CModalHeader>

      <CModalBody className="p-4">
        {error && (
          <CAlert color="danger" className="mb-4" dismissible onClose={() => setError('')}>
            <CIcon icon={cilWarning} className="me-2" />
            {error}
          </CAlert>
        )}

        <div className="text-center mb-4">
          <div className="mb-3">
            <CIcon
              icon={permissionStatus.permission === 'granted' ? cilCheckCircle : cilBell}
              size="4xl"
              className={permissionStatus.permission === 'granted' ? 'text-success' : 'text-primary'}
            />
          </div>

          {permissionStatus.permission === 'granted' ? (
            <div>
              <h5 className="text-success mb-3">
                {t('Notifications Enabled!', 'تم تفعيل الإشعارات!')}
              </h5>
              <p className="text-muted">
                {t('You will now receive live notifications on your desktop and mobile devices.', 'ستتلقى الآن إشعارات حية على سطح المكتب وأجهزة الهاتف المحمول.')}
              </p>
            </div>
          ) : permissionStatus.permission === 'denied' ? (
            <div>
              <h5 className="text-warning mb-3">
                {t('Notifications Disabled', 'الإشعارات معطلة')}
              </h5>
              <p className="text-muted">
                {t('To enable notifications, please allow notifications in your browser settings and refresh the page.', 'لتفعيل الإشعارات، يرجى السماح بالإشعارات في إعدادات المتصفح وإعادة تحميل الصفحة.')}
              </p>
            </div>
          ) : (
            <div>
              <h5 className="mb-3">
                {t('Enable Live Notifications', 'تفعيل الإشعارات الحية')}
              </h5>
              <p className="text-muted mb-4">
                {t('Receive real-time notifications about important updates, messages, and activities directly on your desktop and mobile devices.', 'تلقَ إشعارات فورية حول التحديثات المهمة والرسائل والأنشطة مباشرة على سطح المكتب وأجهزة الهاتف المحمول.')}
              </p>

              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <div className="d-flex align-items-center p-3 bg-light rounded">
                    <CIcon icon={cilBell} className="text-primary me-3" size="lg" />
                    <div>
                      <h6 className="mb-1">{t('Desktop Alerts', 'تنبيهات سطح المكتب')}</h6>
                      <small className="text-muted">{t('Get notified even when app is closed', 'احصل على إشعارات حتى عند إغلاق التطبيق')}</small>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="d-flex align-items-center p-3 bg-light rounded">
                    <CIcon icon={cilBell} className="text-success me-3" size="lg" />
                    <div>
                      <h6 className="mb-1">{t('Mobile Notifications', 'إشعارات الهاتف')}</h6>
                      <small className="text-muted">{t('Stay connected on all devices', 'ابقَ متصلاً على جميع الأجهزة')}</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CModalBody>

      <CModalFooter className="border-0 bg-light">
        <CButton
          color="secondary"
          variant="outline"
          onClick={handleClose}
        >
          {t('Close', 'إغلاق')}
        </CButton>

        {permissionStatus.permission !== 'granted' && (
          <CButton
            color="primary"
            onClick={handleRequestPermission}
            disabled={loading || permissionStatus.permission === 'denied'}
          >
            {loading ? (
              <>
                <CSpinner size="sm" className="me-2" />
                {t('Requesting...', 'جاري الطلب...')}
              </>
            ) : (
              <>
                <CIcon icon={cilBell} className="me-2" />
                {t('Enable Notifications', 'تفعيل الإشعارات')}
              </>
            )}
          </CButton>
        )}
      </CModalFooter>

      <style>{`
        .notification-permission-modal .modal-header {
          background: linear-gradient(135deg, #321fdb 0%, #1f1498 100%);
        }

        .notification-permission-banner {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 9999;
          border-radius: 0;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        .notification-permission-banner .btn {
          border-radius: 6px;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .notification-permission-banner {
            flex-direction: column;
            text-align: center;
            gap: 10px;
          }

          .notification-permission-banner .d-flex {
            flex-direction: column;
          }
        }
      `}</style>
    </CModal>
  );
};

export default NotificationPermissionPrompt;
