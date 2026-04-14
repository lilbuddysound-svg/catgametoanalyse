import { makeRng, type TileEnvType } from "@/lib/rng";

interface Props {
  type: TileEnvType; tileX: number; tileZ: number; offsetX: number; offsetZ: number;
}

export function SmallProps({ type, tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng   = makeRng(Math.abs(tileX * 73129 + tileZ * 981237 + 77777));
  const count = rng.int(1, 2);
  const items: React.ReactElement[] = [];

  for (let i = 0; i < count; i++) {
    const x = offsetX + rng.range(-52, 52);
    const z = offsetZ + rng.range(-52, 52);

    if (type === "PLAINS" || type === "RUINS" || type === "VIKING_VILLAGE" || type === "CASTLE") {
      const r = rng.range(0.55, 1.4);
      items.push(
        <mesh key={`b${i}`} position={[x, r, z]}>
          <sphereGeometry args={[r, 6, 5]} />
          <meshStandardMaterial color={`hsl(${rng.int(30, 60)},18%,${rng.int(35, 52)}%)`} roughness={0.88} />
        </mesh>
      );
    } else if (type === "FACTORY" || type === "CYBERPUNK_BLOCK" || type === "SPACE_STATION" || type === "TOWERS") {
      const s = rng.range(0.9, 1.8);
      items.push(
        <mesh key={`bx${i}`} position={[x, s * 0.5, z]}>
          <boxGeometry args={[s, s * (0.8 + rng.next() * 0.4), s]} />
          <meshStandardMaterial color={`hsl(${rng.int(180, 220)},12%,${rng.int(28, 48)}%)`} roughness={0.75} metalness={0.15} />
        </mesh>
      );
    } else if (type === "FOREST" || type === "JUNGLE_TEMPLE") {
      const r = rng.range(0.45, 0.9); const h = rng.range(1, 2.5);
      items.push(
        <mesh key={`lg${i}`} position={[x, h * 2, z]}>
          <cylinderGeometry args={[r * 0.82, r, h * 4, 7]} />
          <meshStandardMaterial color="#5a3010" roughness={0.9} />
        </mesh>
      );
    } else if (type === "ICE_KINGDOM") {
      const s = rng.range(0.7, 1.5);
      items.push(
        <mesh key={`ic${i}`} position={[x, s, z]}>
          <boxGeometry args={[s, s * 1.6, s * 0.65]} />
          <meshStandardMaterial color="#aaddff" roughness={0.06} metalness={0.35} transparent opacity={0.82} />
        </mesh>
      );
    } else {
      const r = rng.range(0.45, 1.2);
      items.push(
        <mesh key={`df${i}`} position={[x, r, z]}>
          <sphereGeometry args={[r, 6, 5]} />
          <meshStandardMaterial color="#887766" roughness={0.9} />
        </mesh>
      );
    }
  }

  return <>{items}</>;
}
