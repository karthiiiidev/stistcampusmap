import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  Building,
  Destination,
  Coordinates,
  UserLocationState,
  WalkingNode,
  NavigationResult,
  MapLayerType,
} from '../types/campus';

interface MapViewProps {
  buildings: Building[];
  destinations: Destination[];
  selectedItem: Building | Destination | null;
  onSelectItem: (item: Building | Destination) => void;
  userLocation: UserLocationState;
  navigationResult: NavigationResult | null;
  activeLayer: MapLayerType;
  showGraphNodes: boolean;
  graphNodes: WalkingNode[];
  onSelectGraphNode?: (node: WalkingNode) => void;
}

// Initial STIST Campus reference center
const STIST_CENTER: Coordinates = {
  lat: 8.5937,
  lng: 76.8912,
};

// SVG Icon Helpers for Leaflet divIcons
function getCategoryIconSvg(category: string): string {
  switch (category) {
    case 'admin':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3l2-4h14l2 4M5 21V10.85M19 21V10.85M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/></svg>`;
    case 'department':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`;
    case 'facility':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;
    case 'sports':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20M2 12h20"/></svg>`;
    case 'amenity':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3"/></svg>`;
    case 'parking':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>`;
    case 'landmark':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
    case 'gate':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
    default:
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>`;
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
  showGraphNodes,
  graphNodes,
  onSelectGraphNode,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const graphLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [STIST_CENTER.lat, STIST_CENTER.lng],
      zoom: 17,
      minZoom: 15,
      maxZoom: 20,
      zoomControl: false,
      attributionControl: true,
    });

    mapInstanceRef.current = map;

    // Layer groups for markers, user, route, and nodes
    markersLayerRef.current = L.layerGroup().addTo(map);
    userMarkerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    graphLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Tile Layer based on activeLayer prop
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    let url = '';
    let attribution = '';
    let maxNativeZoom = 19;

    if (activeLayer === 'satellite') {
      url =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution =
        'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
    } else if (activeLayer === 'standard') {
      url = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    } else {
      // Default: CartoDB Dark Matter for sophisticated dark graphite look
      url =
        'https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png';
      attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';
      maxNativeZoom = 19;
    }

    tileLayerRef.current = L.tileLayer(url, {
      attribution,
      maxZoom: 20,
      maxNativeZoom,
    }).addTo(map);
  }, [activeLayer]);

  // Update Campus Markers (Buildings & Outdoor Destinations with verified coordinates)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // 1. Render Buildings
    buildings.forEach((building) => {
      if (!building.coordinates) return;

      const isSelected = selectedItem?.id === building.id;
      const iconSvg = getCategoryIconSvg(building.category);

      const customIcon = L.divIcon({
        className: 'campus-marker',
        html: `
          <div class="campus-marker-pin ${building.category} ${isSelected ? 'selected' : ''}" id="marker-${building.id}">
            <div class="campus-marker-icon">${iconSvg}</div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -36],
      });

      const marker = L.marker([building.coordinates.lat, building.coordinates.lng], {
        icon: customIcon,
        title: building.name,
      });

      marker.bindTooltip(building.name, {
        direction: 'top',
        className: 'campus-tooltip',
        offset: [0, -34],
      });

      marker.on('click', () => {
        onSelectItem(building);
      });

      markersGroup.addLayer(marker);
    });

    // 2. Render Outdoor Destinations
    destinations.forEach((dest) => {
      if (!dest.coordinates) return;

      const isSelected = selectedItem?.id === dest.id;
      const iconSvg = getCategoryIconSvg(dest.category);

      const customIcon = L.divIcon({
        className: 'campus-marker',
        html: `
          <div class="campus-marker-pin ${dest.category} ${isSelected ? 'selected' : ''}" id="marker-${dest.id}">
            <div class="campus-marker-icon">${iconSvg}</div>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -34],
      });

      const marker = L.marker([dest.coordinates.lat, dest.coordinates.lng], {
        icon: customIcon,
        title: dest.name,
      });

      marker.bindTooltip(dest.name, {
        direction: 'top',
        className: 'campus-tooltip',
        offset: [0, -32],
      });

      marker.on('click', () => {
        onSelectItem(dest);
      });

      markersGroup.addLayer(marker);
    });
  }, [buildings, destinations, selectedItem, onSelectItem]);

  // Center or Fly to Selected Item
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedItem) return;

    let targetCoords: Coordinates | null = null;

    if (selectedItem.coordinates) {
      targetCoords = selectedItem.coordinates;
    } else if (
      'parentBuildingId' in selectedItem &&
      selectedItem.parentBuildingId
    ) {
      const parent = buildings.find((b) => b.id === selectedItem.parentBuildingId);
      if (parent?.coordinates) {
        targetCoords = parent.coordinates;
      }
    }

    if (targetCoords) {
      map.flyTo([targetCoords.lat, targetCoords.lng], 18, {
        duration: 0.8,
        easeLinearity: 0.25,
      });
    }
  }, [selectedItem, buildings]);

  // Update Live GPS User Location Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    const userGroup = userMarkerRef.current;
    if (!map || !userGroup) return;

    userGroup.clearLayers();

    if (userLocation.coordinates) {
      const { lat, lng } = userLocation.coordinates;

      // Accuracy circle if accuracy is reported
      if (userLocation.accuracy && userLocation.accuracy < 200) {
        const accuracyCircle = L.circle([lat, lng], {
          radius: userLocation.accuracy,
          color: '#38bdf8',
          fillColor: '#38bdf8',
          fillOpacity: 0.12,
          weight: 1,
        });
        userGroup.addLayer(accuracyCircle);
      }

      // User pulsing dot marker
      const userDotIcon = L.divIcon({
        className: 'user-location-marker',
        html: `
          <div class="user-location-pulse"></div>
          <div class="user-location-dot"></div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([lat, lng], {
        icon: userDotIcon,
        zIndexOffset: 1200,
      });

      marker.bindTooltip('Your Live Location', {
        direction: 'top',
        className: 'campus-tooltip',
        offset: [0, -14],
      });

      userGroup.addLayer(marker);
    }
  }, [userLocation]);

  // Update Navigation Route Polyline
  useEffect(() => {
    const map = mapInstanceRef.current;
    const routeGroup = routeLayerRef.current;
    if (!map || !routeGroup) return;

    routeGroup.clearLayers();

    if (
      navigationResult &&
      navigationResult.status === 'ready' &&
      navigationResult.path.length > 1
    ) {
      const latLngs = navigationResult.path.map((c) => [c.lat, c.lng] as [number, number]);

      // Outer glow line
      const glowLine = L.polyline(latLngs, {
        color: '#7c5cfc',
        weight: 8,
        opacity: 0.4,
        lineCap: 'round',
        lineJoin: 'round',
      });

      // Main crisp line
      const mainLine = L.polyline(latLngs, {
        color: '#a78bfa',
        weight: 4,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
        dashArray: '8, 8',
      });

      routeGroup.addLayer(glowLine);
      routeGroup.addLayer(mainLine);

      // Fit map bounds to encompass the entire route
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, {
        padding: [60, 60],
        maxZoom: 19,
      });
    }
  }, [navigationResult]);

  // Update Pedestrian Graph Nodes Layer (for Inspector)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const graphGroup = graphLayerRef.current;
    if (!map || !graphGroup) return;

    graphGroup.clearLayers();

    if (showGraphNodes && graphNodes.length > 0) {
      graphNodes.forEach((node) => {
        const nodeIcon = L.divIcon({
          className: 'graph-node-container',
          html: `<div class="graph-node-marker">${node.id}</div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const marker = L.marker([node.lat, node.lng], {
          icon: nodeIcon,
          zIndexOffset: 800,
        });

        marker.bindTooltip(`Node ${node.id}: ${node.description || 'Waypoint'}`, {
          direction: 'top',
          className: 'campus-tooltip',
          offset: [0, -10],
        });

        if (onSelectGraphNode) {
          marker.on('click', () => onSelectGraphNode(node));
        }

        graphGroup.addLayer(marker);
      });
    }
  }, [showGraphNodes, graphNodes, onSelectGraphNode]);

  return (
    <div className="map-wrapper">
      <div id="map-view" ref={mapContainerRef} />
    </div>
  );
};
