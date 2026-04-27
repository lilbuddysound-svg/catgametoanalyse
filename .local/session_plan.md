# Cat Sim 3D - Multi-fix Session

## Issues to Fix
1. Backpack wearable slots visual grid
2. Performance: frustum tile culling, lighter fog tiles, trim physics
3. Map/minimap OSM overlay (needs GPS origin - add fallback request)
4. New cat button unclickable (MobileControls z-index blocking HUD)
5. Attack button duplicate (MobileControls ⚔ + HUD class button)
6. Fog of war (visible shapes from far - cap fogFar, fog tile color fix)
7. Jumping inconsistency (variable gravity - clamp multiplier range)
8. Darkness -60% (increase ambient minimums)
9. Wind lines radial (from vanishing point toward viewer)
10. Get stuck in objects - Get Home button
11. Spawn at tile center (75,5,75), add cat house
12. Graphics performance improvement

## Files
- input.ts, MobileControls.tsx, HUD3D.tsx, App.tsx
- WindEffect.tsx, Cat3D.tsx, World3D.tsx, TileChunk.tsx
- Inventory.tsx, GeoMap.tsx, Minimap.tsx

## Status
- [ ] All changes
