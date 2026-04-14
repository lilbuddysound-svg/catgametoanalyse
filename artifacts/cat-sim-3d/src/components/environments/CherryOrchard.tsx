import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function CherryOrchard({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 543219 + tileZ * 1400011));
  const trees = Array.from({ length: 16 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    h: rng.range(18, 36), r: rng.range(8, 15), pink: rng.range(320, 360),
  }));
  return (
    <group>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.5, t.h * 0.7, 7]} />
            <meshStandardMaterial color="#3d2010" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h * 0.8, 0]} castShadow>
            <sphereGeometry args={[t.r, 11, 11]} />
            <meshStandardMaterial color={`hsl(${t.pink}, 80%, 82%)`} roughness={0.7} />
          </mesh>
          {Array.from({ length: 30 }, (_, j) => {
            const angle = rng.range(0, Math.PI * 2);
            const dist = rng.range(0, t.r * 0.88);
            return (
              <mesh key={j} position={[
                Math.sin(angle) * dist, t.h * 0.6 + rng.range(-t.r * 0.75, t.r * 0.75),
                Math.cos(angle) * dist,
              ]} castShadow>
                <sphereGeometry args={[rng.range(0.4, 1), 4, 4]} />
                <meshStandardMaterial color={`hsl(${t.pink + rng.range(-20, 20)}, 90%, 78%)`} roughness={0.7} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}
