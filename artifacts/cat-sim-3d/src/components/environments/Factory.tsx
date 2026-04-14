import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Factory({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 555557 + tileZ * 500009));
  const cx = offsetX, cz = offsetZ;
  return (
    <group>
      <mesh position={[cx, 5, cz]} castShadow>
        <boxGeometry args={[20, 10, 14]} />
        <meshStandardMaterial color="#555555" roughness={0.8} metalness={0.3} />
      </mesh>
      <mesh position={[cx - 6, 11, cz - 3]} castShadow>
        <cylinderGeometry args={[1.2, 1.5, 12, 8]} />
        <meshStandardMaterial color="#444444" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[cx + 4, 9, cz - 3]} castShadow>
        <cylinderGeometry args={[1, 1.2, 8, 8]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.6} metalness={0.4} />
      </mesh>
      {[0, 1, 2].map(i => (
        <mesh key={i} position={[cx - 8 + i * 5, 6, cz + 7.5]} castShadow>
          <boxGeometry args={[3, 3, 0.4]} />
          <meshStandardMaterial color="#333333" roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[cx + 10, 3, cz + rng.range(-5, 5)]} castShadow>
        <boxGeometry args={[4, 6, 10]} />
        <meshStandardMaterial color="#4a4a4a" roughness={0.8} metalness={0.3} />
      </mesh>
      <mesh position={[cx - 14, 2, cz]} castShadow>
        <cylinderGeometry args={[2.5, 2.5, 4, 16]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.7} metalness={0.5} />
      </mesh>
    </group>
  );
}
