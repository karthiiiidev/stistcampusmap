export interface Coordinates {
  lat: number;
  lng: number;
}

export type VerificationStatus =
  | 'verified'              // Outdoor location with exact verified GPS coordinates
  | 'unverified_room'       // Indoor room or office nested inside a parent building, lacking room-level GPS
  | 'awaiting_coordinates'; // Physical campus destination whose coordinates have not yet been surveyed

export type DestinationCategory =
  | 'building'
  | 'department'
  | 'admin'
  | 'lab'
  | 'amenity'
  | 'sports'
  | 'parking'
  | 'landmark'
  | 'gate'
  | 'student_spot'
  | 'facility';

export interface Building {
  id: string;
  name: string;
  shortName?: string;
  category: DestinationCategory;
  coordinates: Coordinates | null;
  entranceCoordinates?: Coordinates | null;
  description: string;
  aliases: string[];
  verificationStatus: VerificationStatus;
  floorsCount?: number;
  image?: string;
}

export interface Destination {
  id: string;
  name: string;
  category: DestinationCategory;
  coordinates: Coordinates | null;
  parentBuildingId: string | null;
  description: string;
  aliases: string[];
  verificationStatus: VerificationStatus;
  floor?: string;
  roomNumber?: string;
  entranceCoordinates?: Coordinates | null;
  tags?: string[];
}

export interface WalkingNode {
  id: number;
  lat: number;
  lng: number;
  description?: string;
}

export interface WalkingEdge {
  id: string;
  fromNodeId: number;
  toNodeId: number;
  distanceMeters: number;
  verifiedWalkable: boolean;
  accessibilityNotes?: string;
  pathCoordinates?: Coordinates[];
}

export interface WalkingGraph {
  nodes: WalkingNode[];
  edges: WalkingEdge[];
  isFullySurveyed: boolean;
  surveyNotice: string;
}

export type RouteStatus =
  | 'ready'
  | 'unavailable'
  | 'locating'
  | 'permission_denied';

export interface NavigationResult {
  status: RouteStatus;
  path: Coordinates[];
  pathNodeIds: number[];
  totalDistanceMeters: number;
  estimatedMinutes: number;
  message: string;
  targetDestination: Destination | Building;
  targetBuilding?: Building;
  startCoordinates?: Coordinates;
  googleMapsUrl?: string;
  isOffCampus?: boolean;
}

export type GeolocationPermission =
  | 'prompt'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'insecure';

export interface UserLocationState {
  coordinates: Coordinates | null;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number | null;
  permissionStatus: GeolocationPermission;
  errorMessage?: string;
  isWatching: boolean;
}

export type MapLayerType = 'dark' | 'standard' | 'satellite';
