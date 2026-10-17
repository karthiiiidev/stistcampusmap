import {
  Coordinates,
  Building,
  Destination,
  WalkingGraph,
  NavigationResult,
  WalkingNode,
} from '../types/campus';
import {
  calculateHaversineDistance,
  estimateWalkingMinutes,
  findNearestWalkingNode,
  formatDistance,
} from './distance';

/**
 * Priority queue item for Dijkstra / A*
 */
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
 * Solves the shortest path on the campus walking graph using Dijkstra / A*
 */
export function findShortestPath(
  startNodeId: number,
  targetNodeId: number,
  graph: WalkingGraph
): { pathNodeIds: number[]; distanceMeters: number } | null {
  if (startNodeId === targetNodeId) {
    return { pathNodeIds: [startNodeId], distanceMeters: 0 };
  }

  // Build adjacency list from verified edges only
  const adj = new Map<number, { neighborId: number; weight: number }[]>();
  for (const node of graph.nodes) {
    adj.set(node.id, []);
  }

  for (const edge of graph.edges) {
    if (!edge.verifiedWalkable) continue;
    const fromList = adj.get(edge.fromNodeId) || [];
    fromList.push({ neighborId: edge.toNodeId, weight: edge.distanceMeters });
    adj.set(edge.fromNodeId, fromList);

    // Bidirectional campus walking paths
    const toList = adj.get(edge.toNodeId) || [];
    toList.push({ neighborId: edge.fromNodeId, weight: edge.distanceMeters });
    adj.set(edge.toNodeId, toList);
  }

  // Node coordinate lookup for A* heuristic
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
      // Reconstruct path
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

        // A* heuristic: straight-line distance to target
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

  return null; // No path found
}

/**
 * Calculates navigation route from user's current location to a destination or building.
 * Honors all constraints:
 * - Unverified indoor rooms route to parent building
 * - Missing coordinates report clear honest status
 * - Incomplete walking graph reports honest unverified message without fake straight lines
 */
export function calculateNavigationRoute(
  startCoords: Coordinates,
  destination: Destination | Building,
  parentBuilding: Building | undefined,
  graph: WalkingGraph,
  gpsAccuracyMeters?: number | null,
  isSimulatedStart?: boolean
): NavigationResult {
  // 1. Check if the target is an indoor room that resolves to a parent building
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
      ('entranceCoordinates' in destination && destination.entranceCoordinates)
        ? destination.entranceCoordinates
        : destination.coordinates;
  }

  // 2. Check for missing coordinates
  if (!effectiveTargetCoords) {
    return {
      status: 'missing_coordinates',
      path: [],
      pathNodeIds: [],
      totalDistanceMeters: 0,
      estimatedMinutes: 0,
      message: `Geographic coordinates for ${destination.name} have not yet been surveyed. Direct outdoor navigation cannot be initiated until verified field coordinates are added.`,
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      isSimulatedStart,
    };
  }

  // 3. Direct distance check
  const directDistance = calculateHaversineDistance(
    startCoords,
    effectiveTargetCoords
  );

  if (directDistance < 5) {
    return {
      status: 'ready',
      path: [startCoords, effectiveTargetCoords],
      pathNodeIds: [],
      totalDistanceMeters: Math.round(directDistance),
      estimatedMinutes: 1,
      message: `You are currently at ${destination.name}.`,
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      isSimulatedStart,
    };
  }

  // 4. Check if walking graph has verified edges
  const hasVerifiedEdges =
    graph.edges.length > 0 && graph.edges.some((e) => e.verifiedWalkable);

  if (!hasVerifiedEdges) {
    return {
      status: 'unverified_network',
      path: [],
      pathNodeIds: [],
      totalDistanceMeters: Math.round(directDistance),
      estimatedMinutes: estimateWalkingMinutes(directDistance),
      message:
        'Walking route connections between campus waypoints have not yet been officially surveyed. In accordance with safety protocol, simulated straight-line paths through buildings, trees, or ponds are disabled.',
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      isSimulatedStart,
    };
  }

  // 5. Snap start and destination to closest nodes in graph
  const nearestStart = findNearestWalkingNode(
    startCoords,
    graph.nodes,
    150,
    gpsAccuracyMeters
  );
  const nearestTarget = findNearestWalkingNode(
    effectiveTargetCoords,
    graph.nodes,
    150
  );

  if (!nearestStart || !nearestTarget) {
    return {
      status: 'unavailable',
      path: [],
      pathNodeIds: [],
      totalDistanceMeters: Math.round(directDistance),
      estimatedMinutes: estimateWalkingMinutes(directDistance),
      message:
        'Could not snap to a surveyed pedestrian waypoint within range. Verified campus walking connections need to be expanded to reach this location.',
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      isSimulatedStart,
    };
  }

  // 6. Find shortest path on verified graph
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
      totalDistanceMeters: Math.round(directDistance),
      estimatedMinutes: estimateWalkingMinutes(directDistance),
      message:
        'No contiguous verified walking path connects these two points in the current pedestrian graph. Additional walkway segments must be surveyed.',
      targetDestination: destination,
      targetBuilding: targetBuildingResult,
      startCoordinates: startCoords,
      isSimulatedStart,
    };
  }

  // 7. Assemble full coordinate path
  const nodeLookup = new Map<number, WalkingNode>();
  graph.nodes.forEach((n) => nodeLookup.set(n.id, n));

  const polylineCoords: Coordinates[] = [startCoords];
  for (const id of pathResult.pathNodeIds) {
    const node = nodeLookup.get(id);
    if (node) {
      polylineCoords.push({ lat: node.lat, lng: node.lng });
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
    message: `Follow verified pedestrian walkway (${formatDistance(totalDist)}).`,
    targetDestination: destination,
    targetBuilding: targetBuildingResult,
    startCoordinates: startCoords,
    isSimulatedStart,
  };
}
