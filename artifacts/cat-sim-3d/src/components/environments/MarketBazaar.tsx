import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function MarketBazaar({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 432107 + tileZ * 1500013));
  const stalls = Array.from({ length: 8 }, (_, i) => ({
    x: offsetX + rng.range(-20, 20), z: offsetZ + rng.range(-20, 20),
    hue: rng.int(0, 360), ry: rng.range(0, Math.PI),
  }));
  return (
    <group>
      {stalls.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]} rotation={[0, s.ry, 0]}>
          <mesh position={[0, 1, 0]} castShadow>
            <boxGeometry args={[4, 2, 2.5]} />
            <meshStandardMaterial color={`hsl(30, 60%, 55%)`} roughness={0.8} />
          </mesh>
          <mesh position={[0, 3, 0]} rotation={[Math.PI * 0.08, 0, 0]} castShadow>
            <boxGeometry args={[4.5, 0.15, 3]} />
            <meshStandardMaterial color={`hsl(${s.hue}, 80%, 55%)`} roughness={0.7} />
          </mesh>
          {[[-2, 0], [2, 0]].map(([dx, dz], j) => (
            <mesh key={j} position={[dx, 1.5, dz]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 3, 6]} />
              <meshStandardMaterial color="#5a3a1a" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[offsetX, 0.1, offsetZ]} castShadow>
        <cylinderGeometry args={[3, 3, 0.2, 16]} />
        <meshStandardMaterial color="#c09060" roughness={0.8} />
      </mesh>
    </group>
  );
}
