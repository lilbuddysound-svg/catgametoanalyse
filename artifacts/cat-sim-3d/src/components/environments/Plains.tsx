import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Plains({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 321097 + tileZ * 1600019));
  const rocks = Array.from({ length: rng.int(1, 5) }, (_, i) => ({
    x: offsetX + rng.range(-20, 20), z: offsetZ + rng.range(-20, 20),
    r: rng.range(0.3, 1.2),
  }));
  const flowers = Array.from({ length: 30 }, (_, i) => ({
    x: offsetX + rng.range(-23, 23), z: offsetZ + rng.range(-23, 23),
    hue: rng.int(0, 360),
  }));
  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.x, r.r * 0.5, r.z]} castShadow>
          <dodecahedronGeometry args={[r.r, 0]} />
          <meshStandardMaterial color="#888877" roughness={1} />
        </mesh>
      ))}
      {flowers.map((f, i) => (
        <mesh key={`f${i}`} position={[f.x, 0.25, f.z]}>
          <sphereGeometry args={[0.18, 5, 4]} />
          <meshStandardMaterial color={`hsl(${f.hue}, 80%, 65%)`} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
