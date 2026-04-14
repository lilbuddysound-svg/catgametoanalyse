import { TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";
import { EnvironmentObjects } from "./environments";

const TILE_SIZE = 50;

interface Props {
  tileX: number;
  tileZ: number;
  type: TileEnvType | null;
  isFog: boolean;
}

export function TileChunk({ tileX, tileZ, type, isFog }: Props) {
  const worldX = tileX * TILE_SIZE + TILE_SIZE / 2;
  const worldZ = tileZ * TILE_SIZE + TILE_SIZE / 2;

  const envInfo = type ? TILE_ENV_TYPES[type] : null;
  const groundColor = envInfo?.groundColor ?? "#7ec850";

  if (isFog) {
    return (
      <mesh position={[worldX, 0.02, worldZ]} receiveShadow>
        <boxGeometry args={[TILE_SIZE, 0.05, TILE_SIZE]} />
        <meshStandardMaterial color="#000000" roughness={1} />
      </mesh>
    );
  }

  return (
    <group>
      <mesh position={[worldX, 0, worldZ]} receiveShadow>
        <boxGeometry args={[TILE_SIZE, 0.3, TILE_SIZE]} />
        <meshStandardMaterial color={groundColor} roughness={0.9} />
      </mesh>

      <mesh position={[worldX, 0.02, worldZ]} receiveShadow>
        <boxGeometry args={[TILE_SIZE - 0.4, 0.01, TILE_SIZE - 0.4]} />
        <meshStandardMaterial color={groundColor} roughness={0.95} />
      </mesh>

      {type && (
        <EnvironmentObjects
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
