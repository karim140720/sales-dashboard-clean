import React, { useState, useEffect } from 'react';
import { CButton } from '@coreui/react';
import { FaPhoneAlt } from 'react-icons/fa';
import dynamicUserExtensionRTC from '../utils/dynamicUserExtensionRTC';

/**
 * Reach Customer Call Button Component
 * Integrates with existing reach customer dropdown in the table
 */
const ReachCustomerCallButton = ({ 
  customer, 
  phoneNumber, 
  userEmail,
  className = "", 
  style = {},
  size = "sm",
  variant = "ghost",
  color = "primary",
  title = "Call",
  showIcon = true,
  onCallStart = null,
  onCallEnd = null,
  onError = null
}) => {
  const [isCalling, setIsCalling] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState(null);
  const [userInfo, setUserInfo] = useState(null);

  // Initialize dynamic user extension when component mounts
  useEffect(() => {
    const initializeUserExtension = async () => {
      if (!userEmail) {
        setError('User email is required');
        return;
      }

      try {
        setError(null);
        const initialized = await dynamicUserExtensionRTC.initialize(userEmail);
        setIsInitialized(initialized);
        
        if (initialized) {
          const info = dynamicUserExtensionRTC.getCurrentUserInfo();
          setUserInfo(info);
        }
      } catch (err) {
        console.error('Failed to initialize user extension:', err);
        setError('Failed to initialize call system');
      }
    };

    initializeUserExtension();

    // Set up event listeners
    const handleCallStarted = (event) => {
      const { userEmail: eventUserEmail } = event.detail;
      if (eventUserEmail === userEmail) {
        setIsCalling(true);
        setError(null);
        if (onCallStart) onCallStart(event.detail);
      }
    };

    const handleCallEnded = (event) => {
      const { userEmail: eventUserEmail } = event.detail;
      if (eventUserEmail === userEmail) {
        setIsCalling(false);
        if (onCallEnd) onCallEnd(event.detail);
      }
    };

    const handleError = (event) => {
      const { userEmail: eventUserEmail, error: errorObj } = event.detail;
      if (eventUserEmail === userEmail) {
        setIsCalling(false);
        setError(errorObj.message);
        if (onError) onError(event.detail);
      }
    };

    // Add event listeners

    // Cleanup event listeners
    return () => {
    };
  }, [userEmail, onCallStart, onCallEnd, onError]);

  const handleCallClick = async (e) => {
    e.stopPropagation();
    
    if (isCalling) {
      // If already calling, hang up
      dynamicUserExtensionRTC.hangup();
      return;
    }

    if (!isInitialized) {
      setError('Call system not ready. Please try again.');
      return;
    }

    if (!userEmail) {
      setError('User email is required');
      return;
    }

    const numberToCall = phoneNumber || customer?.Mobile || customer?.Phone;
    
    if (!numberToCall) {
      setError('No phone number available');
      return;
    }

    try {
      setError(null);
      const success = await dynamicUserExtensionRTC.makeCall(numberToCall);
      
      if (!success) {
        setError('Failed to initiate call');
      }
    } catch (err) {
      console.error('Call failed:', err);
      setError('Call failed: ' + err.message);
    }
  };

  const getButtonText = () => {
    if (isCalling) return 'Hang Up';
    if (error) return 'Call Failed';
    return title;
  };

  const getButtonColor = () => {
    if (error) return 'danger';
    if (isCalling) return 'warning';
    return color;
  };

  const getButtonStyle = () => {
    return {
      ...style,
      ...(isCalling && { 
        animation: 'pulse 1.5s infinite',
      }),
      ...(error && { 
        cursor: 'not-allowed' 
      })
    };
  };

  const getButtonIcon = () => {
    if (isCalling) return <FaPhoneAlt style={{ marginRight: 8 }} />;
    if (error) return <FaPhoneAlt style={{ marginRight: 8 }} />;
    return showIcon ? <FaPhoneAlt style={{ marginRight: 8 }} /> : null;
  };

  return (
    <div className="d-flex flex-column gap-1">
      {/* Call Button */}
      <CButton
        color={getButtonColor()}
        variant={variant}
        size={size}
        className={`${className} ${isCalling ? 'calling' : ''} ${error ? 'error' : ''}`}
        style={getButtonStyle()}
        onClick={handleCallClick}
        disabled={error && !isCalling}
        title={error || `${title} ${phoneNumber || customer?.Mobile || ''}`}
      >
        {getButtonIcon()}
        {getButtonText()}
      </CButton>

      {/* Call Status */}
      {isCalling && (
        <small className="text-muted text-center">
          Calling via {userInfo?.extension?.extensionNumber || 'Extension'}
        </small>
      )}

      {/* Error Display */}
      {error && (
        <small className="text-danger text-center">
          {error}
        </small>
      )}

      {/* User Info (optional, for debugging) */}
      {userInfo && !isCalling && !error && (
        <small className="text-success text-center">
          ✓ Ready
        </small>
      )}
    </div>
  );
};

export default ReachCustomerCallButton;
