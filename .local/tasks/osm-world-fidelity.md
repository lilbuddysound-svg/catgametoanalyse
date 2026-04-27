# OSM World Fidelity — Real-World Biome Accuracy

## What & Why
The game's world should be a faithful mirror of the real world wherever OSM data exists. Currently: beach maps to the Pyramid biome (wrong), roads are invisible, buildings have no real positions, river has no directional continuity, and there is no Mountain biome. This task makes every OSM feature type render as the real-world thing it represents.

## Done looks like
- **Beach**: tiles tagged `natural=beach` in OSM render a sandy tan ground, beach umbrellas, towels, deck chairs, seashells, palm trees, and gentle wave-foam at the water edge. No pyramids.
- **Sea**: tiles tagged as ocean/sea render as open water (animated blue surface) everywhere OSM says there is sea — not just near the player.
- **River**: tiles tagged as river/canal/stream render water in the direction the OSM way runs, so the river flows continuously across adjacent tiles matching its real heading.
- **Road**: OSM way segments tagged `highway=*` are rendered as actual flat road-surface strips (dark asphalt texture, dashed white centre line) passing through whichever tiles they cross.
- **Forest**: tiles tagged `natural=wood` or `landuse=forest` render dense varied trees. Already partially works — ensure tree density and visual match a real forest.
- **Mountain**: tiles tagged `natural=peak`, `natural=ridge`, or `landuse=quarry` render as a Mountain biome with rocky elevated terrain, boulders, and optional snow-cap objects. Add MOUNTAIN to the tile type enum and OSM mapping.
- **Buildings**: in URBAN tiles, OSM building footprints (where available in the fetched data) are extruded as 3D box buildings at their real positions within the tile. Buildings have flat roofs, vary in height by footprint size. Buildings are destructible (they can burn and dissipate — hooks into the system from Task 1).
- Biomes without OSM data continue to use the existing procedural fallback — no regression.

## Out of scope
- Interior building layouts (buildings are solid boxes only).
- Real-time OSM data updates while the game is running (cached on first load only).
- Traffic or moving vehicles on roads.
- Underwater gameplay in sea tiles (sea is a surface only).

## Tasks
1. **Add BEACH and MOUNTAIN tile types** — Add `BEACH` and `MOUNTAIN` to the `TileEnvType` union in `rng.ts`. Update `tileTypeFromCoords` distribution so they can also appear procedurally. Fix OSM `tagsToType`: map `natural=beach` → `BEACH`, map `natural=peak/ridge` → `MOUNTAIN`.

2. **Beach biome component** — Create `Beach.tsx` environment: sandy tan/cream ground plane, scattered seashells (small flat disc meshes), beach umbrellas (pole + tilted canopy), towel rectangles, a few palm trees (trunk cylinder + layered cone fronds), and a foam-line at the tile's sea-facing edge. Register in `environments/index.tsx`.

3. **Mountain biome component** — Create `Mountain.tsx` environment: grey rocky ground, large irregular boulder meshes (scaled icosahedra or box clusters), elevation change suggestion via ground plane slight tilt, sparse pine trees, and snow-cap patches on the tallest boulders (white disc on top). Register in `environments/index.tsx`.

4. **Road rendering layer** — Store OSM way geometry (highway segments) in the OSM cache alongside tile types. In `TileChunk`, render road segments as flat `PlaneGeometry` strips oriented along each way's bearing, with a dark grey material and a dashed centre-line using a repeating texture or UV-mapped stripe. Roads appear on top of any ground biome (position y≈0.05).

5. **River directional continuity** — Enhance OSM fetching to store the bearing (angle) of each river way crossing a tile. `River.tsx` reads the bearing and orients its water plane and flow-direction UV animation along the real river heading. Adjacent river tiles connect visually because their bearings are derived from the same OSM way.

6. **OSM building extrusion in Urban tiles** — Parse building footprint nodes from the OSM fetch into per-tile building records stored in the OSM cache. `Urban.tsx` reads these records and extrudes each footprint as a `BoxGeometry` (width × depth from footprint, height proportional to footprint area, min 4 units). Fall back to procedural box buildings when no footprint data is present. Buildings accept the `DestructibleObject` wrapper from Task 1 (import and wrap each building mesh).

7. **Sea tile visual polish** — Ensure `Sea.tsx` renders an animated water surface across the full tile with a deep blue material and slow UV-scrolling normal-map effect. Confirm OSM `natural=coastline` and `natural=water` both map to `SEA` correctly (fix any `lon ?? lng` fallback bugs).

## Relevant files
- `artifacts/cat-sim-3d/src/lib/rng.ts`
- `artifacts/cat-sim-3d/src/lib/osm.ts`
- `artifacts/cat-sim-3d/src/components/environments/index.tsx`
- `artifacts/cat-sim-3d/src/components/environments/River.tsx`
- `artifacts/cat-sim-3d/src/components/environments/Sea.tsx`
- `artifacts/cat-sim-3d/src/components/environments/Urban.tsx`
- `artifacts/cat-sim-3d/src/components/environments/Forest.tsx`
- `artifacts/cat-sim-3d/src/components/TileChunk.tsx`
- `artifacts/cat-sim-3d/src/components/World3D.tsx`
