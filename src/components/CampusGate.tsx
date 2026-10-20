import React, { useState, useCallback } from 'react';
import {
  ShieldCheck,
  MapPin,
  Compass,
  AlertTriangle,
  RotateCcw,
  Loader2,
  Info,
} from 'lucide-react';
import { Coordinates } from '../types/campus';
import { verifyCampusLocation } from '../utils/boundary';

type GateState = 'prompt' | 'verifying' | 'outside' | 'denied' | 'error';

interface CampusGateProps {
  onVerified: (coords: Coordinates) => void;
}

export const CampusGate: React.FC<CampusGateProps> = ({ onVerified }) => {
  const [gateState, setGateState] = useState<GateState>('prompt');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Explicit location verification triggered on user gesture
  const performLocationCheck = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGateState('error');
      setErrorMessage(
        'Geolocation is not supported by this browser. Please open the app in modern iOS Safari or Android Chrome.'
      );
      return;
    }

    if (window.isSecureContext === false) {
      setGateState('error');
      setErrorMessage(
        'Location verification requires a secure HTTPS connection. Please access the application over HTTPS.'
      );
      return;
    }

    setGateState('verifying');
    setErrorMessage('');

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 14000,
      maximumAge: 5000,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const coords: Coordinates = { lat: latitude, lng: longitude };

        // Verify coordinates against verified STIST campus boundary polygon
        const verification = verifyCampusLocation(coords, accuracy);

        if (verification.isInside) {
          // Store verified flag in sessionStorage for current browser session
          try {
            sessionStorage.setItem('stist_campus_verified', 'true');
          } catch {
            // sessionStorage might be disabled in private mode
          }
          onVerified(coords);
        } else if (verification.status === 'inaccurate') {
          setGateState('error');
          setErrorMessage(verification.message);
        } else {
          // Outside campus boundary
          setGateState('outside');
        }
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setGateState('denied');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGateState('error');
          setErrorMessage(
            'GPS position unavailable. Please ensure device location / GPS is turned on and try again.'
          );
        } else if (error.code === error.TIMEOUT) {
          setGateState('error');
          setErrorMessage(
            'Location request timed out. Please step outdoors or check your signal and try again.'
          );
        } else {
          setGateState('error');
          setErrorMessage('Unable to determine location. Please try again.');
        }
      },
      options
    );
  }, [onVerified]);

  return (
    <div
      className="campus-gate-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Campus Entry Verification"
    >
      <div className="campus-gate-card">
        {/* 1. Initial Prompt State */}
        {gateState === 'prompt' && (
          <>
            <div className="campus-gate-icon-box" aria-hidden="true">
              <Compass size={28} />
            </div>

            <h1 className="campus-gate-heading">Welcome to STIST Campus Map</h1>

            <p className="campus-gate-text">
              Campus navigation is designed for use inside St. Thomas Institute for
              Science and Technology.
            </p>

            <div className="campus-gate-permission-note">
              <Info size={16} style={{ flexShrink: 0, color: '#38bdf8' }} />
              <span>
                Device location access is required to verify you are currently within
                the campus boundary.
              </span>
            </div>

            <div className="campus-gate-actions">
              <button
                type="button"
                className="btn-gate-primary"
                onClick={performLocationCheck}
                id="btn-gate-inside"
              >
                <MapPin size={18} />
                <span>I'm inside the campus</span>
              </button>

              <button
                type="button"
                className="btn-gate-secondary"
                onClick={() => setGateState('outside')}
                id="btn-gate-outside"
              >
                <span>I'm not inside the campus</span>
              </button>
            </div>
          </>
        )}

        {/* 2. Verifying State */}
        {gateState === 'verifying' && (
          <>
            <div className="campus-gate-icon-box verifying" aria-hidden="true">
              <Loader2 size={28} className="verifying-spinner" />
            </div>

            <h2 className="campus-gate-heading">Verifying your campus location…</h2>

            <p className="campus-gate-text">
              Retrieving high-accuracy GPS coordinates and testing position against
              the surveyed STIST perimeter boundary.
            </p>
          </>
        )}

        {/* 3. Outside Campus State */}
        {gateState === 'outside' && (
          <>
            <div className="campus-gate-icon-box warning" aria-hidden="true">
              <AlertTriangle size={28} />
            </div>

            <h2 className="campus-gate-heading">
              Please use the web app when you are inside the campus.
            </h2>

            <p className="campus-gate-text">
              Campus navigation will be available when you are physically inside STIST.
            </p>

            <div className="campus-gate-actions">
              <button
                type="button"
                className="btn-gate-primary"
                onClick={performLocationCheck}
                id="btn-check-location"
              >
                <RotateCcw size={16} />
                <span>Check my location</span>
              </button>
            </div>
          </>
        )}

        {/* 4. Permission Denied State */}
        {gateState === 'denied' && (
          <>
            <div className="campus-gate-icon-box denied" aria-hidden="true">
              <ShieldCheck size={28} />
            </div>

            <h2 className="campus-gate-heading">Location Access Required</h2>

            <p className="campus-gate-text">
              Location permission is required to verify campus entry. The navigation
              interface remains locked until location access is granted.
            </p>

            <div className="gate-help-box">
              <div className="gate-help-title">How to enable location permissions:</div>
              <ul className="gate-help-list">
                <li>
                  <strong>iPhone Safari:</strong> Tap the <em>aA</em> or page settings icon
                  in the address bar &rarr; Website Settings &rarr; Location &rarr; <em>Allow</em>.
                </li>
                <li>
                  <strong>Android Chrome:</strong> Tap the lock or tune icon beside the URL
                  &rarr; Permissions &rarr; Location &rarr; <em>Allow</em>.
                </li>
              </ul>
            </div>

            <div className="campus-gate-actions">
              <button
                type="button"
                className="btn-gate-primary"
                onClick={performLocationCheck}
                id="btn-gate-retry-permission"
              >
                <RotateCcw size={16} />
                <span>Try again</span>
              </button>
            </div>
          </>
        )}

        {/* 5. Inaccurate / Unavailable Error State */}
        {gateState === 'error' && (
          <>
            <div className="campus-gate-icon-box warning" aria-hidden="true">
              <AlertTriangle size={28} />
            </div>

            <h2 className="campus-gate-heading">Unable to Verify Location</h2>

            <p className="campus-gate-text">
              {errorMessage || 'A GPS signal could not be acquired at this time.'}
            </p>

            <div className="campus-gate-actions">
              <button
                type="button"
                className="btn-gate-primary"
                onClick={performLocationCheck}
                id="btn-gate-retry-error"
              >
                <RotateCcw size={16} />
                <span>Try again</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
