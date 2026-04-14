import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Forest({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 999983 + tileZ * 100003));
  const trees = Array.from({ length: 18 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    h: rng.range(16, 42), r: rng.range(6, 14),
    hue: rng.int(100, 140),
  }));
  const rocks = Array.from({ length: 6 }, () => ({
    x: offsetX + rng.range(-60, 60), z: offsetZ + rng.range(-60, 60),
    s: rng.range(2, 6), ry: rng.range(0, Math.PI),
  }));
  return (
    <group>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.3, 0]} castShadow>
            <cylinderGeometry args={[1, 1.8, t.h * 0.6, 7]} />
            <meshStandardMaterial color="#5c3d1a" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h * 0.75, 0]} castShadow>
            <coneGeometry args={[t.r, t.h * 0.7, 7]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 60%, 28%)`} roughness={0.8} />
          </mesh>
          <mesh position={[0, t.h * 1.12, 0]} castShadow>
            <coneGeometry args={[t.r * 0.65, t.h * 0.55, 7]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 65%, 35%)`} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {rocks.map((r, i) => (
        <mesh key={`r${i}`} position={[r.x, r.s / 2, r.z]} rotation={[0, r.ry, 0]} castShadow>
          <dodecahedronGeometry args={[r.s, 0]} />
          <meshStandardMaterial color="#6a6050" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
