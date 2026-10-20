import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import {
  Building,
  Destination,
  Coordinates,
  UserLocationState,
  NavigationResult,
  MapLayerType,
} from '../types/campus';
import { getCartoDarkTileUrl, CARTO_DARK_MAX_NATIVE_ZOOM } from '../config/map';
import {
  STIST_CAMPUS_CENTER,
  STIST_MAP_BOUNDS,
} from '../data/campusBoundary';

interface MapViewProps {
  buildings: Building[];
  destinations: Destination[];
  selectedItem: Building | Destination | null;
  onSelectItem: (item: Building | Destination) => void;
  userLocation: UserLocationState;
  navigationResult: NavigationResult | null;
  activeLayer: MapLayerType;
  mapCenterTrigger?: number;
  userCenterTrigger?: number;
  zoomInTrigger?: number;
  zoomOutTrigger?: number;
}

const TRANSPARENT_TILE =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function getCategoryIconSvg(category: string): string {
  switch (category) {
    case 'gate':
      return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M4 11h16M12 3v18"/></svg>`;
    case 'sports':
      return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14M14.83 9.17l-5.66 5.66M14.83 14.83l-5.66-5.66"/></svg>`;
    case 'amenity':
      return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3"/></svg>`;
    case 'landmark':
      return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    case 'parking':
      return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>`;
    case 'student_spot':
      return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
    default:
      return `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="12" cy="12" r="9"/></svg>`;
  }
}

export const MapView: React.FC<MapViewProps> = ({
  buildings,
  destinations,
  selectedItem,
  onSelectItem,
  userLocation,
  navigationResult,
  activeLayer,
  mapCenterTrigger,
  userCenterTrigger,
  zoomInTrigger,
  zoomOutTrigger,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [tileErrorNotice, setTileErrorNotice] = useState<string | null>(null);
  const [zoomLevelClass, setZoomLevelClass] = useState<string>('zoom-medium');

  // ── Initialize Map with Campus Bounds ──────────────────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const campusBounds = L.latLngBounds(
      [STIST_MAP_BOUNDS.southWest.lat, STIST_MAP_BOUNDS.southWest.lng],
      [STIST_MAP_BOUNDS.northEast.lat, STIST_MAP_BOUNDS.northEast.lng]
    );

    const map = L.map(mapContainerRef.current, {
      center: [STIST_CAMPUS_CENTER.lat, STIST_CAMPUS_CENTER.lng],
      zoom: 17.5,
      minZoom: 16,
      maxZoom: 19,
      maxBounds: campusBounds,
      maxBoundsViscosity: 1.0,
      zoomControl: false,
      attributionControl: true,
    });

    mapInstanceRef.current = map;

    // Layer groups (NO campus border, NO shaded mask)
    markersLayerRef.current = L.layerGroup().addTo(map);
    userMarkerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);

    setMapReady(true);

    const handleResize = () => {
      map.invalidateSize();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      map.remove();
      mapInstanceRef.current = null;
      setMapReady(false);
    };
  }, []);

  // ── Track Zoom Level for Zoom-Dependent Labeling ──────────────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return;

    const evaluateZoomClass = () => {
      const z = map.getZoom();
      if (z < 17.2) {
        setZoomLevelClass('zoom-overview');
      } else if (z < 18.0) {
        setZoomLevelClass('zoom-medium');
      } else {
        setZoomLevelClass('zoom-detailed');
      }
    };

    evaluateZoomClass();
    map.on('zoomend', evaluateZoomClass);
    map.on('zoom', evaluateZoomClass);

    return () => {
      map.off('zoomend', evaluateZoomClass);
      map.off('zoom', evaluateZoomClass);
    };
  }, [mapReady]);

  // ── Recenter on STIST Campus ──────────────────────────────────────────────────
  useEffect(() => {
    if (mapCenterTrigger && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(
        [STIST_CAMPUS_CENTER.lat, STIST_CAMPUS_CENTER.lng],
        17.5,
        { duration: 0.6 }
      );
    }
  }, [mapCenterTrigger]);

  // ── Recenter on User Location ─────────────────────────────────────────────────
  useEffect(() => {
    if (userCenterTrigger && userLocation.coordinates && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(
        [userLocation.coordinates.lat, userLocation.coordinates.lng],
        18,
        { duration: 0.6 }
      );
    }
  }, [userCenterTrigger, userLocation.coordinates]);

  // ── Zoom In / Zoom Out Triggers ───────────────────────────────────────────────
  useEffect(() => {
    if (zoomInTrigger && mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  }, [zoomInTrigger]);

  useEffect(() => {
    if (zoomOutTrigger && mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  }, [zoomOutTrigger]);

  // ── Tile Layer Configuration ─────────────────────────────────────────────────
  const initTileLayer = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    setTileErrorNotice(null);

    let url = '';
    let attribution = '';
    let maxNativeZoom = 18;

    if (activeLayer === 'satellite') {
      url =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution =
        'Tiles &copy; Esri &mdash; Source: Esri, Vantor, Earthstar Geographics';
      maxNativeZoom = 19;
    } else {
      url = getCartoDarkTileUrl();
      attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';
      maxNativeZoom = CARTO_DARK_MAX_NATIVE_ZOOM;
    }

    const layer = L.tileLayer(url, {
      attribution,
      maxZoom: 19,
      maxNativeZoom,
      errorTileUrl: TRANSPARENT_TILE,
    });

    let failedTileCount = 0;
    layer.on('tileerror', () => {
      failedTileCount += 1;
      if (failedTileCount >= 6) {
        setTileErrorNotice(
          'Map tiles taking longer to load. Check your network connection.'
        );
      }
    });

    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [activeLayer, mapReady]);

  useEffect(() => {
    initTileLayer();
  }, [initTileLayer]);

  // ── Render Destination Markers with karthiiii.dev Theme & Zoom Labels ─────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // 1. Campus Buildings
    buildings.forEach((building) => {
      if (!building.coordinates) return;
      const isSelected = selectedItem?.id === building.id;
      const displayName = building.shortName || building.name;

      const icon = L.divIcon({
        className: 'campus-marker-wrapper',
        html: `
          <div class="carto-marker-wrapper ${isSelected ? 'selected' : ''}" id="marker-${building.id}">
            <div class="carto-marker-pin building" title="${building.name}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="2" width="16" height="20" rx="2" ry="2"/>
                <path d="M9 22v-4h6v4"/>
                <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/>
              </svg>
            </div>
            <div class="carto-marker-label ${isSelected ? 'label-selected' : ''} label-major">
              <span class="carto-label-text">${displayName}</span>
            </div>
          </div>`,
        iconSize: [140, 60],
        iconAnchor: [70, 32],
      });

      const marker = L.marker([building.coordinates.lat, building.coordinates.lng], {
        icon,
        zIndexOffset: isSelected ? 1200 : 300,
      });

      marker.on('click', () => onSelectItem(building));
      markersGroup.addLayer(marker);
    });

    // Major landmarks visible at medium zoom
    const MAJOR_OUTDOOR_IDS = new Set([
      'main-gate',
      'campus-canteen',
      'college-ground',
      'main-pond',
    ]);

    // 2. Verified Outdoor Destinations (including Swing and Bench)
    destinations.forEach((dest) => {
      if (!dest.coordinates) return;
      const isSelected = selectedItem?.id === dest.id;
      const isMajor = MAJOR_OUTDOOR_IDS.has(dest.id);
      const categoryIcon = getCategoryIconSvg(dest.category);

      const icon = L.divIcon({
        className: 'campus-marker-wrapper',
        html: `
          <div class="carto-marker-wrapper ${isSelected ? 'selected' : ''}" id="marker-${dest.id}">
            <div class="carto-marker-pin outdoor ${dest.category}" title="${dest.name}">
              ${categoryIcon}
            </div>
            <div class="carto-marker-label ${isSelected ? 'label-selected' : ''} ${isMajor ? 'label-major' : 'label-detail'}">
              <span class="carto-label-text">${dest.name}</span>
            </div>
          </div>`,
        iconSize: [140, 56],
        iconAnchor: [70, 26],
      });

      const marker = L.marker([dest.coordinates.lat, dest.coordinates.lng], {
        icon,
        zIndexOffset: isSelected ? 1200 : 200,
      });

      marker.on('click', () => onSelectItem(dest));
      markersGroup.addLayer(marker);
    });
  }, [buildings, destinations, selectedItem, onSelectItem]);

  // ── Fly to Selected Destination ──────────────────────────────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedItem) return;

    let targetCoords: Coordinates | null = null;

    if (selectedItem.coordinates) {
      targetCoords = selectedItem.coordinates;
    } else if ('parentBuildingId' in selectedItem && selectedItem.parentBuildingId) {
      const parent = buildings.find((b) => b.id === selectedItem.parentBuildingId);
      if (parent?.coordinates) targetCoords = parent.coordinates;
    }

    if (targetCoords) {
      map.flyTo([targetCoords.lat, targetCoords.lng], 18, {
        duration: 0.6,
        easeLinearity: 0.25,
      });
    }
  }, [selectedItem, buildings]);

  // ── User Location Marker (karthiiii.dev Brand Orange-Red) ─────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    const userGroup = userMarkerRef.current;
    if (!map || !userGroup) return;

    userGroup.clearLayers();

    if (userLocation.coordinates) {
      const { lat, lng } = userLocation.coordinates;

      if (userLocation.accuracy && userLocation.accuracy < 180) {
        userGroup.addLayer(
          L.circle([lat, lng], {
            radius: userLocation.accuracy,
            color: '#FF4A1F',
            fillColor: '#FF4A1F',
            fillOpacity: 0.08,
            weight: 1,
          })
        );
      }

      const userDotIcon = L.divIcon({
        className: 'user-location-marker',
        html: `<div class="user-location-pulse"></div><div class="user-location-dot"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      const marker = L.marker([lat, lng], { icon: userDotIcon, zIndexOffset: 1200 });
      userGroup.addLayer(marker);
    }
  }, [userLocation]);

  // ── Walking Route Polyline (karthiiii.dev Brand Orange-Red) ───────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    const routeGroup = routeLayerRef.current;
    if (!map || !routeGroup) return;

    routeGroup.clearLayers();

    if (
      navigationResult?.status === 'ready' &&
      navigationResult.path.length > 1
    ) {
      const latLngs = navigationResult.path.map(
        (c) => [c.lat, c.lng] as [number, number]
      );

      // Deep near-black casing for separation from map
      routeGroup.addLayer(
        L.polyline(latLngs, {
          color: '#111111',
          weight: 6.5,
          opacity: 0.88,
          lineCap: 'round',
          lineJoin: 'round',
        })
      );

      // Vivid karthiiii.dev Brand Orange-Red route line
      routeGroup.addLayer(
        L.polyline(latLngs, {
          color: '#FF4A1F',
          weight: 3.5,
          opacity: 1.0,
          lineCap: 'round',
          lineJoin: 'round',
        })
      );

      map.fitBounds(L.latLngBounds(latLngs), {
        padding: [70, 70],
        maxZoom: 18,
      });
    }
  }, [navigationResult]);

  return (
    <main
      className={`map-wrapper ${zoomLevelClass}`}
      aria-label="Campus interactive map"
      id="campus-map-wrapper"
    >
      {tileErrorNotice && (
        <div className="map-status-banner" role="status">
          <span className="status-dot pending" />
          <span>{tileErrorNotice}</span>
          <button
            type="button"
            onClick={initTileLayer}
            style={{
              marginLeft: '6px',
              textDecoration: 'underline',
              color: 'var(--color-brand-primary)',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      )}
      <div id="map-view" ref={mapContainerRef} />
    </main>
  );
};
