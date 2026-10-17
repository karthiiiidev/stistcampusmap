import { useState, useEffect, useRef, useCallback } from 'react';
import { UserLocationState, Coordinates } from '../types/campus';

export function useGeolocation() {
  const [locationState, setLocationState] = useState<UserLocationState>({
    coordinates: null,
    accuracy: null,
    heading: null,
    speed: null,
    timestamp: null,
    permissionStatus: 'prompt',
    isWatching: false,
  });

  const watchIdRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  // Stop watching
  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setLocationState((prev) => ({
      ...prev,
      isWatching: false,
    }));
  }, []);

  // Start watching browser Geolocation
  const startWatching = useCallback(() => {
    // Check if geolocation is supported
    if (!('geolocation' in navigator)) {
      setLocationState((prev) => ({
        ...prev,
        permissionStatus: 'unavailable',
        errorMessage: 'Browser Geolocation API is not supported on this device.',
        isWatching: false,
      }));
      return;
    }

    // Check secure context
    if (window.isSecureContext === false) {
      setLocationState((prev) => ({
        ...prev,
        permissionStatus: 'insecure',
        errorMessage:
          'Geolocation requires a secure connection (HTTPS or localhost).',
        isWatching: false,
      }));
      return;
    }

    // Clear existing watch if any
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    setLocationState((prev) => ({
      ...prev,
      isWatching: true,
      errorMessage: undefined,
    }));

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 5000,
    };

    const handleSuccess = (position: GeolocationPosition) => {
      const now = Date.now();
      // Throttle state updates slightly (e.g. at most once every 800ms) to avoid unnecessary React re-renders
      if (now - lastUpdateRef.current < 800) {
        return;
      }
      lastUpdateRef.current = now;

      const { latitude, longitude, accuracy, heading, speed } = position.coords;

      setLocationState({
        coordinates: { lat: latitude, lng: longitude },
        accuracy: accuracy ?? null,
        heading: heading ?? null,
        speed: speed ?? null,
        timestamp: position.timestamp,
        permissionStatus: 'granted',
        isWatching: true,
        errorMessage: undefined,
      });
    };

    const handleError = (error: GeolocationPositionError) => {
      let status: 'denied' | 'unavailable' = 'unavailable';
      let message = 'Unable to acquire GPS location.';

      switch (error.code) {
        case error.PERMISSION_DENIED:
          status = 'denied';
          message =
            'Location permission denied. Please allow location access in your browser settings to enable live GPS navigation.';
          break;
        case error.POSITION_UNAVAILABLE:
          message =
            'GPS signal unavailable or location satellite fix could not be established.';
          break;
        case error.TIMEOUT:
          message = 'Location request timed out. Retrying GPS satellite fix...';
          break;
      }

      setLocationState((prev) => ({
        ...prev,
        permissionStatus: status,
        errorMessage: message,
        isWatching: false,
      }));
    };

    try {
      watchIdRef.current = navigator.geolocation.watchPosition(
        handleSuccess,
        handleError,
        options
      );
    } catch (err) {
      setLocationState((prev) => ({
        ...prev,
        permissionStatus: 'unavailable',
        errorMessage: 'Failed to initialize geolocation watcher.',
        isWatching: false,
      }));
    }
  }, []);

  // Query initial permission status if Permissions API is supported
  useEffect(() => {
    if ('permissions' in navigator && navigator.permissions.query) {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((res) => {
          if (res.state === 'granted') {
            startWatching();
          } else if (res.state === 'denied') {
            setLocationState((prev) => ({
              ...prev,
              permissionStatus: 'denied',
              errorMessage:
                'Location access is blocked. Enable location permissions in browser settings.',
            }));
          }
        })
        .catch(() => {
          // Ignore permissions query error in older browsers
        });
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [startWatching]);

  return {
    locationState,
    startWatching,
    stopWatching,
  };
}
