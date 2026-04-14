import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { input } from "@/lib/input";

interface Props {
  catRef: React.RefObject<THREE.Group>;
}

const _camTarget = new THREE.Vector3();
const _camPos    = new THREE.Vector3();

const BASE_DIST   = 14;
const BASE_HEIGHT = 7;
const MAX_DIST    = 24;   // hard cap so it doesn't drift forever
const MAX_ZOOM    = 10;   // extra dist added when sprinting

export function CameraRig({ catRef }: Props) {
  const { camera } = useThree();
  const initialized = useRef(false);
  const speedZoom   = useRef(0);         // lerped 0→MAX_ZOOM when sprinting

  useFrame(() => {
    const cat = catRef.current;
    if (!cat) return;

    const isRunning = input.run && (input.forward || input.backward);
    speedZoom.current = THREE.MathUtils.lerp(speedZoom.current, isRunning ? MAX_ZOOM : 0, 0.018);

    const rot = cat.rotation.y;
    const cx  = cat.position.x;
    const cy  = cat.position.y;
    const cz  = cat.position.z;

    const dist   = BASE_DIST   + speedZoom.current;
    const height = BASE_HEIGHT + speedZoom.current * 0.38;

    _camPos.set(
      cx - Math.sin(rot) * dist,
      cy + height,
      cz - Math.cos(rot) * dist,
    );
    _camTarget.set(cx, cy + 1.2, cz);

    if (!initialized.current) {
      camera.position.copy(_camPos);
      initialized.current = true;
    } else {
      camera.position.lerp(_camPos, 0.075);
    }

    // Hard cap: never let camera drift more than MAX_DIST horizontally from cat
    const dx = camera.position.x - cx;
    const dz = camera.position.z - cz;
    const d  = Math.sqrt(dx * dx + dz * dz);
    if (d > MAX_DIST) {
      const s = MAX_DIST / d;
      camera.position.x = cx + dx * s;
      camera.position.z = cz + dz * s;
    }

    camera.lookAt(_camTarget);
  });

  return null;
}
