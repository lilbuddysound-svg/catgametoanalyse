import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider } from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { input } from "@/lib/input";

const CAT_SPEED = 14;
const CAT_RUN_SPEED = 28;
const CAT_TURN_SPEED = 2.4;
const JUMP_FORCE = 28;
const FALL_RECOVERY_Y = -3;
const RESPAWN_Y = 4;

interface Props {
  catRef: React.RefObject<THREE.Group>;
  isTransformed?: boolean;
}

export function Cat3D({ catRef, isTransformed }: Props) {
  const rbRef = useRef<RapierRigidBody>(null!);
  const rotation = useRef(0);
  const jumpCooldown = useRef(0);
  const walkTime = useRef(0);

  const legFLRef = useRef<THREE.Mesh>(null);
  const legFRRef = useRef<THREE.Mesh>(null);
  const legBLRef = useRef<THREE.Mesh>(null);
  const legBRRef = useRef<THREE.Mesh>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const bodyAnimRef = useRef<THREE.Group>(null);

  const scale = isTransformed ? 2.2 : 1;

  useFrame((_, delta) => {
    const rb = rbRef.current;
    if (!rb || !catRef.current) return;

    const pos = rb.translation();

    if (pos.y < FALL_RECOVERY_Y) {
      rb.setTranslation({ x: pos.x, y: RESPAWN_Y, z: pos.z }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    if (input.left) rotation.current += CAT_TURN_SPEED * delta;
    if (input.right) rotation.current -= CAT_TURN_SPEED * delta;

    const speed = input.run ? CAT_RUN_SPEED : CAT_SPEED;
    const vel = rb.linvel();

    jumpCooldown.current = Math.max(0, jumpCooldown.current - delta);
    const isGrounded = vel.y >= -1.5 && vel.y <= 2.5 && jumpCooldown.current <= 0;

    let vx = 0, vz = 0;
    if (input.forward) {
      vx = Math.sin(rotation.current) * speed;
      vz = Math.cos(rotation.current) * speed;
    } else if (input.backward) {
      vx = -Math.sin(rotation.current) * speed * 0.45;
      vz = -Math.cos(rotation.current) * speed * 0.45;
    }

    if (input.jump && !input.jumpConsumed && isGrounded) {
      rb.setLinvel({ x: vx, y: JUMP_FORCE, z: vz }, true);
      input.jumpConsumed = true;
      jumpCooldown.current = 0.28;
    } else {
      rb.setLinvel({ x: vx, y: vel.y, z: vz }, true);
    }

    catRef.current.position.set(pos.x, pos.y - 0.7 * scale, pos.z);
    catRef.current.rotation.y = rotation.current;

    const isMoving = input.forward || input.backward;
    if (isMoving) walkTime.current += delta * (input.run ? 10 : 6) * (input.forward ? 1 : -1);

    const swing = Math.sin(walkTime.current) * (isMoving ? 0.55 : 0) * (input.run ? 1.4 : 1);
    if (legFLRef.current) legFLRef.current.rotation.x = swing;
    if (legBRRef.current) legBRRef.current.rotation.x = swing;
    if (legFRRef.current) legFRRef.current.rotation.x = -swing;
    if (legBLRef.current) legBLRef.current.rotation.x = -swing;
    if (tailRef.current) tailRef.current.rotation.z = 0.4 + Math.sin(walkTime.current * 0.5) * 0.3;
    if (bodyAnimRef.current) {
      bodyAnimRef.current.rotation.z = isMoving ? Math.sin(walkTime.current * 0.5) * 0.04 : 0;
      bodyAnimRef.current.position.y = input.run && isMoving ? Math.abs(Math.sin(walkTime.current)) * 0.4 : 0;
    }
  });

  const furColor = isTransformed ? "#ff8c00" : "#d4956e";
  const eyeColor = isTransformed ? "#ff0000" : "#2c4a1e";
  const bellyColor = isTransformed ? "#ffa040" : "#e8c4a0";

  return (
    <>
      <RigidBody
        ref={rbRef}
        position={[0, 5, 0]}
        type="dynamic"
        lockRotations
        friction={0.6}
        restitution={0}
        linearDamping={5}
        gravityScale={2}
      >
        <CapsuleCollider args={[0.45 * scale, 0.55 * scale]} />
      </RigidBody>

      <group ref={catRef} scale={[scale, scale, scale]}>
        <group ref={bodyAnimRef}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[0.9, 0.7, 1.6]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.92, 0.05]} castShadow>
            <boxGeometry args={[0.55, 0.55, 1.4]} />
            <meshStandardMaterial color={bellyColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.45, 0.55]} castShadow>
            <boxGeometry args={[0.7, 0.65, 0.65]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
          {[[-0.2, 0.1], [0.2, 0.1]].map(([ex], i) => (
            <mesh key={`ear${i}`} position={[ex, 1.82, 0.52]} castShadow>
              <coneGeometry args={[0.12, 0.25, 4]} />
              <meshStandardMaterial color={furColor} roughness={0.8} />
            </mesh>
          ))}
          {[[-0.15, 0], [0.15, 0]].map(([ex], i) => (
            <mesh key={`eye${i}`} position={[ex, 1.5, 0.88]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color={eyeColor} roughness={0.1} metalness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 1.38, 0.89]}>
            <sphereGeometry args={[0.05, 6, 6]} />
            <meshStandardMaterial color="#d4614a" roughness={0.5} />
          </mesh>
          <mesh ref={legFLRef} position={[-0.35, 0.38, 0.5]} castShadow>
            <boxGeometry args={[0.22, 0.75, 0.22]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
          <mesh ref={legFRRef} position={[0.35, 0.38, 0.5]} castShadow>
            <boxGeometry args={[0.22, 0.75, 0.22]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
          <mesh ref={legBLRef} position={[-0.35, 0.38, -0.5]} castShadow>
            <boxGeometry args={[0.22, 0.75, 0.22]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
          <mesh ref={legBRRef} position={[0.35, 0.38, -0.5]} castShadow>
            <boxGeometry args={[0.22, 0.75, 0.22]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
          <mesh ref={tailRef} position={[0, 0.95, -0.9]} rotation={[0, 0, 0.4]} castShadow>
            <cylinderGeometry args={[0.05, 0.12, 1.1, 7]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
          {isTransformed && (
            <pointLight color="#ff6600" intensity={3} distance={8} decay={2} position={[0, 1.5, 0]} />
          )}
        </group>
      </group>
    </>
  );
}
