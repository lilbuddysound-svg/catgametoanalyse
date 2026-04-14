import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Castle({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 777317 + tileZ * 300007));
  const cx = offsetX, cz = offsetZ;
  const towerH = rng.range(35, 55);
  const wallH = 22;
  return (
    <group>
      <mesh position={[cx, wallH / 2, cz]} castShadow>
        <boxGeometry args={[40, wallH, 40]} />
        <meshStandardMaterial color="#707070" roughness={0.9} />
      </mesh>
      {[-20, 20].flatMap(dx => [-20, 20].map(dz => [dx, dz] as [number, number])).map(([dx, dz], i) => (
        <group key={i} position={[cx + dx, 0, cz + dz]}>
          <mesh position={[0, towerH / 2, 0]} castShadow>
            <cylinderGeometry args={[5, 6, towerH, 9]} />
            <meshStandardMaterial color="#606060" roughness={0.9} />
          </mesh>
          <mesh position={[0, towerH + 4, 0]} castShadow>
            <coneGeometry args={[7, 10, 9]} />
            <meshStandardMaterial color="#8b0000" roughness={0.7} />
          </mesh>
          {[0, 1, 2, 3].map(j => (
            <mesh key={j} position={[Math.sin(j * Math.PI / 2) * 5, towerH + 1, Math.cos(j * Math.PI / 2) * 5]} castShadow>
              <boxGeometry args={[1.5, 4, 1.5]} />
              <meshStandardMaterial color="#555" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      {[[-20, 0, true], [20, 0, true], [0, -20, false], [0, 20, false]].map(([dx, dz, isX], i) => (
        <mesh key={`wall${i}`} position={[cx + (dx as number), wallH / 2, cz + (dz as number)]} castShadow>
          <boxGeometry args={isX ? [2, wallH, 44] : [44, wallH, 2]} />
          <meshStandardMaterial color="#686868" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[cx, wallH / 2 + 5, cz + 30]} castShadow>
        <boxGeometry args={[18, wallH + 10, 2]} />
        <meshStandardMaterial color="#606060" roughness={0.9} />
      </mesh>
    </group>
  );
}
