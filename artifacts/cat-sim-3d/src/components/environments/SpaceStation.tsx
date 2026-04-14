import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function SpaceStation({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 444443 + tileZ * 600011));
  const cx = offsetX, cz = offsetZ;
  return (
    <group>
      <mesh position={[cx, 20, cz]} castShadow>
        <sphereGeometry args={[16, 14, 14]} />
        <meshStandardMaterial color="#8899bb" roughness={0.3} metalness={0.8} />
      </mesh>
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, i) => (
        <group key={i} position={[cx + Math.sin(angle) * 32, 20, cz + Math.cos(angle) * 32]}>
          <mesh castShadow>
            <torusGeometry args={[6, 1.2, 8, 20]} />
            <meshStandardMaterial color="#667799" roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[1.5, 1.5, 30]} />
            <meshStandardMaterial color="#557799" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i / 6) * Math.PI * 2 + rng.range(0, 0.5);
        const dist = rng.range(35, 60);
        return (
          <group key={`a${i}`} position={[cx + Math.sin(angle) * dist, rng.range(6, 24), cz + Math.cos(angle) * dist]}>
            <mesh castShadow>
              <boxGeometry args={[9, 0.6, 5]} />
              <meshStandardMaterial color="#334466" roughness={0.2} metalness={0.9} />
            </mesh>
            <mesh castShadow>
              <cylinderGeometry args={[1, 1, rng.range(10, 20), 8]} />
              <meshStandardMaterial color="#445577" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, rng.range(8, 14), 0]} castShadow>
              <boxGeometry args={[7, 2, 4]} />
              <meshStandardMaterial color="#223355" roughness={0.3} metalness={0.8} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
