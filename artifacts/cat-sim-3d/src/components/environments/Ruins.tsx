import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Ruins({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 888313 + tileZ * 200003));
  const pillars = Array.from({ length: 8 }, (_, i) => ({
    x: offsetX + rng.range(-20, 20),
    z: offsetZ + rng.range(-20, 20),
    h: rng.range(2, 8),
    broken: rng.next() > 0.5,
    w: rng.range(1.2, 2.5),
  }));
  const blocks = Array.from({ length: 10 }, (_, i) => ({
    x: offsetX + rng.range(-22, 22),
    z: offsetZ + rng.range(-22, 22),
    sx: rng.range(1, 4), sy: rng.range(0.4, 2), sz: rng.range(1, 4),
    ry: rng.range(0, Math.PI),
  }));
  return (
    <group>
      {pillars.map((p, i) => (
        <group key={`p${i}`} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h / 2, 0]} rotation={[0, rng.range(0, Math.PI), 0]} castShadow>
            <cylinderGeometry args={[p.w / 2, p.w / 2, p.h, 8]} />
            <meshStandardMaterial color="#a09070" roughness={1} />
          </mesh>
          {!p.broken && (
            <mesh position={[0, p.h + 0.3, 0]} castShadow>
              <boxGeometry args={[p.w + 0.4, 0.5, p.w + 0.4]} />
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
    </group>
  );
}
