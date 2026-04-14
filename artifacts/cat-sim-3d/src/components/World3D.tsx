import { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics, CuboidCollider, useRapier } from "@react-three/rapier";
import * as THREE from "three";
import { Cat3D, type AttackEvent } from "./Cat3D";
import { TileChunk } from "./TileChunk";
import { CameraRig } from "./CameraRig";
import { Collectibles, type CurrencyType } from "./Collectibles";
import { Birds } from "./Birds";
import {
  tileTypeFromCoords, TILE_SIZE, BIOME_ATMOSPHERE, getTileVariant,
  type TileEnvType, type AtmosphereSettings, type TileVariant, type WeatherType,
} from "@/lib/rng";
import {
  loadTiles, saveTile, saveTiles, savePosition, loadPosition,
  type SavedTile, type GearSet, type Currency,
} from "@/lib/storage";
import { getOSMTileType, loadOSMCache, saveOSMCache, fetchOSMTileMap, floodFillWater } from "@/lib/osm";
import { input } from "@/lib/input";

const RENDER_RADIUS = 2;

const PROJ_COLORS: Record<string, string> = {
  fire: "#ff5500", water: "#22aaff", earth: "#885533", wind: "#aaffdd",
};
const PROJ_EMISSIVE: Record<string, string> = {
  fire: "#ff2200", water: "#0055ff", earth: "#554422", wind: "#55ffbb",
};

interface ProjectileData {
  type: string; x: number; y: number; z: number;
  dx: number; dy: number; dz: number; life: number;
  chargeLevel?: number;  // 0-1 for Alchemist mega-fireball
}

function updateInput(e: KeyboardEvent, down: boolean) {
  if (down && (e.code === "Space" || e.code === "ArrowUp" || e.code === "ArrowDown")) e.preventDefault();
  switch (e.code) {
    case "KeyW": case "ArrowUp":     input.forward   = down; break;
    case "KeyS": case "ArrowDown":   input.backward  = down; break;
    case "KeyA": case "ArrowLeft":   input.left      = down; break;
    case "KeyD": case "ArrowRight":  input.right     = down; break;
    case "Space":
      if (down) { input.jump = true; input.jumpConsumed = false; }
      else input.jump = false;
      break;
    case "ShiftLeft":   case "ShiftRight":   input.run      = down; break;
    case "ControlLeft": case "ControlRight": input.sneak    = down; break;
    case "KeyH":
      if (down) input.hiss = true;
      break;
    case "KeyE":
      if (down) { input.attack = true; input.attackHeld = true; input.attackConsumed = false; }
      else { input.attack = false; input.attackHeld = false; }
      break;
    case "KeyB": input.interact = down; break;
  }
}

function resolveTileType(tileX: number, tileZ: number): TileEnvType {
  const osmType = getOSMTileType(tileX, tileZ);
  if (osmType) return osmType;
  return tileTypeFromCoords(tileX, tileZ);
}

