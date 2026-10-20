import React, { useState, useMemo, useCallback } from 'react';
import { CAMPUS_BUILDINGS } from './data/buildings';
import { CAMPUS_DESTINATIONS } from './data/destinations';
import { INITIAL_WALKING_GRAPH } from './data/walkingPaths';
import {
  Building,
  Destination,
  Coordinates,
  MapLayerType,
  NavigationResult,
} from './types/campus';
import { useGeolocation } from './hooks/useGeolocation';
import { calculateNavigationRoute } from './utils/routing';

import { MapView } from './components/MapView';
import { SearchBar } from './components/SearchBar';
import { DestinationSheet } from './components/DestinationSheet';
import { MapControls } from './components/MapControls';
import { NavigationRouteCard } from './components/NavigationRouteCard';
import { Footer } from './components/Footer';

import './styles/tokens.css';
import './styles/global.css';
import './styles/map.css';
import './styles/search.css';
import './styles/sheet.css';
import './styles/controls.css';
import './styles/footer.css';

// Verified STIST campus Main Gate coordinates for entry routing
const CAMPUS_MAIN_GATE: Coordinates = {
  lat: 8.596149,
  lng: 76.890553,
};

export const App: React.FC = () => {
  const [buildings] = useState<Building[]>(CAMPUS_BUILDINGS);
  const [destinations] = useState<Destination[]>(CAMPUS_DESTINATIONS);

  // Active selections
  const [selectedItem, setSelectedItem] = useState<Building | Destination | null>(null);
  const [activeLayer, setActiveLayer] = useState<MapLayerType>('satellite');
  const [navigationResult, setNavigationResult] = useState<NavigationResult | null>(null);

  // Map camera triggers
  const [mapCenterTrigger, setMapCenterTrigger] = useState(0);
  const [userCenterTrigger, setUserCenterTrigger] = useState(0);
  const [zoomInTrigger, setZoomInTrigger] = useState(0);
  const [zoomOutTrigger, setZoomOutTrigger] = useState(0);

  // Status Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  // Geolocation — user-initiated strictly
  const {
    locationState: userLocation,
    isLocating,
    requestCurrentPosition,
    startWatching,
  } = useGeolocation();

  // Find Parent Building and Child Destinations
  const selectedParentBuilding = useMemo(() => {
    if (!selectedItem) return undefined;
    if ('parentBuildingId' in selectedItem && selectedItem.parentBuildingId) {
      return buildings.find((b) => b.id === selectedItem.parentBuildingId);
    }
    return undefined;
  }, [selectedItem, buildings]);

  const selectedChildDestinations = useMemo(() => {
    if (!selectedItem) return [];
    if (!('parentBuildingId' in selectedItem)) {
      return destinations.filter((d) => d.parentBuildingId === selectedItem.id);
    }
    return [];
  }, [selectedItem, destinations]);

  // Recenter map to STIST campus
  const handleRecenter = useCallback(() => {
    setMapCenterTrigger((prev) => prev + 1);
  }, []);

  // Custom Zoom Handlers
  const handleZoomIn = useCallback(() => {
    setZoomInTrigger((prev) => prev + 1);
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomOutTrigger((prev) => prev + 1);
  }, []);

  // Locate User (Triggered on explicit user gesture)
  const handleLocateUser = useCallback(async () => {
    const coords = await requestCurrentPosition();
    if (coords) {
      setUserCenterTrigger((prev) => prev + 1);
      startWatching();
    } else if (userLocation.permissionStatus === 'denied') {
      showToast('Location permission denied. Please allow location access in your browser settings.');
    } else {
      showToast('Unable to determine location. Please ensure device GPS is enabled.');
    }
  }, [requestCurrentPosition, startWatching, userLocation.permissionStatus, showToast]);

  // Directions Workflow
  const handleStartNavigation = useCallback(
    async (target: Building | Destination) => {
      const parent =
        'parentBuildingId' in target && target.parentBuildingId
          ? buildings.find((b) => b.id === target.parentBuildingId)
          : undefined;

      // If user location is already available
      if (userLocation.coordinates) {
        const result = calculateNavigationRoute(
          userLocation.coordinates,
          target,
          parent,
          INITIAL_WALKING_GRAPH,
          userLocation.accuracy
        );
        setNavigationResult(result);
        return;
      }

      // If user location is not yet known, set locating state & trigger native permission prompt
      setNavigationResult({
        status: 'locating',
        path: [],
        pathNodeIds: [],
        totalDistanceMeters: 0,
        estimatedMinutes: 0,
        message: 'Determining your current location...',
        targetDestination: target,
        targetBuilding: parent,
      });

      const coords = await requestCurrentPosition();
      if (coords) {
        startWatching();
        const result = calculateNavigationRoute(
          coords,
          target,
          parent,
          INITIAL_WALKING_GRAPH,
          userLocation.accuracy
        );
        setNavigationResult(result);
      } else {
        const effectiveCoords =
          'coordinates' in target && target.coordinates
            ? target.coordinates
            : parent?.coordinates;

        const googleMapsUrl = effectiveCoords
          ? `https://www.google.com/maps/dir/?api=1&destination=${effectiveCoords.lat},${effectiveCoords.lng}&travelmode=walking`
          : undefined;

        setNavigationResult({
          status: 'permission_denied',
          path: [],
          pathNodeIds: [],
          totalDistanceMeters: 0,
          estimatedMinutes: 0,
          message: 'Location access was not granted.',
          targetDestination: target,
          targetBuilding: parent,
          googleMapsUrl,
        });
      }
    },
    [userLocation, buildings, requestCurrentPosition, startWatching]
  );

  // Start route from Campus Main Gate
  const handleStartFromMainGate = useCallback(() => {
    if (!navigationResult) return;
    const target = navigationResult.targetDestination;
    const parent =
      'parentBuildingId' in target && target.parentBuildingId
        ? buildings.find((b) => b.id === target.parentBuildingId)
        : undefined;

    const result = calculateNavigationRoute(
      CAMPUS_MAIN_GATE,
      target,
      parent,
      INITIAL_WALKING_GRAPH,
      null
    );
    setNavigationResult(result);
  }, [navigationResult, buildings]);

  // Retry route calculation
  const handleRetryRoute = useCallback(() => {
    if (navigationResult) {
      handleStartNavigation(navigationResult.targetDestination);
    }
  }, [navigationResult, handleStartNavigation]);

  // Layer switcher
  const handleSetLayer = useCallback((layer: MapLayerType) => {
    setActiveLayer(layer);
  }, []);

  // Selecting a new destination
  const handleSelectItem = useCallback(
    (item: Building | Destination) => {
      setSelectedItem(item);
      if (navigationResult) {
        handleStartNavigation(item);
      }
    },
    [navigationResult, handleStartNavigation]
  );

  return (
    <div className="app-container">
      {/* ─── Visually-hidden primary heading for crawlers & screen readers ─── */}
      <h1 className="sr-only">STIST Campus Map — St. Thomas Institute for Science and Technology, Thiruvananthapuram, Kerala</h1>

      {/* Status Toast Notification */}
      {toastMessage && (
        <div className="map-status-banner" role="alert">
          <span className="status-dot pending" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Interactive Campus Map View (Opens directly without loading screen or check-in gate) */}
      <MapView
        buildings={buildings}
        destinations={destinations}
        selectedItem={selectedItem}
        onSelectItem={handleSelectItem}
        userLocation={userLocation}
        navigationResult={navigationResult}
        activeLayer={activeLayer}
        mapCenterTrigger={mapCenterTrigger}
        userCenterTrigger={userCenterTrigger}
        zoomInTrigger={zoomInTrigger}
        zoomOutTrigger={zoomOutTrigger}
      />

      {/* Floating Search Bar (hidden while active directions card is displayed) */}
      {!navigationResult && (
        <div className="search-container">
          <SearchBar
            buildings={buildings}
            destinations={destinations}
            onSelectItem={handleSelectItem}
            selectedItem={selectedItem}
          />
        </div>
      )}

      {/* Active Walking Navigation HUD Card */}
      {navigationResult && (
        <NavigationRouteCard
          route={navigationResult}
          onCancel={() => setNavigationResult(null)}
          onRetry={handleRetryRoute}
          onStartFromMainGate={handleStartFromMainGate}
        />
      )}

      {/* Destination Details Sheet / Sidebar */}
      {selectedItem && !navigationResult && (
        <DestinationSheet
          item={selectedItem}
          parentBuilding={selectedParentBuilding}
          childDestinations={selectedChildDestinations}
          onClose={() => setSelectedItem(null)}
          onNavigate={(item) => handleStartNavigation(item)}
          onSelectChildDestination={handleSelectItem}
          onSelectParentBuilding={handleSelectItem}
        />
      )}

      {/* Precision Map Controls (Recenter, Zoom, GPS, Layer) */}
      <MapControls
        onRecenter={handleRecenter}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onLocateUser={handleLocateUser}
        isLocating={isLocating}
        isGpsWatching={userLocation.isWatching}
        activeLayer={activeLayer}
        onSetLayer={handleSetLayer}
      />

      {/* Medium-Thickness Developer Footer Bar */}
      <Footer isSheetOpen={!!selectedItem || !!navigationResult} />
    </div>
  );
};

export default App;
