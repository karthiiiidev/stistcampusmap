# STIST Campus Map — Interactive Navigation Web Application

A modern, high-precision geospatial campus navigation web application built for **St. Thomas Institute for Science and Technology (STIST)**, Kazhakootam, Thiruvananthapuram, Kerala, India.

---

## 🌟 Key Capabilities & Architectural Highlights

1. **Geospatial Precision & Real Geographic Map**:
   - Built on Leaflet with dynamic multi-layer support: **Dark Graphite** (CartoDB Dark Matter), **Satellite Imagery** (Esri World Imagery), and **OpenStreetMap Standard**.
   - Accurately positioned at STIST coordinates (`8.5937° N, 76.8912° E`).

2. **Verified Campus Coordinates**:
   - Preserves all surveyed geographic coordinates for **Block A (Administrative Block)**, **Block D (Department Block)**, **Workshop Block**, **Main Gate**, **College Ground**, **Basketball Court**, **Badminton Court**, **Canteen**, **Main Pond**, **Kuppi Veedu (Bottle House)**, **Staff Parking**, **Student Parking**, **General Parking**, and **Casting Yard**.

3. **Parent-Building & Indoor Destination Hierarchy**:
   - Users never need separate GPS coordinates for indoor rooms.
   - Searching for rooms such as the **Principal's Room**, **College Office**, **Examination Cell**, **CSE Department**, **CSE Laboratories**, **HOD Room**, **Faculty Cabins**, or **Classrooms** matches the destination, highlights its parent building context, explains that indoor rooms are not pinpointed by outdoor satellite GPS, and routes directly to the parent building entrance.

4. **Honest Data Architecture**:
   - Destinations with pending coordinates (**Central Library**, **First-Year Department**, **CSE Cafeteria**, **Vending Machine**, **Library Swing & Seating**, **First-Year Benches**) are clearly marked as **Awaiting Field Survey Data** and cannot trigger false straight-line navigation.
   - The campus boundary GeoJSON is configurable and never fabricated.

5. **A* & Dijkstra Pedestrian Routing Graph**:
   - Includes the 13 surveyed campus waypoints (**Nodes 1, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13, 16, 18**).
   - In accordance with safety protocol, sequential waypoints are not assumed to be connected; straight-line paths through buildings or water bodies are strictly prohibited.
   - Features a **Pedestrian Graph Inspector & Survey Engine** where administrators and surveyors can inspect node coordinates and test verified connections with real-time distance and estimated walking time calculations.

6. **Live Browser Geolocation**:
   - Integrates `navigator.geolocation.watchPosition` with high accuracy, real-time pulsing user location marker, accuracy radius circle, recenter control, and error handling for denied permissions or insecure contexts.
   - Includes a **Campus Main Gate Test Origin** toggle for desktop users testing navigation off-campus.

7. **Mobile-First Responsive Interface**:
   - Tested across 320px, 360px, 375px, 390px, 430px, 768px, 1024px, and 1440px viewports.
   - Zero horizontal overflow at 320px.
   - Supports mobile safe-area insets (`env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`), touch targets $\ge 44 \times 44\text{ px}$, swipeable bottom sheet, and keyboard-friendly autocomplete search.

---

## 📁 Project Structure

```
STIST CAMPUS MAP/
├── index.html                     # HTML5 shell with viewport-fit=cover & typography
├── package.json                   # Dependencies (React 18, Vite 6, Leaflet, Lucide React)
├── vite.config.ts                 # Vite bundler configuration
├── tsconfig.json                  # TypeScript compiler settings
├── public/
│   ├── favicon.svg                # Vector location pin favicon
│   └── campus-board.jpg           # Reference campus illustration board
└── src/
    ├── main.tsx                   # Application entry point
    ├── App.tsx                    # Master coordinator & state management
    ├── types/
    │   └── campus.ts              # TypeScript interfaces for buildings, destinations, graph
    ├── data/
    │   ├── buildings.ts           # Verified & pending campus buildings
    │   ├── destinations.ts        # Verified outdoor POIs & parent-linked indoor rooms
    │   ├── walkingPaths.ts        # 13 Surveyed waypoints & edge configuration
    │   └── campusBoundary.ts      # Configurable GeoJSON campus boundary polygon
    ├── utils/
    │   ├── distance.ts            # Haversine distance, walking time, and node snapping
    │   └── routing.ts             # Dijkstra / A* graph solver & parent building resolution
    ├── hooks/
    │   └── useGeolocation.ts      # Browser GPS watcher hook with throttled updates
    ├── styles/
    │   ├── tokens.css             # Centralized design tokens (colors, typography, radii, z-index)
    │   ├── global.css             # CSS reset, dark graphite theme & Leaflet marker styling
    │   ├── map.css                # Fullscreen map container & status notifications
    │   ├── search.css             # Search bar, category chips & autocomplete dropdown
    │   ├── sheet.css              # Mobile bottom sheet & desktop sidebar
    │   ├── controls.css           # Floating map controls & navigation route card
    │   └── modal.css              # Campus reference board & graph inspector modals
    └── components/
        ├── MapView.tsx            # Leaflet map container with custom SVG divIcons & polylines
        ├── SearchBar.tsx          # Autocomplete search with aliases & keyboard navigation
        ├── CategoryFilter.tsx     # Horizontal category filter chips
        ├── DestinationSheet.tsx   # Details panel with verification badge & room listings
        ├── MapControls.tsx        # Recenter, GPS toggle, layer switcher, modal triggers
        ├── NavigationRouteCard.tsx# Active navigation route card & status notices
        ├── ReferenceBoardModal.tsx# Reference campus illustration viewer
        └── GraphInspectorModal.tsx# Waypoint table & survey verification engine
```

---

## 🚀 Running Locally

### Prerequisites
- Node.js $\ge 18$
- npm $\ge 9$

### Development Server
```bash
# Install dependencies
npm install

# Start local development server
npm run dev
```

Visit `http://localhost:5173/` in your browser.

### Production Build
```bash
# Type check and build bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 📍 Verified Coordinates Reference

| Location | Latitude | Longitude | Status |
| :--- | :--- | :--- | :--- |
| **Block A (Administrative Block)** | `8.593289` | `76.891544` | Verified |
| **Block D (Department Block)** | `8.593120` | `76.891261` | Verified |
| **Workshop Block** | `8.594360` | `76.891512` | Verified |
| **Main Gate** | `8.596149` | `76.890553` | Verified |
| **College Ground** | `8.595048` | `76.891735` | Verified |
| **Basketball Court** | `8.593901` | `76.890651` | Verified |
| **Badminton Court** | `8.594541` | `76.891598` | Verified |
| **Canteen** | `8.594173` | `76.891927` | Verified |
| **Main Pond** | `8.593840` | `76.891201` | Verified |
| **Kuppi Veedu (Bottle House)** | `8.594147` | `76.891585` | Verified |
| **Staff Parking Area** | `8.593685` | `76.891600` | Verified |
| **Student Parking Area** | `8.595361` | `76.890989` | Verified |
| **General Parking Area** | `8.595256` | `76.891062` | Verified |
| **Casting Yard** | `8.594510` | `76.892010` | Verified |
| **Central Library** | *Pending* | *Pending* | Awaiting Field Survey |
| **First-Year Department** | *Pending* | *Pending* | Awaiting Field Survey |

---

## 🔒 Security & Deployment Notes

- **Geolocation**: Browser geolocation requires a secure context (`https://` or `http://localhost`). When deployed to production, host behind HTTPS.
- **Backend-Free**: The current version is fully client-side and requires no database or backend server.
