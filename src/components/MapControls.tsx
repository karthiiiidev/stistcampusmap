import React from 'react';
import { Compass, Crosshair, Plus, Minus, Satellite, Moon, Loader2 } from 'lucide-react';
import { MapLayerType } from '../types/campus';

interface MapControlsProps {
  onRecenter: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onLocateUser: () => void;
  isLocating: boolean;
  isGpsWatching: boolean;
  activeLayer: MapLayerType;
  onSetLayer: (layer: MapLayerType) => void;
}

export const MapControls: React.FC<MapControlsProps> = ({
  onRecenter,
  onZoomIn,
  onZoomOut,
  onLocateUser,
  isLocating,
  isGpsWatching,
  activeLayer,
  onSetLayer,
}) => {
  return (
    <aside className="map-controls-group" aria-label="Map navigation controls">
      {/* 1. Compact Vertical Segmented Layer Switcher */}
      <div
        className="layer-switcher"
        role="group"
        aria-label="Map layer selector"
        id="layer-switcher"
      >
        <button
          type="button"
          className={`layer-btn ${activeLayer === 'satellite' ? 'active' : ''}`}
          onClick={() => onSetLayer('satellite')}
          title="Satellite Imagery"
          aria-label="Switch to satellite imagery"
          aria-pressed={activeLayer === 'satellite'}
          id="btn-layer-satellite"
        >
          <Satellite size={13} strokeWidth={2} />
          <span>Satellite</span>
        </button>
        <button
          type="button"
          className={`layer-btn ${activeLayer === 'dark' ? 'active' : ''}`}
          onClick={() => onSetLayer('dark')}
          title="Dark Map"
          aria-label="Switch to dark map"
          aria-pressed={activeLayer === 'dark'}
          id="btn-layer-dark"
        >
          <Moon size={13} strokeWidth={2} />
          <span>Dark</span>
        </button>
      </div>

      {/* 2. Compact Vertical Instrument Stack (Compass, Zoom In, Zoom Out, GPS) */}
      <div className="control-instrument-stack" role="toolbar" aria-label="Map navigation tools">
        {/* Recenter Campus */}
        <button
          type="button"
          className="instrument-btn"
          onClick={onRecenter}
          title="Recenter to STIST Campus"
          aria-label="Recenter map to STIST campus"
          id="btn-recenter-campus"
        >
          <Compass size={17} strokeWidth={1.9} />
        </button>

        <div className="instrument-divider" aria-hidden="true" />

        {/* Zoom In */}
        <button
          type="button"
          className="instrument-btn"
          onClick={onZoomIn}
          title="Zoom In"
          aria-label="Zoom in"
          id="btn-zoom-in"
        >
          <Plus size={16} strokeWidth={2.2} />
        </button>

        <div className="instrument-divider" aria-hidden="true" />

        {/* Zoom Out */}
        <button
          type="button"
          className="instrument-btn"
          onClick={onZoomOut}
          title="Zoom Out"
          aria-label="Zoom out"
          id="btn-zoom-out"
        >
          <Minus size={16} strokeWidth={2.2} />
        </button>

        <div className="instrument-divider" aria-hidden="true" />

        {/* Locate User / Live GPS */}
        <button
          type="button"
          className={`instrument-btn ${isGpsWatching ? 'gps-active gps-watching' : ''}`}
          onClick={onLocateUser}
          title={isGpsWatching ? 'Live GPS Active' : 'Locate My Position'}
          aria-label="Locate your position on campus"
          id="btn-toggle-gps"
          disabled={isLocating}
        >
          {isLocating ? (
            <Loader2 size={17} className="spinner" strokeWidth={2} />
          ) : (
            <Crosshair size={17} strokeWidth={1.9} />
          )}
        </button>
      </div>
    </aside>
  );
};
