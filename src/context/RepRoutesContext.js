import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { startOfDay, endOfDay, subDays } from 'date-fns';

const RepRoutesContext = createContext();

// Helper function to get today's date range
const getTodayRange = () => {
  const today = new Date();
  return {
    start: startOfDay(today),
    end: endOfDay(today)
  };
};

export const RepRoutesProvider = ({ children }) => {
  // Rep selection state - support multiple selected reps
  const [selectedReps, setSelectedReps] = useState([]);
  // Normalize dateRange shape: use null for empty bounds and Date objects when set
  // Default to today's date range to show current visits and live data
  const [dateRange, setDateRange] = useState(getTodayRange());
  
  // Modal states
  const [showFraudModal, setShowFraudModal] = useState(false);
  // Analysis results loaded from public/validation-visits-result.json (generated)
  const [analysisResult, setAnalysisResult] = useState(null);

  // Load precomputed analysis if available in public folder
  useEffect(() => {
    let cancelled = false;
    async function loadAnalysis() {
      try {
        const res = await fetch('/validation-visits-result.json');
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled) setAnalysisResult(json);
      } catch (e) {
        // silently ignore if not found
      }
    }
    loadAnalysis();
    return () => { cancelled = true; };
  }, []);
  
  // Memoized handlers for rep selection
  const handleToggleRep = useCallback((repEmail) => {
    setSelectedReps(prev => {
      if (prev.includes(repEmail)) {
        // Remove rep if already selected
        return prev.filter(rep => rep !== repEmail);
      } else {
        // Add rep if not selected
        return [...prev, repEmail];
      }
    });
  }, []);

  const handleSelectRep = useCallback((repEmail) => {
    // Legacy support - select single rep (clear others)
    setSelectedReps([repEmail]);
  }, []);

  const handleDateRangeChange = useCallback((newDateRange) => {
    // Ensure stored shape is { start: Date|null, end: Date|null }
    const safeRange = {
      start: newDateRange && newDateRange.start ? newDateRange.start : null,
      end: newDateRange && newDateRange.end ? newDateRange.end : null
    };
    setDateRange(safeRange);
  }, []);

  const handleClearDateRange = useCallback(() => {
    // Reset to yesterday when cleared
    setDateRange(getYesterdayRange());
  }, []);

  const value = {
    // States
    selectedReps,
    // Legacy single-assignee API: canonicalize to lowercased email or empty string
    selectedAssignee: (selectedReps[0] || '').toString().toLowerCase(),
    dateRange,
    showFraudModal,
    // Actions
    setSelectedReps,
    toggleRep: handleToggleRep,
    setSelectedAssignee: handleSelectRep, // Legacy support
    setDateRange: handleDateRangeChange,
    clearDateRange: handleClearDateRange,
    setShowFraudModal,
    // Analysis data (may be null)
    analysisResult,
  };

  return (
    <RepRoutesContext.Provider value={value}>
      {children}
    </RepRoutesContext.Provider>
  );
};

export const useRepRoutes = () => {
  const context = useContext(RepRoutesContext);
  if (!context) {
    throw new Error('useRepRoutes must be used within a RepRoutesProvider');
  }
  return context;
};