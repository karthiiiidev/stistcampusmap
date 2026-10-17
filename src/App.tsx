import React, { useState, useMemo, useCallback } from 'react';
import { CAMPUS_BUILDINGS } from './data/buildings';
import { CAMPUS_DESTINATIONS } from './data/destinations';
import {
  CAMPUS_WALKING_NODES,
  INITIAL_WALKING_GRAPH,
  getSurveyDemoEdges,
} from './data/walkingPaths';
import {
  Building,
  Destination,
  Coordinates,
  MapLayerType,
  NavigationResult,
  WalkingGraph,
  WalkingNode,
} from './types/campus';
import { useGeolocation } from './hooks/useGeolocation';
import { calculateNavigationRoute } from './utils/routing';

import { MapView } from './components/MapView';
import { SearchBar } from './components/SearchBar';
import { CategoryFilter, CategoryFilterType } from './components/CategoryFilter';
import { DestinationSheet } from './components/DestinationSheet';
import { MapControls } from './components/MapControls';
import { NavigationRouteCard } from './components/NavigationRouteCard';
import { ReferenceBoardModal } from './components/ReferenceBoardModal';
import { GraphInspectorModal } from './components/GraphInspectorModal';

import './styles/tokens.css';
import './styles/global.css';
import './styles/map.css';
import './styles/search.css';
import './styles/sheet.css';
import './styles/controls.css';
import './styles/modal.css';

// Fallback test origin: Campus Main Gate (verified coordinates)
const MAIN_GATE_COORDS: Coordinates = {
  lat: 8.596149,
  lng: 76.890553,
};

