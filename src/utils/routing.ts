import {
  Coordinates,
  Building,
  Destination,
  WalkingGraph,
  NavigationResult,
  WalkingNode,
  WalkingEdge,
} from '../types/campus';
import {
  calculateHaversineDistance,
  estimateWalkingMinutes,
  findNearestWalkingNode,
} from './distance';

const STIST_CAMPUS_CENTER: Coordinates = {
  lat: 8.5937,
  lng: 76.8912,
};

interface PQItem {
  nodeId: number;
  priority: number;
}

class MinPriorityQueue {
  private items: PQItem[] = [];

  push(nodeId: number, priority: number) {
    this.items.push({ nodeId, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  pop(): PQItem | undefined {
    return this.items.shift();
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

/**
 * Shortest path search on campus pedestrian graph using Dijkstra / A*
 */
export function findShortestPath(
  startNodeId: number,
  targetNodeId: number,
  graph: WalkingGraph
): { pathNodeIds: number[]; distanceMeters: number } | null {
  if (startNodeId === targetNodeId) {
    return { pathNodeIds: [startNodeId], distanceMeters: 0 };
  }

  const adj = new Map<number, { neighborId: number; weight: number }[]>();
  for (const node of graph.nodes) {
    adj.set(node.id, []);
  }

  for (const edge of graph.edges) {
    if (!edge.verifiedWalkable) continue;
    const fromList = adj.get(edge.fromNodeId) || [];
    fromList.push({ neighborId: edge.toNodeId, weight: edge.distanceMeters });
    adj.set(edge.fromNodeId, fromList);

    const toList = adj.get(edge.toNodeId) || [];
    toList.push({ neighborId: edge.fromNodeId, weight: edge.distanceMeters });
    adj.set(edge.toNodeId, toList);
  }

  const nodeMap = new Map<number, WalkingNode>();
  for (const n of graph.nodes) {
    nodeMap.set(n.id, n);
  }

  const targetNode = nodeMap.get(targetNodeId);

  const distances = new Map<number, number>();
  const previous = new Map<number, number | null>();
  const pq = new MinPriorityQueue();

  for (const node of graph.nodes) {
    distances.set(node.id, Infinity);
    previous.set(node.id, null);
  }

  distances.set(startNodeId, 0);
  pq.push(startNodeId, 0);

  while (!pq.isEmpty()) {
    const current = pq.pop();
    if (!current) break;
    const u = current.nodeId;

    if (u === targetNodeId) {
      const pathNodeIds: number[] = [];
      let curr: number | null = targetNodeId;
      while (curr !== null) {
        pathNodeIds.unshift(curr);
        curr = previous.get(curr) ?? null;
      }
      return {
        pathNodeIds,
        distanceMeters: distances.get(targetNodeId) || 0,
      };
    }

    const currentDist = distances.get(u) ?? Infinity;
    const neighbors = adj.get(u) || [];

    for (const { neighborId, weight } of neighbors) {
      const alt = currentDist + weight;
      if (alt < (distances.get(neighborId) ?? Infinity)) {
        distances.set(neighborId, alt);
        previous.set(neighborId, u);

        let heuristic = 0;
        const nNode = nodeMap.get(neighborId);
        if (nNode && targetNode) {
          heuristic = calculateHaversineDistance(
            { lat: nNode.lat, lng: nNode.lng },
            { lat: targetNode.lat, lng: targetNode.lng }
          );
        }

        pq.push(neighborId, alt + heuristic);
      }
    }
  }

  return null;
}

/**
 * Calculates a verified campus walking route or constructs a graceful fallback.
 */
export function calculateNavigationRoute(
  startCoords: Coordinates | null,
  destination: Destination | Building,
  parentBuilding: Building | undefined,
  graph: WalkingGraph,
  gpsAccuracyMeters?: number | null
): NavigationResult {
  // 1. Resolve effective target coordinates
  let effectiveTargetCoords: Coordinates | null = null;
  let targetBuildingResult: Building | undefined = undefined;

  if ('parentBuildingId' in destination && destination.parentBuildingId) {
    if (parentBuilding) {
      targetBuildingResult = parentBuilding;
      effectiveTargetCoords =
        parentBuilding.entranceCoordinates || parentBuilding.coordinates;
    }
  } else if (destination.coordinates) {
    effectiveTargetCoords =
      'entranceCoordinates' in destination && destination.entranceCoordinates
        ? destination.entranceCoordinates
        : destination.coordinates;
  }

  // Construct external Google Maps fallback URL whenever destination coordinates are known
  let googleMapsUrl: string | undefined = undefined;
  if (effectiveTargetCoords) {
    const originParam = startCoords
      ? `&origin=${startCoords.lat},${startCoords.lng}`
      : '';
    googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${effectiveTargetCoords.lat},${effectiveTargetCoords.lng}&travelmode=walking${originParam}`;
  }

  // 2. Handle missing destination coordinates
  if (!effectiveTargetCoords) {
    return {
      status: 'unavailable',
      path: [],
      pathNodeIds: [],
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      message: 'A walking route is not available for this destination yet.',
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      googleMapsUrl,
    };
  }

  // 3. Handle missing user location
  if (!startCoords) {
    return {
      status: 'locating',
      path: [],
      pathNodeIds: [],
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      message: 'Locating your current position...',
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      googleMapsUrl,
    };
  }

  // 4. Check if user is off-campus (> 1500 meters from STIST center)
  const distToCampus = calculateHaversineDistance(startCoords, STIST_CAMPUS_CENTER);
  if (distToCampus > 1500) {
    return {
      status: 'unavailable',
      isOffCampus: true,
      path: [],
      pathNodeIds: [],
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      message: `You are currently off-campus (~${(distToCampus / 1000).toFixed(1)} km away). Walking routes are available within campus.`,
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      googleMapsUrl,
    };
  }

  // 5. Arrived check
  const directDistance = calculateHaversineDistance(startCoords, effectiveTargetCoords);
  if (directDistance < 10) {
    return {
      status: 'ready',
      path: [startCoords, effectiveTargetCoords],
      pathNodeIds: [],
      totalDistanceMeters: Math.round(directDistance),
      estimatedMinutes: 1,
      message: `You are at ${destination.name}.`,
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      googleMapsUrl,
    };
  }

  // 6. Snap to nearest verified walking nodes
  const nearestStart = findNearestWalkingNode(
    startCoords,
    graph.nodes,
    200,
    gpsAccuracyMeters
  );
  const nearestTarget = findNearestWalkingNode(
    effectiveTargetCoords,
    graph.nodes,
    200
  );

  if (!nearestStart || !nearestTarget) {
    return {
      status: 'unavailable',
      path: [],
      pathNodeIds: [],
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      message: 'A walking route is not available for this destination yet.',
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      googleMapsUrl,
    };
  }

  // 7. Calculate path using Dijkstra / A*
  const pathResult = findShortestPath(
    nearestStart.node.id,
    nearestTarget.node.id,
    graph
  );

  if (!pathResult) {
    return {
      status: 'unavailable',
      path: [],
      pathNodeIds: [],
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      message: 'A walking route is not available for this destination yet.',
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      googleMapsUrl,
    };
  }

  // 8. Reconstruct full polyline (including intermediate curve geometry)
  const nodeLookup = new Map<number, WalkingNode>();
  graph.nodes.forEach((n) => nodeLookup.set(n.id, n));

  const edgeMap = new Map<string, WalkingEdge>();
  for (const edge of graph.edges) {
    edgeMap.set(`${edge.fromNodeId}->${edge.toNodeId}`, edge);
    edgeMap.set(`${edge.toNodeId}->${edge.fromNodeId}`, edge);
  }

  const polylineCoords: Coordinates[] = [startCoords];
  const nodeIds = pathResult.pathNodeIds;

  if (nodeIds.length > 0) {
    const firstNode = nodeLookup.get(nodeIds[0]);
    if (firstNode) {
      polylineCoords.push({ lat: firstNode.lat, lng: firstNode.lng });
    }

    for (let i = 0; i < nodeIds.length - 1; i++) {
      const u = nodeIds[i];
      const v = nodeIds[i + 1];
      const edge = edgeMap.get(`${u}->${v}`);

      if (edge && edge.pathCoordinates && edge.pathCoordinates.length > 0) {
        if (edge.fromNodeId === u && edge.toNodeId === v) {
          for (const pt of edge.pathCoordinates) {
            polylineCoords.push(pt);
          }
        } else {
          for (let p = edge.pathCoordinates.length - 1; p >= 0; p--) {
            polylineCoords.push(edge.pathCoordinates[p]);
          }
        }
      }

      const nextNode = nodeLookup.get(v);
      if (nextNode) {
        polylineCoords.push({ lat: nextNode.lat, lng: nextNode.lng });
      }
    }
  }

  polylineCoords.push(effectiveTargetCoords);

  const totalDist =
    nearestStart.distance + pathResult.distanceMeters + nearestTarget.distance;

  return {
    status: 'ready',
    path: polylineCoords,
    pathNodeIds: pathResult.pathNodeIds,
    totalDistanceMeters: Math.round(totalDist),
    estimatedMinutes: estimateWalkingMinutes(totalDist),
    message: targetBuildingResult
      ? `Route directs to ${targetBuildingResult.name} entrance.`
      : 'Follow campus walkway.',
    targetDestination: destination,
    targetBuilding: targetBuildingResult,
    startCoordinates: startCoords,
    googleMapsUrl,
  };
}
