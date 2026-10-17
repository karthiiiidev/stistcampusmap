import React from 'react';
import { Compass, Crosshair, Satellite, Moon, Loader2 } from 'lucide-react';
import { MapLayerType } from '../types/campus';

interface MapControlsProps {
  onRecenter: () => void;
  onLocateUser: () => void;
  isLocating: boolean;
  isGpsWatching: boolean;
  activeLayer: MapLayerType;
  onSetLayer: (layer: MapLayerType) => void;
}

export const MapControls: React.FC<MapControlsProps> = ({
  onRecenter,
  onLocateUser,
  isLocating,
  isGpsWatching,
  activeLayer,
  onSetLayer,
}) => {
  return (
    <div className="map-controls-group" role="toolbar" aria-label="Map navigation controls">
      {/* Recenter Campus */}
      <button
        type="button"
        className="map-control-btn"
        onClick={onRecenter}
        title="Recenter to STIST Campus"
        aria-label="Recenter map to STIST campus"
        id="btn-recenter-campus"
      >
        <Compass size={20} />
      </button>

      {/* Current Location / Live GPS */}
      <button
        type="button"
        className={`map-control-btn ${isGpsWatching ? 'active gps-watching' : ''}`}
        onClick={onLocateUser}
        title={isGpsWatching ? 'Location Active' : 'Locate My Position'}
        aria-label="Locate your current position"
        id="btn-toggle-gps"
        disabled={isLocating}
      >
        {isLocating ? (
          <Loader2 size={20} className="spinner" />
        ) : (
          <Crosshair size={20} />
        )}
      </button>

      {/* Layer Switcher: Satellite | Dark */}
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
          <Satellite size={15} />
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
          <Moon size={15} />
          <span>Dark</span>
        </button>
      </div>
    </div>
  );
};
