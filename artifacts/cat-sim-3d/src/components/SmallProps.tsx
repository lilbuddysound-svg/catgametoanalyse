import { RigidBody } from "@react-three/rapier";
import { makeRng, type TileEnvType } from "@/lib/rng";

const SPAWN_Y = 8;

interface Props {
  type: TileEnvType;
  tileX: number;
  tileZ: number;
  offsetX: number;
  offsetZ: number;
}

export function SmallProps({ type, tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 73129 + tileZ * 981237 + 77777));
  const items: React.ReactElement[] = [];

  if (type === "PLAINS" || type === "RUINS" || type === "CASTLE" || type === "DRAGON_LAIR" || type === "VIKING_VILLAGE") {
    const count = rng.int(5, 10);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const r = rng.range(0.4, 1.2);
      items.push(
        <RigidBody key={`s${i}`} type="dynamic" colliders="ball"
          position={[x, SPAWN_Y, z]}
          mass={r * r * r * 3}
          restitution={0.25} friction={0.8} linearDamping={0.4}>
          <mesh castShadow>
            <dodecahedronGeometry args={[r, 0]} />
            <meshStandardMaterial color="#807060" roughness={1} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "MARKET_BAZAAR" || type === "PALACE" || type === "PYRAMID") {
    const count = rng.int(7, 13);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-65, 65);
      const z = offsetZ + rng.range(-65, 65);
      const r = rng.range(0.55, 1.0);
      const h = rng.range(1.4, 2.2);
      const hue = rng.int(20, 50);
      items.push(
        <RigidBody key={`b${i}`} type="dynamic" colliders="hull"
          position={[x, SPAWN_Y, z]}
          mass={r * r * h * 5}
          restitution={0.22} friction={0.6} linearDamping={0.4}>
          <mesh castShadow>
            <cylinderGeometry args={[r * 0.82, r, h, 8]} />
            <meshStandardMaterial color={`hsl(${hue}, 55%, 32%)`} roughness={0.9} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "FACTORY" || type === "CYBERPUNK_BLOCK" || type === "SPACE_STATION") {
    const count = rng.int(5, 10);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const s = rng.range(0.9, 1.9);
      items.push(
        <RigidBody key={`c${i}`} type="dynamic" colliders="cuboid"
          position={[x, SPAWN_Y, z]}
          mass={s * s * s * 4}
          restitution={0.08} friction={0.85} linearDamping={0.5}>
          <mesh castShadow>
            <boxGeometry args={[s, s, s]} />
            <meshStandardMaterial color="#6a6858" roughness={0.65} metalness={0.35} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "FOREST") {
    const count = rng.int(4, 8);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const r = rng.range(0.5, 1.0);
      const h = rng.range(1.0, 2.0);
      items.push(
        <RigidBody key={`lg${i}`} type="dynamic" colliders="hull"
          position={[x, SPAWN_Y, z]}
          mass={r * r * h * 7}
          restitution={0.12} friction={0.75} linearDamping={0.5}>
          <mesh castShadow rotation={[Math.PI / 2, 0, rng.range(0, Math.PI)]}>
            <cylinderGeometry args={[r, r * 1.15, h * 4, 7]} />
            <meshStandardMaterial color="#5a3010" roughness={1} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "CHERRY_ORCHARD" || type === "MUSHROOM_LAND" || type === "JUNGLE_TEMPLE") {
    const count = rng.int(5, 9);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const r = rng.range(0.5, 1.0);
      items.push(
        <RigidBody key={`p${i}`} type="dynamic" colliders="ball"
          position={[x, SPAWN_Y, z]}
          mass={r * r * r * 3}
          restitution={0.35} friction={0.6} linearDamping={0.35}>
          <mesh castShadow>
            <sphereGeometry args={[r, 8, 6]} />
            <meshStandardMaterial color={`hsl(${rng.int(20, 80)}, 70%, 55%)`} roughness={0.8} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "ICE_KINGDOM") {
    const count = rng.int(5, 10);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const s = rng.range(0.55, 1.3);
      items.push(
        <RigidBody key={`ic${i}`} type="dynamic" colliders="cuboid"
          position={[x, SPAWN_Y, z]}
          mass={s * s * s * 2}
          restitution={0.45} friction={0.08} linearDamping={0.15}>
          <mesh castShadow>
            <boxGeometry args={[s, s * 1.5, s * 0.65]} />
            <meshStandardMaterial color="#aaddff" roughness={0.08} metalness={0.4} transparent opacity={0.82} />
          </mesh>
        </RigidBody>
      );
    }
  }

  return <>{items}</>;
}
