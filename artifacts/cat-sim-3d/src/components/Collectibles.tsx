import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeRng, TILE_SIZE, type TileEnvType } from "@/lib/rng";

export type CurrencyType = "feather" | "goldfish" | "cotton";

interface ItemDef {
  id: string; type: CurrencyType;
  x: number; y: number; z: number; phase: number;
}

const COLLECT_RADIUS = 3.5;

const COL: Record<CurrencyType, { color: string; emissive: string; emissiveI: number }> = {
  feather:  { color: "#e8f2ff", emissive: "#4466ff", emissiveI: 0.7 },
  goldfish: { color: "#ff9930", emissive: "#ff2200", emissiveI: 0.8 },
  cotton:   { color: "#f4f2f8", emissive: "#aa88ff", emissiveI: 0.5 },
};

function CollectibleMesh({ type }: { type: CurrencyType }) {
  const { color, emissive, emissiveI } = COL[type];
  const mat = <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={emissiveI} transparent opacity={0.88} roughness={0.05} metalness={0.5} />;
  if (type === "feather") return (
    <group>
      <mesh castShadow><capsuleGeometry args={[0.07, 0.5, 4, 8]} />{mat}</mesh>
      <mesh position={[0.12, 0.1, 0]} rotation={[0, 0, 0.5]}>
        <ellipsoidGeometry />
        <sphereGeometry args={[0.12, 6, 5]} />{mat}
      </mesh>
      <mesh position={[-0.1, 0.05, 0]} rotation={[0, 0, -0.4]}>
        <sphereGeometry args={[0.1, 6, 5]} />{mat}
      </mesh>
    </group>
  );
  if (type === "goldfish") return (
    <group>
      <mesh castShadow><sphereGeometry args={[0.24, 10, 8]} />{mat}</mesh>
      <mesh position={[0, 0, -0.22]} rotation={[0.4, 0, 0]}>
        <coneGeometry args={[0.14, 0.28, 6]} />{mat}
      </mesh>
    </group>
  );
  // cotton
  return (
    <group>
      {([[-0.1, 0, 0], [0.1, 0, 0], [0, 0.1, 0], [0, 0, 0.1], [0, -0.05, 0]] as [number, number, number][]).map(([px, py, pz], i) => (
        <mesh key={i} position={[px, py, pz]} castShadow>
          <sphereGeometry args={[0.12 + i * 0.015, 6, 5]} />{mat}
        </mesh>
      ))}
    </group>
  );
}

interface ItemProps {
  item: ItemDef;
  collectedRef: React.MutableRefObject<Set<string>>;
  catRef: React.RefObject<THREE.Group>;
  onCollect: (id: string, type: CurrencyType) => void;
}

function CollectibleItem({ item, collectedRef, catRef, onCollect }: ItemProps) {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    if (collectedRef.current.has(item.id)) {
      groupRef.current.visible = false;
      return;
    }
    const t = clock.getElapsedTime() + item.phase;
    groupRef.current.position.y = item.y + Math.sin(t * 1.4) * 0.3;
    groupRef.current.rotation.y = t * 1.0;

    if (!catRef.current) return;
    const cx = catRef.current.position.x;
    const cz = catRef.current.position.z;
    const dx = cx - item.x, dz = cz - item.z;
    if (dx * dx + dz * dz < COLLECT_RADIUS * COLLECT_RADIUS) {
      onCollect(item.id, item.type);
    }
  });

  return (
    <group ref={groupRef} position={[item.x, item.y, item.z]}>
      <CollectibleMesh type={item.type} />
    </group>
  );
}

interface Props {
  currentTileX: number; currentTileZ: number;
  visitedTiles: Record<string, { type: TileEnvType }>;
  catRef: React.RefObject<THREE.Group>;
  onCollect: (type: CurrencyType) => void;
}

const RADIUS = 3;

function tileKey(tx: number, tz: number) { return `${tx}:${tz}`; }

export function Collectibles({ currentTileX, currentTileZ, visitedTiles, catRef, onCollect }: Props) {
  const collectedRef = useRef(new Set<string>());

  const items = useMemo((): ItemDef[] => {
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

        const fc = rng.int(1, 3);
        for (let i = 0; i < fc; i++) {
          result.push({ id: `${tx}:${tz}:f${i}`, type: "feather", x: wx + rng.range(-62, 62), y: 1.2, z: wz + rng.range(-62, 62), phase: rng.range(0, Math.PI * 2) });
        }
        if (type === "RIVER" || type === "SEA" || type === "PARK") {
          const gc = rng.int(1, 2);
          for (let i = 0; i < gc; i++) {
            result.push({ id: `${tx}:${tz}:g${i}`, type: "goldfish", x: wx + rng.range(-55, 55), y: 0.9, z: wz + rng.range(-55, 55), phase: rng.range(0, Math.PI * 2) });
          }
        }
        if (type === "PLAINS" || type === "PARK" || type === "CHERRY_ORCHARD" || type === "FOREST" || type === "MUSHROOM_LAND") {
          const cc = rng.int(0, 2);
          for (let i = 0; i < cc; i++) {
            result.push({ id: `${tx}:${tz}:c${i}`, type: "cotton", x: wx + rng.range(-62, 62), y: 1.0, z: wz + rng.range(-62, 62), phase: rng.range(0, Math.PI * 2) });
          }
        }
      }
    }
    return result;
  }, [currentTileX, currentTileZ, visitedTiles]);

  const handleCollect = (id: string, type: CurrencyType) => {
    if (!collectedRef.current.has(id)) {
      collectedRef.current.add(id);
      onCollect(type);
    }
  };

  return (
    <>
      {items.map(item => (
        <CollectibleItem key={item.id} item={item} collectedRef={collectedRef} catRef={catRef} onCollect={handleCollect} />
      ))}
    </>
  );
}
