import React from 'react';
import {
  X,
  Navigation,
  ExternalLink,
  RotateCcw,
  Compass,
  Loader2,
} from 'lucide-react';
import { NavigationResult } from '../types/campus';
import { formatDistance } from '../utils/distance';

interface NavigationRouteCardProps {
  route: NavigationResult;
  onCancel: () => void;
  onRetry: () => void;
  onStartFromMainGate?: () => void;
}

export const NavigationRouteCard: React.FC<NavigationRouteCardProps> = ({
  route,
  onCancel,
  onRetry,
  onStartFromMainGate,
}) => {
  const isIndoor =
    'parentBuildingId' in route.targetDestination &&
    !!route.targetDestination.parentBuildingId;

  return (
    <aside
      className="route-nav-card"
      id="navigation-route-card"
      aria-label="Campus navigation route details"
    >
      {/* Header */}
      <div className="route-nav-header">
        <div className="route-nav-meta">
          <div className="route-nav-badge">
            <Navigation size={12} strokeWidth={2.2} />
            <span>Walking Route</span>
          </div>
          <h3 className="route-nav-title">{route.targetDestination.name}</h3>
          {isIndoor && route.targetBuilding && (
            <div className="route-nav-subtitle">
              Route leads to {route.targetBuilding.name} entrance
            </div>
          )}
        </div>

        <button
          type="button"
          className="route-close-btn"
          onClick={onCancel}
          aria-label="Exit walking route"
          id="btn-exit-navigation"
        >
          <X size={16} strokeWidth={2} />
        </button>
      </div>

      {/* State: Locating */}
      {route.status === 'locating' && (
        <div className="route-status-card locating" role="status">
          <Loader2 size={16} className="spinner" strokeWidth={2} />
          <span>Acquiring high-accuracy GPS position…</span>
        </div>
      )}

      {/* State: Permission Denied */}
      {route.status === 'permission_denied' && (
        <div className="route-status-card denied" role="alert">
          <p className="route-status-text">
            Location access was not granted. You can route from the STIST Main Gate or open in external maps.
          </p>
          <div className="route-fallback-actions">
            {onStartFromMainGate && (
              <button
                type="button"
                className="btn-route-action primary"
                onClick={onStartFromMainGate}
                id="btn-start-main-gate"
              >
                <Compass size={14} strokeWidth={1.8} />
                <span>Start from Main Gate</span>
              </button>
            )}

            <button
              type="button"
              className="btn-route-action"
              onClick={onRetry}
              id="btn-retry-location"
            >
              <RotateCcw size={14} strokeWidth={1.8} />
              <span>Retry Permission</span>
            </button>

            {route.googleMapsUrl && (
              <a
                href={route.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-route-action"
                id="btn-open-google-maps"
              >
                <ExternalLink size={14} strokeWidth={1.8} />
                <span>Open Google Maps</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* State: Unavailable */}
      {route.status === 'unavailable' && (
        <div className="route-status-card unavailable" role="alert">
          <p className="route-status-text">
            {route.message || 'A pedestrian route could not be calculated from your current location.'}
          </p>
          <div className="route-fallback-actions">
            {onStartFromMainGate && route.isOffCampus && (
              <button
                type="button"
                className="btn-route-action primary"
                onClick={onStartFromMainGate}
                id="btn-start-main-gate"
              >
                <Compass size={14} strokeWidth={1.8} />
                <span>Route from Main Gate</span>
              </button>
            )}

            {route.googleMapsUrl && (
              <a
                href={route.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-route-action"
                id="btn-open-google-maps"
              >
                <ExternalLink size={14} strokeWidth={1.8} />
                <span>Open Google Maps</span>
              </a>
            )}

            <button
              type="button"
              className="btn-route-action"
              onClick={onRetry}
              id="btn-retry-route"
            >
              <RotateCcw size={14} strokeWidth={1.8} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      )}

      {/* State: Ready */}
      {route.status === 'ready' && route.totalDistanceMeters > 0 && (
        <div className="route-stats-strip">
          <div className="route-stat-item">
            <span className="route-stat-num tabular-nums">
              {formatDistance(route.totalDistanceMeters)}
            </span>
            <span className="route-stat-unit">walk</span>
          </div>

          <div className="route-stat-divider" aria-hidden="true" />

          <div className="route-stat-item">
            <span className="route-stat-num tabular-nums">
              ~{route.estimatedMinutes}
            </span>
            <span className="route-stat-unit">min walk</span>
          </div>
        </div>
      )}

      {/* Bottom Exit Button */}
      <button
        type="button"
        className="btn-exit-route"
        onClick={onCancel}
        id="btn-cancel-navigation"
      >
        Exit directions
      </button>
    </aside>
  );
};
