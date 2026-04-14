import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function IceKingdom({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 987643 + tileZ * 1000003));
  const crystals = Array.from({ length: 16 }, (_, i) => ({
    x: offsetX + rng.range(-22, 22), z: offsetZ + rng.range(-22, 22),
    h: rng.range(3, 14), r: rng.range(0.5, 2.5),
    alpha: rng.range(0.4, 0.85),
  }));
  return (
    <group>
      {crystals.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]} rotation={[rng.range(-0.2, 0.2), rng.range(0, Math.PI), rng.range(-0.2, 0.2)]}>
          <mesh castShadow>
            <coneGeometry args={[c.r, c.h, 5]} />
            <meshStandardMaterial
              color="#b8e8ff"
              roughness={0.05}
              metalness={0.1}
              transparent
              opacity={c.alpha}
            />
          </mesh>
          <pointLight color="#80d0ff" intensity={0.5} distance={8} decay={2} />
        </group>
      ))}
      <mesh position={[offsetX, 0.05, offsetZ]} castShadow>
        <cylinderGeometry args={[8, 8, 0.2, 16]} />
        <meshStandardMaterial color="#d0f0ff" roughness={0.05} metalness={0.2} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}
