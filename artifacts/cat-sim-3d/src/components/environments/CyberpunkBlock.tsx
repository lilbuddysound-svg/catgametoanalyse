import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function CyberpunkBlock({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 111109 + tileZ * 900019));
  const buildings = Array.from({ length: 10 }, () => ({
    x: offsetX + rng.range(-60, 60), z: offsetZ + rng.range(-60, 60),
    w: rng.range(8, 22), d: rng.range(8, 22), h: rng.range(25, 65),
    hue: rng.pick([180, 290, 60, 330]),
  }));
  return (
    <group>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]}>
          <mesh position={[0, b.h / 2, 0]} castShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color="#111122" roughness={0.4} metalness={0.6} />
          </mesh>
          {Array.from({ length: Math.floor(b.h / 5) }, (_, j) => (
            <mesh key={j} position={[b.w / 2 + 0.1, 2.5 + j * 5, 0]} castShadow>
              <boxGeometry args={[0.2, 3, b.d * 0.75]} />
              <meshStandardMaterial
                color={`hsl(${b.hue}, 100%, 60%)`}
                emissive={`hsl(${b.hue}, 100%, 50%)`}
                emissiveIntensity={rng.range(0.5, 2.5)}
                roughness={0.2} />
            </mesh>
          ))}
          <mesh position={[0, b.h + 1, 0]} castShadow>
            <boxGeometry args={[b.w, 2, b.d]} />
            <meshStandardMaterial color={`hsl(${b.hue}, 90%, 50%)`} emissive={`hsl(${b.hue}, 100%, 30%)`} emissiveIntensity={1} roughness={0.2} />
          </mesh>
          <pointLight position={[0, b.h * 0.5, 0]} color={`hsl(${b.hue}, 100%, 60%)`} intensity={3} distance={40} decay={2} />
        </group>
      ))}
    </group>
  );
}
