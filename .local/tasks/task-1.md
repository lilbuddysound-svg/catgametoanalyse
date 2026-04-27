---
title: Fix collision, OSM map tiles, ability cooldowns
---
# Fix Collision, Map OSM Tiles, Cooldown UI

  ## What & Why
  Three gameplay polish items left over from the previous build session:
  1. The cat can clip into or through the floor because the grounded detection is velocity-based and the RigidBody can rotate on impact.
  2. The World Map screen shows only colored game-tile squares on a black background; it should show real OpenStreetMap imagery underneath as a geographic reference.
  3. Class abilities (Predator paw, Alchemist fireball, Phara-cat heal) fire instantly with no cooldown feedback. Players need to see when an ability is ready vs on cooldown, and Alchemist should feel like it has a brief cast wind-up.

  ## Done looks like
  - Cat no longer sinks into or bounces through terrain; it rests cleanly on surfaces and the jump counter resets reliably on landing.
  - The World Map (M key, full-screen mode) shows OpenStreetMap tile imagery behind the colored biome grid, aligned to the in-game tile origin stored in localStorage.
  - The attack button in the HUD shows a radial sweep/dim overlay while the ability is on cooldown, then brightens and pulses when ready again.
  - Alchemist shows a brief 0.6-second charge bar under the attack button before the fireball launches.
  - Cooldown durations: Predator paw ~0.6s, Alchemist fireball ~2.0s, Phara-cat heal ~5.0s.

  ## Out of scope
  - Minimap (the small corner overlay, mode 2) does not need OSM tiles yet — only the full-screen map (mode 1) does.
  - New class abilities or damage numbers.
  - Multiplayer or server-side state.

  ## Tasks
  1. **Lock RigidBody rotation + fix grounded detection** — Add `lockRotations` to the cat's RigidBody so it never tips. Replace the velocity-only grounded check with a short downward Rapier raycast from the capsule base so landing is detected accurately even on sloped terrain.

  2. **OSM tile underlay in GeoMap** — Read `catSim3d_osmOrigin` (lat/lng) from localStorage. Convert each visible game tile coordinate to the corresponding OSM tile index at zoom 16. Render the OSM tile images as an absolutely-positioned background layer inside the map viewport behind the colored biome squares. Tiles load lazily as `<img>` elements (OSM serves CORS-open PNG tiles).

  3. **Per-class attack cooldown + Alchemist cast bar** — Track a cooldown ref in Cat3D per class. After an attack fires, start the cooldown timer (class-specific duration). Pass cooldown progress (0 = ready, 1 = just fired) up to HUD3D via a new prop. In HUD3D, render a partial radial arc SVG overlay on the attack button that shrinks as the cooldown drains, plus a thin horizontal charge bar beneath the button that fills over 0.6 seconds for the Alchemist before the fireball launches.

  ## Relevant files
  - `artifacts/cat-sim-3d/src/components/Cat3D.tsx:1-120`
  - `artifacts/cat-sim-3d/src/components/Cat3D.tsx:120-301`
  - `artifacts/cat-sim-3d/src/components/HUD3D.tsx`
  - `artifacts/cat-sim-3d/src/components/GeoMap.tsx`
  - `artifacts/cat-sim-3d/src/components/World3D.tsx:313-348`
  - `artifacts/cat-sim-3d/src/App.tsx`
  - `artifacts/cat-sim-3d/src/lib/storage.ts`