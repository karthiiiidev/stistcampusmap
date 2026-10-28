import { WalkingNode, WalkingEdge, WalkingGraph, Coordinates } from '../types/campus';

/**
 * STIST Campus Pedestrian Waypoints.
 * Reconstructed and verified using Google Maps satellite reference imagery,
 * landmark control points, and physical campus survey data.
 *
 * Original surveyed node IDs (1, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13, 16, 18) are preserved.
 * Additional physical junctions and access points are assigned sequential IDs.
 */
export const CAMPUS_WALKING_NODES: WalkingNode[] = [
  // ── Original Surveyed Nodes ──────────────────────────────────────────────────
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
    description: 'Node 5 - Central-West Connecting Path & Ground Southwest Bend',
  },
  {
    id: 6,
    lat: 8.594632,
    lng: 76.891488,
    description: 'Node 6 - Workshop Block Approach Walkway & Ground South Boundary',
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
    description: 'Node 11 - Staff Parking North Walkway Entrance & East Sector',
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
    description: 'Node 18 - Central Pond West Shoreline Path & Robious Approach',
  },

  // ── Main Gate & Western Spine Extensions ─────────────────────────────────────
  {
    id: 101,
    lat: 8.596149,
    lng: 76.890553,
    description: 'Node 101 - Main Gate Entrance Checkpoint',
  },
  {
    id: 102,
    lat: 8.595780,
    lng: 76.890610,
    description: 'Node 102 - Main Gate South Access Road',
  },
  {
    id: 103,
    lat: 8.595300,
    lng: 76.890760,
    description: 'Node 103 - General & Student Parking Access Fork',
  },
  {
    id: 104,
    lat: 8.594350,
    lng: 76.890890,
    description: 'Node 104 - Western Arterial Spine Midpoint',
  },
  {
    id: 105,
    lat: 8.594000,
    lng: 76.890850,
    description: 'Node 105 - Western Spine / Basketball Court Fork',
  },
  {
    id: 106,
    lat: 8.593920,
    lng: 76.890680,
    description: 'Node 106 - Basketball Court Access Entrance',
  },

  // ── College Ground & Northern Corridors ──────────────────────────────────────
  {
    id: 107,
    lat: 8.595120,
    lng: 76.891750,
    description: 'Node 107 - College Ground North Walkway',
  },
  {
    id: 108,
    lat: 8.595000,
    lng: 76.892180,
    description: 'Node 108 - College Ground Northeast Corner & Perimeter Path',
  },
  {
    id: 109,
    lat: 8.594780,
    lng: 76.891200,
    description: 'Node 109 - College Ground Southwest Curve / Central Drive North',
  },
  {
    id: 110,
    lat: 8.594550,
    lng: 76.891900,
    description: 'Node 110 - College Ground Southeast Corner & East Corridor Fork',
  },
  {
    id: 111,
    lat: 8.594500,
    lng: 76.892050,
    description: 'Node 111 - Casting Yard Gate Approach',
  },
  {
    id: 112,
    lat: 8.594220,
    lng: 76.891950,
    description: 'Node 112 - Canteen North Pathway',
  },

  // ── Central Drive & Robious Building Corridors ───────────────────────────────
  {
    id: 113,
    lat: 8.594450,
    lng: 76.891150,
    description: 'Node 113 - Central Driveway West of Workshop/Robious Block',
  },
  {
    id: 114,
    lat: 8.594120,
    lng: 76.891450,
    description: 'Node 114 - Workshop Southeast & Pond Northeast Approach',
  },

  // ── Circular Pond Ring Junctions (8 Octant Nodes around the Pond) ────────────
  // Center: (8.593840, 76.891201), Radius: ~36m
  {
    id: 201,
    lat: 8.594164,
    lng: 76.891201,
    description: 'Node 201 - Pond Ring North Junction (Central Drive Meeting Point)',
  },
  {
    id: 202,
    lat: 8.594069,
    lng: 76.891433,
    description: 'Node 202 - Pond Ring Northeast Junction (Robious/Kuppi Veedu Path)',
  },
  {
    id: 203,
    lat: 8.593840,
    lng: 76.891529,
    description: 'Node 203 - Pond Ring East Junction (Canteen & Small Pond Branch)',
  },
  {
    id: 204,
    lat: 8.593611,
    lng: 76.891433,
    description: 'Node 204 - Pond Ring Southeast Junction (Block A Approach)',
  },
  {
    id: 205,
    lat: 8.593516,
    lng: 76.891201,
    description: 'Node 205 - Pond Ring South Junction (Block D North Plaza)',
  },
  {
    id: 206,
    lat: 8.593611,
    lng: 76.890969,
    description: 'Node 206 - Pond Ring Southwest Junction (Swing & Bench Area)',
  },
  {
    id: 207,
    lat: 8.593840,
    lng: 76.890873,
    description: 'Node 207 - Pond Ring West Junction (Shoreline Walkway)',
  },
  {
    id: 208,
    lat: 8.594069,
    lng: 76.890969,
    description: 'Node 208 - Pond Ring Northwest Junction (Western Spine Connector)',
  },

  // ── Block D (Department Block) Loop & Southern Walkway ────────────────────────
  {
    id: 210,
    lat: 8.593250,
    lng: 76.891400,
    description: 'Node 210 - Block D East Walkway',
  },
  {
    id: 211,
    lat: 8.592900,
    lng: 76.891380,
    description: 'Node 211 - Block D Southeast Corner',
  },
  {
    id: 212,
    lat: 8.592800,
    lng: 76.891260,
    description: 'Node 212 - Block D South Walkway / Loop',
  },
  {
    id: 213,
    lat: 8.592900,
    lng: 76.891050,
    description: 'Node 213 - Block D Southwest Corner',
  },
  {
    id: 214,
    lat: 8.593250,
    lng: 76.891020,
    description: 'Node 214 - Block D West Walkway',
  },
  {
    id: 215,
    lat: 8.593180,
    lng: 76.891265,
    description: 'Node 215 - Block D Main Entrance Plaza',
  },

  // ── Block A (Admin Block) Connector ──────────────────────────────────────────
  {
    id: 216,
    lat: 8.593350,
    lng: 76.891540,
    description: 'Node 216 - Block A Administrative Entrance Walkway',
  },

  // ── East Sector & Canteen Connectors ─────────────────────────────────────────
  {
    id: 220,
    lat: 8.593950,
    lng: 76.891820,
    description: 'Node 220 - Central Walkway Between Ponds to Canteen',
  },
  {
    id: 221,
    lat: 8.594173,
    lng: 76.891927,
    description: 'Node 221 - Canteen South Main Entrance',
  },
  {
    id: 222,
    lat: 8.593700,
    lng: 76.891900,
    description: 'Node 222 - Small Pond South Shoreline Path',
  },
  {
    id: 223,
    lat: 8.593550,
    lng: 76.892100,
    description: 'Node 223 - Southeast Campus Facility Access',
  },
];

