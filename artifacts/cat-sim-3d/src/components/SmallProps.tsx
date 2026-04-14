import { RigidBody } from "@react-three/rapier";
import { makeRng, type TileEnvType } from "@/lib/rng";

const SPAWN_Y = 10;

interface Props {
  type: TileEnvType; tileX: number; tileZ: number; offsetX: number; offsetZ: number;
}

export function SmallProps({ type, tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng   = makeRng(Math.abs(tileX * 73129 + tileZ * 981237 + 77777));
  const items: React.ReactElement[] = [];
  const count = rng.int(1, 3);

  for (let i = 0; i < count; i++) {
    const x = offsetX + rng.range(-55, 55);
    const z = offsetZ + rng.range(-55, 55);

    if (type === "PLAINS" || type === "RUINS" || type === "VIKING_VILLAGE" || type === "CASTLE") {
      const r = rng.range(0.6, 1.6);
      items.push(
        <RigidBody key={`b${i}`} type="fixed" colliders="ball" position={[x, SPAWN_Y + r, z]}>
          <mesh castShadow><sphereGeometry args={[r, 8, 6]} /><meshStandardMaterial color={`hsl(${rng.int(30,60)},20%,${rng.int(35,55)}%)`} roughness={0.85} /></mesh>
        </RigidBody>
      );
    } else if (type === "FACTORY" || type === "CYBERPUNK_BLOCK" || type === "SPACE_STATION" || type === "TOWERS") {
      const s = rng.range(0.9, 2.0);
      items.push(
        <RigidBody key={`bx${i}`} type="fixed" colliders="cuboid" position={[x, SPAWN_Y + s/2, z]}>
          <mesh castShadow><boxGeometry args={[s, s*(0.8+rng.next()*0.4), s]} /><meshStandardMaterial color={`hsl(${rng.int(180,220)},15%,${rng.int(30,50)}%)`} roughness={0.75} metalness={0.15} /></mesh>
        </RigidBody>
      );
    } else if (type === "FOREST" || type === "JUNGLE_TEMPLE") {
      const r = rng.range(0.5, 1.0); const h = rng.range(1, 2.5);
      items.push(
        <RigidBody key={`lg${i}`} type="fixed" colliders="cuboid" position={[x, SPAWN_Y + h/2, z]}>
          <mesh castShadow><cylinderGeometry args={[r*0.85, r, h*4, 8]} /><meshStandardMaterial color="#5a3010" roughness={0.9} /></mesh>
        </RigidBody>
      );
    } else if (type === "ICE_KINGDOM") {
      const s = rng.range(0.8, 1.6);
      items.push(
        <RigidBody key={`ic${i}`} type="fixed" colliders="cuboid" position={[x, SPAWN_Y + s, z]}>
          <mesh castShadow><boxGeometry args={[s, s*1.6, s*0.65]} /><meshStandardMaterial color="#aaddff" roughness={0.06} metalness={0.35} transparent opacity={0.82} /></mesh>
        </RigidBody>
      );
    } else {
      const r = rng.range(0.5, 1.3);
      items.push(
        <RigidBody key={`df${i}`} type="fixed" colliders="ball" position={[x, SPAWN_Y + r, z]}>
          <mesh castShadow><sphereGeometry args={[r, 7, 5]} /><meshStandardMaterial color="#887766" roughness={0.9} /></mesh>
        </RigidBody>
      );
    }
  }

  return <>{items}</>;
}
