import React from 'react';
import {
  X,
  Navigation,
  Building as BuildingIcon,
  ChevronRight,
  ExternalLink,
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

  return (
    <div
      className="destination-sheet"
      id="destination-details-sheet"
      role="region"
      aria-label="Location details panel"
    >
      {/* Mobile drag handle */}
      <div className="sheet-handle-bar" aria-hidden="true">
        <div className="sheet-handle-pill" />
      </div>

      {/* Header */}
      <div className="sheet-header">
        <div className="sheet-title-group">
          <h2 className="sheet-title">{item.name}</h2>
          {isIndoorRoom && parentBuilding && (
            <div className="sheet-subtitle-context">
              <span>Inside {parentBuilding.name}</span>
              {'floor' in item && item.floor && <span> • {item.floor}</span>}
              {'roomNumber' in item && item.roomNumber && (
                <span> ({item.roomNumber})</span>
              )}
            </div>
          )}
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

      {/* Parent Building Card (for indoor rooms) */}
      {isIndoorRoom && parentBuilding && (
        <div
          className="parent-building-card"
          onClick={() => onSelectParentBuilding(parentBuilding)}
          role="button"
          tabIndex={0}
          aria-label={`View ${parentBuilding.name}`}
          id="parent-building-card-btn"
        >
          <div className="parent-building-info">
            <span className="parent-building-label">Building</span>
            <span className="parent-building-name">{parentBuilding.name}</span>
          </div>
          <ChevronRight size={16} style={{ color: 'var(--color-text-muted)' }} />
        </div>
      )}

      {/* Scrollable Body Content */}
      <div className="sheet-scroll-content">
        {item.description && (
          <p className="sheet-description">{item.description}</p>
        )}

        {/* Child Destinations inside this building */}
        {isBuilding && childDestinations.length > 0 && (
          <div className="children-section">
            <div className="children-header">
              <span>Rooms & Facilities ({childDestinations.length})</span>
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
                  <ChevronRight size={15} style={{ color: 'var(--color-text-muted)' }} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Primary Action Button */}
      <div className="sheet-actions-bar">
        <button
          type="button"
          className="btn-primary-action"
          onClick={() => onNavigate(item)}
          id="btn-navigate-primary"
        >
          <Navigation size={18} />
          <span>Directions</span>
        </button>
      </div>
    </div>
  );
};
