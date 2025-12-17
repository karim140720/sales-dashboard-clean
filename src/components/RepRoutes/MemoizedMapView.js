import React, { memo } from 'react';
import MapView from './EnhancedMapView';

const MemoizedMapView = memo(({ 
  visits, 
  trackingData, 
  selectedAssignee, 
  customerLocations, 
  loading 
}) => {
  return (
    <MapView
      visits={visits}
      trackingData={trackingData}
      selectedAssignee={selectedAssignee}
      customerLocations={customerLocations}
      loading={loading}
    />
  );
}, (prevProps, nextProps) => {
  // Custom comparison function to prevent unnecessary re-renders
  return (
    prevProps.loading === nextProps.loading &&
    prevProps.selectedAssignee === nextProps.selectedAssignee &&
    prevProps.visits === nextProps.visits &&
    prevProps.trackingData === nextProps.trackingData &&
    prevProps.customerLocations === nextProps.customerLocations
  );
});

MemoizedMapView.displayName = 'MemoizedMapView';

export default MemoizedMapView;