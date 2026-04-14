import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function JungleTemple({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 876541 + tileZ * 1100003));
  const cx = offsetX, cz = offsetZ;
  const levels = 4;
  const trees = Array.from({ length: 8 }, (_, i) => ({
    x: cx + rng.range(-22, 22), z: cz + rng.range(-22, 22),
    h: rng.range(8, 15),
  }));
  return (
    <group>
      {Array.from({ length: levels }, (_, lvl) => {
        const size = 12 - lvl * 2.5;
        const y = lvl * 3;
        return (
          <mesh key={lvl} position={[cx, y + 1.5, cz]} castShadow>
            <boxGeometry args={[size, 3, size]} />
            <meshStandardMaterial color={`hsl(120, ${20 + lvl * 5}%, ${25 + lvl * 5}%)`} roughness={1} />
          </mesh>
        );
      })}
      <mesh position={[cx, levels * 3 + 2, cz]} castShadow>
        <coneGeometry args={[2.5, 4, 4]} />
        <meshStandardMaterial color="#8b6914" roughness={0.8} />
      </mesh>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.7, t.h * 0.7, 6]} />
            <meshStandardMaterial color="#4a2c0a" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h * 0.8, 0]} castShadow>
            <sphereGeometry args={[rng.range(3, 5), 8, 8]} />
            <meshStandardMaterial color={`hsl(${rng.int(100, 130)}, 55%, 28%)`} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