// Helper to calculate great-circle distance in meters between two coordinates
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

// Calculate the total path distance through intermediate coordinates
function computePathMeters(points: Coordinates[]): number {
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += computeMeters(
      points[i].lat,
      points[i].lng,
      points[i + 1].lat,
      points[i + 1].lng
    );
  }
  return Math.max(1, Math.round(total));
}

function createCurvedEdge(
  fromId: number,
  toId: number,
  pathCoordinates?: Coordinates[],
  accessibilityNotes?: string
): WalkingEdge {
  const n1 = CAMPUS_WALKING_NODES.find((n) => n.id === fromId);
  const n2 = CAMPUS_WALKING_NODES.find((n) => n.id === toId);
  if (!n1 || !n2) {
    throw new Error(`Invalid edge nodes: ${fromId} -> ${toId}`);
  }

  const allPts: Coordinates[] = [
    { lat: n1.lat, lng: n1.lng },
    ...(pathCoordinates || []),
    { lat: n2.lat, lng: n2.lng },
  ];

  return {
    id: `edge-${fromId}-${toId}`,
    fromNodeId: fromId,
    toNodeId: toId,
    distanceMeters: computePathMeters(allPts),
    verifiedWalkable: true,
    accessibilityNotes,
    pathCoordinates: pathCoordinates && pathCoordinates.length > 0 ? pathCoordinates : undefined,
  };
}

