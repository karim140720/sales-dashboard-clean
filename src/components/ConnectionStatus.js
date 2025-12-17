import React, { useState, useEffect } from 'react';
import { CAlert } from '@coreui/react';

/**
 * ConnectionStatus Component
 * 
 * Displays a notification when the user is offline or when connection is restored.
 * Automatically detects network status changes.
 */
const ConnectionStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOfflineAlert, setShowOfflineAlert] = useState(false);
  const [showOnlineAlert, setShowOnlineAlert] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflineAlert(false);
      setShowOnlineAlert(true);
      
      // Hide online alert after 5 seconds
      setTimeout(() => {
        setShowOnlineAlert(false);
      }, 5000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineAlert(true);
      setShowOnlineAlert(false);
    };

    // Add event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check initial status
    if (!navigator.onLine) {
      setShowOfflineAlert(true);
    }

    // Cleanup
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <>
      {/* Offline Alert */}
      {showOfflineAlert && (
        <div className="connection-status-alert offline">
          <CAlert 
            color="warning" 
            dismissible 
            onClose={() => setShowOfflineAlert(false)}
            className="mb-0"
          >
            <div className="d-flex align-items-center">
              <span className="status-icon me-2">⚠️</span>
              <div>
                <strong>You're offline</strong>
                <p className="mb-0 small">Some features may not be available until your connection is restored.</p>
              </div>
            </div>
          </CAlert>
        </div>
      )}

      {/* Online Alert */}
      {showOnlineAlert && (
        <div className="connection-status-alert online">
          <CAlert 
            color="success" 
            dismissible 
            onClose={() => setShowOnlineAlert(false)}
            className="mb-0"
          >
            <div className="d-flex align-items-center">
              <span className="status-icon me-2">✅</span>
              <div>
                <strong>You're back online</strong>
                <p className="mb-0 small">Connection restored. All features are now available.</p>
              </div>
            </div>
          </CAlert>
        </div>
      )}

      <style>{`
        .connection-status-alert {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 9999;
          min-width: 400px;
          max-width: 90%;
          animation: slideDown 0.3s ease;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          border-radius: 12px;
          overflow: hidden;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }

        .connection-status-alert .alert {
          border-radius: 12px;
          border: none;
          backdrop-filter: blur(10px);
        }

        .connection-status-alert.offline .alert {
          background: linear-gradient(135deg, #fff3cd 0%, #ffe69c 100%);
          border: 2px solid #ffc107;
        }

        .connection-status-alert.online .alert {
          background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
          border: 2px solid #28a745;
        }

        .status-icon {
          font-size: 1.5rem;
        }

        @media (max-width: 768px) {
          .connection-status-alert {
            min-width: auto;
            width: 90%;
          }
        }
      `}</style>
    </>
  );
};

export default ConnectionStatus;

