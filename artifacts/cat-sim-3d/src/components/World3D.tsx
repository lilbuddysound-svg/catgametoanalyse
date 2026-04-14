import { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics, CuboidCollider, useRapier } from "@react-three/rapier";
import * as THREE from "three";
import { Cat3D } from "./Cat3D";
import { TileChunk } from "./TileChunk";
import { CameraRig } from "./CameraRig";
import {
  tileTypeFromCoords, TILE_SIZE, BIOME_ATMOSPHERE, getTileVariant,
  type TileEnvType, type AtmosphereSettings, type TileVariant, type WeatherType,
} from "@/lib/rng";
import { loadTiles, saveTile, saveTiles, savePosition, loadPosition, type SavedTile } from "@/lib/storage";
import { getOSMTileType, loadOSMCache, floodFillWater } from "@/lib/osm";
import { input } from "@/lib/input";

const RENDER_RADIUS = 3;

function updateInput(e: KeyboardEvent, down: boolean) {
  if (down && (e.code === "Space" || e.code === "ArrowUp" || e.code === "ArrowDown")) e.preventDefault();
  switch (e.code) {
    case "KeyW": case "ArrowUp":    input.forward  = down; break;
    case "KeyS": case "ArrowDown":  input.backward = down; break;
    case "KeyA": case "ArrowLeft":  input.left     = down; break;
    case "KeyD": case "ArrowRight": input.right    = down; break;
    case "Space":
      if (down) { input.jump = true; input.jumpConsumed = false; }
      else input.jump = false;
      break;
    case "ShiftLeft":  case "ShiftRight":   input.run   = down; break;
    case "ControlLeft": case "ControlRight": input.sneak = down; break;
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
  const COUNT   = weather === "storm" ? 600 : weather === "rain" ? 350 : weather === "snow" ? 220 : 0;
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
}: {
  biome: AtmosphereSettings; variant: TileVariant; onTimeUpdate: (t: number) => void;
}) {
  const { scene } = useThree();
  const { world } = useRapier();
  const ambRef    = useRef<THREE.AmbientLight>(null!);
  const sunRef    = useRef<THREE.DirectionalLight>(null!);
  const starMatRef = useRef<THREE.PointsMaterial>(null!);

  const curSky  = useRef(new THREE.Color(biome.sky));
  const curFogC = useRef(new THREE.Color(biome.fogColor));
  const curAmbC = useRef(new THREE.Color(biome.ambientColor));
  const curSunC = useRef(new THREE.Color(biome.sunColor));
  const curFogN = useRef(biome.fogNear); const curFogF = useRef(biome.fogFar);
  const curAmbI = useRef(biome.ambientIntensity); const curSunI = useRef(biome.sunIntensity);
  const curGrav = useRef(-30 * variant.gravityMultiplier);

  const tgtSky  = useRef(new THREE.Color(biome.sky));
  const tgtFogC = useRef(new THREE.Color(biome.fogColor));
  const tgtAmbC = useRef(new THREE.Color(biome.ambientColor));
  const tgtSunC = useRef(new THREE.Color(biome.sunColor));
  const tgtFogN = useRef(biome.fogNear * variant.fogMultiplier);
  const tgtFogF = useRef(biome.fogFar  * variant.fogMultiplier);
  const tgtAmbI = useRef(biome.ambientIntensity); const tgtSunI = useRef(biome.sunIntensity);
  const tgtGrav = useRef(-30 * variant.gravityMultiplier);

  const dayTime    = useRef(variant.dayTimeOffset ?? 8);
  const updateTick = useRef(0);

  useEffect(() => {
    tgtSky.current.set(biome.sky);       tgtFogC.current.set(biome.fogColor);
    tgtAmbC.current.set(biome.ambientColor); tgtSunC.current.set(biome.sunColor);
    tgtFogN.current = biome.fogNear * variant.fogMultiplier;
    tgtFogF.current = biome.fogFar  * variant.fogMultiplier;
    tgtAmbI.current = biome.ambientIntensity; tgtSunI.current = biome.sunIntensity;
    tgtGrav.current = -30 * variant.gravityMultiplier;
  }, [biome, variant]);

  useEffect(() => {
    scene.background = new THREE.Color(biome.sky);
    scene.fog = new THREE.Fog(biome.fogColor, biome.fogNear, biome.fogFar);
  }, []);

  const NIGHT_COL = useMemo(() => new THREE.Color("#000308"), []);
  const DUSK_COL  = useMemo(() => new THREE.Color("#cc4411"), []);
  const DUSK_SUN  = useMemo(() => new THREE.Color("#ff7733"), []);

  useFrame((_, delta) => {
    const L = 0.013;
    dayTime.current = (dayTime.current + delta * 0.08) % 24;
    const t = dayTime.current / 24;
    const rawDay  = Math.sin((t - 0.25) * Math.PI * 2);
    const dayFac  = Math.max(0, rawDay);
    const duskFac = Math.max(0, 0.5 - Math.abs(rawDay)) * 2;

    curSky.current.lerp(tgtSky.current, L);  curFogC.current.lerp(tgtFogC.current, L);
    curAmbC.current.lerp(tgtAmbC.current, L); curSunC.current.lerp(tgtSunC.current, L);
    curFogN.current += (tgtFogN.current - curFogN.current) * L;
    curFogF.current += (tgtFogF.current - curFogF.current) * L;
    curAmbI.current += (tgtAmbI.current - curAmbI.current) * L;
    curSunI.current += (tgtSunI.current - curSunI.current) * L;

    const nightBlend = 1 - dayFac;
    const finalSky = curSky.current.clone().lerp(DUSK_COL, duskFac * 0.38).lerp(NIGHT_COL, nightBlend * 0.93);
    const finalFog = curFogC.current.clone().lerp(DUSK_COL, duskFac * 0.28).lerp(NIGHT_COL, nightBlend * 0.9);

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
      const nightAmb = new THREE.Color("#081828");
      ambRef.current.color.copy(curAmbC.current.clone().lerp(nightAmb, nightBlend * 0.88));
      ambRef.current.intensity = curAmbI.current * (dayFac * 0.8 + 0.08) + nightBlend * 0.04;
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
    const n = 3500; const arr = new Float32Array(n * 3);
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
        castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-near={1} shadow-camera-far={600}
        shadow-camera-left={-250} shadow-camera-right={250} shadow-camera-top={250} shadow-camera-bottom={-250} />
      <hemisphereLight groundColor={biome.hemiGround} intensity={0.28} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={3500} array={starPositions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial ref={starMatRef} color="white" size={2} sizeAttenuation opacity={0} transparent />
      </points>
    </>
  );
}

interface SceneProps {
  catRef: React.RefObject<THREE.Group>;
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number; currentTileZ: number;
  currentTileType: TileEnvType; currentVariant: TileVariant;
  isTransformed: boolean;
  onFrame: () => void; onTimeUpdate: (t: number) => void;
}

function FrameTicker({ onFrame }: { onFrame: () => void }) { useFrame(onFrame); return null; }

function Scene({ catRef, visitedTiles, currentTileX, currentTileZ, currentTileType, currentVariant, isTransformed, onFrame, onTimeUpdate }: SceneProps) {
  const biome = BIOME_ATMOSPHERE[currentTileType] ?? BIOME_ATMOSPHERE.PLAINS;

  const tiles: Array<{ tx: number; tz: number; isFog: boolean; type: TileEnvType | null }> = [];
  for (let dx = -RENDER_RADIUS; dx <= RENDER_RADIUS; dx++) {
    for (let dz = -RENDER_RADIUS; dz <= RENDER_RADIUS; dz++) {
      const tx = currentTileX + dx; const tz = currentTileZ + dz;
      const saved = visitedTiles[`${tx}:${tz}`];
      tiles.push({ tx, tz, isFog: !saved, type: saved?.type ?? null });
    }
  }

  return (
    <>
      <Physics gravity={[0, -30, 0]} timeStep="vary">
        <SceneEnvironment biome={biome} variant={currentVariant} onTimeUpdate={onTimeUpdate} />
        <WeatherSystem weather={currentVariant.weather} />
        <CuboidCollider args={[8000, 1, 8000]} position={[0, -5, 0]} />
        {tiles.map(({ tx, tz, isFog, type }) => (
          <TileChunk key={`${tx}:${tz}`} tileX={tx} tileZ={tz} type={type} isFog={isFog} />
        ))}
        <Cat3D catRef={catRef} isTransformed={isTransformed} />
      </Physics>
      <CameraRig catRef={catRef} />
      <FrameTicker onFrame={onFrame} />
    </>
  );
}

interface Props {
  isTransformed?: boolean;
  onTileChange: (tileX: number, tileZ: number, type: TileEnvType) => void;
  getCurrentTile: (tileX: number, tileZ: number) => void;
  onDayTimeChange: (t: number) => void;
}

export function World3D({ isTransformed = false, onTileChange, getCurrentTile, onDayTimeChange }: Props) {
  const catRef       = useRef<THREE.Group>(null!);
  const [visitedTiles, setVisitedTiles] = useState<Record<string, SavedTile>>(loadTiles);
  const [currentTile, setCurrentTile]   = useState({ x: 0, z: 0 });
  const lastTileRef  = useRef<string>("X");
  const saveTimerRef = useRef(0);

  const currentTileType: TileEnvType =
    (visitedTiles[`${currentTile.x}:${currentTile.z}`]?.type as TileEnvType) ?? "PLAINS";
  const currentVariant = getTileVariant(currentTile.x, currentTile.z);

  useEffect(() => {
    loadOSMCache();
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

  const osmMapRef = useRef<Map<string, TileEnvType> | null>(null);

  const getOSMMap = useCallback((): Map<string, TileEnvType> => {
    if (!osmMapRef.current) {
      const cached = loadOSMCache();
      osmMapRef.current = cached?.map ?? new Map();
    }
    return osmMapRef.current;
  }, []);

  const handleFrame = useCallback(() => {
    const cat = catRef.current;
    if (!cat) return;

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
  }, [onTileChange, getCurrentTile, getOSMMap]);

  return (
    <Canvas shadows camera={{ fov: 65, near: 0.1, far: 900 }} style={{ position: "fixed", inset: 0 }}>
      <Scene
        catRef={catRef} visitedTiles={visitedTiles}
        currentTileX={currentTile.x} currentTileZ={currentTile.z}
        currentTileType={currentTileType} currentVariant={currentVariant}
        isTransformed={isTransformed} onFrame={handleFrame} onTimeUpdate={onDayTimeChange}
      />
    </Canvas>
  );
}
