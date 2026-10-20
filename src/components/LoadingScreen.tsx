import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Compass, AlertCircle, RotateCcw } from 'lucide-react';
import { CAMPUS_BUILDINGS } from '../data/buildings';
import { CAMPUS_DESTINATIONS } from '../data/destinations';
import { INITIAL_WALKING_GRAPH } from '../data/walkingPaths';
import { CAMPUS_PERIMETER_COORDINATES } from '../data/campusBoundary';

interface LoadingScreenProps {
  onInitialized: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onInitialized }) => {
  const [progress, setProgress] = useState(30);
  const [statusText, setStatusText] = useState('Verifying spatial registry…');
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const completedRef = useRef(false);

  const runInitialization = useCallback(() => {
    setError(null);
    setProgress(35);
    setStatusText('Verifying campus registry…');

    const timer = setTimeout(() => {
      try {
        if (!CAMPUS_BUILDINGS || CAMPUS_BUILDINGS.length === 0) {
          throw new Error('Campus buildings dataset failed to load.');
        }
        if (!CAMPUS_DESTINATIONS || CAMPUS_DESTINATIONS.length === 0) {
          throw new Error('Campus destinations dataset failed to load.');
        }
        if (!CAMPUS_PERIMETER_COORDINATES || CAMPUS_PERIMETER_COORDINATES.length === 0) {
          throw new Error('Campus boundary perimeter dataset is missing.');
        }
        if (
          !INITIAL_WALKING_GRAPH.nodes ||
          INITIAL_WALKING_GRAPH.nodes.length === 0 ||
          !INITIAL_WALKING_GRAPH.edges ||
          INITIAL_WALKING_GRAPH.edges.length === 0
        ) {
          throw new Error('Pedestrian network graph dataset is missing.');
        }

        setProgress(100);
        setStatusText('Ready');

        const fadeTimer = setTimeout(() => {
          setIsFadingOut(true);
          const finishTimer = setTimeout(() => {
            if (!completedRef.current) {
              completedRef.current = true;
              onInitialized();
            }
          }, 300);
          return () => clearTimeout(finishTimer);
        }, 150);

        return () => clearTimeout(fadeTimer);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Campus data initialization failed.');
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [onInitialized]);

  useEffect(() => {
    const cleanup = runInitialization();
    return () => {
      if (cleanup) cleanup();
    };
  }, [runInitialization]);

  return (
    <div
      className={`loading-screen-container ${isFadingOut ? 'fading-out' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading STIST Campus Map"
    >
      <div className="loading-card">
        <div className="loading-emblem" aria-hidden="true">
          <Compass size={22} strokeWidth={1.8} />
        </div>

        <h1 className="loading-brand-title">STIST Campus Map</h1>
        <p className="loading-brand-sub">
          St. Thomas Institute for Science and Technology
        </p>

        {!error && (
          <>
            <div className="loading-progress-track" aria-hidden="true">
              <div
                className="loading-progress-bar"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="loading-status-text">
              <span>{statusText}</span>
            </div>
          </>
        )}

        {error && (
          <div className="loading-error-box" role="alert">
            <AlertCircle size={18} color="#ef4444" />
            <p className="loading-error-text">{error}</p>
            <button
              type="button"
              className="btn-loading-retry"
              onClick={runInitialization}
              id="btn-retry-initialization"
            >
              <RotateCcw size={14} />
              <span>Retry Initialization</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
