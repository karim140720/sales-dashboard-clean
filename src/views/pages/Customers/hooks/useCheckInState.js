/**
 * Custom Hook: useCheckInState
 * Manages all check-in related state (manual, existing, photo capture)
 */

import React, { useState } from 'react';

export function useCheckInState() {
  // Manual Check-In Modal State
  const [showManualCheckInModal, setShowManualCheckInModal] = useState(false);
  const [nearbyCustomers, setNearbyCustomers] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState(null);
  const [nearbyDebugInfo, setNearbyDebugInfo] = useState("");

  // Interactions Drawer State
  const [showInteractionsDrawer, setShowInteractionsDrawer] = useState(false);
  const [drawerCustomer, setDrawerCustomer] = useState(null);

  // Check-In Form State
  const [checkInNote, setCheckInNote] = useState('');
  const [visitOutcome, setVisitOutcome] = useState('');
  const [visitSummary, setVisitSummary] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [userLocation, setUserLocation] = React.useState('');

  // Picture Capture State
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [capturedPicture, setCapturedPicture] = useState(null);
  const [isPicturePending, setIsPicturePending] = useState(false);

  // Check-In Mode ('manual' for new customer or 'existing' for existing)
  const [checkInMode, setCheckInMode] = useState(null);
  const [pendingSubmitAfterPhoto, setPendingSubmitAfterPhoto] = useState(false);

  // Note Select State
  const [noteSelectValue, setNoteSelectValue] = React.useState(null);

  return {
    // Manual Check-In Modal
    showManualCheckInModal,
    setShowManualCheckInModal,
    nearbyCustomers,
    setNearbyCustomers,
    nearbyLoading,
    setNearbyLoading,
    nearbyError,
    setNearbyError,
    nearbyDebugInfo,
    setNearbyDebugInfo,

    // Interactions Drawer
    showInteractionsDrawer,
    setShowInteractionsDrawer,
    drawerCustomer,
    setDrawerCustomer,

    // Check-In Form
    checkInNote,
    setCheckInNote,
    visitOutcome,
    setVisitOutcome,
    visitSummary,
    setVisitSummary,
    nextAction,
    setNextAction,
    userLocation,
    setUserLocation,

    // Picture Capture
    showCameraModal,
    setShowCameraModal,
    capturedPicture,
    setCapturedPicture,
    isPicturePending,
    setIsPicturePending,

    // Check-In Mode
    checkInMode,
    setCheckInMode,
    pendingSubmitAfterPhoto,
    setPendingSubmitAfterPhoto,

    // Note Select
    noteSelectValue,
    setNoteSelectValue,
  };
}
