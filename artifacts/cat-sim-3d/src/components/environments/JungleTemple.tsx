import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function JungleTemple({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 876541 + tileZ * 1100003));
  const cx = offsetX, cz = offsetZ;
  const levels = 5;
  const trees = Array.from({ length: 10 }, () => ({
    x: cx + rng.range(-65, 65), z: cz + rng.range(-65, 65), h: rng.range(22, 44),
  }));
  return (
    <group>
      {Array.from({ length: levels }, (_, lvl) => {
        const size = 36 - lvl * 7;
        const y = lvl * 9;
        return (
          <mesh key={lvl} position={[cx, y + 4.5, cz]} castShadow>
            <boxGeometry args={[size, 9, size]} />
            <meshStandardMaterial color={`hsl(120, ${18 + lvl * 4}%, ${22 + lvl * 4}%)`} roughness={1} />
          </mesh>
        );
      })}
      <mesh position={[cx, levels * 9 + 6, cz]} castShadow>
        <coneGeometry args={[7, 12, 4]} />
        <meshStandardMaterial color="#8b6914" roughness={0.8} />
      </mesh>
      {[[-30, 0], [30, 0], [0, -30], [0, 30]].map(([dx, dz], i) => (
        <group key={`stair${i}`} rotation={[0, (i * Math.PI) / 2, 0]}>
          {Array.from({ length: levels }, (_, lvl) => (
            <mesh key={lvl} position={[cx + dx + Math.sign(dx || -1) * lvl * 3, lvl * 9 + 4.5, cz + dz + Math.sign(dz || -1) * lvl * 3]} castShadow>
              <boxGeometry args={[4, 9, 6]} />
              <meshStandardMaterial color={`hsl(120, 20%, ${28 + lvl * 3}%)`} roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
      {trees.map((t, i) => (
        <group key={`t${i}`} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.35, 0]} castShadow>
            <cylinderGeometry args={[1.2, 2, t.h * 0.7, 7]} />
            <meshStandardMaterial color="#4a2c0a" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h * 0.8, 0]} castShadow>
            <sphereGeometry args={[rng.range(8, 14), 9, 9]} />
            <meshStandardMaterial color={`hsl(${rng.int(100, 130)}, 55%, 26%)`} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
