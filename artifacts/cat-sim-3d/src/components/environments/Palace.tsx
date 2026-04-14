import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Palace({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 765439 + tileZ * 1200007));
  const cx = offsetX, cz = offsetZ;
  return (
    <group>
      <mesh position={[cx, 3, cz]} castShadow>
        <boxGeometry args={[18, 6, 14]} />
        <meshStandardMaterial color="#f0e0a0" roughness={0.5} />
      </mesh>
      <mesh position={[cx, 9, cz]} castShadow>
        <sphereGeometry args={[5, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#d4af37" roughness={0.3} metalness={0.4} />
      </mesh>
      {[[-10, 0], [10, 0], [0, -8], [0, 8]].map(([dx, dz], i) => (
        <group key={i} position={[cx + dx, 0, cz + dz]}>
          <mesh position={[0, 6, 0]} castShadow>
            <cylinderGeometry args={[1.5, 1.8, 12, 10]} />
            <meshStandardMaterial color="#e8d8a0" roughness={0.5} />
          </mesh>
          <mesh position={[0, 13, 0]} castShadow>
            <sphereGeometry args={[2, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#c8a822" roughness={0.3} metalness={0.4} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={`c${i}`} position={[cx - 7 + i * 2.8, 5, cz + 7.1]} castShadow>
          <cylinderGeometry args={[0.4, 0.5, 6, 8]} />
          <meshStandardMaterial color="#e8d8a0" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}
