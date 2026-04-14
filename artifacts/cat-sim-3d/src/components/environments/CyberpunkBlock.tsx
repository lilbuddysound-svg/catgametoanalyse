import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function CyberpunkBlock({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 111109 + tileZ * 900019));
  const buildings = Array.from({ length: 8 }, (_, i) => ({
    x: offsetX + rng.range(-20, 20), z: offsetZ + rng.range(-20, 20),
    w: rng.range(3, 8), d: rng.range(3, 8), h: rng.range(8, 22),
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
          {Array.from({ length: Math.floor(b.h / 2) }, (_, j) => (
            <mesh key={j} position={[b.w / 2 + 0.05, 1 + j * 2, 0]} castShadow>
              <boxGeometry args={[0.1, 1, b.d * 0.8]} />
              <meshStandardMaterial
                color={`hsl(${b.hue}, 100%, 60%)`}
                emissive={`hsl(${b.hue}, 100%, 50%)`}
                emissiveIntensity={rng.range(0.5, 2)}
                roughness={0.2} />
            </mesh>
          ))}
          <mesh position={[0, b.h + 0.5, 0]} castShadow>
            <boxGeometry args={[b.w, 0.8, b.d]} />
            <meshStandardMaterial color={`hsl(${b.hue}, 90%, 50%)`} emissive={`hsl(${b.hue}, 100%, 30%)`} emissiveIntensity={1} roughness={0.2} />
          </mesh>
          <pointLight
            position={[0, b.h * 0.6, 0]}
            color={`hsl(${b.hue}, 100%, 60%)`}
            intensity={2}
            distance={15}
            decay={2}
          />
        </group>
      ))}
    </group>
  );
}
