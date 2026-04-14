import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Plains({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 321097 + tileZ * 1600019));
  const rocks = Array.from({ length: rng.int(2, 8) }, () => ({
    x: offsetX + rng.range(-60, 60), z: offsetZ + rng.range(-60, 60), r: rng.range(1, 4),
  }));
  const flowers = Array.from({ length: 60 }, () => ({
    x: offsetX + rng.range(-68, 68), z: offsetZ + rng.range(-68, 68), hue: rng.int(0, 360),
  }));
  const hills = Array.from({ length: 3 }, () => ({
    x: offsetX + rng.range(-40, 40), z: offsetZ + rng.range(-40, 40), r: rng.range(12, 22), h: rng.range(4, 10),
  }));
  return (
    <group>
      {hills.map((h, i) => (
        <mesh key={`h${i}`} position={[h.x, h.h / 2, h.z]} castShadow>
          <sphereGeometry args={[h.r, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#6aaa44" roughness={0.9} />
        </mesh>
      ))}
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.x, r.r * 0.5, r.z]} castShadow>
          <dodecahedronGeometry args={[r.r, 0]} />
          <meshStandardMaterial color="#888877" roughness={1} />
        </mesh>
      ))}
      {flowers.map((f, i) => (
        <mesh key={`f${i}`} position={[f.x, 0.7, f.z]}>
          <sphereGeometry args={[0.5, 5, 4]} />
          <meshStandardMaterial color={`hsl(${f.hue}, 80%, 65%)`} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
