import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  Crosshair,
  Layers,
  Network,
  Image as ImageIcon,
  Check,
} from 'lucide-react';
import { MapLayerType } from '../types/campus';

interface MapControlsProps {
  onRecenter: () => void;
  onToggleGps: () => void;
  isGpsWatching: boolean;
  activeLayer: MapLayerType;
  onChangeLayer: (layer: MapLayerType) => void;
  onOpenGraphInspector: () => void;
  onOpenReferenceBoard: () => void;
}

export const MapControls: React.FC<MapControlsProps> = ({
  onRecenter,
  onToggleGps,
  isGpsWatching,
  activeLayer,
  onChangeLayer,
  onOpenGraphInspector,
  onOpenReferenceBoard,
}) => {
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const layerMenuRef = useRef<HTMLDivElement>(null);

  // Close layer menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        layerMenuRef.current &&
        !layerMenuRef.current.contains(e.target as Node)
      ) {
        setShowLayerMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

      {/* Live GPS Tracker */}
      <button
        type="button"
        className={`map-control-btn ${isGpsWatching ? 'active gps-watching' : ''}`}
        onClick={onToggleGps}
        title={isGpsWatching ? 'Live GPS Active' : 'Enable Live GPS Tracking'}
        aria-label="Toggle live browser GPS tracking"
        id="btn-toggle-gps"
      >
        <Crosshair size={20} />
      </button>

      {/* Layer Picker Toggle */}
      <div style={{ position: 'relative' }} ref={layerMenuRef}>
        <button
          type="button"
          className={`map-control-btn ${showLayerMenu ? 'active' : ''}`}
          onClick={() => setShowLayerMenu((prev) => !prev)}
          title="Change Map Style"
          aria-label="Select map layer style"
          id="btn-map-layers"
          aria-expanded={showLayerMenu}
        >
          <Layers size={20} />
        </button>

        {showLayerMenu && (
          <div className="layer-picker-menu" role="menu">
            <button
              type="button"
              className={`layer-picker-item ${activeLayer === 'dark' ? 'active' : ''}`}
              onClick={() => {
                onChangeLayer('dark');
                setShowLayerMenu(false);
              }}
              role="menuitem"
              id="layer-btn-dark"
            >
              {activeLayer === 'dark' && <Check size={14} />}
              <span>Dark Graphite</span>
            </button>
            <button
              type="button"
              className={`layer-picker-item ${activeLayer === 'satellite' ? 'active' : ''}`}
              onClick={() => {
                onChangeLayer('satellite');
                setShowLayerMenu(false);
              }}
              role="menuitem"
              id="layer-btn-satellite"
            >
              {activeLayer === 'satellite' && <Check size={14} />}
              <span>Satellite Imagery</span>
            </button>
            <button
              type="button"
              className={`layer-picker-item ${activeLayer === 'standard' ? 'active' : ''}`}
              onClick={() => {
                onChangeLayer('standard');
                setShowLayerMenu(false);
              }}
              role="menuitem"
              id="layer-btn-osm"
            >
              {activeLayer === 'standard' && <Check size={14} />}
              <span>OpenStreetMap</span>
            </button>
          </div>
        )}
      </div>

      {/* Pedestrian Graph Inspector */}
      <button
        type="button"
        className="map-control-btn"
        onClick={onOpenGraphInspector}
        title="Pedestrian Graph & Nodes Inspector"
        aria-label="Inspect walking route graph and survey status"
        id="btn-graph-inspector"
      >
        <Network size={20} />
      </button>

      {/* Reference Campus Board */}
      <button
        type="button"
        className="map-control-btn"
        onClick={onOpenReferenceBoard}
        title="View Reference Campus Board Illustration"
        aria-label="View reference campus board illustration"
        id="btn-reference-board"
      >
        <ImageIcon size={20} />
      </button>
    </div>
  );
};
