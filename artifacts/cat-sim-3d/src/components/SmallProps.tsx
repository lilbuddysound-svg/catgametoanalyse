import { RigidBody } from "@react-three/rapier";
import { makeRng, type TileEnvType } from "@/lib/rng";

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

  if (type === "PLAINS" || type === "RUINS" || type === "CASTLE" || type === "DRAGON_LAIR") {
    const count = rng.int(4, 10);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const r = rng.range(0.35, 1.1);
      items.push(
        <RigidBody key={`s${i}`} type="dynamic" colliders="ball"
          position={[x, r + 0.1, z]}
          mass={r * r * r * 3}
          restitution={0.22} friction={0.8} linearDamping={0.5}>
          <mesh castShadow>
            <dodecahedronGeometry args={[r, 0]} />
            <meshStandardMaterial color="#807060" roughness={1} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "MARKET_BAZAAR" || type === "PALACE") {
    const count = rng.int(6, 12);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-65, 65);
      const z = offsetZ + rng.range(-65, 65);
      const r = rng.range(0.5, 0.9);
      const h = rng.range(1.2, 2.0);
      const hue = rng.int(20, 45);
      items.push(
        <RigidBody key={`b${i}`} type="dynamic" colliders="hull"
          position={[x, h / 2 + 0.1, z]}
          mass={r * r * h * 5}
          restitution={0.2} friction={0.6} linearDamping={0.4}>
          <mesh castShadow>
            <cylinderGeometry args={[r * 0.85, r, h, 8]} />
            <meshStandardMaterial color={`hsl(${hue}, 55%, 32%)`} roughness={0.9} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "FACTORY" || type === "CYBERPUNK_BLOCK" || type === "SPACE_STATION") {
    const count = rng.int(5, 9);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const s = rng.range(0.8, 1.8);
      items.push(
        <RigidBody key={`c${i}`} type="dynamic" colliders="cuboid"
          position={[x, s / 2 + 0.1, z]}
          mass={s * s * s * 4}
          restitution={0.08} friction={0.85} linearDamping={0.5}>
          <mesh castShadow>
            <boxGeometry args={[s, s, s]} />
            <meshStandardMaterial color="#7a7060" roughness={0.7} metalness={0.3} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "VIKING_VILLAGE" || type === "FOREST") {
    const count = rng.int(4, 8);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const r = rng.range(0.4, 0.8);
      const h = rng.range(0.9, 1.7);
      items.push(
        <RigidBody key={`lg${i}`} type="dynamic" colliders="hull"
          position={[x, h / 2 + 0.1, z]}
          mass={r * r * h * 6}
          restitution={0.12} friction={0.75} linearDamping={0.5}>
          <mesh castShadow>
            <cylinderGeometry args={[r, r * 1.1, h, 7]} />
            <meshStandardMaterial color="#7a5030" roughness={1} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "CHERRY_ORCHARD" || type === "MUSHROOM_LAND" || type === "JUNGLE_TEMPLE") {
    const count = rng.int(4, 8);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const r = rng.range(0.4, 0.9);
      items.push(
        <RigidBody key={`p${i}`} type="dynamic" colliders="ball"
          position={[x, r + 0.1, z]}
          mass={r * r * r * 3}
          restitution={0.3} friction={0.6} linearDamping={0.4}>
          <mesh castShadow>
            <sphereGeometry args={[r, 8, 6]} />
            <meshStandardMaterial color={`hsl(${rng.int(20, 80)}, 70%, 55%)`} roughness={0.8} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "ICE_KINGDOM") {
    const count = rng.int(5, 9);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-62, 62);
      const z = offsetZ + rng.range(-62, 62);
      const s = rng.range(0.5, 1.2);
      items.push(
        <RigidBody key={`ic${i}`} type="dynamic" colliders="cuboid"
          position={[x, s / 2 + 0.1, z]}
          mass={s * s * s * 2}
          restitution={0.4} friction={0.1} linearDamping={0.2}>
          <mesh castShadow>
            <boxGeometry args={[s, s * 1.4, s * 0.7]} />
            <meshStandardMaterial color="#aaddff" roughness={0.1} metalness={0.4} transparent opacity={0.85} />
          </mesh>
        </RigidBody>
      );
    }
  }

  if (type === "PYRAMID") {
    const count = rng.int(3, 7);
    for (let i = 0; i < count; i++) {
      const x = offsetX + rng.range(-65, 65);
      const z = offsetZ + rng.range(-65, 65);
      const s = rng.range(0.6, 1.4);
      items.push(
        <RigidBody key={`urn${i}`} type="dynamic" colliders="hull"
          position={[x, s / 2 + 0.1, z]}
          mass={s * s * 4}
          restitution={0.15} friction={0.7} linearDamping={0.5}>
          <mesh castShadow>
            <cylinderGeometry args={[s * 0.4, s * 0.6, s, 6]} />
            <meshStandardMaterial color="#c8a050" roughness={0.8} />
          </mesh>
        </RigidBody>
      );
    }
  }

  return <>{items}</>;
}
