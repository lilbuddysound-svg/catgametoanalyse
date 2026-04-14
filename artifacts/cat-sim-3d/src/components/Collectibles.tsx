import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeRng, TILE_SIZE, type TileEnvType } from "@/lib/rng";

export type CurrencyType = "feather" | "goldfish" | "cotton";

interface ItemDef {
  id: string; type: CurrencyType;
  x: number; y: number; z: number; phase: number;
}

const COLLECT_RADIUS_SQ = 3.5 * 3.5;

const COL: Record<CurrencyType, { color: string; emissive: string; emissiveI: number }> = {
  feather:  { color: "#e8f2ff", emissive: "#4466ff", emissiveI: 0.7 },
  goldfish: { color: "#ff9930", emissive: "#ff2200", emissiveI: 0.8 },
  cotton:   { color: "#f4f2f8", emissive: "#aa88ff", emissiveI: 0.5 },
};

const TYPES: CurrencyType[] = ["feather", "goldfish", "cotton"];

const _dummy = new THREE.Object3D();

interface LayerProps {
  items: ItemDef[];
  collectedRef: React.MutableRefObject<Set<string>>;
  catRef: React.RefObject<THREE.Group>;
  onCollect: (id: string, type: CurrencyType) => void;
  currType: CurrencyType;
}

function CollectibleLayer({ items, collectedRef, catRef, onCollect, currType }: LayerProps) {
  const meshRef  = useRef<THREE.InstancedMesh>(null!);
  const itemsRef = useRef(items);
  useEffect(() => { itemsRef.current = items; }, [items]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t       = clock.getElapsedTime();
    const catPos  = catRef.current?.position;
    const cur     = itemsRef.current;

    for (let i = 0; i < cur.length; i++) {
      const item = cur[i];
      if (collectedRef.current.has(item.id)) {
        _dummy.position.set(0, -9999, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      if (catPos) {
        const dx = catPos.x - item.x, dz = catPos.z - item.z;
        if (dx * dx + dz * dz < COLLECT_RADIUS_SQ) onCollect(item.id, item.type);
      }
      const ti = t + item.phase;
      _dummy.position.set(item.x, item.y + Math.sin(ti * 1.4) * 0.28, item.z);
      _dummy.rotation.y = ti;
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  const { color, emissive, emissiveI } = COL[currType];
  if (items.length === 0) return null;
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, items.length]}>
      <sphereGeometry args={[0.26, 6, 4]} />
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={emissiveI}
        transparent opacity={0.92} roughness={0.1} />
    </instancedMesh>
  );
}

interface Props {
  currentTileX: number; currentTileZ: number;
  visitedTiles: Record<string, { type: TileEnvType }>;
  catRef: React.RefObject<THREE.Group>;
  onCollect: (type: CurrencyType) => void;
}

const RADIUS = 2;

function tileKey(tx: number, tz: number) { return `${tx}:${tz}`; }

export function Collectibles({ currentTileX, currentTileZ, visitedTiles, catRef, onCollect }: Props) {
  const collectedRef = useRef(new Set<string>());

  const allItems = useMemo((): ItemDef[] => {
    const result: ItemDef[] = [];
    for (let dx = -RADIUS; dx <= RADIUS; dx++) {
      for (let dz = -RADIUS; dz <= RADIUS; dz++) {
        const tx = currentTileX + dx;
        const tz = currentTileZ + dz;
        const tile = visitedTiles[tileKey(tx, tz)];
        if (!tile) continue;
        const type: TileEnvType = tile.type;
        const rng = makeRng(Math.abs(tx * 99991 + tz * 88001 + 55555));
        const wx = tx * TILE_SIZE + TILE_SIZE / 2;
        const wz = tz * TILE_SIZE + TILE_SIZE / 2;

        const fc = rng.int(1, 2);
        for (let i = 0; i < fc; i++) {
          result.push({ id: `${tx}:${tz}:f${i}`, type: "feather",
            x: wx + rng.range(-60, 60), y: 1.2, z: wz + rng.range(-60, 60),
            phase: rng.range(0, Math.PI * 2) });
        }
        if (type === "RIVER" || type === "SEA" || type === "PARK") {
          result.push({ id: `${tx}:${tz}:g0`, type: "goldfish",
            x: wx + rng.range(-50, 50), y: 0.9, z: wz + rng.range(-50, 50),
            phase: rng.range(0, Math.PI * 2) });
        }
        if (type === "PLAINS" || type === "PARK" || type === "CHERRY_ORCHARD" ||
            type === "FOREST" || type === "MUSHROOM_LAND") {
          if (rng.next() > 0.45) {
            result.push({ id: `${tx}:${tz}:c0`, type: "cotton",
              x: wx + rng.range(-60, 60), y: 1.0, z: wz + rng.range(-60, 60),
              phase: rng.range(0, Math.PI * 2) });
          }
        }
      }
    }
    return result;
  }, [currentTileX, currentTileZ, visitedTiles]);

  const byType = useMemo(() => {
    const map: Record<CurrencyType, ItemDef[]> = { feather: [], goldfish: [], cotton: [] };
    for (const item of allItems) map[item.type].push(item);
    return map;
  }, [allItems]);

  const handleCollect = (id: string, type: CurrencyType) => {
    if (!collectedRef.current.has(id)) {
      collectedRef.current.add(id);
      onCollect(type);
    }
  };

  return (
    <>
      {TYPES.map(t => (
        <CollectibleLayer key={t} currType={t} items={byType[t]}
          collectedRef={collectedRef} catRef={catRef} onCollect={handleCollect} />
      ))}
    </>
  );
}
