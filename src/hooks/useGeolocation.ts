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

  const [isLocating, setIsLocating] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  // Stop watching live GPS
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

  // Request single current position directly (triggered on user gesture)
  const requestCurrentPosition = useCallback((): Promise<Coordinates | null> => {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        setLocationState((prev) => ({
          ...prev,
          permissionStatus: 'unavailable',
          errorMessage: 'Geolocation is not supported by your browser.',
        }));
        resolve(null);
        return;
      }

      if (window.isSecureContext === false) {
        setLocationState((prev) => ({
          ...prev,
          permissionStatus: 'insecure',
          errorMessage: 'Location requires a secure connection (HTTPS or localhost).',
        }));
        resolve(null);
        return;
      }

      setIsLocating(true);

      const options: PositionOptions = {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 10000,
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsLocating(false);
          const { latitude, longitude, accuracy, heading, speed } = position.coords;
          const coords: Coordinates = { lat: latitude, lng: longitude };

          setLocationState({
            coordinates: coords,
            accuracy: accuracy ?? null,
            heading: heading ?? null,
            speed: speed ?? null,
            timestamp: position.timestamp,
            permissionStatus: 'granted',
            isWatching: watchIdRef.current !== null,
            errorMessage: undefined,
          });

          resolve(coords);
        },
        (error) => {
          setIsLocating(false);
          let status: 'denied' | 'unavailable' = 'unavailable';
          let message = 'Unable to determine your location.';

          if (error.code === error.PERMISSION_DENIED) {
            status = 'denied';
            message = 'Location access was denied. Enable permissions in browser settings.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            message = 'Location signal unavailable. Please ensure GPS is enabled.';
          } else if (error.code === error.TIMEOUT) {
            message = 'Location request timed out. Please try again.';
          }

          setLocationState((prev) => ({
            ...prev,
            permissionStatus: status,
            errorMessage: message,
          }));

          resolve(null);
        },
        options
      );
    });
  }, []);

  // Start watching live position
  const startWatching = useCallback(() => {
    if (!('geolocation' in navigator) || window.isSecureContext === false) {
      requestCurrentPosition();
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    setIsLocating(true);

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 3000,
    };

    const handleSuccess = (position: GeolocationPosition) => {
      setIsLocating(false);
      const now = Date.now();
      if (now - lastUpdateRef.current < 600) return;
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
      setIsLocating(false);
      let status: 'denied' | 'unavailable' = 'unavailable';
      let message = 'Unable to acquire GPS location.';

      if (error.code === error.PERMISSION_DENIED) {
        status = 'denied';
        message = 'Location permission denied. Enable location in browser settings.';
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        message = 'GPS signal unavailable.';
      } else if (error.code === error.TIMEOUT) {
        message = 'Location request timed out.';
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
    } catch {
      setIsLocating(false);
    }
  }, [requestCurrentPosition]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    locationState,
    isLocating,
    requestCurrentPosition,
    startWatching,
    stopWatching,
  };
}
