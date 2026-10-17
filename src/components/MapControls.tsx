import React from 'react';
import { Compass, Crosshair, Layers, Loader2 } from 'lucide-react';
import { MapLayerType } from '../types/campus';

interface MapControlsProps {
  onRecenter: () => void;
  onLocateUser: () => void;
  isLocating: boolean;
  isGpsWatching: boolean;
  activeLayer: MapLayerType;
  onToggleLayer: () => void;
}

export const MapControls: React.FC<MapControlsProps> = ({
  onRecenter,
  onLocateUser,
  isLocating,
  isGpsWatching,
  activeLayer,
  onToggleLayer,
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

      {/* Layer Toggle: Dark Graphite <-> Satellite */}
      <button
        type="button"
        className={`map-control-btn ${activeLayer === 'satellite' ? 'active' : ''}`}
        onClick={onToggleLayer}
        title={activeLayer === 'satellite' ? 'Switch to Dark Map' : 'Switch to Satellite Imagery'}
        aria-label="Toggle satellite and dark map layers"
        id="btn-toggle-layer"
      >
        <Layers size={20} />
      </button>
    </div>
  );
};