export const App: React.FC = () => {
  // Master Campus Data
  const [buildings] = useState<Building[]>(CAMPUS_BUILDINGS);
  const [destinations] = useState<Destination[]>(CAMPUS_DESTINATIONS);

  // Active UI Selections
  const [selectedItem, setSelectedItem] = useState<Building | Destination | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryFilterType>('all');
  const [activeLayer, setActiveLayer] = useState<MapLayerType>('dark');

  // Walking Graph & Inspector State
  const [isSurveyDemoEnabled, setIsSurveyDemoEnabled] = useState(false);
  const [showGraphNodes, setShowGraphNodes] = useState(false);
  const [isGraphInspectorOpen, setIsGraphInspectorOpen] = useState(false);
  const [isReferenceBoardOpen, setIsReferenceBoardOpen] = useState(false);

  // Route & Origin State
  const [navigationResult, setNavigationResult] = useState<NavigationResult | null>(null);
  const [simulatedOrigin, setSimulatedOrigin] = useState(false);

  // Status Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4000);
  }, []);

  // Live Browser Geolocation Hook
  const { locationState: userLocation, startWatching, stopWatching } = useGeolocation();

  // Dynamic Walking Graph: Strict unverified by default; or verified arterial sample when toggled in Inspector
  const walkingGraph: WalkingGraph = useMemo(() => {
    if (isSurveyDemoEnabled) {
      return {
        nodes: CAMPUS_WALKING_NODES,
        edges: getSurveyDemoEdges(),
        isFullySurveyed: true,
        surveyNotice: 'Surveyed arterial walkway connections active.',
      };
    }
    return INITIAL_WALKING_GRAPH;
  }, [isSurveyDemoEnabled]);

  // Filtered Buildings & Destinations for Map Display
  const filteredBuildings = useMemo(() => {
    if (activeCategory === 'all') return buildings;
    if (activeCategory === 'buildings') return buildings;
    if (activeCategory === 'departments')
      return buildings.filter((b) => b.category === 'department');
    if (activeCategory === 'admin')
      return buildings.filter((b) => b.category === 'admin');
    if (activeCategory === 'awaiting')
      return buildings.filter((b) => b.verificationStatus === 'awaiting_coordinates');
    return [];
  }, [buildings, activeCategory]);

  const filteredDestinations = useMemo(() => {
    if (activeCategory === 'all') return destinations;
    if (activeCategory === 'departments')
      return destinations.filter((d) => d.category === 'department' || d.category === 'lab');
    if (activeCategory === 'admin')
      return destinations.filter((d) => d.category === 'admin');
    if (activeCategory === 'amenities')
      return destinations.filter((d) => d.category === 'amenity');
    if (activeCategory === 'sports')
      return destinations.filter((d) => d.category === 'sports');
    if (activeCategory === 'parking')
      return destinations.filter((d) => d.category === 'parking');
    if (activeCategory === 'awaiting')
      return destinations.filter((d) => d.verificationStatus === 'awaiting_coordinates');
    return [];
  }, [destinations, activeCategory]);

  // Identify Parent Building and Children for selected item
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
      // It is a building: find all children
      return destinations.filter((d) => d.parentBuildingId === selectedItem.id);
    }
    return [];
  }, [selectedItem, destinations]);

  // Calculate Navigation Route
  const handleStartNavigation = useCallback(
    (target: Building | Destination) => {
      // Determine origin coordinates
      let startCoords: Coordinates = MAIN_GATE_COORDS;
      let isSimulated = true;

      if (userLocation.coordinates && !simulatedOrigin) {
        startCoords = userLocation.coordinates;
        isSimulated = false;
      }

      const parent =
        'parentBuildingId' in target && target.parentBuildingId
          ? buildings.find((b) => b.id === target.parentBuildingId)
          : undefined;

      const result = calculateNavigationRoute(
        startCoords,
        target,
        parent,
        walkingGraph,
        userLocation.accuracy,
        isSimulated
      );

      setNavigationResult(result);

      if (result.status === 'unverified_network') {
        showToast('Walking graph connections awaiting surveyor validation.');
      } else if (result.status === 'ready') {
        showToast(`Route calculated (${result.totalDistanceMeters} m walk).`);
      }
    },
    [userLocation, simulatedOrigin, buildings, walkingGraph, showToast]
  );

  // Toggle Live GPS Watcher
  const handleToggleGps = useCallback(() => {
    if (userLocation.isWatching) {
      stopWatching();
      showToast('Live GPS tracking paused.');
    } else {
      startWatching();
      showToast('Acquiring high-accuracy GPS satellite fix...');
    }
  }, [userLocation.isWatching, startWatching, stopWatching, showToast]);

  // Recenter to Campus
  const handleRecenter = useCallback(() => {
    setSelectedItem(null);
    showToast('Campus view recentered.');
  }, [showToast]);

  // Toggle Simulated Origin in Navigation Card
  const handleToggleSimulatedStart = useCallback(() => {
    const nextSimulated = !simulatedOrigin;
    setSimulatedOrigin(nextSimulated);

    if (navigationResult) {
      let startCoords: Coordinates = MAIN_GATE_COORDS;
      let isSim = true;

      if (!nextSimulated && userLocation.coordinates) {
        startCoords = userLocation.coordinates;
        isSim = false;
      }

      const target = navigationResult.targetDestination;
      const parentId = 'parentBuildingId' in target ? target.parentBuildingId : null;
      const parent = parentId ? buildings.find((b) => b.id === parentId) : undefined;

      const updatedResult = calculateNavigationRoute(
        startCoords,
        navigationResult.targetDestination,
        parent,
        walkingGraph,
        userLocation.accuracy,
        isSim
      );
      setNavigationResult(updatedResult);
    }
  }, [simulatedOrigin, navigationResult, userLocation, buildings, walkingGraph]);

  return (
    <div className="app-container">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="map-status-banner" role="alert">
          <div className="status-dot verified" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Interactive Map */}
      <MapView
        buildings={filteredBuildings}
        destinations={filteredDestinations}
        selectedItem={selectedItem}
        onSelectItem={(item) => setSelectedItem(item)}
        userLocation={userLocation}
        navigationResult={navigationResult}
        activeLayer={activeLayer}
        showGraphNodes={showGraphNodes}
        graphNodes={CAMPUS_WALKING_NODES}
      />

      {/* Top Search & Category Filters (Hidden when route card is active) */}
      {!navigationResult && (
        <div className="search-container">
          <SearchBar
            buildings={buildings}
            destinations={destinations}
            onSelectItem={(item) => setSelectedItem(item)}
            selectedItem={selectedItem}
          />

          <CategoryFilter
            activeCategory={activeCategory}
            onSelectCategory={(cat) => setActiveCategory(cat)}
          />
        </div>
      )}

      {/* Active Navigation Route Card */}
      {navigationResult && (
        <NavigationRouteCard
          route={navigationResult}
          onCancel={() => setNavigationResult(null)}
          onToggleSimulatedStart={handleToggleSimulatedStart}
          onOpenGraphInspector={() => setIsGraphInspectorOpen(true)}
        />
      )}

      {/* Destination / Building Details Bottom Sheet / Sidebar */}
      {selectedItem && !navigationResult && (
        <DestinationSheet
          item={selectedItem}
          parentBuilding={selectedParentBuilding}
          childDestinations={selectedChildDestinations}
          onClose={() => setSelectedItem(null)}
          onNavigate={(item) => handleStartNavigation(item)}
          onSelectChildDestination={(child) => setSelectedItem(child)}
          onSelectParentBuilding={(parent) => setSelectedItem(parent)}
        />
      )}

      {/* Floating Map Controls */}
      <MapControls
        onRecenter={handleRecenter}
        onToggleGps={handleToggleGps}
        isGpsWatching={userLocation.isWatching}
        activeLayer={activeLayer}
        onChangeLayer={(layer) => setActiveLayer(layer)}
        onOpenGraphInspector={() => setIsGraphInspectorOpen(true)}
        onOpenReferenceBoard={() => setIsReferenceBoardOpen(true)}
      />

      {/* Reference Campus Board Modal */}
      <ReferenceBoardModal
        isOpen={isReferenceBoardOpen}
        onClose={() => setIsReferenceBoardOpen(false)}
      />

      {/* Pedestrian Graph Inspector Modal */}
      <GraphInspectorModal
        isOpen={isGraphInspectorOpen}
        onClose={() => setIsGraphInspectorOpen(false)}
        graph={walkingGraph}
        showNodesOnMap={showGraphNodes}
        onToggleShowNodes={() => setShowGraphNodes((prev) => !prev)}
        isSurveyDemoEnabled={isSurveyDemoEnabled}
        onToggleSurveyDemo={() => {
          setIsSurveyDemoEnabled((prev) => !prev);
          showToast(
            !isSurveyDemoEnabled
              ? 'Arterial walkway survey connections loaded.'
              : 'Strict unverified network status restored.'
          );
        }}
      />
    </div>
  );
};

export default App;
