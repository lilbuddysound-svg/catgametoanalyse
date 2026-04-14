import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function VikingVillage({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 654323 + tileZ * 1300009));
  const houses = Array.from({ length: 4 }, (_, i) => ({
    x: offsetX + rng.range(-18, 18), z: offsetZ + rng.range(-18, 18),
    w: rng.range(5, 9), d: rng.range(4, 7),
  }));
  return (
    <group>
      {houses.map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]} rotation={[0, rng.range(0, Math.PI * 2), 0]}>
          <mesh position={[0, 2, 0]} castShadow>
            <boxGeometry args={[h.w, 4, h.d]} />
            <meshStandardMaterial color="#7a5c3a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 5.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[Math.max(h.w, h.d) * 0.75, 3.5, 4]} />
            <meshStandardMaterial color="#4a3520" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[offsetX - 12, 0, offsetZ]} castShadow rotation={[0, rng.range(0, Math.PI), 0]}>
        <boxGeometry args={[12, 1.5, 3.5]} />
        <meshStandardMaterial color="#5c4020" roughness={0.9} />
      </mesh>
      <mesh position={[offsetX - 12, 2.5, offsetZ]} castShadow>
        <coneGeometry args={[2.2, 4, 4]} />
        <meshStandardMaterial color="#6a4a28" roughness={0.9} />
      </mesh>
    </group>
  );
}
