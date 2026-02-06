
import React, { useEffect, useRef, useState } from 'react';
import { Property } from '../types';

interface MapViewProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

const MapView: React.FC<MapViewProps> = ({ properties, onSelectProperty }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!window.google) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.API_KEY}&libraries=marker&v=beta&callback=initMap`;
      script.async = true;
      script.defer = true;
      window.initMap = () => setIsLoaded(true);
      document.head.appendChild(script);
    } else {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded && mapRef.current && !googleMapRef.current) {
      // Initialize Map with a specific Map ID to support Advanced Markers and Feature Layers
      // DEMO_MAP_ID is used here; in a real app, you would use a dedicated ID from the Cloud Console
      googleMapRef.current = new window.google.maps.Map(mapRef.current, {
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 10,
        mapId: '4504f8b37365c3ae',
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        scaleControl: true,
        streetViewControl: false,
        rotateControl: false,
        fullscreenControl: false
      });

      // Zoom listener to update boundary tracing
      googleMapRef.current.addListener('zoom_changed', () => {
        updateTracing(googleMapRef.current.getZoom());
      });

      // Initial trace update
      updateTracing(googleMapRef.current.getZoom());
    }
  }, [isLoaded]);

  const updateTracing = (zoom: number) => {
    const map = googleMapRef.current;
    if (!map) return;

    try {
      // Feature Layers
      const stateLayer = map.getFeatureLayer('ADMINISTRATIVE_AREA_LEVEL_1'); // Provinces/States
      const countyLayer = map.getFeatureLayer('ADMINISTRATIVE_AREA_LEVEL_2'); // Districts/Counties

      // Zoom level thresholds for tracing
      if (zoom < 6) {
        stateLayer.style = null;
        countyLayer.style = null;
      } else if (zoom >= 6 && zoom < 9) {
        // Trace States/Provinces
        stateLayer.style = {
          strokeColor: '#2563eb', // blue-600
          strokeWeight: 2,
          fillColor: '#2563eb',
          fillOpacity: 0.05
        };
        countyLayer.style = null;
      } else if (zoom >= 9) {
        // Trace Counties/Districts
        stateLayer.style = {
          strokeColor: '#2563eb',
          strokeWeight: 1,
          fillOpacity: 0
        };
        countyLayer.style = {
          strokeColor: '#3b82f6', // blue-500
          strokeWeight: 1.5,
          fillColor: '#3b82f6',
          fillOpacity: 0.1
        };
      }
    } catch (e) {
      console.warn('Google Maps Feature Layers not supported with this API key/Map ID combination.');
    }
  };

  useEffect(() => {
    if (googleMapRef.current && isLoaded) {
      // Clean old markers
      markersRef.current.forEach(m => m.setMap(null));
      markersRef.current = [];

      properties.forEach(p => {
        const markerDiv = document.createElement('div');
        markerDiv.className = 'group relative flex flex-col items-center cursor-pointer';
        markerDiv.innerHTML = `
          <div class="bg-blue-600 text-white px-2 py-1 rounded shadow-lg text-[11px] font-bold group-hover:bg-blue-700 transition-colors">
            $${(p.price / 1000).toLocaleString()}k
          </div>
          <div class="w-3 h-3 bg-blue-600 border-2 border-white rounded-full -mt-1 shadow-md"></div>
        `;

        const marker = new window.google.maps.marker.AdvancedMarkerElement({
          map: googleMapRef.current,
          position: { lat: p.lat, lng: p.lng },
          content: markerDiv,
          title: p.address
        });

        marker.addListener('click', () => onSelectProperty(p));
        markersRef.current.push(marker);
      });

      // Fit bounds to properties
      if (properties.length > 0) {
        const bounds = new window.google.maps.LatLngBounds();
        properties.forEach(p => bounds.extend({ lat: p.lat, lng: p.lng }));
        googleMapRef.current.fitBounds(bounds, { padding: 50 });
      }
    }
  }, [properties, isLoaded, onSelectProperty]);

  return (
    <div className="relative w-full h-full bg-gray-100">
      <div ref={mapRef} className="w-full h-full" />
      
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-10">
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-medium text-gray-500">Initializing Map...</p>
          </div>
        </div>
      )}

      {/* Map Control Tips */}
      <div className="absolute top-4 left-4 z-10 space-y-2 pointer-events-none">
        <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-sm border border-gray-100 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-600"></div>
          <span className="text-[10px] font-bold text-gray-600 uppercase">Administrative Tracing Active</span>
        </div>
      </div>
    </div>
  );
};

export default MapView;
