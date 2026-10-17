import React from 'react';
import {
  X,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  MapPin,
  Building as BuildingIcon,
  ChevronRight,
  Info,
} from 'lucide-react';
import { Building, Destination } from '../types/campus';

interface DestinationSheetProps {
  item: Building | Destination;
  parentBuilding?: Building;
  childDestinations?: Destination[];
  onClose: () => void;
  onNavigate: (item: Building | Destination) => void;
  onSelectChildDestination: (dest: Destination) => void;
  onSelectParentBuilding: (building: Building) => void;
}

export const DestinationSheet: React.FC<DestinationSheetProps> = ({
  item,
  parentBuilding,
  childDestinations = [],
  onClose,
  onNavigate,
  onSelectChildDestination,
  onSelectParentBuilding,
}) => {
  const isBuilding = !('parentBuildingId' in item);
  const isIndoorRoom = 'parentBuildingId' in item && !!item.parentBuildingId;
  const isAwaitingSurvey = item.verificationStatus === 'awaiting_coordinates';

  return (
    <div
      className="destination-sheet"
      id="destination-details-sheet"
      role="region"
      aria-label="Location details panel"
    >
      {/* Drag handle for mobile */}
      <div className="sheet-handle-bar" aria-hidden="true">
        <div className="sheet-handle-pill" />
      </div>

      {/* Header */}
      <div className="sheet-header">
        <div className="sheet-title-group">
          <div className="sheet-category-tag">
            {isBuilding ? (
              <>
                <BuildingIcon size={12} />
                <span>Campus Building</span>
              </>
            ) : (
              <>
                <MapPin size={12} />
                <span>{item.category.replace('_', ' ')}</span>
              </>
            )}
          </div>
          <h2 className="sheet-title">{item.name}</h2>
        </div>

        <button
          type="button"
          className="sheet-close-btn"
          onClick={onClose}
          aria-label="Close details"
          id="btn-close-sheet"
        >
          <X size={18} />
        </button>
      </div>

      {/* Verification Status Badge Strip */}
      <div
        className={`verification-badge-strip ${item.verificationStatus}`}
        role="status"
      >
        {item.verificationStatus === 'verified' && (
          <>
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>
              <strong>Verified GPS:</strong> Exact coordinates surveyed and confirmed.
            </span>
          </>
        )}

        {item.verificationStatus === 'unverified_room' && (
          <>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>
              <strong>Indoor Room:</strong> Outdoor GPS cannot pinpoint rooms. Walking route navigates to parent building entrance.
            </span>
          </>
        )}

        {item.verificationStatus === 'awaiting_coordinates' && (
          <>
            <Clock size={16} style={{ flexShrink: 0 }} />
            <span>
              <strong>Field Survey Pending:</strong> Precise geographic coordinates awaiting on-site surveyor collection.
            </span>
          </>
        )}
      </div>

      {/* Parent Building Card (for Indoor Rooms) */}
      {isIndoorRoom && parentBuilding && (
        <div
          className="parent-building-card"
          onClick={() => onSelectParentBuilding(parentBuilding)}
          role="button"
          tabIndex={0}
          aria-label={`Located inside ${parentBuilding.name}. Click to view parent building.`}
          id="parent-building-card-btn"
        >
          <div className="parent-building-info">
            <span className="parent-building-label">Parent Building</span>
            <span className="parent-building-name">{parentBuilding.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-accent-primary)' }}>
            <span style={{ fontSize: '11px', fontWeight: 600 }}>View Building</span>
            <ChevronRight size={14} />
          </div>
        </div>
      )}

      {/* Scrollable Body Content */}
      <div className="sheet-scroll-content">
        <p className="sheet-description">{item.description}</p>

        {/* Room / Building Metadata */}
        {'floor' in item && (item.floor || item.roomNumber) && (
          <div className="sheet-meta-grid">
            {item.floor && (
              <div className="sheet-meta-item">
                <span className="sheet-meta-label">Floor</span>
                <span className="sheet-meta-value">{item.floor}</span>
              </div>
            )}
            {item.roomNumber && (
              <div className="sheet-meta-item">
                <span className="sheet-meta-label">Room / Code</span>
                <span className="sheet-meta-value">{item.roomNumber}</span>
              </div>
            )}
          </div>
        )}

        {isBuilding && 'floorsCount' in item && item.floorsCount && (
          <div className="sheet-meta-grid">
            <div className="sheet-meta-item">
              <span className="sheet-meta-label">Structure</span>
              <span className="sheet-meta-value">{item.floorsCount} Floors</span>
            </div>
            <div className="sheet-meta-item">
              <span className="sheet-meta-label">Access</span>
              <span className="sheet-meta-value">Pedestrian & Wheelchair</span>
            </div>
          </div>
        )}

        {/* Child Destinations (Inside this Building) */}
        {isBuilding && childDestinations.length > 0 && (
          <div className="children-section">
            <div className="children-header">
              <span>Internal Rooms & Departments ({childDestinations.length})</span>
            </div>
            <div className="children-list">
              {childDestinations.map((child) => (
                <button
                  type="button"
                  key={child.id}
                  className="child-dest-item"
                  onClick={() => onSelectChildDestination(child)}
                  id={`btn-child-dest-${child.id}`}
                >
                  <div className="child-dest-left">
                    <span className="child-dest-name">{child.name}</span>
                    <span className="child-dest-sub">
                      {child.floor ? `${child.floor}` : 'Indoor Room'}
                      {child.roomNumber ? ` • ${child.roomNumber}` : ''}
                    </span>
                  </div>
                  <ChevronRight size={14} style={{ color: 'var(--color-text-muted)' }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Missing Coordinate Survey Notice */}
        {isAwaitingSurvey && (
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-bg-surface-elevated)',
              border: '1px solid var(--color-border-subtle)',
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-text-secondary)',
              display: 'flex',
              gap: '8px',
            }}
          >
            <Info size={16} style={{ color: 'var(--color-accent-primary)', flexShrink: 0 }} />
            <span>
              This location has not yet been surveyed with GPS hardware. Direct walking route computation will become active once coordinates are verified.
            </span>
          </div>
        )}
      </div>

      {/* Action Bar (Reachable with one hand) */}
      <div className="sheet-actions-bar">
        <button
          type="button"
          className="btn-primary-action"
          onClick={() => onNavigate(item)}
          disabled={isAwaitingSurvey}
          id="btn-navigate-primary"
        >
          <Navigation size={18} />
          <span>
            {isIndoorRoom
              ? `Navigate to ${parentBuilding?.shortName || 'Building'}`
              : isAwaitingSurvey
              ? 'Awaiting Coordinates'
              : 'Directions & Route'}
          </span>
        </button>
      </div>
    </div>
  );
};
