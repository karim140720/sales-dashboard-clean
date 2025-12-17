/**
 * Custom Hook: useModalState
 * Manages all modal visibility states
 */

import { useState } from 'react';

export function useModalState() {
  const [showOnlineOrderModal, setShowOnlineOrderModal] = useState(false);
  const [showBundleModal, setShowBundleModal] = useState(false);
  const [showVisitsModal, setShowVisitsModal] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showCustomerActionModal, setShowCustomerActionModal] = useState(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [showDistanceModal, setShowDistanceModal] = useState(false);
  const [showCheckInSuccessModal, setShowCheckInSuccessModal] = useState(false);

  return {
    showOnlineOrderModal,
    setShowOnlineOrderModal,
    showBundleModal,
    setShowBundleModal,
    showVisitsModal,
    setShowVisitsModal,
    showCheckInModal,
    setShowCheckInModal,
    showCustomerActionModal,
    setShowCustomerActionModal,
    showWhatsAppModal,
    setShowWhatsAppModal,
    showDistanceModal,
    setShowDistanceModal,
    showCheckInSuccessModal,
    setShowCheckInSuccessModal,
  };
}
