import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function VikingVillage({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 654323 + tileZ * 1300009));
  const houses = Array.from({ length: 5 }, () => ({
    x: offsetX + rng.range(-55, 55), z: offsetZ + rng.range(-55, 55),
    w: rng.range(14, 26), d: rng.range(12, 20),
  }));
  return (
    <group>
      {houses.map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]} rotation={[0, rng.range(0, Math.PI * 2), 0]}>
          <mesh position={[0, 6, 0]} castShadow>
            <boxGeometry args={[h.w, 12, h.d]} />
            <meshStandardMaterial color="#7a5c3a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 17, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[Math.max(h.w, h.d) * 0.78, 10, 4]} />
            <meshStandardMaterial color="#4a3520" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[offsetX - 40, 0, offsetZ]} castShadow rotation={[0, rng.range(0, Math.PI), 0]}>
        <boxGeometry args={[35, 5, 10]} />
        <meshStandardMaterial color="#5c4020" roughness={0.9} />
      </mesh>
      <mesh position={[offsetX - 40, 8, offsetZ]} castShadow>
        <coneGeometry args={[7, 12, 4]} />
        <meshStandardMaterial color="#6a4a28" roughness={0.9} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={`f${i}`} position={[offsetX + rng.range(-55, 55), 0.4, offsetZ + rng.range(-55, 55)]}>
          <sphereGeometry args={[rng.range(0.3, 0.8), 5, 4]} />
          <meshStandardMaterial color={`hsl(${rng.int(0, 60)}, 70%, 55%)`} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
