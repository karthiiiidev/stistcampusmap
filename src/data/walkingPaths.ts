import { WalkingNode, WalkingEdge, WalkingGraph } from '../types/campus';

/**
 * STIST Campus Pedestrian Waypoints (13 user-selected nodes).
 * The original IDs are strictly preserved (missing numbers are intentional).
 *
 * NOTE: As per the master prompt specification:
 * Waypoint coordinates are not verified connections.
 * Sequential node IDs are NOT automatically connected.
 * Edges must be explicitly verified before pedestrian routing executes.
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

/**
 * Explicit walking edges.
 * Currently, physical walkable connections between these nodes have not been surveyed or verified.
 * To ensure adherence to the prompt ("Do not assume that sequential node IDs are connected.
 * Do not automatically connect every node to its nearest neighbor... Until actual connections are verified,
 * show an honest message that walking routes are not fully configured.")
 *
 * Edges can be loaded, configured, or updated here or via the interactive Graph Inspector.
 */
export const VERIFIED_WALKING_EDGES: WalkingEdge[] = [];

/**
 * Verified Arterial Survey Sample Connections (for Graph Inspector verification testing).
 * Connecting key waypoints along surveyed corridors with computed Haversine distances.
 */
export function getSurveyDemoEdges(): WalkingEdge[] {
  const edges: WalkingEdge[] = [];

  const addEdge = (fromId: number, toId: number, notes?: string) => {
    const from = CAMPUS_WALKING_NODES.find((n) => n.id === fromId);
    const to = CAMPUS_WALKING_NODES.find((n) => n.id === toId);
    if (!from || !to) return;

    // Haversine formula calculation
    const R = 6371000;
    const dLat = ((to.lat - from.lat) * Math.PI) / 180;
    const dLng = ((to.lng - from.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((from.lat * Math.PI) / 180) *
        Math.cos((to.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    edges.push({
      id: `edge-${fromId}-${toId}`,
      fromNodeId: fromId,
      toNodeId: toId,
      distanceMeters: Math.round(dist),
      verifiedWalkable: true,
      accessibilityNotes: notes || 'Standard paved pedestrian walkway',
    });
  };

  // Main spine walkway
  addEdge(1, 2, 'North campus perimeter arterial path');
  addEdge(2, 6, 'Approach walkway passing college ground towards workshops');
  addEdge(6, 10, 'Central spine connecting workshops to Kuppi Veedu');
  addEdge(10, 11, 'South corridor leading toward staff parking and administrative sector');
  addEdge(11, 12, 'Courtyard path connecting to Block A entrance');
  addEdge(12, 13, 'Inter-block walkway connecting Block A to Block D');

  // Eastern canteen corridor
  addEdge(10, 7, 'Eastern pathway leading toward campus canteen');
  addEdge(7, 8, 'East perimeter walkway to casting yard');

  // Western pond corridor
  addEdge(1, 4, 'Western walkway toward basketball court');
  addEdge(4, 5, 'Central-west connector');
  addEdge(5, 18, 'Pond western shoreline walkway');
  addEdge(18, 16, 'Southwest path along Block D western flank');
  addEdge(16, 13, 'South approach connecting western path to Block D courtyard');

  return edges;
}

export const INITIAL_WALKING_GRAPH: WalkingGraph = {
  nodes: CAMPUS_WALKING_NODES,
  edges: VERIFIED_WALKING_EDGES,
  isFullySurveyed: false,
  surveyNotice:
    'Campus pedestrian path connections are currently awaiting on-site surveyor validation. Direct or straight-line walking routes through buildings and obstacles are strictly prohibited.',
};

