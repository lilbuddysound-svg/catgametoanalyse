import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Physics, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { Cat3D } from "./Cat3D";
import { TileChunk } from "./TileChunk";
import { CameraRig } from "./CameraRig";
import { tileTypeFromCoords, TILE_SIZE, BIOME_ATMOSPHERE, type TileEnvType } from "@/lib/rng";
import { loadTiles, saveTile, savePosition, loadPosition, type SavedTile } from "@/lib/storage";
import { input } from "@/lib/input";

const RENDER_RADIUS = 3;

function updateInput(e: KeyboardEvent, down: boolean) {
  if (down && (e.code === "Space" || e.code === "ArrowUp" || e.code === "ArrowDown")) {
    e.preventDefault();
  }
  switch (e.code) {
    case "KeyW": case "ArrowUp":    input.forward  = down; break;
    case "KeyS": case "ArrowDown":  input.backward = down; break;
    case "KeyA": case "ArrowLeft":  input.left     = down; break;
    case "KeyD": case "ArrowRight": input.right    = down; break;
    case "Space":
      if (down) { input.jump = true; input.jumpConsumed = false; }
      else input.jump = false;
      break;
    case "ShiftLeft": case "ShiftRight": input.run = down; break;
  }
}

interface SceneProps {
  catRef: React.RefObject<THREE.Group>;
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number;
  currentTileZ: number;
  currentTileType: TileEnvType;
  isTransformed: boolean;
  onFrame: () => void;
}

function FrameTicker({ onFrame }: { onFrame: () => void }) {
  useFrame(onFrame);
  return null;
}

function Scene({ catRef, visitedTiles, currentTileX, currentTileZ, currentTileType, isTransformed, onFrame }: SceneProps) {
  const atmo = BIOME_ATMOSPHERE[currentTileType] ?? BIOME_ATMOSPHERE.PLAINS;

  const tiles: Array<{ tx: number; tz: number; isFog: boolean; type: TileEnvType | null }> = [];
  for (let dx = -RENDER_RADIUS; dx <= RENDER_RADIUS; dx++) {
    for (let dz = -RENDER_RADIUS; dz <= RENDER_RADIUS; dz++) {
      const tx = currentTileX + dx;
      const tz = currentTileZ + dz;
      const key = `${tx}:${tz}`;
      const saved = visitedTiles[key];
      tiles.push({ tx, tz, isFog: !saved, type: saved?.type ?? null });
    }
  }

  return (
    <>
      <color attach="background" args={[atmo.sky]} />
      <fog attach="fog" args={[atmo.fogColor, atmo.fogNear, atmo.fogFar]} />
      <ambientLight intensity={atmo.ambientIntensity} color={atmo.ambientColor} />
      <directionalLight
        position={[80, 120, 80]}
        intensity={atmo.sunIntensity}
        color={atmo.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={500}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />
      <hemisphereLight groundColor={atmo.hemiGround} intensity={0.45} />

      <Physics gravity={[0, -30, 0]} timeStep="vary">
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
}

export function World3D({ isTransformed = false, onTileChange, getCurrentTile }: Props) {
  const catRef = useRef<THREE.Group>(null!);
  const [visitedTiles, setVisitedTiles] = useState<Record<string, SavedTile>>(loadTiles);
  const [currentTile, setCurrentTile] = useState({ x: 0, z: 0 });
  const lastTileRef = useRef<string>("X");
  const saveTimerRef = useRef(0);

  const currentTileType: TileEnvType =
    (visitedTiles[`${currentTile.x}:${currentTile.z}`]?.type as TileEnvType) ?? "PLAINS";

  useEffect(() => {
    const saved = loadPosition();
    if (saved && catRef.current) {
      catRef.current.position.set(saved.x, saved.y, saved.z);
    }

    const initialKey = "0:0";
    if (!loadTiles()[initialKey]) {
      const type = tileTypeFromCoords(0, 0);
      saveTile(0, 0, type);
      setVisitedTiles(prev => ({ ...prev, [initialKey]: { type, visitedAt: Date.now() } }));
    }

    const kd = (e: KeyboardEvent) => updateInput(e, true);
    const ku = (e: KeyboardEvent) => updateInput(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, []);

  const handleFrame = useCallback(() => {
    const cat = catRef.current;
    if (!cat) return;

    const tileX = Math.floor(cat.position.x / TILE_SIZE);
    const tileZ = Math.floor(cat.position.z / TILE_SIZE);
    const key = `${tileX}:${tileZ}`;

    if (key !== lastTileRef.current) {
      lastTileRef.current = key;
      setCurrentTile({ x: tileX, z: tileZ });
      getCurrentTile(tileX, tileZ);

      const existing = loadTiles()[key];
      if (!existing) {
        const type = tileTypeFromCoords(tileX, tileZ);
        saveTile(tileX, tileZ, type);
        setVisitedTiles(prev => ({ ...prev, [key]: { type, visitedAt: Date.now() } }));
        onTileChange(tileX, tileZ, type);
      }
    }

    saveTimerRef.current++;
    if (saveTimerRef.current > 300) {
      saveTimerRef.current = 0;
      savePosition({ x: cat.position.x, y: cat.position.y, z: cat.position.z, rot: cat.rotation.y });
    }
  }, [onTileChange, getCurrentTile]);

  return (
    <Canvas
      shadows
      camera={{ fov: 65, near: 0.1, far: 900 }}
      style={{ position: "fixed", inset: 0 }}
    >
      <Scene
        catRef={catRef}
        visitedTiles={visitedTiles}
        currentTileX={currentTile.x}
        currentTileZ={currentTile.z}
        currentTileType={currentTileType}
        isTransformed={isTransformed}
        onFrame={handleFrame}
      />
    </Canvas>
  );
}
