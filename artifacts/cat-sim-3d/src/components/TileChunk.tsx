import { RigidBody } from "@react-three/rapier";
import { TILE_ENV_TYPES, TILE_SIZE, getTileVariant, type TileEnvType } from "@/lib/rng";
import { EnvironmentObjects } from "./environments";
import { SmallProps } from "./SmallProps";

interface Props {
  tileX: number;
  tileZ: number;
  type: TileEnvType | null;
  isFog: boolean;
  fogColor?: string;
  /** If false, skip Rapier RigidBody (outer fog tiles that player can never reach) */
  withPhysics?: boolean;
}

export function TileChunk({ tileX, tileZ, type, isFog, fogColor = "#3a3d44", withPhysics = true }: Props) {
  const worldX    = tileX * TILE_SIZE + TILE_SIZE / 2;
  const worldZ    = tileZ * TILE_SIZE + TILE_SIZE / 2;
  const envInfo   = type ? TILE_ENV_TYPES[type] : null;
  const groundColor = envInfo?.groundColor ?? "#7ec850";
  const variant   = type ? getTileVariant(tileX, tileZ) : null;

  if (isFog) {
    // Fog-of-war tile: color matches biome fog so unvisited areas blend into the distance
    if (!withPhysics) {
      // Outer ring (radius 2) — visual-only cheap flat plane, no physics actor
      return (
        <mesh position={[worldX, 0, worldZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={false}>
          <planeGeometry args={[TILE_SIZE, TILE_SIZE]} />
          <meshBasicMaterial color={fogColor} fog />
        </mesh>
      );
    }
    // Inner fog tiles (radius 1) — need physics in case cat just stepped on them
    return (
      <RigidBody type="fixed" colliders="cuboid" position={[worldX, -0.3, worldZ]}>
        <mesh receiveShadow>
          <boxGeometry args={[TILE_SIZE, 0.6, TILE_SIZE]} />
          <meshStandardMaterial color={fogColor} roughness={1} fog />
        </mesh>
      </RigidBody>
    );
  }

  return (
    <group>
      {/* Ground slab with physics */}
      <RigidBody type="fixed" colliders="cuboid" position={[worldX, -0.3, worldZ]}>
        <mesh receiveShadow>
          <boxGeometry args={[TILE_SIZE, 0.6, TILE_SIZE]} />
          <meshStandardMaterial color={groundColor} roughness={0.9} />
        </mesh>
      </RigidBody>

      {/* Environment decorations — visual only */}
      {type && variant && (
        <group scale={[variant.objectScale, variant.objectScale, variant.objectScale]}>
          <EnvironmentObjects
            type={type}
            tileX={tileX}
            tileZ={tileZ}
            offsetX={worldX}
            offsetZ={worldZ}
          />
        </group>
      )}

      {/* Small scattered props — visual only */}
      {type && (
        <SmallProps
          type={type}
          tileX={tileX}
          tileZ={tileZ}
          offsetX={worldX}
          offsetZ={worldZ}
        />
      )}
    </group>
  );
}
