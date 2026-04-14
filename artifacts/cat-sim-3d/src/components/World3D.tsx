import { useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Cat3D, TILE_SIZE } from "./Cat3D";
import { TileChunk } from "./TileChunk";
import { CameraRig } from "./CameraRig";
import { tileTypeFromCoords, type TileEnvType } from "@/lib/rng";
import { loadTiles, saveTile, savePosition, loadPosition, type SavedTile } from "@/lib/storage";
import { input } from "@/lib/input";

const RENDER_RADIUS = 4;

function updateInput(e: KeyboardEvent, down: boolean) {
  if (e.code === "Space" && down) e.preventDefault();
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
  isTransformed: boolean;
  onFrame: () => void;
}

function FrameTicker({ onFrame }: { onFrame: () => void }) {
  useFrame(onFrame);
  return null;
}

function Scene({ catRef, visitedTiles, currentTileX, currentTileZ, isTransformed, onFrame }: SceneProps) {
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
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[50, 80, 50]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={200}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
      />
      <hemisphereLight groundColor="#553311" intensity={0.3} />
      <fog attach="fog" args={["#1a1a2a", 80, 220]} />

      {tiles.map(({ tx, tz, isFog, type }) => (
        <TileChunk key={`${tx}:${tz}`} tileX={tx} tileZ={tz} type={type} isFog={isFog} />
      ))}

      <Cat3D catRef={catRef} isTransformed={isTransformed} />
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
      onCreated={({ gl, scene }) => {
        gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        scene.background = new THREE.Color("#1a1a2a");
      }}
      camera={{ fov: 65, near: 0.1, far: 400 }}
      style={{ position: "fixed", inset: 0 }}
    >
      <Scene
        catRef={catRef}
        visitedTiles={visitedTiles}
        currentTileX={currentTile.x}
        currentTileZ={currentTile.z}
        isTransformed={isTransformed}
        onFrame={handleFrame}
      />
    </Canvas>
  );
}
