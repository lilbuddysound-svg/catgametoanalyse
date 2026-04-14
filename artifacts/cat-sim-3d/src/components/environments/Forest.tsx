import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Forest({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 999983 + tileZ * 100003));
  const trees = Array.from({ length: 12 }, (_, i) => ({
    x: offsetX + rng.range(-22, 22),
    z: offsetZ + rng.range(-22, 22),
    h: rng.range(5, 14),
    r: rng.range(2, 5),
    hue: rng.int(100, 140),
  }));
  return (
    <group>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.5, t.h * 0.6, 6]} />
            <meshStandardMaterial color="#5c3d1a" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h * 0.75, 0]} castShadow>
            <coneGeometry args={[t.r, t.h * 0.7, 6]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 60%, 30%)`} roughness={0.8} />
          </mesh>
          <mesh position={[0, t.h * 1.1, 0]} castShadow>
            <coneGeometry args={[t.r * 0.7, t.h * 0.5, 6]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 65%, 35%)`} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
