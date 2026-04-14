import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Castle({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 777317 + tileZ * 300007));
  const cx = offsetX, cz = offsetZ;
  const towers = [
    [cx - 10, cz - 10], [cx + 10, cz - 10],
    [cx - 10, cz + 10], [cx + 10, cz + 10],
  ];
  const towerH = rng.range(12, 18);
  return (
    <group>
      <mesh position={[cx, 4, cz]} castShadow>
        <boxGeometry args={[14, 8, 14]} />
        <meshStandardMaterial color="#808080" roughness={0.9} />
      </mesh>
      {towers.map(([tx, tz], i) => (
        <group key={i} position={[tx, 0, tz]}>
          <mesh position={[0, towerH / 2, 0]} castShadow>
            <cylinderGeometry args={[2, 2.5, towerH, 8]} />
            <meshStandardMaterial color="#6a6a6a" roughness={0.9} />
          </mesh>
          <mesh position={[0, towerH + 1.5, 0]} castShadow>
            <coneGeometry args={[2.8, 4, 8]} />
            <meshStandardMaterial color="#8b0000" roughness={0.7} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, j) => (
            <mesh key={j} position={[Math.sin(angle) * 2, towerH, Math.cos(angle) * 2]} castShadow>
              <boxGeometry args={[0.6, 1.5, 0.6]} />
              <meshStandardMaterial color="#707070" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[cx, 5, cz - 7]} castShadow>
        <boxGeometry args={[3, 2, 0.4]} />
        <meshStandardMaterial color="#4a3520" roughness={0.8} />
      </mesh>
    </group>
  );
}
