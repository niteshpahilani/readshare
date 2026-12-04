import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * Displays an approximate neighborhood map using OpenStreetMap and Leaflet.
 * Always draws a soft neighborhood circle rather than a pinpoint marker so
 * exact donor coordinates are never revealed.
 */
const NeighborhoodMap = ({
  center = { lat: 24.8607, lng: 67.0011 },
  zoom = 13,
  markers = [],
  heightClass = 'h-64',
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      scrollWheelZoom: false,
      attributionControl: true,
    }).setView([center.lat, center.lng], zoom);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    if (markers.length > 0) {
      markers.forEach((item) => {
        if (!item.lat || !item.lng) return;
        const circle = L.circle([item.lat, item.lng], {
          color: '#176B45',
          fillColor: '#176B45',
          fillOpacity: 0.22,
          weight: 2,
          radius: item.radius || 900,
        }).addTo(map);

        if (item.label) {
          circle.bindPopup(
            `<div style="font-family: Inter, sans-serif; font-size: 13px;"><strong>${item.label}</strong><br/><span style="color:#737B73;">Approximate pickup area</span></div>`
          );
        }
      });
    } else {
      L.circle([center.lat, center.lng], {
        color: '#176B45',
        fillColor: '#176B45',
        fillOpacity: 0.22,
        weight: 2,
        radius: 900,
      }).addTo(map);
    }

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [center.lat, center.lng, zoom, JSON.stringify(markers)]);

  return (
    <div
      ref={mapContainerRef}
      className={`w-full ${heightClass} rounded-xl border border-[#E2E6DE] overflow-hidden bg-[#E8F5EC]/40`}
    />
  );
};

export default NeighborhoodMap;
