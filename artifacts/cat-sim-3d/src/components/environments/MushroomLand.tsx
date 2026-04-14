import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function MushroomLand({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 222221 + tileZ * 800017));
  const shrooms = Array.from({ length: 16 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    h: rng.range(10, 40), r: rng.range(5, 18),
    hue: rng.int(0, 360),
  }));
  return (
    <group>
      {shrooms.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.h * 0.38, 0]} castShadow>
            <cylinderGeometry args={[1.2, 2, s.h * 0.75, 8]} />
            <meshStandardMaterial color="#f0e8d0" roughness={0.8} />
          </mesh>
          <mesh position={[0, s.h * 0.85, 0]} castShadow>
            <sphereGeometry args={[s.r, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            <meshStandardMaterial color={`hsl(${s.hue}, 80%, 55%)`} roughness={0.6} />
          </mesh>
          {Array.from({ length: rng.int(4, 9) }, (_, j) => (
            <mesh key={j}
              position={[rng.range(-s.r * 0.65, s.r * 0.65), s.h * 0.78, rng.range(-s.r * 0.65, s.r * 0.65)]}
              castShadow>
              <sphereGeometry args={[rng.range(0.6, 1.8), 6, 6]} />
              <meshStandardMaterial color="white" roughness={0.7} />
            </mesh>
          ))}
          <pointLight color={`hsl(${s.hue}, 100%, 70%)`} intensity={1.5} distance={18} decay={2} position={[0, s.h * 0.5, 0]} />
        </group>
      ))}
    </group>
  );
}
