import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function IceKingdom({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 987643 + tileZ * 1000003));
  const crystals = Array.from({ length: 20 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    h: rng.range(10, 45), r: rng.range(2, 8), alpha: rng.range(0.4, 0.85),
  }));
  return (
    <group>
      {crystals.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]} rotation={[rng.range(-0.2, 0.2), rng.range(0, Math.PI), rng.range(-0.2, 0.2)]}>
          <mesh castShadow>
            <coneGeometry args={[c.r, c.h, 5]} />
            <meshStandardMaterial color="#b8e8ff" roughness={0.05} metalness={0.1} transparent opacity={c.alpha} />
          </mesh>
          <mesh position={[0, -c.h * 0.2, 0]} castShadow>
            <coneGeometry args={[c.r * 0.6, c.h * 0.4, 5]} rotation={[Math.PI, 0, 0]} />
            <meshStandardMaterial color="#90d0f0" roughness={0.05} transparent opacity={c.alpha * 0.7} />
          </mesh>
          <pointLight color="#80d0ff" intensity={1} distance={20} decay={2} />
        </group>
      ))}
      <mesh position={[offsetX, 0.1, offsetZ]} receiveShadow>
        <cylinderGeometry args={[25, 25, 0.5, 20]} />
        <meshStandardMaterial color="#d0f0ff" roughness={0.05} metalness={0.2} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}
