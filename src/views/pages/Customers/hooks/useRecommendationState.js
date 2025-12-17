/**
 * Custom Hook: useRecommendationState
 * Manages Daily Assignment Recommendation modal state
 */

import { useState } from 'react';

export function useRecommendationState() {
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [selectedRecommendationDate, setSelectedRecommendationDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [selectedRecommendationAssignee, setSelectedRecommendationAssignee] = useState(null);
  const [selectedRecommendationDay, setSelectedRecommendationDay] = useState(1);
  const [todaysTargetCustomerIds, setTodaysTargetCustomerIds] = useState(new Set());

  return {
    showRecommendationModal,
    setShowRecommendationModal,
    recommendations,
    setRecommendations,
    recommendationLoading,
    setRecommendationLoading,
    selectedRecommendationDate,
    setSelectedRecommendationDate,
    selectedRecommendationAssignee,
    setSelectedRecommendationAssignee,
    selectedRecommendationDay,
    setSelectedRecommendationDay,
    todaysTargetCustomerIds,
    setTodaysTargetCustomerIds,
  };
}
