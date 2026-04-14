import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Ruins({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 888313 + tileZ * 200003));
  const pillars = Array.from({ length: 10 }, () => ({
    x: offsetX + rng.range(-60, 60), z: offsetZ + rng.range(-60, 60),
    h: rng.range(8, 28), broken: rng.next() > 0.5, w: rng.range(3, 7),
  }));
  const blocks = Array.from({ length: 16 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    sx: rng.range(3, 12), sy: rng.range(1, 8), sz: rng.range(3, 12),
    ry: rng.range(0, Math.PI),
  }));
  const walls = Array.from({ length: 5 }, () => ({
    x: offsetX + rng.range(-55, 55), z: offsetZ + rng.range(-55, 55),
    w: rng.range(15, 30), h: rng.range(6, 14), ry: rng.range(0, Math.PI),
  }));
  return (
    <group>
      {pillars.map((p, i) => (
        <group key={`p${i}`} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h / 2, 0]} castShadow>
            <cylinderGeometry args={[p.w / 2, p.w / 2 + 0.5, p.h, 8]} />
            <meshStandardMaterial color="#a09070" roughness={1} />
          </mesh>
          {!p.broken && (
            <mesh position={[0, p.h + 0.8, 0]} castShadow>
              <boxGeometry args={[p.w + 1, 1.5, p.w + 1]} />
              <meshStandardMaterial color="#8a7a60" roughness={1} />
            </mesh>
          )}
        </group>
      ))}
      {blocks.map((b, i) => (
        <mesh key={`b${i}`} position={[b.x, b.sy / 2, b.z]} rotation={[0, b.ry, 0]} castShadow>
          <boxGeometry args={[b.sx, b.sy, b.sz]} />
          <meshStandardMaterial color="#907860" roughness={1} />
        </mesh>
      ))}
      {walls.map((w, i) => (
        <mesh key={`w${i}`} position={[w.x, w.h / 2, w.z]} rotation={[0, w.ry, 0]} castShadow>
          <boxGeometry args={[w.w, w.h, 2.5]} />
          <meshStandardMaterial color="#7a6850" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
