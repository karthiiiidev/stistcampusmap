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

import './styles/tokens.css';
import './styles/global.css';
import './styles/map.css';
import './styles/search.css';
import './styles/sheet.css';
import './styles/controls.css';

// Verified campus Main Gate coordinates for campus entry routing
const CAMPUS_MAIN_GATE: Coordinates = {
  lat: 8.596149,
  lng: 76.890553,
};

export const App: React.FC = () => {
  const [buildings] = useState<Building[]>(CAMPUS_BUILDINGS);
  const [destinations] = useState<Destination[]>(CAMPUS_DESTINATIONS);

  // Active selections
  const [selectedItem, setSelectedItem] = useState<Building | Destination | null>(null);
  const [activeLayer, setActiveLayer] = useState<MapLayerType>('dark');
  const [navigationResult, setNavigationResult] = useState<NavigationResult | null>(null);

  // Map centering triggers
  const [mapCenterTrigger, setMapCenterTrigger] = useState(0);
  const [userCenterTrigger, setUserCenterTrigger] = useState(0);

  // Status Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  // Geolocation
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

  // Locate User (Triggered on native click)
  const handleLocateUser = useCallback(async () => {
    const coords = await requestCurrentPosition();
    if (coords) {
      setUserCenterTrigger((prev) => prev + 1);
      startWatching();
    } else if (userLocation.permissionStatus === 'denied') {
      showToast('Location access denied. Please enable location permissions.');
    } else {
      showToast('Unable to determine location. Please try again.');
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
        // Location failed or was denied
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

  // Layer toggle: Dark <-> Satellite
  const handleToggleLayer = useCallback(() => {
    setActiveLayer((prev) => (prev === 'dark' ? 'satellite' : 'dark'));
  }, []);

  // Selecting a new destination while route is open updates target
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
      {/* Toast Notification */}
      {toastMessage && (
        <div className="map-status-banner" role="alert">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Primary Map View */}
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

      {/* Active Navigation Route Card */}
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

      {/* Floating Map Controls */}
      <MapControls
        onRecenter={handleRecenter}
        onLocateUser={handleLocateUser}
        isLocating={isLocating}
        isGpsWatching={userLocation.isWatching}
        activeLayer={activeLayer}
        onToggleLayer={handleToggleLayer}
      />
    </div>
  );
};

export default App;
