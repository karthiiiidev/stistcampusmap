import React, { useEffect, useRef } from 'react';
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
}

const STIST_CENTER: Coordinates = {
  lat: 8.5937,
  lng: 76.8912,
};

/**
 * Transparent 1×1 GIF used as errorTileUrl.
 * Replaces Leaflet's Θ placeholder div on any tile load failure,
 * so individual tile errors don't clutter the map canvas.
 */
const TRANSPARENT_TILE =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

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
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef  = useRef<L.Map | null>(null);
  const tileLayerRef    = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef   = useRef<L.LayerGroup | null>(null);
  const routeLayerRef   = useRef<L.LayerGroup | null>(null);

  // Signals when the Leaflet map instance is fully initialised
  const [mapReady, setMapReady] = React.useState(false);

  // ── Initialize Map ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center:           [STIST_CENTER.lat, STIST_CENTER.lng],
      zoom:             17,
      minZoom:          15,
      // maxZoom 19 — matches Esri's confirmed imagery boundary.
      // CARTO tiles are capped at native z18; Leaflet upscales to z19.
      maxZoom:          19,
      zoomControl:      false,
      attributionControl: true,
    });

    mapInstanceRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);
    userMarkerRef.current   = L.layerGroup().addTo(map);
    routeLayerRef.current   = L.layerGroup().addTo(map);

    setMapReady(true);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      setMapReady(false);
    };
  }, []);

  // ── Recenter on campus ──────────────────────────────────────────────────────
  useEffect(() => {
    if (mapCenterTrigger && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([STIST_CENTER.lat, STIST_CENTER.lng], 17, {
        duration: 0.8,
      });
    }
  }, [mapCenterTrigger]);

  // ── Recenter on user location ───────────────────────────────────────────────
  useEffect(() => {
    if (userCenterTrigger && userLocation.coordinates && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(
        [userLocation.coordinates.lat, userLocation.coordinates.lng],
        18,
        { duration: 0.8 }
      );
    }
  }, [userCenterTrigger, userLocation.coordinates]);

  // ── Tile Layer ───────────────────────────────────────────────────────────────
  // Fires when map is ready, and again whenever activeLayer changes.
  // Each provider has its own verified maxNativeZoom from direct tile probing.
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return;

    // Remove old layer cleanly before adding a new one
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    let url            = '';
    let attribution    = '';
    let maxNativeZoom  = 18;

    if (activeLayer === 'satellite') {
      // ── Esri World Imagery ─────────────────────────────────────────────────
      // No API key required. Probe results for STIST (8.5937°N 76.8912°E):
      //   z18 tile = 16,561 bytes ✅  z19 tile = 14,162 bytes ✅
      //   z20 tile =  2,521 bytes ❌  ("Map data not yet available" placeholder)
      // maxNativeZoom: 19 — Esri has real imagery up to z19 for this area.
      // Map maxZoom is 19 so Leaflet never requests z20 tiles.
      url =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution =
        'Tiles &copy; Esri &mdash; Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community';
      maxNativeZoom = 19;

    } else {
      // ── CARTO Dark Matter (rastertiles + API key) ──────────────────────────
      // Probe results for STIST (8.5937°N 76.8912°E):
      //   z17 tile =  6,791 bytes ✅  (real dark tiles)
      //   z18 tile =  7,650 bytes ✅  (real dark tiles)
      //   z19 tile = HTTP 403 ❌      (key does not have z19 entitlement)
      //   Without key → 2,513 bytes  ("API KEY REQUIRED" watermark placeholder)
      //
      // maxNativeZoom: 18 — Leaflet upscales z18 dark tiles when user is at z19.
      // URL uses ?key=RAW_KEY (no encodeURIComponent — encoding breaks CARTO auth).
      url = getCartoDarkTileUrl();
      attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors ' +
        '&copy; <a href="https://carto.com/attributions">CARTO</a>';
      maxNativeZoom = CARTO_DARK_MAX_NATIVE_ZOOM; // 18
    }

    tileLayerRef.current = L.tileLayer(url, {
      attribution,
      maxZoom:       19,
      maxNativeZoom,
      // Replace Leaflet's Θ placeholder with a transparent pixel on tile error
      errorTileUrl:  TRANSPARENT_TILE,
    }).addTo(map);

  }, [activeLayer, mapReady]);

  // ── Render Destination Markers ───────────────────────────────────────────────
  useEffect(() => {
    const map          = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // 1. Buildings
    buildings.forEach((building) => {
      if (!building.coordinates) return;
      const isSelected = selectedItem?.id === building.id;

      const icon = L.divIcon({
        className: 'campus-pin-container',
        html: `
          <div class="campus-pin ${isSelected ? 'selected' : ''}" id="marker-${building.id}">
            <div class="campus-pin-inner">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 21h18M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3l2-4h14l2 4M5 21V10.85M19 21V10.85M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/>
              </svg>
            </div>
          </div>`,
        iconSize:   [32, 32],
        iconAnchor: [16, 32],
      });

      const marker = L.marker([building.coordinates.lat, building.coordinates.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : 200,
      });

      marker.bindTooltip(building.name, {
        direction:  'top',
        className:  'campus-tooltip',
        offset:     [0, -32],
      });

      marker.on('click', () => onSelectItem(building));
      markersGroup.addLayer(marker);
    });

    // 2. Outdoor Destinations
    destinations.forEach((dest) => {
      if (!dest.coordinates) return;
      const isSelected = selectedItem?.id === dest.id;

      const icon = L.divIcon({
        className: 'campus-pin-container',
        html: `
          <div class="campus-pin outdoor ${isSelected ? 'selected' : ''}" id="marker-${dest.id}">
            <div class="campus-pin-inner">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 2a14.5 14.5 0 0 0 0 20M2 12h20"/>
              </svg>
            </div>
          </div>`,
        iconSize:   [28, 28],
        iconAnchor: [14, 28],
      });

      const marker = L.marker([dest.coordinates.lat, dest.coordinates.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : 150,
      });

      marker.bindTooltip(dest.name, {
        direction: 'top',
        className: 'campus-tooltip',
        offset:    [0, -28],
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
      // Cap flyTo zoom at 18 — confirmed safe for both providers
      map.flyTo([targetCoords.lat, targetCoords.lng], 18, {
        duration:     0.7,
        easeLinearity: 0.25,
      });
    }
  }, [selectedItem, buildings]);

  // ── User Location Marker ─────────────────────────────────────────────────────
  useEffect(() => {
    const map       = mapInstanceRef.current;
    const userGroup = userMarkerRef.current;
    if (!map || !userGroup) return;

    userGroup.clearLayers();

    if (userLocation.coordinates) {
      const { lat, lng } = userLocation.coordinates;

      if (userLocation.accuracy && userLocation.accuracy < 180) {
        userGroup.addLayer(
          L.circle([lat, lng], {
            radius:      userLocation.accuracy,
            color:       '#38bdf8',
            fillColor:   '#38bdf8',
            fillOpacity: 0.08,
            weight:      1,
          })
        );
      }

      const userDotIcon = L.divIcon({
        className:  'user-location-marker',
        html:       `<div class="user-location-pulse"></div><div class="user-location-dot"></div>`,
        iconSize:   [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([lat, lng], { icon: userDotIcon, zIndexOffset: 1200 });
      marker.bindTooltip('Your Location', {
        direction: 'top',
        className: 'campus-tooltip',
        offset:    [0, -12],
      });
      userGroup.addLayer(marker);
    }
  }, [userLocation]);

  // ── Route Polyline ───────────────────────────────────────────────────────────
  useEffect(() => {
    const map        = mapInstanceRef.current;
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

      routeGroup.addLayer(
        L.polyline(latLngs, {
          color: '#6d28d9', weight: 7, opacity: 0.5,
          lineCap: 'round', lineJoin: 'round',
        })
      );
      routeGroup.addLayer(
        L.polyline(latLngs, {
          color: '#a78bfa', weight: 4, opacity: 0.95,
          lineCap: 'round', lineJoin: 'round',
        })
      );

      map.fitBounds(L.latLngBounds(latLngs), {
        padding: [80, 80],
        maxZoom: 18,
      });
    }
  }, [navigationResult]);

  return (
    <div className="map-wrapper">
      <div id="map-view" ref={mapContainerRef} />
    </div>
  );
};
