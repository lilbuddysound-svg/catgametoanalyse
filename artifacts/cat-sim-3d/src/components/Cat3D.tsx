import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, useRapier } from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { input } from "@/lib/input";
import type { GearSet, CatClass } from "@/lib/storage";
import { sounds } from "@/lib/sounds";
import { pawState } from "@/lib/pawState";
import { cooldownState } from "@/lib/cooldownState";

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
const SWIM_TARGET     = 0.88;

export interface AttackEvent {
  type: string;
  position: THREE.Vector3;
  direction: THREE.Vector3;
  chargeLevel?: number;   // 0-1, Alchemist mega-fireball charge
}

interface Props {
  catRef: React.RefObject<THREE.Group>;
  isTransformed?: boolean;
  furColor?: string;
  attackType?: string;
  equipped?: GearSet;
  isInWater?: boolean;
  level?: number;
  catClass?: CatClass;
  onAttackFired?: (ev: AttackEvent) => void;
  onPawsChange?: (active: boolean, escapeCount: number) => void;
}

export function Cat3D({
  catRef, isTransformed, furColor = "#d4956e", attackType = "paw",
  equipped, isInWater = false, level = 1, catClass = "predator",
  onAttackFired, onPawsChange,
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

  // Swimming & shake
  const wasSwimming   = useRef(false);
  const shakeTime     = useRef(0);
  const swimSndTimer  = useRef(0);

  // Footstep sound
  const stepTimer     = useRef(0);

  // Paw grab
  const jumpHeldTime  = useRef(0);
  const pawGrabbing   = useRef(false);
  const pawEscCount   = useRef(0);

  // Multi-jump
  const jumpCount     = useRef(0);   // total jumps in this airborne period (1 = first jump used)
  const wasGrounded   = useRef(true);
  const isLevitating  = useRef(false);

  // Class-specific
  const stealthTime    = useRef(0);      // predator: seconds crouching
  const stealthOpacity = useRef(1);      // predator: current opacity
  const stealthTarget  = useRef(1);      // predator: target opacity

  // Cooldown & alchemist charge
  const attackCooldownMs  = useRef(0);   // ms remaining on ability cooldown
  const alchemistCharging = useRef(false);
  const alchemistChargeMs = useRef(0);   // ms elapsed in charge wind-up

  // Rapier for ground raycast
  const { rapier, world } = useRapier();

  const legFLRef   = useRef<THREE.Mesh>(null);
  const legFRRef   = useRef<THREE.Mesh>(null);
  const legBLRef   = useRef<THREE.Mesh>(null);
  const legBRRef   = useRef<THREE.Mesh>(null);
  const tailRef    = useRef<THREE.Mesh>(null);
  const headRef    = useRef<THREE.Mesh>(null);
  const bodyRef    = useRef<THREE.Mesh>(null);
  const bodyAnimRef = useRef<THREE.Group>(null);
  const pawFLRef   = useRef<THREE.Mesh>(null);
  const pawFRRef   = useRef<THREE.Mesh>(null);
  const hissRingRef   = useRef<THREE.Mesh>(null);
  const chargeOrbRef  = useRef<THREE.Mesh>(null);
  const shadowRef     = useRef<THREE.Mesh>(null);

  const MAX_CHARGE_MS = 3000;
  const MIN_FIRE_MS   = 150;

  const scale = isTransformed ? 2.2 : 1;

  useFrame((_, delta) => {
    const rb = rbRef.current;
    if (!rb || !catRef.current) return;

    const pos = rb.translation();
    // Go Home — teleport back to spawn tile center
    if (input.goHome) {
      input.goHome = false;
      rb.setTranslation({ x: 75, y: RESPAWN_Y, z: 75 }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }
    if (pos.y < FALL_Y) {
      rb.setTranslation({ x: pos.x, y: RESPAWN_Y, z: pos.z }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    const isSwimming = isInWater && level >= 5;
    const isHissing  = hissTime.current > 0;
    const isAttacking = attackTime.current > 0;

    // --- Post-swim shake trigger ---
    if (!isSwimming && wasSwimming.current) {
      shakeTime.current = 1.1;
      sounds.shake();
    }
    wasSwimming.current = isSwimming;

    // --- Rotation (always) ---
    const turnMult = isSwimming ? 0.7 : input.sneak ? 0.65 : 1;
    if (input.left)  rotation.current += CAT_TURN_SPEED * delta * turnMult;
    if (input.right) rotation.current -= CAT_TURN_SPEED * delta * turnMult;

    const isSneaking = input.sneak && !isSwimming;
    const isMoving   = input.forward || input.backward;
    const isAnyInput = isMoving || input.left || input.right;

    if (isSwimming) {
      // ---- SWIMMING: simple surface lock, no Rapier physics ----
      const spd = input.run ? 5.5 : 3.2;
      let nx = pos.x, nz = pos.z;
      if (input.forward)  { nx += Math.sin(rotation.current) * spd * delta; nz += Math.cos(rotation.current) * spd * delta; }
      if (input.backward) { nx -= Math.sin(rotation.current) * spd * 0.42 * delta; nz -= Math.cos(rotation.current) * spd * 0.42 * delta; }
      rb.setTranslation({ x: nx, y: SWIM_TARGET, z: nz }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      // Sink cat so only head pokes above water surface (y=0.18)
      catRef.current.position.set(nx, 0.18 - 1.05 * scale, nz);
      catRef.current.rotation.y = rotation.current;

      // Swim sound
      swimSndTimer.current -= delta;
      if (swimSndTimer.current <= 0 && isMoving) { sounds.swim(); swimSndTimer.current = 0.55; }

    } else {
      // ---- LAND MOVEMENT ----
      const classMult = catClass === "pharacat" ? 1.25 : catClass === "alchemist" ? 0.82 : 1.0;
      let speed = (isSneaking ? CAT_SNEAK_SPEED : input.run ? CAT_RUN_SPEED : CAT_SPEED) * classMult;
      if (isHissing) speed *= 0.4;

      const vel = rb.linvel();
      jumpCooldown.current = Math.max(0, jumpCooldown.current - delta);

      // Downward raycast for reliable ground detection (avoids velocity false-positives)
      const capsuleBottom = (0.45 + 0.55) * scale;  // halfHeight + radius
      const ray = new rapier.Ray(
        { x: pos.x, y: pos.y, z: pos.z },
        { x: 0, y: -1, z: 0 }
      );
      const hit = world.castRay(ray, capsuleBottom + 0.18, false);
      const isGrounded = hit !== null && jumpCooldown.current <= 0;

      let vx = 0, vz = 0;
      if (input.forward)  { vx = Math.sin(rotation.current) * speed; vz = Math.cos(rotation.current) * speed; }
      if (input.backward) { vx = -Math.sin(rotation.current) * speed * 0.45; vz = -Math.cos(rotation.current) * speed * 0.45; }

      // Landing detection
      const nowGrounded = isGrounded;
      if (nowGrounded && !wasGrounded.current) {
        sounds.land();
        jumpCount.current = 0;
        isLevitating.current = false;
      }
      wasGrounded.current = nowGrounded;

      // Max extra air jumps per class (on top of the ground jump)
      const MAX_AIR = catClass === "pharacat" ? 2 : catClass === "predator" ? 1 : 0;

      // Paw grab: hold jump while airborne after all jumps used
      if (!isGrounded && input.jump && jumpCount.current > MAX_AIR) {
        jumpHeldTime.current += delta;
        if (jumpHeldTime.current > 0.42 && !pawGrabbing.current) {
          pawGrabbing.current = true;
          pawEscCount.current = 0;
          pawState.active = true;
          sounds.pawActivate();
          onPawsChange?.(true, 0);
        }
      } else {
        if (isGrounded) {
          jumpHeldTime.current = 0;
          if (pawGrabbing.current) {
            pawGrabbing.current = false;
            pawState.active = false;
            onPawsChange?.(false, 0);
          }
        }
      }

      let finalVy = vel.y;
      let finalVx = vx;
      let finalVz = vz;

      if (pawGrabbing.current) {
        rb.setLinvel({ x: 0, y: -0.1, z: 0 }, true);
        if (input.jump && !input.jumpConsumed) {
          pawEscCount.current++;
          input.jumpConsumed = true;
          onPawsChange?.(true, pawEscCount.current);
          if (pawEscCount.current >= 5) {
            pawGrabbing.current = false;
            pawState.active = false;
            pawEscCount.current = 0;
            rb.setLinvel({ x: 0, y: JUMP_FORCE * 0.7, z: 0 }, true);
            onPawsChange?.(false, 0);
          }
        }
      } else if (input.jump && !input.jumpConsumed) {
        if (isGrounded) {
          // Ground jump
          finalVy = isSneaking ? SNEAK_JUMP : JUMP_FORCE;
          input.jumpConsumed = true;
          jumpCooldown.current = 0.35;
          jumpCount.current = 1;
          isGrooming.current = false;
          idleTime.current = 0;
          jumpHeldTime.current = 0;
          sounds.jump();
          rb.setLinvel({ x: finalVx, y: finalVy, z: finalVz }, true);
        } else if (jumpCount.current > 0 && jumpCount.current <= MAX_AIR) {
          // Air jump — can dramatically change direction with current input
          finalVy = JUMP_FORCE * (catClass === "pharacat" ? 0.88 : 0.9);
          if (input.forward)       { finalVx = Math.sin(rotation.current) * CAT_SPEED * classMult; finalVz = Math.cos(rotation.current) * CAT_SPEED * classMult; }
          else if (input.backward) { finalVx = -Math.sin(rotation.current) * CAT_SPEED * 0.8 * classMult; finalVz = -Math.cos(rotation.current) * CAT_SPEED * 0.8 * classMult; }
          input.jumpConsumed = true;
          jumpCooldown.current = 0.2;
          jumpCount.current++;
          jumpHeldTime.current = 0;
          sounds.airJump();
          rb.setLinvel({ x: finalVx, y: finalVy, z: finalVz }, true);
        } else {
          // No more jumps available — apply normal velocity
          rb.setLinvel({ x: finalVx, y: finalVy, z: finalVz }, true);
        }
      } else if (catClass === "alchemist" && !isGrounded && input.jump && jumpCount.current >= 1) {
        // Alchemist levitate: hold jump in air to slow fall and drift upward gently
        isLevitating.current = true;
        const levVy = Math.min(vel.y + 14 * delta, 1.8);
        rb.setLinvel({ x: finalVx, y: levVy, z: finalVz }, true);
      } else {
        if (!isGrounded && isLevitating.current && catClass === "alchemist") isLevitating.current = false;
        rb.setLinvel({ x: finalVx, y: finalVy, z: finalVz }, true);
      }

      // Predator stealth — crouch 3s → fade to 10% opacity
      if (catClass === "predator") {
        if (isSneaking) { stealthTime.current += delta; } else { stealthTime.current = Math.max(0, stealthTime.current - delta * 1.5); }
        stealthTarget.current = stealthTime.current >= 3 ? 0.1 : 1.0;
        if (Math.abs(stealthOpacity.current - stealthTarget.current) > 0.01) {
          stealthOpacity.current = THREE.MathUtils.lerp(stealthOpacity.current, stealthTarget.current, 0.055);
          catRef.current?.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              const mat = obj.material as THREE.MeshStandardMaterial;
              mat.transparent = true;
              mat.opacity = stealthOpacity.current;
            }
          });
        }
      }

      // Pharacat auto-jump on damage signal
      if (catClass === "pharacat" && input.autoJump && isGrounded) {
        rb.setLinvel({ x: vx, y: JUMP_FORCE * 1.1, z: vz }, true);
        jumpCooldown.current = 0.4;
        input.autoJump = false;
      }

      // Footstep sound
      if (isGrounded && isMoving) {
        stepTimer.current -= delta;
        if (stepTimer.current <= 0) {
          sounds.footstep();
          stepTimer.current = isSneaking ? 0.38 : input.run ? 0.16 : 0.26;
        }
      } else {
        stepTimer.current = 0;
      }

      const sneakY = isSneaking ? -0.28 * scale : 0;
      catRef.current.position.set(pos.x, pos.y - 0.7 * scale + sneakY, pos.z);
      catRef.current.rotation.y = rotation.current;
    }

    // --- Hiss / Attack triggers ---
    if (input.hiss && hissTime.current <= 0) {
      hissTime.current = HISS_DURATION;
      input.hiss = false;
      sounds.hiss();
    }
    if (hissTime.current > 0) hissTime.current -= delta;

    // Tick cooldown timer
    attackCooldownMs.current = Math.max(0, attackCooldownMs.current - delta * 1000);
    const onCooldown = attackCooldownMs.current > 0;

    const COOLDOWN_MS = catClass === "alchemist" ? 2000 : catClass === "pharacat" ? 5000 : 600;

    if (catClass === "alchemist") {
      // Start charging when E pressed (and not on cooldown)
      if (input.attack && !input.attackConsumed && !onCooldown && !alchemistCharging.current) {
        alchemistCharging.current = true;
        alchemistChargeMs.current = 0;
        cooldownState.chargeStartMs = Date.now();
        cooldownState.chargeDuration = MAX_CHARGE_MS;
        input.attack = false;
        input.attackConsumed = true;
      }
      if (alchemistCharging.current) {
        alchemistChargeMs.current += delta * 1000;
        const chargeLevel = Math.min(alchemistChargeMs.current / MAX_CHARGE_MS, 1);
        // Fire when E released (after MIN_FIRE_MS) OR when max charge is reached
        const shouldFire = (!input.attackHeld && alchemistChargeMs.current >= MIN_FIRE_MS)
                        || alchemistChargeMs.current >= MAX_CHARGE_MS;
        if (shouldFire) {
          alchemistCharging.current = false;
          cooldownState.chargeStartMs = 0;
          attackTime.current = ATTACK_DURATION;
          sounds.attack();
          if (onAttackFired && catRef.current) {
            const fwd = new THREE.Vector3(Math.sin(rotation.current), 0.06, Math.cos(rotation.current)).normalize();
            const spawnOff = 1.5 + chargeLevel * 1.5;
            const spawnPos = catRef.current.position.clone()
              .add(new THREE.Vector3(fwd.x * spawnOff, 1.5 * scale, fwd.z * spawnOff));
            onAttackFired({ type: attackType, position: spawnPos, direction: fwd, chargeLevel });
          }
          // Longer cooldown for bigger shots: 1.5 s base + up to 3 s extra
          const cd = 1500 + chargeLevel * 2500;
          attackCooldownMs.current = cd;
          cooldownState.endMs = Date.now() + cd;
          cooldownState.duration = cd;
        }
      }
    } else if (catClass === "pharacat") {
      if (input.attack && !input.attackConsumed && !onCooldown) {
        input.attack = false;
        input.attackConsumed = true;
        attackCooldownMs.current = COOLDOWN_MS;
        cooldownState.endMs = Date.now() + COOLDOWN_MS;
        cooldownState.duration = COOLDOWN_MS;
      }
    } else {
      if (input.attack && !input.attackConsumed && attackTime.current <= 0 && !onCooldown) {
        attackTime.current = ATTACK_DURATION;
        input.attack = false;
        input.attackConsumed = true;
        sounds.attack();
        attackCooldownMs.current = COOLDOWN_MS;
        cooldownState.endMs = Date.now() + COOLDOWN_MS;
        cooldownState.duration = COOLDOWN_MS;
      }
    }
    if (attackTime.current > 0) attackTime.current -= delta;

    // --- Walk / idle timing ---
    if (isAnyInput && !isSwimming) {
      walkTime.current += delta * (isSneaking ? 3.5 : input.run ? 10 : 6) * (input.forward ? 1 : -1);
      idleTime.current = 0;
      isGrooming.current = false;
      groomTime.current = 0;
    } else if (!isSwimming) {
      idleTime.current += delta;
      if (idleTime.current > IDLE_GROOM && !isGrooming.current) {
        isGrooming.current = true; groomTime.current = 0;
      }
      if (isGrooming.current) {
        groomTime.current += delta;
        if (groomTime.current > 6) { isGrooming.current = false; groomTime.current = 0; idleTime.current = 0; }
      }
    } else {
      // swimming walk cycle
      walkTime.current += delta * (isMoving ? 4 : 1);
    }

    // --- Leg swing ---
    const swing = Math.sin(walkTime.current) * (isMoving || isSwimming ? (isSneaking ? 0.35 : 0.55) : 0) * (input.run ? 1.4 : 1);
    if (legFLRef.current) legFLRef.current.rotation.x = swing;
    if (legBRRef.current) legBRRef.current.rotation.x = swing;
    if (legFRRef.current) legFRRef.current.rotation.x = -swing;
    if (legBLRef.current) legBLRef.current.rotation.x = -swing;

    if (tailRef.current) {
      const base = isSneaking ? 0.8 : isGrooming.current ? 0.2 : isHissing ? 1.2 : 0.4;
      tailRef.current.rotation.z = base + Math.sin(walkTime.current * 0.5) * (isHissing ? 0.8 : 0.35);
    }

    // --- Body animation ---
    if (bodyAnimRef.current) {
      if (shakeTime.current > 0) {
        shakeTime.current -= delta;
        const s = shakeTime.current / 1.1;
        bodyAnimRef.current.rotation.z = Math.sin(shakeTime.current * 38) * 0.24 * s;
        bodyAnimRef.current.rotation.x = Math.sin(shakeTime.current * 22) * 0.1 * s;
        bodyAnimRef.current.position.y = 0;
      } else if (isSwimming) {
        bodyAnimRef.current.rotation.x = THREE.MathUtils.lerp(bodyAnimRef.current.rotation.x, -0.18, 0.07);
        bodyAnimRef.current.position.y = Math.sin(walkTime.current * 0.9) * 0.05;
        bodyAnimRef.current.rotation.z = Math.sin(walkTime.current * 0.6) * 0.05;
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

    // --- Head animation ---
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

    // --- Paw attack animation (dramatic double-swipe) ---
    if (pawFLRef.current && pawFRRef.current) {
      if (isAttacking && attackType === "paw") {
        const t = 1 - attackTime.current / ATTACK_DURATION;
        // Bigger, more dramatic paw swipe
        const ext = Math.sin(t * Math.PI) * 1.6;
        pawFLRef.current.position.z = 0.5 + ext;
        pawFLRef.current.position.y = 0.55 + ext * 0.7;
        pawFLRef.current.position.x = -0.35 - ext * 0.2;
        pawFLRef.current.rotation.x = -ext * 2.0;
        pawFRRef.current.position.z = 0.5 + ext * 0.85;
        pawFRRef.current.position.y = 0.55 + ext * 0.55;
        pawFRRef.current.position.x = 0.35 + ext * 0.15;
        pawFRRef.current.rotation.x = -ext * 1.7;
      } else if (isGrooming.current) {
        const gt = groomTime.current;
        const gp = Math.floor(gt / 1.5) % 4;
        if (gp === 2) {
          pawFLRef.current.position.y = 0.65 + Math.sin(gt * 4) * 0.1;
          pawFLRef.current.position.z = 0.5 + Math.sin(gt * 4) * 0.15;
          pawFLRef.current.rotation.x = -1.0 + Math.sin(gt * 4) * 0.3;
          pawFRRef.current.position.y = 0.38; pawFRRef.current.position.z = 0.5; pawFRRef.current.rotation.x = swing;
        } else {
          pawFLRef.current.position.y = 0.38; pawFLRef.current.position.z = 0.5; pawFLRef.current.rotation.x = swing;
          pawFRRef.current.position.y = 0.38; pawFRRef.current.position.z = 0.5; pawFRRef.current.rotation.x = -swing;
        }
      } else {
        pawFLRef.current.position.x  = THREE.MathUtils.lerp(pawFLRef.current.position.x, -0.35, 0.15);
        pawFLRef.current.position.y  = THREE.MathUtils.lerp(pawFLRef.current.position.y, 0.38, 0.15);
        pawFLRef.current.position.z  = THREE.MathUtils.lerp(pawFLRef.current.position.z, 0.5, 0.15);
        pawFLRef.current.rotation.x  = swing;
        pawFRRef.current.position.x  = THREE.MathUtils.lerp(pawFRRef.current.position.x, 0.35, 0.15);
        pawFRRef.current.position.y  = THREE.MathUtils.lerp(pawFRRef.current.position.y, 0.38, 0.15);
        pawFRRef.current.position.z  = THREE.MathUtils.lerp(pawFRRef.current.position.z, 0.5, 0.15);
        pawFRRef.current.rotation.x  = -swing;
      }
    }

    // --- Hiss ring ---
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

    // --- Blob shadow ---
    if (shadowRef.current && catRef.current) {
      const cp = catRef.current.position;
      shadowRef.current.position.set(cp.x, 0.04, cp.z);
      const h = Math.max(0, cp.y - 0.2);
      const ss = Math.max(0.15, 1 - h * 0.055) * scale;
      shadowRef.current.scale.set(ss * 1.4, 1, ss * 1.05);
      (shadowRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0.04, ss * 0.32);
    }

    // --- Alchemist charge orb ---
    if (chargeOrbRef.current && catRef.current && catClass === "alchemist") {
      if (alchemistCharging.current) {
        const cl = Math.min(alchemistChargeMs.current / MAX_CHARGE_MS, 1);
        // 0.42 → 2.1m radius = 5× bigger than cat at max charge
        const orbR   = 0.42 + cl * 1.68;
        const pulse  = 1 + Math.sin(alchemistChargeMs.current * 0.022) * 0.07 * cl;
        const fwdX   = Math.sin(rotation.current);
        const fwdZ   = Math.cos(rotation.current);
        const dist   = 1.6 + orbR;
        chargeOrbRef.current.visible = true;
        chargeOrbRef.current.position.set(
          catRef.current.position.x + fwdX * dist,
          catRef.current.position.y + 1.5 * scale,
          catRef.current.position.z + fwdZ * dist,
        );
        chargeOrbRef.current.scale.setScalar(orbR * pulse);
        const mat = chargeOrbRef.current.material as THREE.MeshStandardMaterial;
        // Color: deep orange → blinding white-yellow at max
        mat.color.setHSL(0.075 - cl * 0.055, 1, 0.45 + cl * 0.35);
        mat.emissive.copy(mat.color);
        mat.emissiveIntensity = 2.5 + cl * 9;
      } else {
        chargeOrbRef.current.visible = false;
      }
    }
  });

  const actualFur  = isTransformed ? "#ff8c00" : furColor;
  const eyeColor   = isTransformed ? "#ff0000" : "#2c4a1e";
  const bellyColor = lightenHex(furColor, 0.35);

  const eq = equipped ?? { helmet: false, glasses: false, necklace: false, wristband: false, tunic: false, armor: false, tailband: false };

  return (
    <>
      <RigidBody ref={rbRef} position={[75, 5, 75]} type="dynamic" lockRotations
        friction={0.6} restitution={0} linearDamping={0.4} gravityScale={1}>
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

          {/* Tunic */}
          {eq.tunic && (
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[0.96, 0.72, 1.65]} />
              <meshStandardMaterial color="#4a6aa8" roughness={0.4} transparent opacity={0.75} />
            </mesh>
          )}
          {/* Armor */}
          {eq.armor && (
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[1.02, 0.78, 1.7]} />
              <meshStandardMaterial color="#5a5a6a" roughness={0.2} metalness={0.85} transparent opacity={0.88} />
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
            {/* Eyes — large pupils for night-adapted look */}
            {([-0.15, 0.15] as number[]).map((ex, i) => (
              <mesh key={`eye${i}`} position={[ex, 1.5, 0.88]}>
                <sphereGeometry args={[0.09, 8, 8]} />
                <meshStandardMaterial color={eyeColor} roughness={0.05} metalness={0.6} emissive={eyeColor} emissiveIntensity={0.35} />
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
            {eq.helmet && (
              <mesh position={[0, 1.82, 0.52]}>
                <cylinderGeometry args={[0.42, 0.45, 0.25, 8]} />
                <meshStandardMaterial color="#4a7aaa" roughness={0.3} metalness={0.6} />
              </mesh>
            )}
            {/* Glasses */}
            {eq.glasses && (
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
            {eq.necklace && (
              <mesh position={[0, 1.25, 0.52]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.3, 0.045, 6, 16]} />
                <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} emissive="#ff8800" emissiveIntensity={0.25} />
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
          {/* Wristband */}
          {eq.wristband && (
            <mesh position={[-0.35, 0.05, 0.5]}>
              <torusGeometry args={[0.15, 0.04, 5, 12]} />
              <meshStandardMaterial color="#aa44cc" metalness={0.5} roughness={0.4} />
            </mesh>
          )}

          {/* Front right paw */}
          <mesh ref={pawFRRef} position={[0.35, 0.38, 0.5]} castShadow>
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
          {eq.tailband && (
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

      {/* Blob shadow — flat ellipse on the ground, tracks cat x/z in world space */}
      <mesh ref={shadowRef} position={[75, 0.04, 75]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* Alchemist charge orb — grows in front of cat while holding E */}
      {catClass === "alchemist" && (
        <mesh ref={chargeOrbRef} visible={false} position={[75, 2, 75]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial
            color="#ff8800"
            emissive="#ff8800"
            emissiveIntensity={4}
            transparent
            opacity={0.82}
            roughness={0.0}
            metalness={0.0}
            toneMapped={false}
          />
          {/* Glow light travels with the orb — only active when orb is visible */}
          <pointLight color="#ff6600" intensity={8} distance={16} decay={2} />
        </mesh>
      )}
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
  } catch { return "#ffffff"; }
}