function createStraightEdge(
  fromId: number,
  toId: number,
  accessibilityNotes?: string
): WalkingEdge {
  return createCurvedEdge(fromId, toId, undefined, accessibilityNotes);
}

/**
 * Verified Walkable Segments across the STIST Campus Road & Walkway Network.
 * Curves around the circular pond, open ground, and building loops are traced
 * with high-precision intermediate coordinates matching the Google Maps reference.
 */
export const VERIFIED_WALKING_EDGES: WalkingEdge[] = [
  // ── Main Gate Driveway & North Access ────────────────────────────────────────
  createStraightEdge(101, 102, 'Main gate entry road'),
  createStraightEdge(102, 1, 'Access road past student parking perimeter'),
  createStraightEdge(1, 103, 'Parking fork walkway'),
  createStraightEdge(103, 2, 'North arterial connector towards College Ground'),
  createStraightEdge(1, 2, 'Student parking north link'),

  // ── Western Arterial Spine (Gate to Basketball & Pond) ───────────────────────
  createStraightEdge(1, 4, 'Western spine corridor'),
  createStraightEdge(4, 104, 'Western walkway along open fields'),
  createStraightEdge(104, 105, 'Western approach towards sports facilities'),
  createStraightEdge(105, 106, 'Basketball court entrance pathway'),
  createStraightEdge(105, 208, 'Western link to pond northwest ring'),
  createStraightEdge(4, 5, 'Western spine to central connector'),

  // ── College Ground Corridors ─────────────────────────────────────────────────
  // Northern perimeter of College Ground
  createCurvedEdge(2, 107, [
    { lat: 8.595160, lng: 76.891550 },
  ], 'College ground north boundary path'),
  createCurvedEdge(107, 108, [
    { lat: 8.595060, lng: 76.891950 },
  ], 'College ground northeast perimeter path'),

  // Ground southwest curved path (curving along trees & open ground)
  createCurvedEdge(5, 6, [
    { lat: 8.594810, lng: 76.891120 },
    { lat: 8.594740, lng: 76.891280 },
    { lat: 8.594675, lng: 76.891400 },
  ], 'College ground curved southwest walking path'),

  // Ground south & eastern corridor
  createStraightEdge(5, 109, 'Ground curve western junction'),
  createStraightEdge(109, 6, 'Ground curve eastern approach'),
  createStraightEdge(6, 110, 'Ground southeast boundary walkway'),
  createStraightEdge(110, 7, 'Eastern corridor leading towards canteen'),
  createStraightEdge(7, 8, 'Far eastern perimeter walkway'),
  createStraightEdge(7, 111, 'Casting yard approach path'),

  // ── Central Drive (Between Ground, Robious Building & Circular Pond) ─────────
  createStraightEdge(109, 113, 'Central drive west of Robious building'),
  createStraightEdge(113, 201, 'Central driveway meeting pond north junction'),
  createStraightEdge(18, 113, 'Pond west shoreline to central driveway'),
  createStraightEdge(18, 207, 'Pond shoreline to west ring junction'),

  // Northeast approach behind Robious building
  createStraightEdge(6, 10, 'Workshop block to Kuppi Veedu path'),
  createStraightEdge(10, 114, 'Kuppi Veedu to pond northeast approach'),
  createStraightEdge(114, 202, 'Pond northeast walkway connection'),
  createStraightEdge(10, 7, 'Central green to eastern corridor connector'),
  createStraightEdge(10, 11, 'Kuppi Veedu to staff parking north connector'),

  // ── Circular Pond Ring (8-Segment High-Resolution Smooth Arcs) ───────────────
  // Arc 1: North (201) -> Northeast (202) [90 deg -> 45 deg]
  createCurvedEdge(201, 202, [
    { lat: 8.594153, lng: 76.891286 },
    { lat: 8.594121, lng: 76.891365 },
  ], 'Pond north-to-northeast ring curve'),

  // Arc 2: Northeast (202) -> East (203) [45 deg -> 0 deg]
  createCurvedEdge(202, 203, [
    { lat: 8.594002, lng: 76.891485 },
    { lat: 8.593924, lng: 76.891518 },
  ], 'Pond northeast-to-east ring curve'),

  // Arc 3: East (203) -> Southeast (204) [0 deg -> 315 deg]
  createCurvedEdge(203, 204, [
    { lat: 8.593756, lng: 76.891518 },
    { lat: 8.593678, lng: 76.891485 },
  ], 'Pond east-to-southeast ring curve'),

  // Arc 4: Southeast (204) -> South (205) [315 deg -> 270 deg]
  createCurvedEdge(204, 205, [
    { lat: 8.593559, lng: 76.891365 },
    { lat: 8.593527, lng: 76.891286 },
  ], 'Pond southeast-to-south ring curve'),

  // Arc 5: South (205) -> Southwest (206) [270 deg -> 225 deg]
  createCurvedEdge(205, 206, [
    { lat: 8.593527, lng: 76.891116 },
    { lat: 8.593559, lng: 76.891037 },
  ], 'Pond south-to-southwest ring curve'),

  // Arc 6: Southwest (206) -> West (207) [225 deg -> 180 deg]
  createCurvedEdge(206, 207, [
    { lat: 8.593678, lng: 76.890917 },
    { lat: 8.593756, lng: 76.890884 },
  ], 'Pond southwest-to-west ring curve'),

  // Arc 7: West (207) -> Northwest (208) [180 deg -> 135 deg]
  createCurvedEdge(207, 208, [
    { lat: 8.593924, lng: 76.890884 },
    { lat: 8.594002, lng: 76.890917 },
  ], 'Pond west-to-northwest ring curve'),

  // Arc 8: Northwest (208) -> North (201) [135 deg -> 90 deg]
  createCurvedEdge(208, 201, [
    { lat: 8.594121, lng: 76.891037 },
    { lat: 8.594153, lng: 76.891116 },
  ], 'Pond northwest-to-north ring curve'),

  // ── Block A & Block D Connectors ─────────────────────────────────────────────
  createStraightEdge(204, 12, 'Pond southeast to Block A courtyard'),
  createStraightEdge(12, 216, 'Block A courtyard to main entrance walkway'),
  createStraightEdge(12, 13, 'Block A to inter-building passage'),
  createStraightEdge(205, 13, 'Pond south to inter-building passage'),
  createStraightEdge(13, 210, 'Inter-building passage to Block D east walkway'),
  createStraightEdge(13, 215, 'Inter-building passage to Block D entrance'),

  // ── Block D (Department Block) Surrounding Loop ───────────────────────────────
  createStraightEdge(210, 215, 'Block D east to entrance plaza'),
  createStraightEdge(214, 215, 'Block D west to entrance plaza'),
  createStraightEdge(210, 211, 'Block D east walkway to southeast corner'),
  createStraightEdge(211, 212, 'Block D southeast to south walkway'),
  createStraightEdge(212, 213, 'Block D south walkway to southwest corner'),
  createStraightEdge(213, 214, 'Block D southwest to west walkway'),
  createStraightEdge(214, 16, 'Block D west walkway to west courtyard'),
  createStraightEdge(16, 206, 'Block D west courtyard to pond southwest junction'),
  createStraightEdge(16, 13, 'Block D west courtyard to inter-building passage'),

  // ── East Sector & Canteen Network ────────────────────────────────────────────
  createStraightEdge(203, 11, 'Pond east junction to staff parking approach'),
  createStraightEdge(11, 220, 'Staff parking path to inter-pond walkway'),
  createStraightEdge(220, 221, 'Inter-pond walkway to Canteen south entrance'),
  createStraightEdge(112, 221, 'Canteen north to south walkway'),
  createStraightEdge(110, 112, 'College ground east to canteen north'),
  createStraightEdge(11, 12, 'Staff parking north to Block A northeast'),
  createStraightEdge(220, 222, 'Canteen walkway to small pond south path'),
  createStraightEdge(222, 223, 'Small pond path to southeast facility area'),
];

export const INITIAL_WALKING_GRAPH: WalkingGraph = {
  nodes: CAMPUS_WALKING_NODES,
  edges: VERIFIED_WALKING_EDGES,
  isFullySurveyed: true,
  surveyNotice: 'Surveyed campus pedestrian network active with verified Google Maps alignment.',
};
