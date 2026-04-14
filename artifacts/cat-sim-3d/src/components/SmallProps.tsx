import { RigidBody } from "@react-three/rapier";
import { makeRng, type TileEnvType } from "@/lib/rng";

const SPAWN_Y = 10;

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

  const addBall = (key: string, x: number, z: number, r: number, color: string, mass: number, restitution = 0.3) => {
    items.push(
      <RigidBody key={key} type="dynamic" colliders="ball" ccd
        position={[x, SPAWN_Y + r, z]}
        mass={mass} restitution={restitution} friction={0.7} linearDamping={0.4}>
        <mesh castShadow>
          <sphereGeometry args={[r, 8, 6]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
      </RigidBody>
    );
  };

  const addBox = (key: string, x: number, z: number, s: number, color: string, mass: number) => {
    items.push(
      <RigidBody key={key} type="dynamic" colliders="cuboid" ccd
        position={[x, SPAWN_Y + s / 2, z]}
        mass={mass} restitution={0.1} friction={0.85} linearDamping={0.5}>
        <mesh castShadow>
          <boxGeometry args={[s, s * (0.8 + rng.next() * 0.4), s]} />
          <meshStandardMaterial color={color} roughness={0.75} metalness={0.15} />
        </mesh>
      </RigidBody>
    );
  };

  const addCylinder = (key: string, x: number, z: number, r: number, h: number, color: string, mass: number) => {
    items.push(
      <RigidBody key={key} type="dynamic" colliders="cuboid" ccd
        position={[x, SPAWN_Y + h / 2, z]}
        mass={mass} restitution={0.15} friction={0.7} linearDamping={0.45}>
        <mesh castShadow>
          <cylinderGeometry args={[r * 0.85, r, h, 8]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      </RigidBody>
    );
  };

  const count = rng.int(6, 14);
  for (let i = 0; i < count; i++) {
    const x = offsetX + rng.range(-60, 60);
    const z = offsetZ + rng.range(-60, 60);

    if (type === "PLAINS" || type === "RUINS" || type === "VIKING_VILLAGE" || type === "CASTLE") {
      const r = rng.range(0.5, 1.4);
      addBall(`b${i}`, x, z, r, `hsl(${rng.int(30, 60)}, 20%, ${rng.int(35, 55)}%)`, r * r * r * 4);
    }
    else if (type === "MARKET_BAZAAR" || type === "PALACE" || type === "PYRAMID") {
      const r = rng.range(0.5, 0.95);
      const h = rng.range(1.4, 2.4);
      addCylinder(`c${i}`, x, z, r, h, `hsl(${rng.int(20, 45)}, 50%, ${rng.int(28, 45)}%)`, r * r * h * 5);
    }
    else if (type === "FACTORY" || type === "CYBERPUNK_BLOCK" || type === "SPACE_STATION" || type === "TOWERS") {
      const s = rng.range(0.8, 1.8);
      addBox(`bx${i}`, x, z, s, `hsl(${rng.int(180, 220)}, 15%, ${rng.int(30, 50)}%)`, s * s * s * 3);
    }
    else if (type === "FOREST" || type === "JUNGLE_TEMPLE") {
      const r = rng.range(0.4, 0.85);
      const h = rng.range(0.8, 2.2);
      addCylinder(`lg${i}`, x, z, r, h * 4, "#5a3010", r * r * h * 6);
    }
    else if (type === "CHERRY_ORCHARD" || type === "MUSHROOM_LAND") {
      const r = rng.range(0.5, 1.1);
      addBall(`fr${i}`, x, z, r, `hsl(${rng.int(0, 60)}, 75%, ${rng.int(50, 68)}%)`, r * r * r * 2, 0.45);
    }
    else if (type === "ICE_KINGDOM") {
      const s = rng.range(0.6, 1.4);
      items.push(
        <RigidBody key={`ic${i}`} type="dynamic" colliders="cuboid" ccd
          position={[x, SPAWN_Y + s, z]}
          mass={s * s * s * 1.5} restitution={0.55} friction={0.05} linearDamping={0.12}>
          <mesh castShadow>
            <boxGeometry args={[s, s * 1.6, s * 0.65]} />
            <meshStandardMaterial color="#aaddff" roughness={0.06} metalness={0.35} transparent opacity={0.82} />
          </mesh>
        </RigidBody>
      );
    }
    else if (type === "DRAGON_LAIR") {
      const r = rng.range(0.6, 1.3);
      addBall(`dr${i}`, x, z, r, `hsl(${rng.int(0, 12)}, 50%, ${rng.int(22, 40)}%)`, r * r * r * 5);
    }
    else if (type === "RIVER") {
      const r = rng.range(0.25, 0.7);
      addBall(`rv${i}`, x, z, r, `hsl(${rng.int(200, 220)}, 20%, ${rng.int(40, 60)}%)`, r * r * r * 3, 0.15);
    }
    else if (type === "SEA") {
      if (i < 5) {
        const r = rng.range(0.3, 0.9);
        addBall(`sea${i}`, x, z, r, `hsl(${rng.int(190, 210)}, 30%, ${rng.int(35, 55)}%)`, r * r * r * 4, 0.2);
      }
    }
    else if (type === "URBAN" || type === "PARK") {
      const s = rng.range(0.4, 0.9);
      addBox(`urb${i}`, x, z, s, `hsl(${rng.int(30, 50)}, 10%, ${rng.int(30, 55)}%)`, s * s * s * 2);
    }
    else {
      const r = rng.range(0.5, 1.2);
      addBall(`df${i}`, x, z, r, "#887766", r * r * r * 3);
    }
  }

  return <>{items}</>;
}
