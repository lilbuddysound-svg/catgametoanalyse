import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Palace({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 765439 + tileZ * 1200007));
  const cx = offsetX, cz = offsetZ;
  return (
    <group>
      <mesh position={[cx, 10, cz]} castShadow>
        <boxGeometry args={[50, 20, 40]} />
        <meshStandardMaterial color="#f0e0a0" roughness={0.5} />
      </mesh>
      <mesh position={[cx, 28, cz]} castShadow>
        <sphereGeometry args={[16, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#d4af37" roughness={0.3} metalness={0.4} />
      </mesh>
      {[[-28, 0], [28, 0], [0, -24], [0, 24]].map(([dx, dz], i) => (
        <group key={i} position={[cx + dx, 0, cz + dz]}>
          <mesh position={[0, 18, 0]} castShadow>
            <cylinderGeometry args={[4.5, 5.5, 36, 11]} />
            <meshStandardMaterial color="#e8d8a0" roughness={0.5} />
          </mesh>
          <mesh position={[0, 40, 0]} castShadow>
            <sphereGeometry args={[6, 14, 11, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#c8a822" roughness={0.3} metalness={0.4} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={`c${i}`} position={[cx - 22 + i * 6.3, 15, cz + 21]} castShadow>
          <cylinderGeometry args={[1.2, 1.5, 18, 9]} />
          <meshStandardMaterial color="#e8d8a0" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[cx, 5.5, cz + 42]} castShadow>
        <boxGeometry args={[30, 11, 6]} />
        <meshStandardMaterial color="#e0d090" roughness={0.5} />
      </mesh>
    </group>
  );
}
