import React from 'react';
import {
  X,
  Navigation,
  Footprints,
  Clock,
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
    <div
      className="route-nav-card"
      id="navigation-route-card"
      role="region"
      aria-label="Campus navigation route details"
    >
      {/* Header */}
      <div className="route-nav-header">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="route-nav-badge">
            <Navigation size={12} />
            <span>Directions</span>
          </div>
          <h3 className="route-nav-title">{route.targetDestination.name}</h3>
          {isIndoor && route.targetBuilding && (
            <div className="route-nav-subtitle">
              Navigating to {route.targetBuilding.name} entrance
            </div>
          )}
        </div>

        <button
          type="button"
          className="search-clear-btn"
          onClick={onCancel}
          aria-label="Exit directions"
          id="btn-exit-navigation"
        >
          <X size={18} />
        </button>
      </div>

      {/* State: Locating */}
      {route.status === 'locating' && (
        <div className="route-status-card locating">
          <Loader2 size={18} className="spinner" />
          <span>Determining your current location...</span>
        </div>
      )}

      {/* State: Permission Denied */}
      {route.status === 'permission_denied' && (
        <div className="route-status-card denied">
          <p className="route-status-text">
            Location access was not granted. Please enable location permissions in your browser or choose a campus starting point.
          </p>
          <div className="route-fallback-actions">
            <button
              type="button"
              className="btn-route-action"
              onClick={onRetry}
              id="btn-retry-location"
            >
              <RotateCcw size={15} />
              <span>Retry Permission</span>
            </button>

            {onStartFromMainGate && (
              <button
                type="button"
                className="btn-route-action primary"
                onClick={onStartFromMainGate}
                id="btn-start-main-gate"
              >
                <Compass size={15} />
                <span>Start from Main Gate</span>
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
                <ExternalLink size={15} />
                <span>Open in Google Maps</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* State: Unavailable (Incomplete route, off campus, or pending coordinates) */}
      {route.status === 'unavailable' && (
        <div className="route-status-card unavailable">
          <p className="route-status-text">
            {route.message || 'A walking route is not available for this destination yet.'}
          </p>
          <div className="route-fallback-actions">
            {onStartFromMainGate && route.isOffCampus && (
              <button
                type="button"
                className="btn-route-action primary"
                onClick={onStartFromMainGate}
                id="btn-start-main-gate"
              >
                <Compass size={15} />
                <span>Route from Main Gate</span>
              </button>
            )}

            {route.googleMapsUrl && (
              <a
                href={route.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-route-action primary"
                id="btn-open-google-maps"
              >
                <ExternalLink size={15} />
                <span>Open in Google Maps</span>
              </a>
            )}

            <button
              type="button"
              className="btn-route-action"
              onClick={onCancel}
              id="btn-choose-another"
            >
              Choose another destination
            </button>

            <button
              type="button"
              className="btn-route-action"
              onClick={onRetry}
              id="btn-retry-route"
            >
              <RotateCcw size={15} />
              <span>Try again</span>
            </button>
          </div>
        </div>
      )}

      {/* State: Ready */}
      {route.status === 'ready' && route.totalDistanceMeters > 0 && (
        <div className="route-stats-strip">
          <div className="route-stat-item">
            <Footprints size={17} style={{ color: 'var(--color-accent-primary)' }} />
            <div>
              <span className="route-stat-num">
                {formatDistance(route.totalDistanceMeters)}
              </span>
              <span className="route-stat-unit"> walk</span>
            </div>
          </div>

          <div className="route-stat-divider" />

          <div className="route-stat-item">
            <Clock size={17} style={{ color: 'var(--color-accent-primary)' }} />
            <div>
              <span className="route-stat-num">~{route.estimatedMinutes}</span>
              <span className="route-stat-unit"> min</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Exit Action */}
      <div className="route-bottom-bar">
        <button
          type="button"
          className="btn-exit-route"
          onClick={onCancel}
          id="btn-cancel-navigation"
        >
          Exit directions
        </button>
      </div>
    </div>
  );
};
