import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function MarketBazaar({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 432107 + tileZ * 1500013));
  const stalls = Array.from({ length: 12 }, () => ({
    x: offsetX + rng.range(-62, 62), z: offsetZ + rng.range(-62, 62),
    hue: rng.int(0, 360), ry: rng.range(0, Math.PI),
  }));
  return (
    <group>
      {stalls.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]} rotation={[0, s.ry, 0]}>
          <mesh position={[0, 3, 0]} castShadow>
            <boxGeometry args={[12, 6, 7]} />
            <meshStandardMaterial color="#c09060" roughness={0.8} />
          </mesh>
          <mesh position={[0, 9, 0]} rotation={[Math.PI * 0.08, 0, 0]} castShadow>
            <boxGeometry args={[14, 0.4, 9]} />
            <meshStandardMaterial color={`hsl(${s.hue}, 80%, 55%)`} roughness={0.7} />
          </mesh>
          {[[-5.5, 0], [5.5, 0]].map(([dx, dz], j) => (
            <mesh key={j} position={[dx, 4.5, dz]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 9, 7]} />
              <meshStandardMaterial color="#5a3a1a" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[offsetX, 0.3, offsetZ]} castShadow>
        <cylinderGeometry args={[8, 8, 0.6, 18]} />
        <meshStandardMaterial color="#c09060" roughness={0.8} />
      </mesh>
    </group>
  );
}
