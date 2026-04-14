import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Pyramid({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 666613 + tileZ * 400009));
  const cx = offsetX, cz = offsetZ;
  return (
    <group>
      <mesh position={[cx, 0, cz]} castShadow>
        <coneGeometry args={[40, 55, 4]} />
        <meshStandardMaterial color="#c8a84b" roughness={0.9} />
      </mesh>
      {[[cx - 45, cz - 40], [cx + 40, cz + 45]].map(([tx, tz], i) => (
        <mesh key={i} position={[tx, 0, tz]} castShadow>
          <coneGeometry args={[rng.range(14, 20), rng.range(20, 30), 4]} />
          <meshStandardMaterial color="#c8a84b" roughness={0.9} />
        </mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={`s${i}`} position={[cx + rng.range(-55, 55), rng.range(0.5, 2), cz + rng.range(-55, 55)]} castShadow>
          <boxGeometry args={[rng.range(2, 5), rng.range(1, 4), rng.range(2, 5)]} />
          <meshStandardMaterial color="#b8925a" roughness={1} />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={`o${i}`} position={[cx + rng.range(-45, 45), rng.range(2, 8), cz + rng.range(-45, 45)]} castShadow>
          <cylinderGeometry args={[0.8, 1, rng.range(8, 16), 8]} />
          <meshStandardMaterial color="#9c7c3a" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
