import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider } from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { input } from "@/lib/input";
import type { GearSet } from "@/lib/storage";

const CAT_SPEED       = 14;
const CAT_RUN_SPEED   = 28;
const CAT_SNEAK_SPEED = 5.5;
const CAT_TURN_SPEED  = 2.4;
const JUMP_FORCE      = 28;
const SNEAK_JUMP      = 14;
const FALL_Y          = -3;
const RESPAWN_Y       = 4;
const IDLE_GROOM      = 5.5;
const HISS_DURATION   = 1.4;
const ATTACK_DURATION = 0.45;
const SWIM_TARGET     = 0.88; // physics center y when swimming (visual y = SWIM_TARGET - 0.7 ≈ water plane 0.18)

export interface AttackEvent {
  type: string;
  position: THREE.Vector3;
  direction: THREE.Vector3;
}

interface Props {
  catRef: React.RefObject<THREE.Group>;
  isTransformed?: boolean;
  furColor?: string;
  attackType?: string;
  gear?: GearSet;
  isInWater?: boolean;
  level?: number;
  onAttackFired?: (ev: AttackEvent) => void;
}

export function Cat3D({
  catRef, isTransformed, furColor = "#d4956e", attackType = "paw",
  gear, isInWater = false, level = 1, onAttackFired,
}: Props) {
  const rbRef         = useRef<RapierRigidBody>(null!);
  const rotation      = useRef(0);
  const jumpCooldown  = useRef(0);
  const walkTime      = useRef(0);
  const idleTime      = useRef(0);
  const groomTime     = useRef(0);
  const isGrooming    = useRef(false);
  const hissTime      = useRef(0);
  const attackTime    = useRef(0);

  const legFLRef   = useRef<THREE.Mesh>(null);
  const legFRRef   = useRef<THREE.Mesh>(null);
  const legBLRef   = useRef<THREE.Mesh>(null);
  const legBRRef   = useRef<THREE.Mesh>(null);
  const tailRef    = useRef<THREE.Mesh>(null);
  const headRef    = useRef<THREE.Mesh>(null);
  const bodyRef    = useRef<THREE.Mesh>(null);
  const bodyAnimRef = useRef<THREE.Group>(null);
  const pawFLRef   = useRef<THREE.Mesh>(null);
  const hissRingRef = useRef<THREE.Mesh>(null);

  const scale = isTransformed ? 2.2 : 1;

  useFrame((_, delta) => {
    const rb = rbRef.current;
    if (!rb || !catRef.current) return;

    const pos = rb.translation();
    if (pos.y < FALL_Y) {
      rb.setTranslation({ x: pos.x, y: RESPAWN_Y, z: pos.z }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // Swimming buoyancy — hold cat at water surface (half-submerged)
    if (isInWater && level >= 5) {
      const diff = SWIM_TARGET - pos.y;
      if (diff > 0.04) rb.applyImpulse({ x: 0, y: 24 * delta, z: 0 }, true);
      else if (diff < -0.35) rb.applyImpulse({ x: 0, y: -10 * delta, z: 0 }, true);
    }

    const isMoving   = input.forward || input.backward;
    const isAnyInput = isMoving || input.left || input.right || input.jump;
    const isSneaking = input.sneak;
    const isHissing  = hissTime.current > 0;
    const isAttacking = attackTime.current > 0;

    if (input.left)  rotation.current += CAT_TURN_SPEED * delta * (isSneaking ? 0.65 : 1);
    if (input.right) rotation.current -= CAT_TURN_SPEED * delta * (isSneaking ? 0.65 : 1);

    let speed = isSneaking ? CAT_SNEAK_SPEED : input.run ? CAT_RUN_SPEED : CAT_SPEED;
    if (isHissing) speed *= 0.4;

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

    const jumpForce = isSneaking ? SNEAK_JUMP : JUMP_FORCE;
    if (input.jump && !input.jumpConsumed && isGrounded) {
      rb.setLinvel({ x: vx, y: jumpForce, z: vz }, true);
      input.jumpConsumed = true;
      jumpCooldown.current = 0.28;
      isGrooming.current = false;
      idleTime.current = 0;
    } else {
      rb.setLinvel({ x: vx, y: vel.y, z: vz }, true);
    }

    // Hiss trigger
    if (input.hiss && hissTime.current <= 0) {
      hissTime.current = HISS_DURATION;
      input.hiss = false;
    }
    if (hissTime.current > 0) hissTime.current -= delta;

    // Attack trigger
    if (input.attack && !input.attackConsumed && attackTime.current <= 0) {
      attackTime.current = ATTACK_DURATION;
      input.attackConsumed = true;
      if (attackType !== "paw" && onAttackFired && catRef.current) {
        const fwd = new THREE.Vector3(
          Math.sin(rotation.current), 0, Math.cos(rotation.current)
        );
        onAttackFired({ type: attackType, position: catRef.current.position.clone().add(new THREE.Vector3(0, 1.5, 0)), direction: fwd });
      }
    }
    if (attackTime.current > 0) attackTime.current -= delta;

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
      if (idleTime.current > IDLE_GROOM && !isGrooming.current) {
        isGrooming.current = true; groomTime.current = 0;
      }
      if (isGrooming.current) {
        groomTime.current += delta;
        if (groomTime.current > 6) { isGrooming.current = false; groomTime.current = 0; idleTime.current = 0; }
      }
    }

    const swing = Math.sin(walkTime.current) * (isMoving ? (isSneaking ? 0.35 : 0.55) : 0) * (input.run ? 1.4 : 1);
    if (legFLRef.current) legFLRef.current.rotation.x = swing;
    if (legBRRef.current) legBRRef.current.rotation.x = swing;
    if (legFRRef.current) legFRRef.current.rotation.x = -swing;
    if (legBLRef.current) legBLRef.current.rotation.x = -swing;

    if (tailRef.current) {
      const base = isSneaking ? 0.8 : isGrooming.current ? 0.2 : isHissing ? 1.2 : 0.4;
      tailRef.current.rotation.z = base + Math.sin(walkTime.current * 0.5) * (isHissing ? 0.8 : 0.35);
    }

    if (bodyAnimRef.current) {
      if (isInWater && level >= 5) {
        bodyAnimRef.current.rotation.x = THREE.MathUtils.lerp(bodyAnimRef.current.rotation.x, -0.22, 0.08);
        bodyAnimRef.current.position.y = Math.sin(walkTime.current * 0.8) * 0.06;
        bodyAnimRef.current.rotation.z = Math.sin(walkTime.current * 0.5) * 0.06;
      } else if (isSneaking) {
        bodyAnimRef.current.rotation.x = 0.18;
        bodyAnimRef.current.position.y = 0;
        bodyAnimRef.current.rotation.z = Math.sin(walkTime.current * 0.5) * 0.03;
      } else if (isHissing) {
        bodyAnimRef.current.rotation.x = -0.15;
        bodyAnimRef.current.position.y = 0.08;
        bodyAnimRef.current.rotation.z = Math.sin(hissTime.current * 8) * 0.05;
      } else if (isGrooming.current) {
        const gt = groomTime.current;
        const gp = Math.floor(gt / 1.5) % 4;
        if (gp === 0 || gp === 2) {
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
      if (isHissing) {
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, -0.32, 0.2);
        headRef.current.rotation.z = Math.sin(hissTime.current * 12) * 0.04;
      } else if (isGrooming.current) {
        const gt = groomTime.current;
        const gp = Math.floor(gt / 1.5) % 4;
        if (gp === 0) { headRef.current.rotation.x = 0.5 + Math.sin(gt * 4) * 0.2; headRef.current.rotation.z = 0.2; }
        else if (gp === 2) { headRef.current.rotation.x = -0.1; headRef.current.rotation.z = Math.sin(gt * 3) * 0.15; }
        else {
          headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0, 0.1);
          headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, 0, 0.1);
        }
      } else {
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, isSneaking ? 0.12 : 0, 0.1);
        headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, 0, 0.1);
      }
    }

    // Paw attack animation
    if (pawFLRef.current) {
      if (isAttacking && attackType === "paw") {
        const t = 1 - attackTime.current / ATTACK_DURATION;
        const extend = Math.sin(t * Math.PI) * 0.7;
        pawFLRef.current.position.z = 0.5 + extend;
        pawFLRef.current.position.y = 0.38 + extend * 0.5;
        pawFLRef.current.rotation.x = -extend * 1.2;
      } else if (isGrooming.current) {
        const gt = groomTime.current;
        const gp = Math.floor(gt / 1.5) % 4;
        if (gp === 2) {
          pawFLRef.current.position.y = 0.65 + Math.sin(gt * 4) * 0.1;
          pawFLRef.current.position.z = 0.5 + Math.sin(gt * 4) * 0.15;
          pawFLRef.current.rotation.x = -1.0 + Math.sin(gt * 4) * 0.3;
        } else {
          pawFLRef.current.position.y = 0.38; pawFLRef.current.position.z = 0.5; pawFLRef.current.rotation.x = swing;
        }
      } else {
        pawFLRef.current.position.y  = THREE.MathUtils.lerp(pawFLRef.current.position.y, 0.38, 0.15);
        pawFLRef.current.position.z  = THREE.MathUtils.lerp(pawFLRef.current.position.z, 0.5, 0.15);
        pawFLRef.current.rotation.x  = swing;
      }
    }

    // Hiss ring visual
    if (hissRingRef.current) {
      const ht = hissTime.current;
      if (ht > 0) {
        const prog = 1 - ht / HISS_DURATION;
        hissRingRef.current.visible = true;
        hissRingRef.current.scale.setScalar(0.5 + prog * 3);
        (hissRingRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.55;
      } else {
        hissRingRef.current.visible = false;
      }
    }
  });

  const actualFur   = isTransformed ? "#ff8c00" : furColor;
  const eyeColor    = isTransformed ? "#ff0000" : "#2c4a1e";
  const bellyColor  = isTransformed ? "#ffa040" : lightenHex(furColor, 0.35);

  const gearHelmet   = gear?.helmet   ?? false;
  const gearGlasses  = gear?.glasses  ?? false;
  const gearNecklace = gear?.necklace ?? false;
  const gearWristband= gear?.wristband?? false;
  const gearTailband = gear?.tailband ?? false;
  const gearTunic    = gear?.tunic    ?? false;
  const gearArmor    = gear?.armor    ?? false;

  return (
    <>
      <RigidBody
        ref={rbRef} position={[0, 5, 0]} type="dynamic" lockRotations
        friction={0.6} restitution={0} linearDamping={5} gravityScale={2}
      >
        <CapsuleCollider args={[0.45 * scale, 0.55 * scale]} />
      </RigidBody>

      <group ref={catRef} scale={[scale, scale, scale]}>
        <group ref={bodyAnimRef}>
          {/* Body */}
          <mesh ref={bodyRef} position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[0.9, 0.7, 1.6]} />
            <meshStandardMaterial color={actualFur} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.92, 0.05]} castShadow>
            <boxGeometry args={[0.55, 0.55, 1.4]} />
            <meshStandardMaterial color={bellyColor} roughness={0.7} />
          </mesh>

          {/* Tunic overlay */}
          {gearTunic && (
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[0.96, 0.72, 1.65]} />
              <meshStandardMaterial color="#4a6aa8" roughness={0.4} transparent opacity={0.7} />
            </mesh>
          )}
          {/* Armor overlay */}
          {gearArmor && (
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[1.02, 0.78, 1.7]} />
              <meshStandardMaterial color="#5a5a6a" roughness={0.2} metalness={0.8} transparent opacity={0.85} />
            </mesh>
          )}

          {/* Head */}
          <group ref={headRef}>
            <mesh position={[0, 1.45, 0.55]} castShadow>
              <boxGeometry args={[0.7, 0.65, 0.65]} />
              <meshStandardMaterial color={actualFur} roughness={0.8} />
            </mesh>
            {/* Ears */}
            {([-0.2, 0.2] as number[]).map((ex, i) => (
              <mesh key={`ear${i}`} position={[ex, 1.82, 0.52]} castShadow>
                <coneGeometry args={[0.12, 0.25, 4]} />
                <meshStandardMaterial color={actualFur} roughness={0.8} />
              </mesh>
            ))}
            {/* Eyes */}
            {([-0.15, 0.15] as number[]).map((ex, i) => (
              <mesh key={`eye${i}`} position={[ex, 1.5, 0.88]}>
                <sphereGeometry args={[0.08, 8, 8]} />
                <meshStandardMaterial color={eyeColor} roughness={0.1} metalness={0.5} />
              </mesh>
            ))}
            {/* Nose */}
            <mesh position={[0, 1.38, 0.89]}>
              <sphereGeometry args={[0.05, 6, 6]} />
              <meshStandardMaterial color="#d4614a" roughness={0.5} />
            </mesh>
            {/* Whiskers */}
            {([-0.28, 0.28, -0.22, 0.22] as number[]).map((wx, i) => (
              <mesh key={`w${i}`} position={[wx, 1.38 + (i >= 2 ? 0.06 : 0), 0.88]} rotation={[0, 0, i < 2 ? (wx < 0 ? -0.2 : 0.2) : (wx < 0 ? -0.4 : 0.4)]}>
                <boxGeometry args={[0.18, 0.012, 0.012]} />
                <meshStandardMaterial color="#e8e0d8" roughness={0.5} />
              </mesh>
            ))}

            {/* Helmet */}
            {gearHelmet && (
              <mesh position={[0, 1.82, 0.52]}>
                <cylinderGeometry args={[0.42, 0.45, 0.25, 8]} />
                <meshStandardMaterial color="#4a7aaa" roughness={0.3} metalness={0.6} />
              </mesh>
            )}
            {/* Glasses */}
            {gearGlasses && (
              <group position={[0, 1.5, 0.9]}>
                {([-0.18, 0.18] as number[]).map((ex, i) => (
                  <mesh key={i} position={[ex, 0, 0]}>
                    <torusGeometry args={[0.1, 0.02, 6, 12]} />
                    <meshStandardMaterial color="#8a6030" metalness={0.8} roughness={0.2} />
                  </mesh>
                ))}
              </group>
            )}
            {/* Necklace */}
            {gearNecklace && (
              <mesh position={[0, 1.25, 0.52]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.3, 0.045, 6, 16]} />
                <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} emissive="#ff8800" emissiveIntensity={0.2} />
              </mesh>
            )}

            {/* Hiss ring */}
            <mesh ref={hissRingRef} position={[0, 1.42, 1.1]} rotation={[Math.PI / 2, 0, 0]} visible={false}>
              <torusGeometry args={[0.55, 0.04, 5, 20]} />
              <meshBasicMaterial color="#ccddff" transparent opacity={0.5} />
            </mesh>
          </group>

          {/* Front left paw */}
          <mesh ref={pawFLRef} position={[-0.35, 0.38, 0.5]} castShadow>
            <boxGeometry args={[0.22, 0.75, 0.22]} />
            <meshStandardMaterial color={actualFur} roughness={0.8} />
          </mesh>
          {/* Wristband on left paw */}
          {gearWristband && (
            <mesh position={[-0.35, 0.05, 0.5]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.15, 0.04, 5, 12]} />
              <meshStandardMaterial color="#aa44cc" metalness={0.5} roughness={0.4} />
            </mesh>
          )}

          {/* Front right paw */}
          <mesh ref={legFRRef} position={[0.35, 0.38, 0.5]} castShadow>
            <boxGeometry args={[0.22, 0.75, 0.22]} />
            <meshStandardMaterial color={actualFur} roughness={0.8} />
          </mesh>
          {/* Back paws */}
          <mesh ref={legBLRef} position={[-0.35, 0.38, -0.5]} castShadow>
            <boxGeometry args={[0.22, 0.75, 0.22]} />
            <meshStandardMaterial color={actualFur} roughness={0.8} />
          </mesh>
          <mesh ref={legBRRef} position={[0.35, 0.38, -0.5]} castShadow>
            <boxGeometry args={[0.22, 0.75, 0.22]} />
            <meshStandardMaterial color={actualFur} roughness={0.8} />
          </mesh>

          {/* Tail */}
          <mesh ref={tailRef} position={[0, 0.95, -0.9]} rotation={[0, 0, 0.4]} castShadow>
            <cylinderGeometry args={[0.05, 0.12, 1.1, 7]} />
            <meshStandardMaterial color={actualFur} roughness={0.8} />
          </mesh>
          {/* Tailband */}
          {gearTailband && (
            <mesh position={[0, 1.35, -0.82]} rotation={[0.4, 0, Math.PI / 2]}>
              <torusGeometry args={[0.1, 0.03, 5, 12]} />
              <meshStandardMaterial color="#ff66aa" roughness={0.4} metalness={0.4} />
            </mesh>
          )}

          {isTransformed && (
            <pointLight color="#ff6600" intensity={3} distance={8} decay={2} position={[0, 1.5, 0]} />
          )}
        </group>
      </group>
    </>
  );
}

function lightenHex(hex: string, amount: number): string {
  try {
    const c = new THREE.Color(hex);
    c.r = Math.min(1, c.r + amount * 0.6);
    c.g = Math.min(1, c.g + amount * 0.5);
    c.b = Math.min(1, c.b + amount * 0.4);
    return `#${c.getHexString()}`;
  } catch { return "#e8c4a0"; }
}
