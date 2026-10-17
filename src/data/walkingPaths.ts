import { WalkingNode, WalkingEdge, WalkingGraph } from '../types/campus';

/**
 * STIST Campus Pedestrian Waypoints (13 surveyed nodes).
 * The original IDs are strictly preserved (missing numbers are intentional).
 */
export const CAMPUS_WALKING_NODES: WalkingNode[] = [
  {
    id: 1,
    lat: 8.595421,
    lng: 76.890689,
    description: 'Node 1 - Near Student Parking & Western Campus Perimeter',
  },
  {
    id: 2,
    lat: 8.595204,
    lng: 76.891358,
    description: 'Node 2 - Northern Arterial Walkway towards College Ground',
  },
  {
    id: 4,
    lat: 8.594802,
    lng: 76.890836,
    description: 'Node 4 - Western Spine Junction towards Basketball Court',
  },
  {
    id: 5,
    lat: 8.594853,
    lng: 76.890967,
    description: 'Node 5 - Central-West Connecting Path',
  },
  {
    id: 6,
    lat: 8.594632,
    lng: 76.891488,
    description: 'Node 6 - Workshop Block Approach Walkway',
  },
  {
    id: 7,
    lat: 8.594349,
    lng: 76.892000,
    description: 'Node 7 - Eastern Corridor leading to Canteen & Casting Yard',
  },
  {
    id: 8,
    lat: 8.594389,
    lng: 76.892152,
    description: 'Node 8 - Far Eastern Perimeter Junction',
  },
  {
    id: 10,
    lat: 8.594152,
    lng: 76.891597,
    description: 'Node 10 - Kuppi Veedu & Central Green Walkway Junction',
  },
  {
    id: 11,
    lat: 8.593809,
    lng: 76.891632,
    description: 'Node 11 - Staff Parking North Walkway Entrance',
  },
  {
    id: 12,
    lat: 8.593547,
    lng: 76.891539,
    description: 'Node 12 - Block A (Administrative Block) Northeast Courtyard',
  },
  {
    id: 13,
    lat: 8.593445,
    lng: 76.891362,
    description: 'Node 13 - Block A / Block D Inter-Building Pedestrian Passage',
  },
  {
    id: 16,
    lat: 8.593575,
    lng: 76.890941,
    description: 'Node 16 - Block D West Courtyard & Basketball Approach',
  },
  {
    id: 18,
    lat: 8.594334,
    lng: 76.891178,
    description: 'Node 18 - Central Pond West Shoreline Path',
  },
];

// Helper to calculate great-circle distance in meters
function computeMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function createEdge(fromId: number, toId: number): WalkingEdge {
  const n1 = CAMPUS_WALKING_NODES.find((n) => n.id === fromId)!;
  const n2 = CAMPUS_WALKING_NODES.find((n) => n.id === toId)!;
  return {
    id: `edge-${fromId}-${toId}`,
    fromNodeId: fromId,
    toNodeId: toId,
    distanceMeters: computeMeters(n1.lat, n1.lng, n2.lat, n2.lng),
    verifiedWalkable: true,
  };
}

/**
 * Verified Walkable Segments across Campus Road & Walkway Corridors
 */
export const VERIFIED_WALKING_EDGES: WalkingEdge[] = [
  // North Spine
  createEdge(1, 2),
  createEdge(2, 6),

  // Central Corridor
  createEdge(6, 10),
  createEdge(10, 11),

  // Block A & Block D Connectors
  createEdge(11, 12),
  createEdge(12, 13),

  // East Sector (Canteen & Casting Yard)
  createEdge(10, 7),
  createEdge(7, 8),

  // West Sector (Basketball, Pond & West Courtyard)
  createEdge(1, 4),
  createEdge(4, 5),
  createEdge(5, 18),
  createEdge(18, 16),
  createEdge(16, 13),
];

export const INITIAL_WALKING_GRAPH: WalkingGraph = {
  nodes: CAMPUS_WALKING_NODES,
  edges: VERIFIED_WALKING_EDGES,
  isFullySurveyed: true,
  surveyNotice: 'Surveyed campus pedestrian network active.',
};
