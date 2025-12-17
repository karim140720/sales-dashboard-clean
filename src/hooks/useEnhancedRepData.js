import { useQuery } from '@tanstack/react-query';
import { useRepRoutes } from '../context/RepRoutesContext';

export const useEnhancedRepData = () => {
  const { selectedAssignee, dateRange } = useRepRoutes();

  // Simplified visits query
  const {
    data: visits = [],
    isLoading: visitsLoading,
    error: visitsError
  } = useQuery(
    ['visits', selectedAssignee, dateRange],
    async () => {
      const response = await fetch('/api/visits', {
        method: 'POST',
        body: JSON.stringify({ selectedAssignee, dateRange })
      });
      if (!response.ok) {
        throw new Error('Failed to fetch visits data');
      }
      return response.json();
    }
  );

  // Simplified tracking query
  const {
    data: trackingData = [],
    isLoading: trackingLoading,
    error: trackingError
  } = useQuery(
    ['tracking', selectedAssignee],
    async () => {
      const response = await fetch('/api/tracking', {
        method: 'POST',
        body: JSON.stringify({ selectedAssignee })
      });
      if (!response.ok) {
        throw new Error('Failed to fetch tracking data');
      }
      return response.json();
    }
  );

  return {
    visits,
    trackingData,
    loading: visitsLoading || trackingLoading,
    error: visitsError || trackingError
  };
};