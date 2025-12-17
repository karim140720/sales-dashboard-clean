import React from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Import leaflet.heat - it should attach itself to L
// Using dynamic import to ensure it loads after L is available
let heatPluginImported = false;
const importHeatPlugin = () => {
  if (heatPluginImported) return Promise.resolve();
  
  return import('leaflet.heat').then(() => {
    heatPluginImported = true;
    
    // Patch leaflet.heat to use willReadFrequently for better canvas performance
    if (typeof window !== 'undefined' && L && L.heatLayer) {
      const originalHeatLayer = L.heatLayer;
      L.heatLayer = function(latlngs, options) {
        const layer = originalHeatLayer.call(this, latlngs, options);
        
        // Override the _redraw method to use willReadFrequently
        const originalRedraw = layer.redraw;
        layer.redraw = function() {
          if (this._canvas && this._canvas.getContext) {
            const ctx = this._canvas.getContext('2d', { willReadFrequently: true });
            this._canvas._ctx = ctx;
          }
          return originalRedraw.call(this);
        };
        return layer;
      };
    }
  }).catch(err => {
    console.error('[HeatLayer] Failed to import leaflet.heat:', err);
  });
};

// Pre-import the plugin
if (typeof window !== 'undefined') {
  importHeatPlugin();
}

// Parse DD/MM/YYYY HH:mm:ss to Date
function parseCustomDate(ts) {
  if (!ts) return null;
  const match = ts.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (match) {
        const day = parseInt(match[1], 10);
        const month = parseInt(match[2], 10) - 1;
        let year = parseInt(match[3], 10);
        if (year < 100) year += 2000;
        const hour = match[4] ? parseInt(match[4], 10) : 0;
        const min = match[5] ? parseInt(match[5], 10) : 0;
        const sec = match[6] ? parseInt(match[6], 10) : 0;
        return new Date(Date.UTC(year, month, day, hour, min, sec));
    }
    return null;
}

function HeatLayer({ 
    points, 
    selectedRep, 
    selectedReps = [],
    selectedDate,
    showHeatMap = true,
}) {
    const polylineRef = React.useRef(null);
    const startMarkerRef = React.useRef(null);
    const endMarkerRef = React.useRef(null);
    const map = useMap();
    const heatLayerRef = React.useRef(null);
    const visitMarkersRef = React.useRef([]);
    const heatClusterRef = React.useRef(null);

    // Log component mount
    React.useEffect(() => {
        console.log('[HeatLayer] Component mounted/updated', {
            pointsCount: points?.length || 0,
            showHeatMap,
            mapAvailable: !!map
        });
    }, []);

    React.useEffect(() => {
        console.log('[HeatLayer] useEffect triggered', {
            pointsCount: points?.length || 0,
            showHeatMap,
            mapAvailable: !!map
        });
        // Clean up function
        const cleanup = () => {
            [polylineRef, startMarkerRef, endMarkerRef, heatLayerRef, heatClusterRef].forEach(ref => {
                if (ref.current) {
                    try {
                        if (map.hasLayer && map.hasLayer(ref.current)) {
                            map.removeLayer(ref.current);
                        }
                    } catch (error) {
                        console.warn('Error removing layer:', error);
                    }
                    ref.current = null;
                }
            });
            
            visitMarkersRef.current.forEach(marker => {
                try {
                    if (map.hasLayer && map.hasLayer(marker)) {
                        map.removeLayer(marker);
                    }
                } catch (error) {
                    console.warn('Error removing visit marker:', error);
                }
            });
            visitMarkersRef.current = [];
        };

        cleanup();

        if (!map || !points || points.length === 0) return;
        
        // Ensure map is ready before proceeding
        if (!map.getContainer || !map.getContainer()) {
            console.warn('Map container not ready');
            return;
        }

        // --- Heatmap ---
        // Use ALL tracking points for heatmap - no filtering for complete tracking visualization
        const heatData = points
            .map(p => {
                if (!p) return null;
                
                // Use pre-processed coordinates from useRepData hook
                if (p.hasValidCoords && p.lat && p.lng) {
                    return [p.lat, p.lng, p.intensity || 0.8];
                }
                
                // Fallback to parsing lat_lng if pre-processed coords not available
                if (p.lat_lng) {
                    const [lat, lng] = (p.lat_lng || '').split(',').map(n => parseFloat(n.trim()));
                    if (!isNaN(lat) && !isNaN(lng)) {
                        return [lat, lng, p.intensity || 0.8];
                    }
                }
                
                // Skip points without valid coordinates
                return null;
            })
            .filter(Boolean);

        // Ensure plugin is loaded and check if heatLayer is available
        let isMounted = true;
        importHeatPlugin().then(() => {
            if (!isMounted) return;
            
            const hasHeatLayer = L && typeof L.heatLayer === 'function';
            
            console.log('[HeatLayer] Debug:', {
                pointsCount: points.length,
                heatDataCount: heatData.length,
                showHeatMap,
                hasHeatLayer,
                L_available: !!L,
                L_heatLayer_type: L ? typeof L.heatLayer : 'L not available',
                samplePoint: points.length > 0 ? points[0] : null,
                sampleHeatData: heatData.length > 0 ? heatData[0] : null
            });

            if (heatData.length > 0 && showHeatMap) {
                if (!hasHeatLayer) {
                    console.error('[HeatLayer] L.heatLayer is not available. Make sure leaflet.heat is properly imported.');
                    return;
                }
            
                try {
                    heatLayerRef.current = L.heatLayer(heatData, {
                        radius: 25,
                        blur: 15,
                        maxZoom: 18,
                        minOpacity: 0.35,
                        max: 1.0
                    });
                    
                    if (heatLayerRef.current && isMounted) {
                        heatLayerRef.current.addTo(map);
                        console.log('[HeatLayer] Heat layer created and added to map successfully');
                    } else {
                        console.error('[HeatLayer] Failed to create heat layer - L.heatLayer returned null');
                    }
                } catch (error) {
                    console.error('[HeatLayer] Error creating heat layer:', error);
                    heatLayerRef.current = null;
                }
            } else {
                if (heatData.length === 0) {
                    console.warn('[HeatLayer] ⚠️ No valid heat data points available', {
                        pointsReceived: points.length,
                        pointsWithValidCoords: points.filter(p => p && p.hasValidCoords && p.lat && p.lng).length,
                        samplePoints: points.slice(0, 3).map(p => ({
                            hasValidCoords: p?.hasValidCoords,
                            lat: p?.lat,
                            lng: p?.lng,
                            hasLatLng: !!p?.lat_lng
                        }))
                    });
                }
                if (!showHeatMap) {
                    console.log('[HeatLayer] Heat map is disabled');
                }
            }
        });

        return () => {
            isMounted = false;
            cleanup();
        };
    }, [map, points, selectedRep, selectedDate, showHeatMap]);

    return null;
}

export default HeatLayer;
