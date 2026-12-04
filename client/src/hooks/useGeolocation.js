import { useState, useCallback } from 'react';

/**
 * Custom hook wrapping the Browser Geolocation API for "Find Books Near Me"
 * and "Use My Current Location" features.
 */
const useGeolocation = () => {
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const requestLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const msg = 'Geolocation is not supported by your browser. Please select your city and area manually.';
        setError(msg);
        reject(new Error(msg));
        return;
      }

      setLoading(true);
      setError('');

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const nextCoords = {
            lat: Number(position.coords.latitude.toFixed(6)),
            lng: Number(position.coords.longitude.toFixed(6)),
          };
          setCoords(nextCoords);
          setLoading(false);
          resolve(nextCoords);
        },
        (geoError) => {
          let message = 'Unable to get your location. You can choose your city and area manually.';
          if (geoError.code === geoError.PERMISSION_DENIED) {
            message = 'Location permission was denied. Please choose your city and area manually below.';
          } else if (geoError.code === geoError.TIMEOUT) {
            message = 'Location request timed out. Please try again or pick your area manually.';
          }
          setError(message);
          setLoading(false);
          reject(new Error(message));
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    });
  }, []);

  const clearLocation = useCallback(() => {
    setCoords(null);
    setError('');
  }, []);

  return { coords, loading, error, requestLocation, clearLocation };
};

export default useGeolocation;
