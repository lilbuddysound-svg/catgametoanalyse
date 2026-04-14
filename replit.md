# Cat Simulator

## Overview

Cat Simulator is a web-based geolocated cat exploration RPG built as a pnpm monorepo. Players upload a real cat photo to create their avatar, spawn at their GPS location, and explore a procedurally generated 2D tile world. The game features a level 1-10 progression system with a transformation at level 10, a kitty house mechanic, and a cat care protocol.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS (artifacts/cat-simulator)
- **Backend**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for API server)
- **Game rendering**: HTML5 Canvas 2D

## Architecture

### Frontend (artifacts/cat-simulator)
- **SetupScreen**: Cat name input + photo upload
- **GameCanvas**: 2D tile-based world renderer using HTML5 Canvas
- **Joystick**: Touch/mouse virtual joystick for movement
- **HUD**: Level, XP bar, home status
- **StatsModal**: Cat stats overview
- **LostCatModal**: Cat care recovery ritual (10 attempts)
- **TransformationModal**: Level 10 celebration

### Backend (artifacts/api-server)
- **Cats routes**: CRUD + XP/leveling system
- **Tiles routes**: Procedural generation + MasterMap persistence
- **Sessions routes**: Game session management + cat care protocol

### Database Tables
- **cats**: Player cat profiles with level, XP, speed, jump, personality
- **tiles**: Persistent MasterMap tiles with biome, seed, features
- **sessions**: Game sessions tracking home position, lost status

### Game Mechanics
- 16 biome types (anime village, enchanted forest, golden city, sci-fi hub, etc.)
- Tile generation seeded by grid coordinates (deterministic)
- XP earned by exploring new tiles (+10 XP per new tile)
- Level 1-10 with increasing speed and jump stats
- Level 10 transformation to "big cat" with stat bonuses
- Kitty house spawns at session start position
- Cat care: must return home before closing app

## Cat Simulator 3D (artifacts/cat-sim-3d)

A separate 3D WebGL cat simulator built with React Three Fiber + Rapier physics.

### Class System
- **Predator**: Paw melee attack, damage resistant, crouch 3s → 90% transparent (stealth via Three.js material traverse)
- **Alchemist**: Fireball range = TILE_SIZE/4 ≈ 37.5m (life 1.18s at 32u/s), 82% move speed
- **Phara-cat**: 125% move speed, no attack, E heals +18 HP, auto-jumps on damage, fast idle regen (6 HP/s)

### HP System
- 100 HP max; green bar in HUD (turns yellow at <55%, red at <28%)
- Swim damage: −1 HP/0.5s (Predator: −0.5, Phara-cat: −1.5)
- Regen: Phara-cat idle +3 HP/0.5s; others +0.06 HP/0.5s
- `input.autoJump = true` triggers Phara-cat auto-jump from Cat3D

### Performance (cat-sim-3d Canvas)
- `dpr={1}`, `antialias: false`, `powerPreference: "high-performance"`
- Shadow map: 256×256; `far: 500`

### Camera
- CameraRig: BASE_DIST=14, zooms to MAX_ZOOM=10 extra when sprinting (smooth lerp)
- Hard cap at MAX_DIST=24 units horizontal so it never drifts infinitely

### Wind Effect
- `WindEffect.tsx` polls `input.run && (forward||backward)` every 90ms
- CSS-animated horizontal streaks with pre-computed data (no Math.random in render)

### localStorage keys
- `catSim3d_tiles`, `catSim3d_pos`, `catSim3d_cat`, `catSim3d_gps`, `catSim3d_currency`, `catSim3d_gear`, `catSim3d_equipped`, `catSim3d_custom`, `catSim3d_osmMap`, `catSim3d_osmOrigin`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/cat-simulator run dev` — run game frontend locally

## Controls
- **Touch/Mouse**: Virtual joystick (bottom-left) + Jump button
- **Keyboard**: WASD or Arrow keys for movement, Space for jump
