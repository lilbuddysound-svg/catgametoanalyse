import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function CherryOrchard({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 543219 + tileZ * 1400011));
  const trees = Array.from({ length: 14 }, (_, i) => ({
    x: offsetX + rng.range(-22, 22), z: offsetZ + rng.range(-22, 22),
    h: rng.range(6, 12), r: rng.range(2.5, 5),
    pink: rng.range(320, 360),
  }));
  return (
    <group>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.5, t.h * 0.7, 6]} />
            <meshStandardMaterial color="#3d2010" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h * 0.8, 0]} castShadow>
            <sphereGeometry args={[t.r, 10, 10]} />
            <meshStandardMaterial color={`hsl(${t.pink}, 80%, 80%)`} roughness={0.7} />
          </mesh>
          {Array.from({ length: 20 }, (_, j) => {
            const angle = rng.range(0, Math.PI * 2);
            const dist = rng.range(0, t.r * 0.9);
            return (
              <mesh key={j} position={[
                t.x - offsetX + Math.sin(angle) * dist,
                t.h * 0.6 + rng.range(-t.r * 0.8, t.r * 0.8),
                t.z - offsetZ + Math.cos(angle) * dist,
              ]} castShadow>
                <sphereGeometry args={[rng.range(0.15, 0.35), 4, 4]} />
                <meshStandardMaterial color={`hsl(${t.pink + rng.range(-20, 20)}, 90%, 75%)`} roughness={0.7} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}
