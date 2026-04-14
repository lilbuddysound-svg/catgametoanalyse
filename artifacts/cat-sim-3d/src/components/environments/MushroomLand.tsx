import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function MushroomLand({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 222221 + tileZ * 800017));
  const shrooms = Array.from({ length: 14 }, (_, i) => ({
    x: offsetX + rng.range(-22, 22), z: offsetZ + rng.range(-22, 22),
    h: rng.range(3, 12), r: rng.range(1.5, 6),
    hue: rng.int(0, 360), big: rng.next() > 0.7,
  }));
  return (
    <group>
      {shrooms.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.h * 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.6, s.h * 0.8, 7]} />
            <meshStandardMaterial color="#f0e8d0" roughness={0.8} />
          </mesh>
          <mesh position={[0, s.h * 0.85, 0]} castShadow>
            <sphereGeometry args={[s.r, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={`hsl(${s.hue}, 80%, 50%)`} roughness={0.6} />
          </mesh>
          {Array.from({ length: rng.int(3, 8) }, (_, j) => (
            <mesh key={j}
              position={[rng.range(-s.r * 0.7, s.r * 0.7), s.h * 0.75, rng.range(-s.r * 0.7, s.r * 0.7)]}
              castShadow>
              <sphereGeometry args={[rng.range(0.2, 0.6), 6, 6]} />
              <meshStandardMaterial color="white" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