function WeatherSystem({ weather }: { weather: WeatherType }) {
  const { camera } = useThree();
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy   = useMemo(() => new THREE.Object3D(), []);
  const COUNT   = weather === "storm" ? 280 : weather === "rain" ? 180 : weather === "snow" ? 120 : 0;
  const pos     = useRef<Float32Array>(new Float32Array(COUNT * 3));

  useEffect(() => {
    for (let i = 0; i < COUNT; i++) {
      pos.current[i * 3]     = (Math.random() - 0.5) * 90;
      pos.current[i * 3 + 1] = Math.random() * 55;
      pos.current[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
  }, [COUNT]);

  const fallSpeed = weather === "snow" ? 5 : weather === "storm" ? 40 : 22;
  const windX     = weather === "storm" ? 7 : weather === "rain" ? 2.5 : 0.5;

  useFrame((_, delta) => {
    if (!meshRef.current || COUNT === 0) return;
    for (let i = 0; i < COUNT; i++) {
      pos.current[i * 3]     += windX * delta;
      pos.current[i * 3 + 1] -= fallSpeed * delta;
      if (pos.current[i * 3 + 1] < -5) {
        pos.current[i * 3 + 1] = 52;
        pos.current[i * 3]     = (Math.random() - 0.5) * 90;
        pos.current[i * 3 + 2] = (Math.random() - 0.5) * 90;
      }
      dummy.position.set(
        camera.position.x + pos.current[i * 3],
        camera.position.y + pos.current[i * 3 + 1],
        camera.position.z + pos.current[i * 3 + 2],
      );
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (COUNT === 0 || weather === "clear" || weather === "fog") return null;
  const isSnow = weather === "snow";
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
      {isSnow
        ? <sphereGeometry args={[0.09, 4, 4]} />
        : <cylinderGeometry args={[0.018, 0.018, 0.55, 3]} />}
      <meshStandardMaterial color={isSnow ? "#e8f4ff" : "#88aadd"} transparent opacity={isSnow ? 0.88 : 0.5} roughness={0.1} />
    </instancedMesh>
  );
}

function SceneEnvironment({
  biome, variant, onTimeUpdate,
}: { biome: AtmosphereSettings; variant: TileVariant; onTimeUpdate: (t: number) => void }) {
  const { scene } = useThree();
  const { world } = useRapier();
  const ambRef     = useRef<THREE.AmbientLight>(null!);
  const sunRef     = useRef<THREE.DirectionalLight>(null!);
  const starMatRef = useRef<THREE.PointsMaterial>(null!);

  const curSky  = useRef(new THREE.Color(biome.sky));
  const curFogC = useRef(new THREE.Color(biome.fogColor));
  const curAmbC = useRef(new THREE.Color(biome.ambientColor));
  const curSunC = useRef(new THREE.Color(biome.sunColor));
  const curFogN = useRef(biome.fogNear); const curFogF = useRef(biome.fogFar);
  const curAmbI = useRef(biome.ambientIntensity); const curSunI = useRef(biome.sunIntensity);
  const curGrav = useRef(-22 * variant.gravityMultiplier);

  const tgtSky  = useRef(new THREE.Color(biome.sky));
  const tgtFogC = useRef(new THREE.Color(biome.fogColor));
  const tgtAmbC = useRef(new THREE.Color(biome.ambientColor));
  const tgtSunC = useRef(new THREE.Color(biome.sunColor));
  const FOG_FAR_CAP = 320; // cap so edge tiles are always hidden by fog
  const clampGrav = (g: number) => Math.min(Math.max(g, 0.8), 1.22); // ±22% gravity variance only
  const tgtFogN = useRef(biome.fogNear * variant.fogMultiplier);
  const tgtFogF = useRef(Math.min(biome.fogFar * variant.fogMultiplier, FOG_FAR_CAP));
  const tgtAmbI = useRef(biome.ambientIntensity); const tgtSunI = useRef(biome.sunIntensity);
  const tgtGrav = useRef(-22 * clampGrav(variant.gravityMultiplier));

  const dayTime    = useRef(variant.dayTimeOffset ?? 8);
  const updateTick = useRef(0);

  useEffect(() => {
    tgtSky.current.set(biome.sky);       tgtFogC.current.set(biome.fogColor);
    tgtAmbC.current.set(biome.ambientColor); tgtSunC.current.set(biome.sunColor);
    tgtFogN.current = biome.fogNear * variant.fogMultiplier;
    tgtFogF.current = Math.min(biome.fogFar * variant.fogMultiplier, FOG_FAR_CAP);
    tgtAmbI.current = biome.ambientIntensity; tgtSunI.current = biome.sunIntensity;
    tgtGrav.current = -22 * clampGrav(variant.gravityMultiplier);
  }, [biome, variant]);

  useEffect(() => {
    scene.background = new THREE.Color(biome.sky);
    scene.fog = new THREE.Fog(biome.fogColor, biome.fogNear, biome.fogFar);
  }, []);

  // Night vision: cats see in dark — ambient stays bright, greenish tint
  const NIGHT_COL = useMemo(() => new THREE.Color("#07120a"), []);
  const NIGHT_AMB = useMemo(() => new THREE.Color("#2a5038"), []);
  const DUSK_COL  = useMemo(() => new THREE.Color("#cc4411"), []);
  const DUSK_SUN  = useMemo(() => new THREE.Color("#ff7733"), []);

  useFrame((_, delta) => {
    const L = 0.013;
    dayTime.current = (dayTime.current + delta * 0.08) % 24;
    const t = dayTime.current / 24;
    const rawDay  = Math.sin((t - 0.25) * Math.PI * 2);
    const dayFac  = Math.max(0, rawDay);
    const duskFac = Math.max(0, 0.5 - Math.abs(rawDay)) * 2;
    const nightBlend = 1 - dayFac;

    curSky.current.lerp(tgtSky.current, L);  curFogC.current.lerp(tgtFogC.current, L);
    curAmbC.current.lerp(tgtAmbC.current, L); curSunC.current.lerp(tgtSunC.current, L);
    curFogN.current += (tgtFogN.current - curFogN.current) * L;
    curFogF.current += (tgtFogF.current - curFogF.current) * L;
    curAmbI.current += (tgtAmbI.current - curAmbI.current) * L;
    curSunI.current += (tgtSunI.current - curSunI.current) * L;

    // 60% less darkness: nightBlend multipliers reduced by 0.6
    const finalSky = curSky.current.clone().lerp(DUSK_COL, duskFac * 0.38).lerp(NIGHT_COL, nightBlend * 0.37);
    const finalFog = curFogC.current.clone().lerp(DUSK_COL, duskFac * 0.28).lerp(NIGHT_COL, nightBlend * 0.35);

    if (scene.background instanceof THREE.Color) scene.background.copy(finalSky);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(finalFog);
      scene.fog.near = curFogN.current; scene.fog.far = curFogF.current;
    }

    const sunAngle = (t - 0.25) * Math.PI * 2;
    if (sunRef.current) {
      sunRef.current.position.set(Math.cos(sunAngle) * 160, Math.sin(sunAngle) * 160, 60);
      sunRef.current.color.copy(curSunC.current.clone().lerp(DUSK_SUN, duskFac * 0.75));
      sunRef.current.intensity = curSunI.current * dayFac;
    }
    if (ambRef.current) {
      // Night vision: minimum 1.05 (60% less dark than before), gentle tint
      ambRef.current.color.copy(curAmbC.current.clone().lerp(NIGHT_AMB, nightBlend * 0.35));
      ambRef.current.intensity = Math.max(1.05, curAmbI.current * (dayFac * 0.9 + 0.1) + nightBlend * 0.65);
    }
    if (starMatRef.current) {
      starMatRef.current.opacity = Math.min(1, Math.max(0, nightBlend - 0.08) * 1.2);
    }

    curGrav.current += (tgtGrav.current - curGrav.current) * 0.022;
    world.gravity.y = curGrav.current;

    updateTick.current += delta;
    if (updateTick.current > 3) { updateTick.current = 0; onTimeUpdate(dayTime.current); }
  });

  const starPositions = useMemo(() => {
    const n = 800; const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const phi = Math.acos(Math.random() * 2 - 1); const theta = Math.random() * Math.PI * 2; const r = 750;
      arr[i*3] = r*Math.sin(phi)*Math.cos(theta); arr[i*3+1] = Math.abs(r*Math.sin(phi)*Math.sin(theta))+30; arr[i*3+2] = r*Math.cos(phi);
    }
    return arr;
  }, []);

  return (
    <>
      <ambientLight ref={ambRef} intensity={biome.ambientIntensity} color={biome.ambientColor} />
      <directionalLight ref={sunRef} position={[80, 120, 80]} intensity={biome.sunIntensity} color={biome.sunColor}
        castShadow shadow-mapSize-width={256} shadow-mapSize-height={256}
        shadow-camera-near={1} shadow-camera-far={200}
        shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
      <hemisphereLight groundColor={biome.hemiGround} intensity={0.28} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={800} array={starPositions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial ref={starMatRef} color="white" size={2} sizeAttenuation opacity={0} transparent />
      </points>
    </>
  );
}

// Cat house at spawn tile center
function CatHouse() {
  const hx = 75 + 22, hz = 75 - 8; // slightly to the side of spawn
  const wallColor  = "#c8a07a";
  const roofColor  = "#7a3820";
  const doorColor  = "#4a2810";
  return (
    <group position={[hx, 0, hz]}>
      {/* Walls */}
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 2.8, 3.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      {/* Roof (two wedge halves) */}
      <mesh position={[0, 3.25, 0]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[4.8, 0.22, 4.4]} />
        <meshStandardMaterial color={roofColor} roughness={0.75} />
      </mesh>
      <mesh position={[0, 3.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[3.4, 1.1, 3.4]} />
        <meshStandardMaterial color={roofColor} roughness={0.75} />
      </mesh>
      {/* Door */}
      <mesh position={[0, 0.9, 1.91]} castShadow>
        <boxGeometry args={[0.9, 1.8, 0.1]} />
        <meshStandardMaterial color={doorColor} roughness={0.9} />
      </mesh>
      {/* Window left */}
      <mesh position={[-1.3, 1.55, 1.92]}>
        <boxGeometry args={[0.7, 0.7, 0.06]} />
        <meshStandardMaterial color="#aaddff" transparent opacity={0.7} roughness={0.1} />
      </mesh>
      {/* Window right */}
      <mesh position={[1.3, 1.55, 1.92]}>
        <boxGeometry args={[0.7, 0.7, 0.06]} />
        <meshStandardMaterial color="#aaddff" transparent opacity={0.7} roughness={0.1} />
      </mesh>
      {/* Chimney */}
      <mesh position={[1.2, 4.2, -0.8]} castShadow>
        <boxGeometry args={[0.55, 1.2, 0.55]} />
        <meshStandardMaterial color="#6a4030" roughness={0.9} />
      </mesh>
      {/* Name sign */}
      <mesh position={[0, 0.3, 2.0]}>
        <boxGeometry args={[2.0, 0.4, 0.08]} />
        <meshStandardMaterial color="#d4a878" roughness={0.8} />
      </mesh>
    </group>
  );
}

// --- Magic projectile renderer with sparkle trail ---
// Uses 5 pre-allocated sphere meshes + 1 InstancedMesh for sparkles + 5 PointLights
// Everything is pre-allocated — zero GC per frame.
const SPARK_COUNT = 32;   // total spark instances across all active projectiles
const _spmat     = new THREE.Matrix4();
const _sppos     = new THREE.Vector3();
const _spscale   = new THREE.Vector3();
const _spquat    = new THREE.Quaternion();
const _spcol     = new THREE.Color();          // reused every frame — no GC
const _spHide    = new THREE.Vector3(0, -9999, 0);
const _spTiny    = new THREE.Vector3(0.001, 0.001, 0.001);

interface SparkData { x: number; y: number; z: number; life: number; maxLife: number; vx: number; vy: number; vz: number; type: string }

function ProjectilesLayer({ projRef }: { projRef: React.MutableRefObject<ProjectileData[]> }) {
  const r0 = useRef<THREE.Mesh>(null!);
  const r1 = useRef<THREE.Mesh>(null!);
  const r2 = useRef<THREE.Mesh>(null!);
  const r3 = useRef<THREE.Mesh>(null!);
  const r4 = useRef<THREE.Mesh>(null!);

  // Point lights — one per projectile slot (follow the fireball)
  const l0 = useRef<THREE.PointLight>(null!);
  const l1 = useRef<THREE.PointLight>(null!);
  const l2 = useRef<THREE.PointLight>(null!);
  const l3 = useRef<THREE.PointLight>(null!);
  const l4 = useRef<THREE.PointLight>(null!);

  // Sparkle instanced mesh
  const sparkMesh = useRef<THREE.InstancedMesh>(null!);

  // Spark state pool — ring buffer
  const sparks    = useRef<SparkData[]>(
    Array.from({ length: SPARK_COUNT }, () => ({ x: 0, y: 0, z: 0, life: 0, maxLife: 0.3, vx: 0, vy: 0, vz: 0, type: "fire" }))
  );
  const sparkHead = useRef(0);
  const spawnTimer = useRef(0);

  useFrame((_, delta) => {
    const refs   = [r0, r1, r2, r3, r4];
    const lights = [l0, l1, l2, l3, l4];
    const alive: ProjectileData[] = [];

    for (const p of projRef.current) { p.life -= delta; if (p.life > 0) alive.push(p); }
    projRef.current = alive;

    // Spawn new sparks at the position of each active projectile
    spawnTimer.current += delta;
    if (spawnTimer.current >= 0.03) {   // emit every 30ms
      spawnTimer.current = 0;
      for (let i = 0; i < alive.length; i++) {
        const p  = alive[i];
        const sp = sparks.current[sparkHead.current % SPARK_COUNT];
        const speed = 1.8 + Math.random() * 2.5;
        const ang   = Math.random() * Math.PI * 2;
        const up    = (Math.random() - 0.3) * 2;
        sp.x = p.x; sp.y = p.y; sp.z = p.z;
        sp.vx = Math.cos(ang) * speed; sp.vy = up * speed; sp.vz = Math.sin(ang) * speed;
        sp.maxLife = 0.18 + Math.random() * 0.2;
        sp.life    = sp.maxLife;
        sp.type    = p.type;
        sparkHead.current++;
      }
    }

    // Advance spark positions
    for (const sp of sparks.current) {
      if (sp.life <= 0) continue;
      sp.life -= delta;
      sp.x += sp.vx * delta;
      sp.y += sp.vy * delta;
      sp.z += sp.vz * delta;
      sp.vy -= 4 * delta;  // gravity drag
    }

    // Update instanced mesh matrices
    const im = sparkMesh.current;
    if (im) {
      let idx = 0;
      for (const sp of sparks.current) {
        if (idx >= SPARK_COUNT) break;
        const frac = Math.max(0, sp.life / sp.maxLife);
        if (sp.life > 0 && frac > 0) {
          const s = 0.09 + frac * 0.13;
          _sppos.set(sp.x, sp.y, sp.z);
          _spscale.set(s, s, s);
          _spmat.compose(_sppos, _spquat, _spscale);
          im.setMatrixAt(idx, _spmat);
          // Color: fire = hot orange→yellow fade; others get a tint
          if (sp.type === "fire") {
            _spcol.setHSL(0.08 + frac * 0.06, 1, 0.55 + frac * 0.3);
          } else {
            _spcol.setStyle(PROJ_COLORS[sp.type] ?? "#ffffff");
          }
          im.setColorAt(idx, _spcol);
        } else {
          _spmat.compose(_spHide, _spquat, _spTiny);
          im.setMatrixAt(idx, _spmat);
        }
        idx++;
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }

    // Main projectile balls + lights
    refs.forEach((ref, i) => {
      const mesh  = ref.current; if (!mesh) return;
      const light = lights[i].current;
      if (i >= alive.length) {
        mesh.visible = false;
        if (light) light.intensity = 0;
        return;
      }
      const p = alive[i];
      const cl = p.chargeLevel ?? 0;
      // Speed: base 32 u/s; mega fireballs are slower (more dramatic)
      const speed = cl > 0 ? Math.max(14, 32 - cl * 12) : 32;
      p.x += p.dx * speed * delta;
      p.y += p.dy * speed * delta;
      p.z += p.dz * speed * delta;
      mesh.position.set(p.x, p.y, p.z);
      mesh.rotation.y += delta * (cl > 0 ? 2 : 4);
      mesh.visible = true;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.color.setStyle(PROJ_COLORS[p.type] ?? "#ffffff");
      mat.emissive.setStyle(PROJ_EMISSIVE[p.type] ?? "#888888");
      // Scale by chargeLevel: 1× at 0 charge → 6× at full charge (≈5× bigger than cat body)
      const baseRadius = 1 + cl * 5;
      const pulse = 1 + Math.sin(p.life * 18) * 0.09;
      mesh.scale.setScalar(baseRadius * pulse);
      mat.emissiveIntensity = 1.8 + cl * 5;

      // Point light follows ball — bigger light for mega shots
      if (light) {
        light.position.set(p.x, p.y, p.z);
        light.color.setStyle(PROJ_EMISSIVE[p.type] ?? "#ff5500");
        light.intensity = (3.5 + cl * 12) + Math.sin(p.life * 22) * 1.2;
        light.distance  = 14 + cl * 26;
      }
    });
  });

  return (
    <>
      {/* Main fireball spheres */}
      {([r0, r1, r2, r3, r4] as const).map((ref, i) => (
        <mesh key={i} ref={ref} visible={false} castShadow>
          <sphereGeometry args={[0.42, 10, 8]} />
          <meshStandardMaterial emissiveIntensity={1.8} transparent opacity={0.95} roughness={0.05} metalness={0.1} />
        </mesh>
      ))}

      {/* Per-projectile point lights (no shadows — cheap) */}
      <pointLight ref={l0} intensity={0} distance={14} decay={2} castShadow={false} />
      <pointLight ref={l1} intensity={0} distance={14} decay={2} castShadow={false} />
      <pointLight ref={l2} intensity={0} distance={14} decay={2} castShadow={false} />
      <pointLight ref={l3} intensity={0} distance={14} decay={2} castShadow={false} />
      <pointLight ref={l4} intensity={0} distance={14} decay={2} castShadow={false} />

      {/* Sparkle trail — single instanced draw call for all sparks */}
      <instancedMesh ref={sparkMesh} args={[undefined, undefined, SPARK_COUNT]} castShadow={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          emissive="#ff8800"
          emissiveIntensity={2.2}
          transparent
          opacity={0.88}
          roughness={0.1}
          toneMapped={false}
        />
      </instancedMesh>
    </>
  );
}

interface SceneProps {
  catRef: React.RefObject<THREE.Group>;
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number; currentTileZ: number;
  currentTileType: TileEnvType; currentVariant: TileVariant;
  isTransformed: boolean; isInWater: boolean; level: number;
  furColor: string; attackType: string; equipped: GearSet; catClass: string;
  projRef: React.MutableRefObject<ProjectileData[]>;
  onFrame: () => void; onTimeUpdate: (t: number) => void;
  onCollect: (type: CurrencyType) => void;
  onAttackFired: (ev: AttackEvent) => void;
  onPawsChange: (active: boolean, count: number) => void;
}

function FrameTicker({ onFrame }: { onFrame: () => void }) { useFrame(onFrame); return null; }

function Scene({
  catRef, visitedTiles, currentTileX, currentTileZ, currentTileType, currentVariant,
  isTransformed, isInWater, level, furColor, attackType, equipped, catClass, projRef,
  onFrame, onTimeUpdate, onCollect, onAttackFired, onPawsChange,
}: SceneProps) {
  const biome = BIOME_ATMOSPHERE[currentTileType] ?? BIOME_ATMOSPHERE.PLAINS;

  const tiles: Array<{ tx: number; tz: number; isFog: boolean; withPhysics: boolean; type: TileEnvType | null }> = [];
  for (let dx = -RENDER_RADIUS; dx <= RENDER_RADIUS; dx++) {
    for (let dz = -RENDER_RADIUS; dz <= RENDER_RADIUS; dz++) {
      const tx = currentTileX + dx; const tz = currentTileZ + dz;
      const saved = visitedTiles[`${tx}:${tz}`];
      // Only inner ring tiles (|dx|≤1 AND |dz|≤1) need physics — outer fog ring is visual only
      const withPhysics = !saved ? (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) : true;
      tiles.push({ tx, tz, isFog: !saved, withPhysics, type: saved?.type ?? null });
    }
  }

  return (
    <>
      <Physics gravity={[0, -22, 0]} timeStep="vary">
        <SceneEnvironment biome={biome} variant={currentVariant} onTimeUpdate={onTimeUpdate} />
        <WeatherSystem weather={currentVariant.weather} />
        <CuboidCollider args={[8000, 1, 8000]} position={[0, -5, 0]} />
        {tiles.map(({ tx, tz, isFog, withPhysics, type }) => (
          <TileChunk key={`${tx}:${tz}`} tileX={tx} tileZ={tz} type={type} isFog={isFog} fogColor={biome.fogColor} withPhysics={withPhysics} />
        ))}
        <Cat3D
          catRef={catRef}
          isTransformed={isTransformed}
          isInWater={isInWater}
          level={level}
          furColor={furColor}
          attackType={attackType}
          equipped={equipped}
          catClass={catClass as import("@/lib/storage").CatClass}
          onAttackFired={onAttackFired}
          onPawsChange={onPawsChange}
        />
      </Physics>
      <Collectibles
        currentTileX={currentTileX}
        currentTileZ={currentTileZ}
        visitedTiles={visitedTiles}
        catRef={catRef}
        onCollect={onCollect}
      />
      <CatHouse />
      <Birds catRef={catRef} />
      <ProjectilesLayer projRef={projRef} />
      <CameraRig catRef={catRef} />
      <FrameTicker onFrame={onFrame} />
    </>
  );
}

interface Props {
  isTransformed?: boolean;
  furColor: string; attackType: string; equipped: GearSet; level: number; catClass: string;
  onTileChange: (tileX: number, tileZ: number, type: TileEnvType) => void;
  getCurrentTile: (tileX: number, tileZ: number) => void;
  onDayTimeChange: (t: number) => void;
  onCollect: (type: CurrencyType) => void;
  onOpenShop: () => void;
  onPawsChange: (active: boolean, count: number) => void;
}

export function World3D({
  isTransformed = false, furColor, attackType, equipped, level, catClass = "predator",
  onTileChange, getCurrentTile, onDayTimeChange, onCollect, onOpenShop, onPawsChange,
}: Props) {
  const catRef       = useRef<THREE.Group>(null!);
  const [visitedTiles, setVisitedTiles] = useState<Record<string, SavedTile>>(loadTiles);
  const [currentTile, setCurrentTile]   = useState({ x: 0, z: 0 });
  const lastTileRef  = useRef<string>("X");
  const saveTimerRef = useRef(0);
  const projRef      = useRef<ProjectileData[]>([]);
  const shopCooldown = useRef(0);
  const osmMapRef    = useRef<Map<string, TileEnvType> | null>(null);

  const currentTileType: TileEnvType =
    (visitedTiles[`${currentTile.x}:${currentTile.z}`]?.type as TileEnvType) ?? "PLAINS";
  const currentVariant = getTileVariant(currentTile.x, currentTile.z);
  const isInWater = currentTileType === "RIVER" || currentTileType === "SEA";

  useEffect(() => {
    loadOSMCache();
    // Request GPS → fetch real-world OSM terrain map for the local area
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const origin = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          // Store origin so GeoMap and Minimap can render OSM tile images
          const cached = loadOSMCache();
          const needRefetch = !cached ||
            Math.abs((cached.origin?.lat ?? 0) - origin.lat) > 0.02 ||
            Math.abs((cached.origin?.lon ?? 0) - origin.lon) > 0.02;
          if (needRefetch) {
            try {
              const map = await fetchOSMTileMap(origin);
              saveOSMCache(map, origin);
              osmMapRef.current = map;
            } catch {
              // OSM fetch failed silently — terrain falls back to procedural
            }
          }
        },
        () => { /* GPS denied or unavailable — proceed with procedural terrain */ },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
      );
    }

    const saved = loadPosition();
    if (saved && catRef.current) catRef.current.position.set(saved.x, saved.y, saved.z);

    const initialKey = "0:0";
    if (!loadTiles()[initialKey]) {
      const type = resolveTileType(0, 0);
      saveTile(0, 0, type);
      setVisitedTiles(prev => ({ ...prev, [initialKey]: { type, visitedAt: Date.now() } }));
    }

    const kd = (e: KeyboardEvent) => updateInput(e, true);
    const ku = (e: KeyboardEvent) => updateInput(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, []);

  const getOSMMap = useCallback((): Map<string, TileEnvType> => {
    if (!osmMapRef.current) {
      const cached = loadOSMCache();
      osmMapRef.current = cached?.map ?? new Map();
    }
    return osmMapRef.current;
  }, []);

  const canShopRef = useRef(false);
  useEffect(() => { canShopRef.current = currentTileType === "MARKET_BAZAAR"; }, [currentTileType]);

  const catClassRef = useRef(catClass);
  catClassRef.current = catClass;

  const handleAttackFired = useCallback((ev: AttackEvent) => {
    if (projRef.current.length >= 5) projRef.current.shift();
    // Alchemist: life scales with charge — bigger ball travels longer
    const cl = ev.chargeLevel ?? 0;
    const life = catClassRef.current === "alchemist" ? 1.2 + cl * 2.8 : 3.5;
    projRef.current.push({
      type: ev.type, life,
      x: ev.position.x, y: ev.position.y, z: ev.position.z,
      dx: ev.direction.x, dy: ev.direction.y, dz: ev.direction.z,
      chargeLevel: cl,
    });
  }, []);

  const handleFrame = useCallback(() => {
    const cat = catRef.current;
    if (!cat) return;

    // Shop trigger
    shopCooldown.current = Math.max(0, shopCooldown.current - 0.016);
    if (input.interact && canShopRef.current && shopCooldown.current <= 0) {
      shopCooldown.current = 0.8;
      input.interact = false;
      onOpenShop();
    }

    const tileX = Math.floor(cat.position.x / TILE_SIZE);
    const tileZ = Math.floor(cat.position.z / TILE_SIZE);
    const key   = `${tileX}:${tileZ}`;

    if (key !== lastTileRef.current) {
      lastTileRef.current = key;
      setCurrentTile({ x: tileX, z: tileZ });
      getCurrentTile(tileX, tileZ);

      const existing = loadTiles()[key];
      if (!existing) {
        const type        = resolveTileType(tileX, tileZ);
        const newEntries: Array<{ tileX: number; tileZ: number; type: TileEnvType }> = [{ tileX, tileZ, type }];
        if (type === "SEA" || type === "RIVER") {
          const osmMap  = getOSMMap();
          const flooded = floodFillWater(tileX, tileZ, osmMap, loadTiles());
          for (const f of flooded) newEntries.push(f);
        }
        saveTiles(newEntries);
        const patch: Record<string, SavedTile> = {};
        for (const e of newEntries) patch[`${e.tileX}:${e.tileZ}`] = { type: e.type, visitedAt: Date.now() };
        setVisitedTiles(prev => ({ ...prev, ...patch }));
        onTileChange(tileX, tileZ, type);
      }
    }

    saveTimerRef.current++;
    if (saveTimerRef.current > 300) {
      saveTimerRef.current = 0;
      savePosition({ x: cat.position.x, y: cat.position.y, z: cat.position.z, rot: cat.rotation.y });
    }
  }, [onTileChange, getCurrentTile, getOSMMap, onOpenShop]);

  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} dpr={1} camera={{ fov: 65, near: 0.3, far: 500 }} gl={{ powerPreference: "high-performance", antialias: false }} style={{ position: "fixed", inset: 0 }}>
      <Scene
        catRef={catRef} visitedTiles={visitedTiles}
        currentTileX={currentTile.x} currentTileZ={currentTile.z}
        currentTileType={currentTileType} currentVariant={currentVariant}
        isTransformed={isTransformed} isInWater={isInWater} level={level}
        furColor={furColor} attackType={attackType} equipped={equipped} catClass={catClass}
        projRef={projRef}
        onFrame={handleFrame} onTimeUpdate={onDayTimeChange}
        onCollect={onCollect} onAttackFired={handleAttackFired}
        onPawsChange={onPawsChange}
      />
    </Canvas>
  );
}
