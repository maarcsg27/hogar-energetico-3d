import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { AvatarMood } from '../../lib/types';

interface Avatar3DProps {
  targetPosition: [number, number, number];
  mood: AvatarMood;
  lookAtPoint?: [number, number, number];
}

export const Avatar3D: React.FC<Avatar3DProps> = ({
  targetPosition,
  mood,
  lookAtPoint,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const sweatRef = useRef<THREE.Mesh>(null);
  const sparkleGroupRef = useRef<THREE.Group>(null);

  const targetVec = useRef(new THREE.Vector3(...targetPosition));
  targetVec.current.set(targetPosition[0], 0, targetPosition[2]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const root = rootRef.current;
    if (!root) return;

    const dist = root.position.distanceTo(targetVec.current);
    const isWalking = dist > 0.08;

    // Desplazamiento suave lerp
    if (isWalking) {
      root.position.lerp(targetVec.current, Math.min(1, delta * 3.8));
      const angle = Math.atan2(
        targetVec.current.x - root.position.x,
        targetVec.current.z - root.position.z
      );
      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, angle, Math.min(1, delta * 6));
    } else if (lookAtPoint) {
      const targetAngle = Math.atan2(
        lookAtPoint[0] - root.position.x,
        lookAtPoint[2] - root.position.z
      );
      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetAngle, Math.min(1, delta * 4));
    } else {
      // Mirar ligeramente hacia cámara isométrica
      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, 0.55, Math.min(1, delta * 3));
    }

    // Parpadeo natural cada ~3.5 s
    const blinkCycle = t % 3.6;
    const eyeScaleY = blinkCycle > 3.45 ? 0.15 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;

    // Reset suave
    let bounceY = Math.sin(t * 2.2) * 0.015;
    let bodyShakeX = 0;
    let headPitch = 0;
    let lArmX = 0;
    let rArmX = 0;
    let rArmZ = -0.12;
    let lArmZ = 0.12;
    let lLegX = 0;
    let rLegX = 0;

    if (isWalking || mood === 'walk_to') {
      const stride = Math.sin(t * 10);
      lLegX = stride * 0.5;
      rLegX = -stride * 0.5;
      lArmX = -stride * 0.4;
      rArmX = stride * 0.4;
      bounceY = Math.abs(stride) * 0.045;
    } else if (mood === 'point_explain') {
      rArmX = -1.25 + Math.sin(t * 3.5) * 0.08;
      rArmZ = -0.15;
      lArmX = 0.12;
      headPitch = -0.05;
    } else if (mood === 'shock_sweat') {
      lArmX = -2.2;
      rArmX = -2.2;
      lArmZ = 0.35;
      rArmZ = -0.35;
      bodyShakeX = Math.sin(t * 28) * 0.025;
      bounceY = Math.abs(Math.sin(t * 8)) * 0.02;
    } else if (mood === 'thumbs_up_celebrate') {
      rArmX = -2.55;
      rArmZ = -0.25;
      lArmX = -0.6;
      bounceY = Math.abs(Math.sin(t * 7.5)) * 0.16;
    } else if (mood === 'solar_look_up') {
      headPitch = -0.45;
      rArmX = -0.9;
    } else {
      // idle
      lArmX = Math.sin(t * 1.8) * 0.04;
      rArmX = -Math.sin(t * 1.8) * 0.04;
    }

    if (bodyRef.current) {
      bodyRef.current.position.y = bounceY;
      bodyRef.current.position.x = bodyShakeX;
    }
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headPitch, delta * 6);
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lArmX, delta * 8);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lArmZ, delta * 8);
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rArmX, delta * 8);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rArmZ, delta * 8);
    }
    if (leftLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, lLegX, delta * 10);
    }
    if (rightLegRef.current) {
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rLegX, delta * 10);
    }

    if (sweatRef.current) {
      sweatRef.current.visible = mood === 'shock_sweat';
      sweatRef.current.position.y = 1.44 - ((t * 0.8) % 0.16);
    }

    if (sparkleGroupRef.current) {
      sparkleGroupRef.current.visible = mood === 'thumbs_up_celebrate';
      sparkleGroupRef.current.rotation.y = t * 1.6;
      sparkleGroupRef.current.position.y = 1.65 + Math.sin(t * 5) * 0.08;
    }
  });

  return (
    <group ref={rootRef} position={[0.2, 0, 0.25]}>
      <group ref={bodyRef}>
        {/* Pierna izquierda */}
        <group ref={leftLegRef} position={[-0.1, 0.52, 0]}>
          <RoundedBox args={[0.14, 0.46, 0.15]} radius={0.04} position={[0, -0.23, 0]}>
            <meshStandardMaterial color="#1E3A5F" roughness={0.78} />
          </RoundedBox>
          <RoundedBox args={[0.16, 0.1, 0.22]} radius={0.03} position={[0, -0.47, 0.04]}>
            <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
          </RoundedBox>
        </group>

        {/* Pierna derecha */}
        <group ref={rightLegRef} position={[0.1, 0.52, 0]}>
          <RoundedBox args={[0.14, 0.46, 0.15]} radius={0.04} position={[0, -0.23, 0]}>
            <meshStandardMaterial color="#1E3A5F" roughness={0.78} />
          </RoundedBox>
          <RoundedBox args={[0.16, 0.1, 0.22]} radius={0.03} position={[0, -0.47, 0.04]}>
            <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
          </RoundedBox>
        </group>

        {/* Torso (#3B82F6) */}
        <RoundedBox args={[0.42, 0.54, 0.24]} radius={0.08} position={[0, 0.82, 0]}>
          <meshStandardMaterial color="#3B82F6" roughness={0.72} />
        </RoundedBox>
        {/* Detalle hoja verde camiseta */}
        <mesh position={[0, 0.86, 0.125]}>
          <circleGeometry args={[0.065, 16]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>

        {/* Brazo izquierdo */}
        <group ref={leftArmRef} position={[-0.27, 1.02, 0]}>
          <RoundedBox args={[0.12, 0.44, 0.12]} radius={0.04} position={[0, -0.18, 0]}>
            <meshStandardMaterial color="#60A5FA" roughness={0.72} />
          </RoundedBox>
          <mesh position={[0, -0.42, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#F5C6A5" roughness={0.75} />
          </mesh>
        </group>

        {/* Brazo derecho */}
        <group ref={rightArmRef} position={[0.27, 1.02, 0]}>
          <RoundedBox args={[0.12, 0.44, 0.12]} radius={0.04} position={[0, -0.18, 0]}>
            <meshStandardMaterial color="#60A5FA" roughness={0.72} />
          </RoundedBox>
          <mesh position={[0, -0.42, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#F5C6A5" roughness={0.75} />
          </mesh>
        </group>

        {/* Cabeza */}
        <group ref={headRef} position={[0, 1.32, 0]}>
          <mesh>
            <sphereGeometry args={[0.22, 18, 18]} />
            <meshStandardMaterial color="#F5C6A5" roughness={0.72} />
          </mesh>
          {/* Pelo estilizado */}
          <mesh position={[0, 0.08, -0.02]}>
            <sphereGeometry args={[0.225, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#3F2E21" roughness={0.85} />
          </mesh>
          {/* Ojos */}
          <mesh ref={leftEyeRef} position={[-0.075, 0.01, 0.195]}>
            <sphereGeometry args={[0.024, 10, 10]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.075, 0.01, 0.195]}>
            <sphereGeometry args={[0.024, 10, 10]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          {/* Boca */}
          <mesh position={[0, -0.08, 0.195]} rotation={[0, 0, mood === 'shock_sweat' ? Math.PI : 0]}>
            <boxGeometry args={[0.075, 0.018, 0.015]} />
            <meshStandardMaterial color="#7C2D12" />
          </mesh>
        </group>

        {/* Gotita de sudor en shock_sweat */}
        <mesh ref={sweatRef} position={[0.22, 1.4, 0.12]} visible={false}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.4} transparent opacity={0.9} />
        </mesh>

        {/* Partículas verdes en celebración */}
        <group ref={sparkleGroupRef} position={[0, 1.65, 0]} visible={false}>
          {[0, 1, 2, 3].map((i) => {
            const ang = (i / 4) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(ang) * 0.34, 0, Math.sin(ang) * 0.34]}>
                <octahedronGeometry args={[0.055, 0]} />
                <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.85} />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
};
