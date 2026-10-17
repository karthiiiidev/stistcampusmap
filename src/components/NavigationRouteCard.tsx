import React from 'react';
import {
  X,
  Navigation,
  Footprints,
  Clock,
  AlertTriangle,
  Info,
  CheckCircle,
  Network,
} from 'lucide-react';
import { NavigationResult } from '../types/campus';
import { formatDistance } from '../utils/distance';

interface NavigationRouteCardProps {
  route: NavigationResult;
  onCancel: () => void;
  onToggleSimulatedStart: () => void;
  onOpenGraphInspector: () => void;
}

export const NavigationRouteCard: React.FC<NavigationRouteCardProps> = ({
  route,
  onCancel,
  onToggleSimulatedStart,
  onOpenGraphInspector,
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
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--color-accent-primary)',
              fontSize: '11px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
            }}
          >
            <Navigation size={12} />
            <span>Navigating To</span>
          </div>
          <h3 className="route-nav-title">{route.targetDestination.name}</h3>
          {isIndoor && route.targetBuilding && (
            <div className="route-nav-subtitle">
              Resolving route to {route.targetBuilding.name} entrance
            </div>
          )}
        </div>

        <button
          type="button"
          className="search-clear-btn"
          onClick={onCancel}
          aria-label="Exit navigation"
          id="btn-exit-navigation"
        >
          <X size={18} />
        </button>
      </div>

      {/* Origin Selector */}
      <div className="route-origin-info">
        <span>
          From:{' '}
          <strong style={{ color: 'var(--color-text-primary)' }}>
            {route.isSimulatedStart
              ? 'Campus Main Gate (Test Location)'
              : 'Your Live GPS Location'}
          </strong>
        </span>
        <button
          type="button"
          className="btn-origin-toggle"
          onClick={onToggleSimulatedStart}
          id="btn-toggle-origin-mode"
        >
          {route.isSimulatedStart ? 'Use Live GPS' : 'Simulate Main Gate'}
        </button>
      </div>

      {/* Stats Strip (when ready or distance computed) */}
      {route.totalDistanceMeters > 0 && (
        <div className="route-stats-strip">
          <div className="route-stat-item">
            <Footprints size={18} style={{ color: 'var(--color-accent-primary)' }} />
            <div>
              <span className="route-stat-num">
                {formatDistance(route.totalDistanceMeters)}
              </span>
              <span className="route-stat-unit"> walk</span>
            </div>
          </div>

          <div style={{ width: '1px', height: '24px', background: 'var(--color-border-subtle)' }} />

          <div className="route-stat-item">
            <Clock size={18} style={{ color: 'var(--color-accent-primary)' }} />
            <div>
              <span className="route-stat-num">~{route.estimatedMinutes}</span>
              <span className="route-stat-unit"> min</span>
            </div>
          </div>
        </div>
      )}

      {/* Honest Status Notice Banner */}
      {route.status === 'unverified_network' && (
        <div className="route-message-notice unverified_network">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Pedestrian Network Notice:</strong> {route.message}
            <div style={{ marginTop: '6px' }}>
              <button
                type="button"
                onClick={onOpenGraphInspector}
                style={{
                  color: 'inherit',
                  textDecoration: 'underline',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
                id="btn-open-graph-from-notice"
              >
                <Network size={12} />
                <span>View Surveyed Nodes in Graph Inspector</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {route.status === 'missing_coordinates' && (
        <div className="route-message-notice missing_coordinates">
          <Info size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Survey Required:</strong> {route.message}
          </div>
        </div>
      )}

      {route.status === 'ready' && (
        <div className="route-message-notice ready">
          <CheckCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Verified Walking Route:</strong> {route.message}
          </div>
        </div>
      )}

      {/* Action Row */}
      <div className="route-actions-row">
        <button
          type="button"
          className="btn-cancel-route"
          onClick={onCancel}
          id="btn-cancel-navigation"
        >
          End Navigation
        </button>
      </div>
    </div>
  );
};
