import React, { useState, useEffect } from 'react';
import { useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';

const LazyMarkers = ({ markers, clusterOptions }) => {
  const [visibleMarkers, setVisibleMarkers] = useState([]);
  const map = useMap();

  useEffect(() => {
    const updateVisibleMarkers = () => {
      const bounds = map.getBounds();
      const visible = markers.filter(marker => {
        const latLng = [marker.lat, marker.lng];
        return bounds.contains(latLng);
      });
      setVisibleMarkers(visible);
    };

    // Update markers when map moves
    map.on('moveend', updateVisibleMarkers);
    // Initial update
    updateVisibleMarkers();

    return () => {
      map.off('moveend', updateVisibleMarkers);
    };
  }, [map, markers]);

  return (
    <MarkerClusterGroup
      chunkedLoading
      maxClusterRadius={50}
      spiderfyOnMaxZoom={true}
      showCoverageOnHover={false}
      {...clusterOptions}
    >
      {visibleMarkers.map((marker, idx) => marker.render(idx))}
    </MarkerClusterGroup>
  );
};

export default LazyMarkers;