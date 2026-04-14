import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider } from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { input } from "@/lib/input";

const CAT_SPEED        = 14;
const CAT_RUN_SPEED    = 28;
const CAT_SNEAK_SPEED  = 5.5;
const CAT_TURN_SPEED   = 2.4;
const JUMP_FORCE       = 28;
const SNEAK_JUMP_FORCE = 14;
const FALL_RECOVERY_Y  = -3;
const RESPAWN_Y        = 4;
const IDLE_GROOM_TIME  = 5.5;

interface Props {
  catRef: React.RefObject<THREE.Group>;
  isTransformed?: boolean;
}

export function Cat3D({ catRef, isTransformed }: Props) {
  const rbRef       = useRef<RapierRigidBody>(null!);
  const rotation    = useRef(0);
  const jumpCooldown = useRef(0);
  const walkTime    = useRef(0);
  const idleTime    = useRef(0);
  const groomTime   = useRef(0);
  const isGrooming  = useRef(false);

  const legFLRef    = useRef<THREE.Mesh>(null);
  const legFRRef    = useRef<THREE.Mesh>(null);
  const legBLRef    = useRef<THREE.Mesh>(null);
  const legBRRef    = useRef<THREE.Mesh>(null);
  const tailRef     = useRef<THREE.Mesh>(null);
  const headRef     = useRef<THREE.Mesh>(null);
  const bodyRef     = useRef<THREE.Mesh>(null);
  const bodyAnimRef = useRef<THREE.Group>(null);
  const pawFLRef    = useRef<THREE.Mesh>(null);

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

    const isMoving = input.forward || input.backward;
    const isAnyInput = isMoving || input.left || input.right || input.jump;
    const isSneaking = input.sneak;

    if (input.left)  rotation.current += CAT_TURN_SPEED * delta * (isSneaking ? 0.65 : 1);
    if (input.right) rotation.current -= CAT_TURN_SPEED * delta * (isSneaking ? 0.65 : 1);

    let speed: number;
    if (isSneaking)         speed = CAT_SNEAK_SPEED;
    else if (input.run)     speed = CAT_RUN_SPEED;
    else                    speed = CAT_SPEED;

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

    const jumpForce = isSneaking ? SNEAK_JUMP_FORCE : JUMP_FORCE;
    if (input.jump && !input.jumpConsumed && isGrounded) {
      rb.setLinvel({ x: vx, y: jumpForce, z: vz }, true);
      input.jumpConsumed = true;
      jumpCooldown.current = 0.28;
      isGrooming.current = false;
      idleTime.current = 0;
    } else {
      rb.setLinvel({ x: vx, y: vel.y, z: vz }, true);
    }

    const sneakYOffset = isSneaking ? -0.28 * scale : 0;
    catRef.current.position.set(pos.x, pos.y - 0.7 * scale + sneakYOffset, pos.z);
    catRef.current.rotation.y = rotation.current;

    if (isAnyInput) {
      walkTime.current += delta * (isSneaking ? 3.5 : input.run ? 10 : 6) * (input.forward ? 1 : -1);
      idleTime.current = 0;
      isGrooming.current = false;
      groomTime.current = 0;
    } else {
      idleTime.current += delta;
      if (idleTime.current > IDLE_GROOM_TIME && !isGrooming.current) {
        isGrooming.current = true;
        groomTime.current = 0;
      }
      if (isGrooming.current) {
        groomTime.current += delta;
        if (groomTime.current > 6) {
          isGrooming.current = false;
          groomTime.current = 0;
          idleTime.current = 0;
        }
      }
    }

    const swing = Math.sin(walkTime.current) * (isMoving ? (isSneaking ? 0.35 : 0.55) : 0) * (input.run ? 1.4 : 1);
    if (legFLRef.current) legFLRef.current.rotation.x = swing;
    if (legBRRef.current) legBRRef.current.rotation.x = swing;
    if (legFRRef.current) legFRRef.current.rotation.x = -swing;
    if (legBLRef.current) legBLRef.current.rotation.x = -swing;

    if (tailRef.current) {
      const tailBase = isSneaking ? 0.8 : isGrooming.current ? 0.2 : 0.4;
      tailRef.current.rotation.z = tailBase + Math.sin(walkTime.current * 0.5) * 0.35;
    }

    if (bodyAnimRef.current) {
      if (isSneaking) {
        bodyAnimRef.current.rotation.x = 0.18;
        bodyAnimRef.current.position.y = 0;
        bodyAnimRef.current.rotation.z = Math.sin(walkTime.current * 0.5) * 0.03;
      } else if (isGrooming.current) {
        const gt = groomTime.current;
        const groomPhase = Math.floor(gt / 1.5) % 4;
        if (groomPhase === 0 || groomPhase === 2) {
          bodyAnimRef.current.rotation.x = 0.3 + Math.sin(gt * 3) * 0.15;
          bodyAnimRef.current.position.y = -0.05;
        } else {
          bodyAnimRef.current.rotation.x = 0;
          bodyAnimRef.current.position.y = Math.sin(gt * 2) * 0.05;
        }
        bodyAnimRef.current.rotation.z = Math.sin(gt * 1.5) * 0.08;
      } else {
        bodyAnimRef.current.rotation.x = THREE.MathUtils.lerp(bodyAnimRef.current.rotation.x, 0, 0.12);
        bodyAnimRef.current.rotation.z = isMoving ? Math.sin(walkTime.current * 0.5) * 0.04 : 0;
        bodyAnimRef.current.position.y = input.run && isMoving ? Math.abs(Math.sin(walkTime.current)) * 0.4 : 0;
      }
    }

    if (headRef.current) {
      if (isGrooming.current) {
        const gt = groomTime.current;
        const groomPhase = Math.floor(gt / 1.5) % 4;
        if (groomPhase === 0) {
          headRef.current.rotation.x = 0.5 + Math.sin(gt * 4) * 0.2;
          headRef.current.rotation.z = 0.2;
        } else if (groomPhase === 2) {
          headRef.current.rotation.x = -0.1;
          headRef.current.rotation.z = Math.sin(gt * 3) * 0.15;
        } else {
          headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0, 0.1);
          headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, 0, 0.1);
        }
      } else {
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, isSneaking ? 0.12 : 0, 0.1);
        headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, 0, 0.1);
      }
    }

    if (pawFLRef.current) {
      if (isGrooming.current) {
        const gt = groomTime.current;
        const groomPhase = Math.floor(gt / 1.5) % 4;
        if (groomPhase === 2) {
          pawFLRef.current.position.y = 0.65 + Math.sin(gt * 4) * 0.1;
          pawFLRef.current.position.z = 0.5 + Math.sin(gt * 4) * 0.15;
          pawFLRef.current.rotation.x = -1.0 + Math.sin(gt * 4) * 0.3;
        } else {
          pawFLRef.current.position.y = 0.38;
          pawFLRef.current.position.z = 0.5;
          pawFLRef.current.rotation.x = swing;
        }
      } else {
        pawFLRef.current.position.y = THREE.MathUtils.lerp(pawFLRef.current.position.y, 0.38, 0.1);
        pawFLRef.current.position.z = THREE.MathUtils.lerp(pawFLRef.current.position.z, 0.5, 0.1);
        pawFLRef.current.rotation.x = swing;
      }
    }
  });

  const furColor   = isTransformed ? "#ff8c00" : "#d4956e";
  const eyeColor   = isTransformed ? "#ff0000" : "#2c4a1e";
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
          <mesh ref={bodyRef} position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[0.9, 0.7, 1.6]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.92, 0.05]} castShadow>
            <boxGeometry args={[0.55, 0.55, 1.4]} />
            <meshStandardMaterial color={bellyColor} roughness={0.7} />
          </mesh>

          <group ref={headRef} position={[0, 0, 0]}>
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
            {[[-0.28, 0], [0.28, 0], [-0.22, 0.06], [0.22, 0.06]].map(([wx, wy], i) => (
              <mesh key={`w${i}`} position={[wx, 1.38 + wy, 0.88]} rotation={[0, 0, i < 2 ? (wx < 0 ? -0.2 : 0.2) : (wx < 0 ? -0.4 : 0.4)]}>
                <boxGeometry args={[0.18, 0.012, 0.012]} />
                <meshStandardMaterial color="#e8e0d8" roughness={0.5} />
              </mesh>
            ))}
          </group>

          <mesh ref={pawFLRef} position={[-0.35, 0.38, 0.5]} castShadow>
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
