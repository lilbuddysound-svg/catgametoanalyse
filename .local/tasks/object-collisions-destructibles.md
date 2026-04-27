# Object Collisions + Destructible Objects

## What & Why
Currently the cat passes through all environment objects — trees, rocks, buildings, crates, props. Attacks also have no effect on the world. This task adds:
1. Box colliders on all environment objects so the cat (and projectiles) physically collide with them.
2. A destructible object system: hit an object → it shakes, smokes, burns, breaks apart, then fades out and vanishes.

## Done looks like
- The cat cannot walk through trees, rocks, buildings, or any placed props.
- Alchemist fireballs and Predator paw strikes register hits on environment objects.
- A hit object shakes/jolts visibly, emits grey smoke particles, then glows orange (burning).
- After enough hits (HP depleted), the object cracks, breaks into pieces, and fades to transparent over ~1.5 seconds before being removed from the scene.
- Buildings in URBAN tiles can burn and dissipate the same way.
- Destroyed objects do not respawn while the player stays on the tile (session-only — no localStorage persistence needed).

## Out of scope
- NPC enemies (no enemies exist yet).
- Saving destroyed state to localStorage across sessions.
- Physics-simulated debris flying (pieces just fade in place, no ragdoll).

## Tasks
1. **DestructibleObject wrapper component** — Create a reusable `<DestructibleObject>` component that wraps any 3D mesh. It holds an HP value, a hit-registration function (callable from projectile and melee systems), a shake animation (rapid translate oscillation via useFrame), a smoke particle emitter (small instanced spheres rising upward), a burn glow (orange emissive + point light), and a break+fade sequence when HP reaches zero.

2. **Box colliders on SmallProps** — Wrap each prop (rock sphere, box, cylinder) in a Rapier `RigidBody` (type="fixed") with a matching `CuboidCollider`. Size the collider to the prop's geometry arguments. Also wrap in `<DestructibleObject>` so they can be hit and destroyed.

3. **Box colliders on EnvironmentObjects** — For each biome environment file (Forest, Urban, Castle, Ruins, Pyramid, etc.), wrap the primary structures (trees, walls, columns, buildings, rocks) in `RigidBody` fixed + `CuboidCollider`. Use a single bounding-box collider per distinct object — no trimesh. Wrap each in `<DestructibleObject>`.

4. **Projectile hit detection** — In `World3D`'s `ProjectilesLayer`, each active projectile checks distance each frame against all registered destructible objects. On collision radius overlap, call that object's `hit()` function with damage scaled by `chargeLevel`. Remove the projectile on first hit.

5. **Melee hit detection (Predator)** — In `Cat3D`, during the paw-swipe animation frames, check distance to nearby destructible objects (within ~3 units in front of cat). If within range, call `hit()` with melee damage.

6. **Shared object registry** — Use a lightweight module-level Map (`destructibleRegistry`) that DestructibleObject registers into on mount and unregisters on unmount. Projectile and melee systems query this map by position bucket for O(1) nearby-object lookup without prop drilling.

## Relevant files
- `artifacts/cat-sim-3d/src/components/SmallProps.tsx`
- `artifacts/cat-sim-3d/src/components/environments/index.tsx`
- `artifacts/cat-sim-3d/src/components/environments/Forest.tsx`
- `artifacts/cat-sim-3d/src/components/environments/Urban.tsx`
- `artifacts/cat-sim-3d/src/components/environments/Castle.tsx`
- `artifacts/cat-sim-3d/src/components/environments/Ruins.tsx`
- `artifacts/cat-sim-3d/src/components/environments/Pyramid.tsx`
- `artifacts/cat-sim-3d/src/components/World3D.tsx`
- `artifacts/cat-sim-3d/src/components/Cat3D.tsx`
- `artifacts/cat-sim-3d/src/components/TileChunk.tsx`
