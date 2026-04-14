import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface Props {
  catRef: React.RefObject<THREE.Group>;
}

const _camTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3();

export function CameraRig({ catRef }: Props) {
  const { camera } = useThree();
  const initialized = useRef(false);

  useFrame(() => {
    const cat = catRef.current;
    if (!cat) return;

    const rot = cat.rotation.y;
    const cx = cat.position.x;
    const cy = cat.position.y;
    const cz = cat.position.z;

    const dist = 14;
    const height = 7;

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
      camera.position.lerp(_camPos, 0.08);
    }

    camera.lookAt(_camTarget);
  });

  return null;
}
