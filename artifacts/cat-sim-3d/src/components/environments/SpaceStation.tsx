import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function SpaceStation({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 444443 + tileZ * 600011));
  const cx = offsetX, cz = offsetZ;
  return (
    <group>
      <mesh position={[cx, 6, cz]} castShadow>
        <sphereGeometry args={[5, 12, 12]} />
        <meshStandardMaterial color="#8899bb" roughness={0.3} metalness={0.8} />
      </mesh>
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, i) => (
        <group key={i} position={[cx + Math.sin(angle) * 10, 6, cz + Math.cos(angle) * 10]}>
          <mesh castShadow>
            <torusGeometry args={[2, 0.4, 8, 16]} />
            <meshStandardMaterial color="#667799" roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.5, 0.5, 9]} />
            <meshStandardMaterial color="#557799" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 4 }, (_, i) => {
        const angle = (i / 4) * Math.PI * 2 + rng.range(0, 1);
        const dist = rng.range(12, 20);
        return (
          <group key={`a${i}`} position={[cx + Math.sin(angle) * dist, rng.range(2, 8), cz + Math.cos(angle) * dist]}>
            <mesh castShadow>
              <boxGeometry args={[3, 0.2, 1.5]} />
              <meshStandardMaterial color="#334466" roughness={0.2} metalness={0.9} />
            </mesh>
            <mesh castShadow>
              <cylinderGeometry args={[0.3, 0.3, rng.range(3, 6), 8]} />
              <meshStandardMaterial color="#445577" roughness={0.4} metalness={0.7} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
