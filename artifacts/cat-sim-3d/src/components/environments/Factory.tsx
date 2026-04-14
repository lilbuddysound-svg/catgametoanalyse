import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Factory({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 555557 + tileZ * 500009));
  const cx = offsetX, cz = offsetZ;
  return (
    <group>
      <mesh position={[cx, 14, cz]} castShadow>
        <boxGeometry args={[55, 28, 40]} />
        <meshStandardMaterial color="#555555" roughness={0.8} metalness={0.3} />
      </mesh>
      {[cx - 18, cx, cx + 18].map((bx, i) => (
        <mesh key={i} position={[bx, 38, cz - 10]} castShadow>
          <cylinderGeometry args={[3.5, 4.5, 36, 8]} />
          <meshStandardMaterial color="#444" roughness={0.6} metalness={0.4} />
        </mesh>
      ))}
      {[0, 1, 2, 3].map(i => (
        <mesh key={`w${i}`} position={[cx - 20 + i * 14, 18, cz + 21]} castShadow>
          <boxGeometry args={[8, 8, 1]} />
          <meshStandardMaterial color="#333" roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[cx + 38, 10, cz]} castShadow>
        <boxGeometry args={[14, 20, 30]} />
        <meshStandardMaterial color="#4a4a4a" roughness={0.8} metalness={0.3} />
      </mesh>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={`c${i}`} position={[cx + rng.range(-25, 25), 3.5, cz + rng.range(-25, 25)]} castShadow>
          <cylinderGeometry args={[6, 6, 7, 16]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.7} metalness={0.5} />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={`pipe${i}`} position={[cx + rng.range(-30, 30), 7, cz + rng.range(-30, 30)]} rotation={[0, rng.range(0, Math.PI), rng.range(-0.3, 0.3)]} castShadow>
          <cylinderGeometry args={[1, 1, rng.range(20, 40), 6]} />
          <meshStandardMaterial color="#555" roughness={0.5} metalness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
