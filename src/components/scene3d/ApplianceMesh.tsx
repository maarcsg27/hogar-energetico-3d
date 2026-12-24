import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ApplianceCostResult, ApplianceDef, PlacedAppliance } from '../../lib/types';

interface ApplianceMeshProps {
  placed: PlacedAppliance;
  def: ApplianceDef;
  cost: ApplianceCostResult | undefined;
  position: [number, number, number];
  rotationY: number;
  selected: boolean;
  thermalAuraEnabled: boolean;
  showOutline?: boolean;
  interactive?: boolean;
  onSelect: () => void;
}

const OUTLINE_VERTEX_SHADER = `
uniform float thickness;
uniform vec2 resolution;
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vec4 clipPosition = projectionMatrix * mvPosition;
  vec3 viewNormal = normalize(normalMatrix * normal);
  vec4 clipNormal = projectionMatrix * vec4(viewNormal, 0.0);
  float len = length(clipNormal.xy);
  vec2 dir = len > 0.0001 ? clipNormal.xy / len : vec2(0.0);
  clipPosition.xy += dir * (thickness / max(resolution, vec2(1.0))) * clipPosition.w * 2.0;
  clipPosition.z += 0.0004 * clipPosition.w;
  gl_Position = clipPosition;
}
`;

const OUTLINE_FRAGMENT_SHADER = `
uniform vec3 color;
uniform float opacity;
void main() {
  gl_FragColor = vec4(color, opacity);
}
`;

const SKIP_OUTLINE_GEOMS = new Set([
  'PlaneGeometry',
  'RingGeometry',
  'CircleGeometry',
  'SphereGeometry',
]);

const AURA_COLORS: Record<'low' | 'medium' | 'high' | 'vampire', string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#F97316',
  vampire: '#F43F5E',
};

const ELEVATED_TYPES = new Set(['ceiling-fan', 'ac-split', 'hood', 'extractor', 'mirror-led', 'towel-rail', 'wallbox-ev', 'water-heater', 'aerotermia-acs']);

export const ApplianceMesh: React.FC<ApplianceMeshProps> = ({
  placed,
  def,
  cost,
  position,
  rotationY,
  selected,
  thermalAuraEnabled,
  showOutline = true,
  interactive = true,
  onSelect,
}) => {
  const fanRef = useRef<THREE.Group>(null);
  const drumRef = useRef<THREE.Group>(null);
  const steamRef = useRef<THREE.Group>(null);
  const airWaveRef = useRef<THREE.Group>(null);
  const chargePulseRef = useRef<THREE.MeshStandardMaterial>(null);
  const standbyLedRef = useRef<THREE.MeshStandardMaterial>(null);
  const auraMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const bodyGroupRef = useRef<THREE.Group>(null);
  const hitboxGroupRef = useRef<THREE.Group>(null);

  const [hovered, setHovered] = useState(false);
  const { size } = useThree();

  const outlineMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          color: { value: new THREE.Color('#18181B') },
          opacity: { value: 0.86 },
          thickness: { value: 1.65 },
          resolution: { value: new THREE.Vector2(1280, 720) },
        },
        vertexShader: OUTLINE_VERTEX_SHADER,
        fragmentShader: OUTLINE_FRAGMENT_SHADER,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: true,
      }),
    []
  );

  useEffect(() => {
    return () => {
      outlineMaterial.dispose();
    };
  }, [outlineMaterial]);

  useEffect(() => {
    outlineMaterial.uniforms.resolution.value.set(
      Math.max(1, size.width),
      Math.max(1, size.height)
    );
  }, [outlineMaterial, size.width, size.height]);

  useEffect(() => {
    if (selected) {
      outlineMaterial.uniforms.color.value.set('#059669');
      outlineMaterial.uniforms.thickness.value = 2.7;
      outlineMaterial.uniforms.opacity.value = 1.0;
    } else if (interactive && hovered) {
      outlineMaterial.uniforms.color.value.set('#09090B');
      outlineMaterial.uniforms.thickness.value = 2.8;
      outlineMaterial.uniforms.opacity.value = 1.0;
    } else {
      outlineMaterial.uniforms.color.value.set('#18181B');
      outlineMaterial.uniforms.thickness.value = 1.65;
      outlineMaterial.uniforms.opacity.value = 0.86;
    }
  }, [outlineMaterial, selected, hovered, interactive]);

  useLayoutEffect(() => {
    const bodyGroup = bodyGroupRef.current;
    const hitboxGroup = hitboxGroupRef.current;
    if (!bodyGroup) return;

    bodyGroup.updateMatrixWorld(true);
    const invParent = new THREE.Matrix4().copy(bodyGroup.matrixWorld).invert();
    const relMatrix = new THREE.Matrix4();
    const meshBox = new THREE.Box3();
    const combinedBox = new THREE.Box3();

    const targetMeshes: THREE.Mesh[] = [];
    bodyGroup.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (obj.userData.isOutline || obj.userData.isHitbox) return;
      const geom = obj.geometry;
      if (!geom) return;

      geom.computeBoundingBox();
      if (geom.boundingBox) {
        relMatrix.multiplyMatrices(invParent, obj.matrixWorld);
        meshBox.copy(geom.boundingBox).applyMatrix4(relMatrix);
        combinedBox.union(meshBox);
      }

      if (!showOutline) return;
      if (SKIP_OUTLINE_GEOMS.has(geom.type)) return;

      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      if (mat && 'transparent' in mat && mat.transparent) return;

      if (geom.boundingBox) {
        const sizeVec = new THREE.Vector3();
        geom.boundingBox.getSize(sizeVec);
        if (Math.min(sizeVec.x, sizeVec.y, sizeVec.z) < 0.019) return;
      }

      targetMeshes.push(obj);
    });

    const addedOutlines: Array<{ parent: THREE.Object3D; mesh: THREE.Mesh; geom: THREE.BufferGeometry }> = [];
    for (const mesh of targetMeshes) {
      const cloned = mesh.geometry.clone();
      const creasedGeom = toCreasedNormals(cloned, Math.PI);
      if (creasedGeom !== cloned) {
        cloned.dispose();
      }
      const outlineMesh = new THREE.Mesh(creasedGeom, outlineMaterial);
      outlineMesh.userData.isOutline = true;
      outlineMesh.raycast = () => {};
      mesh.add(outlineMesh);
      addedOutlines.push({ parent: mesh, mesh: outlineMesh, geom: creasedGeom });
    }

    let hitboxMesh: THREE.Mesh | null = null;
    let hitboxGeom: THREE.BoxGeometry | null = null;
    let hitboxMat: THREE.MeshBasicMaterial | null = null;

    if (interactive && hitboxGroup && !combinedBox.isEmpty()) {
      const bSize = new THREE.Vector3();
      const bCenter = new THREE.Vector3();
      combinedBox.getSize(bSize);
      combinedBox.getCenter(bCenter);

      if (bSize.x < 0.48 || bSize.y < 0.48 || bSize.z < 0.48) {
        hitboxGeom = new THREE.BoxGeometry(
          Math.max(bSize.x + 0.14, 0.48),
          Math.max(bSize.y + 0.14, 0.48),
          Math.max(bSize.z + 0.14, 0.48)
        );
        hitboxMat = new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
          colorWrite: false,
        });
        hitboxMesh = new THREE.Mesh(hitboxGeom, hitboxMat);
        hitboxMesh.position.copy(bCenter);
        hitboxMesh.userData.isHitbox = true;
        hitboxGroup.add(hitboxMesh);
      }
    }

    return () => {
      for (const entry of addedOutlines) {
        entry.parent.remove(entry.mesh);
        entry.geom.dispose();
      }
      if (hitboxMesh && hitboxGroup) {
        hitboxGroup.remove(hitboxMesh);
      }
      hitboxGeom?.dispose();
      hitboxMat?.dispose();
    };
  }, [showOutline, interactive, def.meshType, def.id, outlineMaterial]);

  const isOn = placed.state === 'on';
  const isStandby = placed.state === 'standby';
  const auraLevel = cost?.auraLevel ?? 'low';
  const auraColor = AURA_COLORS[auraLevel];

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (bodyGroupRef.current) {
      const targetScale = interactive && hovered ? 1.035 : 1.0;
      const cur = bodyGroupRef.current.scale.x;
      if (Math.abs(cur - targetScale) > 0.0005) {
        const next = THREE.MathUtils.lerp(cur, targetScale, Math.min(1, delta * 12));
        bodyGroupRef.current.scale.setScalar(next);
      }
    }

    if (fanRef.current && isOn && (def.meshType === 'ceiling-fan' || def.meshType === 'extractor' || def.meshType === 'stand-fan')) {
      fanRef.current.rotation.z += def.meshType === 'extractor' || def.meshType === 'stand-fan' ? delta * 6.5 : 0;
      fanRef.current.rotation.y += def.meshType === 'ceiling-fan' ? delta * 5.2 : 0;
    }

    if (drumRef.current && isOn && (def.meshType === 'washer' || def.meshType === 'dryer')) {
      drumRef.current.rotation.z += delta * 3.8;
    }

    if (steamRef.current && isOn) {
      steamRef.current.children.forEach((child, idx) => {
        const phase = (t * 0.9 + idx * 0.33) % 1;
        child.position.y = phase * 0.42;
        child.position.x = Math.sin(t * 2.5 + idx * 2) * 0.04;
        const scale = 0.7 + phase * 0.65;
        child.scale.setScalar(scale);
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = (1 - phase) * 0.48;
      });
    }

    if (airWaveRef.current && isOn) {
      airWaveRef.current.children.forEach((child, idx) => {
        const phase = (t * 1.4 + idx * 0.35) % 1;
        child.position.z = 0.16 + phase * 0.52;
        child.position.y = -0.05 - phase * 0.18;
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = (1 - phase) * 0.55;
      });
    }

    if (chargePulseRef.current && isOn) {
      chargePulseRef.current.emissiveIntensity = 0.65 + Math.sin(t * 5) * 0.45;
    }

    if (standbyLedRef.current && isStandby) {
      standbyLedRef.current.emissiveIntensity = 0.4 + Math.sin(t * 4) * 0.4;
    }

    if (auraMatRef.current && thermalAuraEnabled) {
      const pulse = auraLevel === 'vampire' ? 0.55 + Math.sin(t * 6) * 0.3 : 0.65;
      auraMatRef.current.opacity = pulse;
    }
  });

  const renderBody = () => {
    switch (def.meshType) {
      case 'fridge':
      case 'vertical-freezer':
        return (
          <group>
            <RoundedBox args={[0.78, 1.85, 0.72]} radius={0.04} position={[0, 0.925, 0]}>
              <meshStandardMaterial color={def.meshType === 'vertical-freezer' ? '#F8FAFC' : '#E5E7EB'} roughness={0.42} metalness={0.2} />
            </RoundedBox>
            <mesh position={[0, 0.68, 0.365]}>
              <boxGeometry args={[0.76, 0.025, 0.01]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.5} />
            </mesh>
            <mesh position={[0.28, 1.15, 0.39]}>
              <boxGeometry args={[0.035, 0.38, 0.04]} />
              <meshStandardMaterial color="#64748B" roughness={0.35} metalness={0.5} />
            </mesh>
            <mesh position={[0, 1.38, 0.366]}>
              <boxGeometry args={[0.14, 0.08, 0.01]} />
              <meshStandardMaterial
                color={isOn ? '#38BDF8' : '#334155'}
                emissive={isOn ? '#38BDF8' : '#000000'}
                emissiveIntensity={isOn ? 0.7 : 0}
              />
            </mesh>
          </group>
        );

      case 'american-fridge':
        return (
          <group>
            <RoundedBox args={[1.05, 1.9, 0.76]} radius={0.04} position={[0, 0.95, 0]}>
              <meshStandardMaterial color="#CBD5E1" roughness={0.36} metalness={0.35} />
            </RoundedBox>
            <mesh position={[0, 0.95, 0.385]}>
              <boxGeometry args={[0.03, 1.82, 0.01]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[-0.28, 1.15, 0.39]}>
              <boxGeometry args={[0.22, 0.28, 0.03]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
          </group>
        );

      case 'wine-cooler':
        return (
          <group>
            <RoundedBox args={[0.62, 0.95, 0.56]} radius={0.03} position={[0, 0.475, 0]}>
              <meshStandardMaterial color="#1F2937" roughness={0.4} />
            </RoundedBox>
            <mesh position={[0, 0.475, 0.285]}>
              <boxGeometry args={[0.5, 0.78, 0.02]} />
              <meshStandardMaterial
                color={isOn ? '#3B2F2F' : '#111827'}
                emissive={isOn ? '#F59E0B' : '#000000'}
                emissiveIntensity={isOn ? 0.25 : 0}
              />
            </mesh>
          </group>
        );

      case 'chest-freezer':
        return (
          <group>
            <RoundedBox args={[1.18, 0.84, 0.68]} radius={0.03} position={[0, 0.42, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.48} />
            </RoundedBox>
            <mesh position={[0, 0.845, 0]}>
              <boxGeometry args={[1.22, 0.05, 0.72]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
            </mesh>
            <mesh position={[0.42, 0.8, 0.35]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshStandardMaterial
                color={isOn ? '#10B981' : '#64748B'}
                emissive={isOn ? '#10B981' : '#000000'}
                emissiveIntensity={isOn ? 0.9 : 0}
              />
            </mesh>
          </group>
        );

      case 'washer':
      case 'dryer':
        return (
          <group>
            <RoundedBox args={[0.78, 0.92, 0.72]} radius={0.03} position={[0, 0.46, 0]}>
              <meshStandardMaterial color={def.meshType === 'dryer' ? '#F1F5F9' : '#FFFFFF'} roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.78, 0.365]}>
              <boxGeometry args={[0.64, 0.14, 0.02]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
            </mesh>
            <mesh position={[0.22, 0.78, 0.38]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshStandardMaterial
                color={isOn ? (def.meshType === 'dryer' ? '#F59E0B' : '#38BDF8') : '#64748B'}
                emissive={isOn ? (def.meshType === 'dryer' ? '#F59E0B' : '#38BDF8') : '#000000'}
                emissiveIntensity={isOn ? 1.1 : 0}
              />
            </mesh>
            {/* Tambor rotatorio */}
            <group ref={drumRef} position={[0, 0.4, 0.365]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.24, 0.24, 0.05, 22]} />
                <meshStandardMaterial color="#334155" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, 0.028]}>
                <circleGeometry args={[0.19, 20]} />
                <meshStandardMaterial
                  color={isOn ? (def.meshType === 'dryer' ? '#FDE68A' : '#7DD3FC') : '#0F172A'}
                  emissive={isOn ? (def.meshType === 'dryer' ? '#F59E0B' : '#0EA5E9') : '#000000'}
                  emissiveIntensity={isOn ? 0.5 : 0}
                />
              </mesh>
              <mesh position={[0.09, 0.06, 0.032]}>
                <boxGeometry args={[0.07, 0.05, 0.01]} />
                <meshStandardMaterial color={def.meshType === 'dryer' ? '#FFFFFF' : '#38BDF8'} />
              </mesh>
            </group>
          </group>
        );

      case 'water-heater':
      case 'aerotermia-acs':
        return (
          <group>
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 1.15, 22]} />
              <meshStandardMaterial
                color={def.meshType === 'aerotermia-acs' ? '#E2E8F0' : '#FFFFFF'}
                roughness={0.38}
              />
            </mesh>
            {def.meshType === 'aerotermia-acs' && (
              <mesh position={[0, 1.18, 0]}>
                <cylinderGeometry args={[0.31, 0.31, 0.22, 22]} />
                <meshStandardMaterial color="#10B981" roughness={0.45} />
              </mesh>
            )}
            <mesh position={[0, 0.3, 0.3]}>
              <boxGeometry args={[0.16, 0.1, 0.02]} />
              <meshStandardMaterial
                color={isOn ? (def.meshType === 'aerotermia-acs' ? '#10B981' : '#F97316') : '#334155'}
                emissive={isOn ? (def.meshType === 'aerotermia-acs' ? '#10B981' : '#F97316') : '#000000'}
                emissiveIntensity={isOn ? 0.9 : 0}
              />
            </mesh>
          </group>
        );

      case 'towel-rail':
        return (
          <group>
            {[-0.24, 0.24].map((x) => (
              <mesh key={x} position={[x, 0, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 1.05, 10]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.3} />
              </mesh>
            ))}
            {[-0.4, -0.2, 0, 0.2, 0.4].map((y) => (
              <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, 0.5, 10]} />
                <meshStandardMaterial
                  color={isOn ? '#FED7AA' : '#CBD5E1'}
                  emissive={isOn ? '#F97316' : '#000000'}
                  emissiveIntensity={isOn ? 0.65 : 0}
                  metalness={0.4}
                  roughness={0.3}
                />
              </mesh>
            ))}
          </group>
        );

      case 'mirror-led':
        return (
          <group>
            <RoundedBox args={[1.05, 0.85, 0.05]} radius={0.04} position={[0, 0, 0]}>
              <meshStandardMaterial
                color="#BAE6FD"
                emissive={isOn ? '#FEF3C7' : '#000000'}
                emissiveIntensity={isOn ? 0.8 : 0}
                metalness={0.45}
                roughness={0.18}
              />
            </RoundedBox>
          </group>
        );

      case 'extractor':
        return (
          <group>
            <RoundedBox args={[0.32, 0.32, 0.06]} radius={0.02}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
            </RoundedBox>
            <group ref={fanRef} position={[0, 0, 0.04]}>
              {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
                <mesh key={i} rotation={[0, 0, ang]} position={[0, 0, 0]}>
                  <boxGeometry args={[0.2, 0.04, 0.01]} />
                  <meshStandardMaterial color="#94A3B8" />
                </mesh>
              ))}
            </group>
          </group>
        );

      case 'bath-heater':
        return (
          <group>
            <RoundedBox args={[0.34, 0.42, 0.22]} radius={0.05} position={[0, 0.21, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.48} />
            </RoundedBox>
            <mesh position={[0, 0.16, 0.115]}>
              <boxGeometry args={[0.22, 0.12, 0.02]} />
              <meshStandardMaterial
                color={isOn ? '#F97316' : '#334155'}
                emissive={isOn ? '#EA580C' : '#000000'}
                emissiveIntensity={isOn ? 1.0 : 0}
              />
            </mesh>
          </group>
        );

      case 'hairdryer':
      case 'hair-straightener':
      case 'charger-dock':
        return (
          <group>
            <RoundedBox args={[0.22, 0.14, 0.18]} radius={0.03} position={[0, 0.07, 0]}>
              <meshStandardMaterial color={def.meshType === 'hairdryer' ? '#EC4899' : '#334155'} roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.04, 0.05, 0.16, 10]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
            </mesh>
          </group>
        );

      case 'pc-tower':
        return (
          <group>
            <RoundedBox args={[0.28, 0.56, 0.52]} radius={0.02} position={[0, 0.28, 0]}>
              <meshStandardMaterial color="#111827" roughness={0.38} />
            </RoundedBox>
            <mesh position={[0, 0.28, 0.265]}>
              <boxGeometry args={[0.05, 0.42, 0.015]} />
              <meshStandardMaterial
                color={isOn ? '#38BDF8' : isStandby ? '#F59E0B' : '#334155'}
                emissive={isOn ? '#38BDF8' : isStandby ? '#F59E0B' : '#000000'}
                emissiveIntensity={isOn ? 1.25 : 0.4}
              />
            </mesh>
          </group>
        );

      case 'laptop':
        return (
          <group>
            <mesh position={[0, 0.02, 0.05]}>
              <boxGeometry args={[0.42, 0.025, 0.3]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.16, -0.09]} rotation={[-0.18, 0, 0]}>
              <boxGeometry args={[0.42, 0.28, 0.02]} />
              <meshStandardMaterial
                color={isOn ? '#38BDF8' : '#1E293B'}
                emissive={isOn ? '#0EA5E9' : '#000000'}
                emissiveIntensity={isOn ? 0.7 : 0}
              />
            </mesh>
          </group>
        );

      case 'monitor':
        return (
          <group>
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.24, 0.03, 0.16]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            <mesh position={[0, 0.14, -0.04]}>
              <boxGeometry args={[0.05, 0.24, 0.04]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <RoundedBox args={[0.78, 0.46, 0.035]} radius={0.01} position={[0, 0.38, 0]}>
              <meshStandardMaterial color="#0F172A" />
            </RoundedBox>
            <mesh position={[0, 0.38, 0.02]}>
              <planeGeometry args={[0.72, 0.4]} />
              <meshStandardMaterial
                color={isOn ? '#60A5FA' : '#1E293B'}
                emissive={isOn ? '#2563EB' : '#000000'}
                emissiveIntensity={isOn ? 0.65 : 0}
              />
            </mesh>
          </group>
        );

      case 'desk-lamp':
        return (
          <group>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.09, 0.1, 0.04, 12]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 0.22, -0.04]} rotation={[0.2, 0, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.38, 8]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[0, 0.38, 0.05]}>
              <coneGeometry args={[0.1, 0.12, 14]} />
              <meshStandardMaterial
                color={isOn ? '#FEF3C7' : '#CBD5E1'}
                emissive={isOn ? '#F59E0B' : '#000000'}
                emissiveIntensity={isOn ? 1.0 : 0}
              />
            </mesh>
          </group>
        );

      case 'power-strip':
        return (
          <group>
            <RoundedBox args={[0.42, 0.05, 0.12]} radius={0.01} position={[0, 0.025, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
            </RoundedBox>
            {[-0.12, 0, 0.12].map((x) => (
              <mesh key={x} position={[x, 0.055, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.02, 10]} />
                <meshStandardMaterial color="#1E293B" />
              </mesh>
            ))}
            <mesh position={[0.18, 0.055, 0]}>
              <boxGeometry args={[0.03, 0.02, 0.04]} />
              <meshStandardMaterial
                color={isOn || isStandby ? '#F43F5E' : '#475569'}
                emissive={isOn || isStandby ? '#F43F5E' : '#000000'}
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        );

      case 'electric-blanket':
        return (
          <group>
            <RoundedBox args={[1.15, 0.07, 0.82]} radius={0.03} position={[0, 0.04, 0]}>
              <meshStandardMaterial
                color={isOn ? '#FDE68A' : '#E7E1D8'}
                emissive={isOn ? '#F59E0B' : '#000000'}
                emissiveIntensity={isOn ? 0.35 : 0}
                roughness={0.95}
              />
            </RoundedBox>
          </group>
        );

      case 'printer':
        return (
          <group>
            <RoundedBox args={[0.46, 0.28, 0.38]} radius={0.02} position={[0, 0.14, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
            </RoundedBox>
            <mesh position={[0, 0.2, 0.195]}>
              <boxGeometry args={[0.28, 0.06, 0.01]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
          </group>
        );

      case 'stand-fan':
        return (
          <group>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.2, 0.22, 0.06, 16]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 0.58, 0]}>
              <cylinderGeometry args={[0.025, 0.03, 1.06, 10]} />
              <meshStandardMaterial color="#64748B" />
            </mesh>
            <group ref={fanRef} position={[0, 1.12, 0.06]}>
              {[0, Math.PI * 0.66, Math.PI * 1.33].map((ang, i) => (
                <mesh key={i} rotation={[0, 0, ang]}>
                  <boxGeometry args={[0.42, 0.08, 0.02]} />
                  <meshStandardMaterial color="#38BDF8" />
                </mesh>
              ))}
            </group>
          </group>
        );

      case 'wallbox-ev':
        return (
          <group>
            <RoundedBox args={[0.38, 0.52, 0.16]} radius={0.04} position={[0, 0, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.38} />
            </RoundedBox>
            {/* Barra de carga EV */}
            <mesh position={[0, 0.1, 0.086]}>
              <boxGeometry args={[0.22, 0.07, 0.015]} />
              <meshStandardMaterial
                ref={chargePulseRef}
                color={isOn ? '#10B981' : isStandby ? '#38BDF8' : '#64748B'}
                emissive={isOn ? '#10B981' : isStandby ? '#38BDF8' : '#000000'}
                emissiveIntensity={isOn ? 1.0 : 0.3}
              />
            </mesh>
            {/* Cable en espiral */}
            <mesh position={[0, -0.34, 0.04]}>
              <torusGeometry args={[0.14, 0.024, 10, 22]} />
              <meshStandardMaterial color="#111827" roughness={0.7} />
            </mesh>
          </group>
        );

      case 'pellet-stove':
        return (
          <group>
            <RoundedBox args={[0.64, 1.08, 0.48]} radius={0.03} position={[0, 0.54, 0]}>
              <meshStandardMaterial color="#1F2937" roughness={0.55} />
            </RoundedBox>
            <mesh position={[0, 0.48, 0.245]}>
              <boxGeometry args={[0.36, 0.34, 0.02]} />
              <meshStandardMaterial
                color={isOn ? '#F97316' : '#0F172A'}
                emissive={isOn ? '#EA580C' : '#000000'}
                emissiveIntensity={isOn ? 1.3 : 0}
              />
            </mesh>
          </group>
        );

      case 'air-purifier':
      case 'dehumidifier':
        return (
          <group>
            <RoundedBox args={[0.34, 0.58, 0.28]} radius={0.06} position={[0, 0.29, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.52, 0.145]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshStandardMaterial
                color={isOn ? '#10B981' : '#64748B'}
                emissive={isOn ? '#10B981' : '#000000'}
                emissiveIntensity={isOn ? 0.9 : 0}
              />
            </mesh>
          </group>
        );

      case 'iron':
      case 'iron-station':
        return (
          <group>
            <RoundedBox args={[def.meshType === 'iron-station' ? 0.36 : 0.22, 0.16, 0.24]} radius={0.03} position={[0, 0.08, 0]}>
              <meshStandardMaterial color="#38BDF8" roughness={0.42} />
            </RoundedBox>
            <mesh position={[0, 0.19, 0]}>
              <boxGeometry args={[0.16, 0.06, 0.2]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
            </mesh>
          </group>
        );

      case 'cordless-vacuum':
        return (
          <group>
            <mesh position={[0, 0.58, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 1.15, 10]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.35} />
            </mesh>
            <RoundedBox args={[0.18, 0.24, 0.18]} radius={0.04} position={[0, 1.0, 0.05]}>
              <meshStandardMaterial color="#F43F5E" roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.04, 0.04]}>
              <boxGeometry args={[0.26, 0.06, 0.22]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
          </group>
        );

      case 'oven':
        return (
          <group>
            <RoundedBox args={[0.72, 0.72, 0.64]} radius={0.02} position={[0, 0.46, 0.08]}>
              <meshStandardMaterial color="#374151" roughness={0.52} />
            </RoundedBox>
            <mesh position={[0, 0.42, 0.405]}>
              <boxGeometry args={[0.56, 0.42, 0.02]} />
              <meshStandardMaterial
                color={isOn ? '#F59E0B' : '#1F2937'}
                emissive={isOn ? '#F97316' : '#000000'}
                emissiveIntensity={isOn ? 0.85 : 0}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, 0.68, 0.43]}>
              <boxGeometry args={[0.52, 0.03, 0.04]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.3} />
            </mesh>
            {[-0.2, 0, 0.2].map((x) => (
              <mesh key={x} position={[x, 0.76, 0.41]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.028, 0.028, 0.03, 10]} />
                <meshStandardMaterial color="#E5E7EB" />
              </mesh>
            ))}
          </group>
        );

      case 'vitro':
      case 'induction':
        return (
          <group>
            <RoundedBox args={[0.76, 0.035, 0.6]} radius={0.01} position={[0, 0.02, 0]}>
              <meshStandardMaterial color="#111827" roughness={0.22} metalness={0.3} />
            </RoundedBox>
            {[
              [-0.18, -0.11, 0.11],
              [0.18, -0.11, 0.09],
              [-0.18, 0.12, 0.08],
              [0.18, 0.12, 0.1],
            ].map(([x, z, r], i) => (
              <mesh key={i} position={[x, 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[r * 0.55, r, 20]} />
                <meshStandardMaterial
                  color={
                    def.meshType === 'induction'
                      ? isOn
                        ? '#38BDF8'
                        : '#64748B'
                      : isOn
                      ? '#F43F5E'
                      : '#64748B'
                  }
                  emissive={
                    isOn ? (def.meshType === 'induction' ? '#38BDF8' : '#F43F5E') : '#000000'
                  }
                  emissiveIntensity={isOn ? 1.15 : 0}
                />
              </mesh>
            ))}
          </group>
        );

      case 'hood':
        return (
          <group>
            <mesh position={[0, 0.06, 0]}>
              <boxGeometry args={[0.84, 0.1, 0.56]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.4} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.45, -0.06]}>
              <boxGeometry args={[0.34, 0.72, 0.34]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.35} roughness={0.42} />
            </mesh>
            {isOn && (
              <mesh position={[0, 0.0, 0.04]}>
                <boxGeometry args={[0.58, 0.02, 0.12]} />
                <meshStandardMaterial color="#FEF3C7" emissive="#FDE68A" emissiveIntensity={1.2} />
              </mesh>
            )}
          </group>
        );

      case 'dishwasher':
        return (
          <group>
            <RoundedBox args={[0.68, 0.82, 0.62]} radius={0.02} position={[0, 0.41, 0.06]}>
              <meshStandardMaterial color="#F1F5F9" roughness={0.48} />
            </RoundedBox>
            <mesh position={[0, 0.72, 0.375]}>
              <boxGeometry args={[0.6, 0.1, 0.015]} />
              <meshStandardMaterial color="#475569" roughness={0.4} />
            </mesh>
            <mesh position={[0.18, 0.72, 0.388]}>
              <sphereGeometry args={[0.022, 10, 10]} />
              <meshStandardMaterial
                color={isOn ? '#10B981' : '#64748B'}
                emissive={isOn ? '#10B981' : '#000000'}
                emissiveIntensity={isOn ? 1.1 : 0}
              />
            </mesh>
          </group>
        );

      case 'microwave':
        return (
          <group>
            <RoundedBox args={[0.54, 0.32, 0.38]} radius={0.02} position={[0, 0.16, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.46} />
            </RoundedBox>
            <mesh position={[-0.08, 0.16, 0.195]}>
              <boxGeometry args={[0.3, 0.21, 0.01]} />
              <meshStandardMaterial
                color={isOn ? '#FEF08A' : '#1E293B'}
                emissive={isOn ? '#F59E0B' : '#000000'}
                emissiveIntensity={isOn ? 0.7 : 0}
              />
            </mesh>
            <mesh position={[0.18, 0.21, 0.195]}>
              <boxGeometry args={[0.11, 0.05, 0.01]} />
              <meshStandardMaterial
                color={isOn || isStandby ? '#10B981' : '#334155'}
                emissive={isOn || isStandby ? '#10B981' : '#000000'}
                emissiveIntensity={0.6}
              />
            </mesh>
          </group>
        );

      case 'airfryer':
      case 'toaster':
        return (
          <group>
            <RoundedBox args={[0.3, 0.32, 0.28]} radius={0.05} position={[0, 0.16, 0]}>
              <meshStandardMaterial color={def.meshType === 'toaster' ? '#CBD5E1' : '#1F2937'} roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.26, 0.145]}>
              <sphereGeometry args={[0.02, 10, 10]} />
              <meshStandardMaterial
                color={isOn ? '#F59E0B' : '#475569'}
                emissive={isOn ? '#F59E0B' : '#000000'}
                emissiveIntensity={isOn ? 1.0 : 0}
              />
            </mesh>
            {isOn && (
              <group ref={steamRef} position={[0, 0.34, 0]}>
                {[0, 1, 2].map((i) => (
                  <mesh key={i}>
                    <sphereGeometry args={[0.045, 8, 8]} />
                    <meshStandardMaterial color="#FFFFFF" transparent opacity={0.4} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        );

      case 'coffee':
      case 'coffee-super':
        return (
          <group>
            <RoundedBox args={[0.26, 0.34, 0.28]} radius={0.03} position={[0, 0.17, 0]}>
              <meshStandardMaterial color={def.meshType === 'coffee-super' ? '#1F2937' : '#B91C1C'} roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.04, 0.15]}>
              <boxGeometry args={[0.14, 0.04, 0.1]} />
              <meshStandardMaterial color="#1F2937" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.1, 0.14]}>
              <cylinderGeometry args={[0.036, 0.03, 0.07, 10]} />
              <meshStandardMaterial color="#FAF7F2" roughness={0.4} />
            </mesh>
            {isOn && (
              <group ref={steamRef} position={[0, 0.18, 0.12]}>
                {[0, 1].map((i) => (
                  <mesh key={i}>
                    <sphereGeometry args={[0.03, 8, 8]} />
                    <meshStandardMaterial color="#FFFFFF" transparent opacity={0.4} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        );

      case 'kettle':
      case 'mixer':
      case 'juicer':
        return (
          <group>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.12, 0.13, 0.04, 16]} />
              <meshStandardMaterial color="#1F2937" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.085, 0.115, 0.26, 16]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.28} />
            </mesh>
            {isOn && def.meshType === 'kettle' && (
              <group ref={steamRef} position={[0, 0.3, 0]}>
                {[0, 1, 2].map((i) => (
                  <mesh key={i}>
                    <sphereGeometry args={[0.04, 8, 8]} />
                    <meshStandardMaterial color="#FFFFFF" transparent opacity={0.45} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        );

      case 'kitchen-robot':
        return (
          <group>
            <RoundedBox args={[0.32, 0.14, 0.32]} radius={0.03} position={[0, 0.07, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.48} />
            </RoundedBox>
            <mesh position={[0, 0.24, -0.02]}>
              <cylinderGeometry args={[0.12, 0.1, 0.24, 14]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.55} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.37, -0.02]}>
              <cylinderGeometry args={[0.125, 0.125, 0.04, 14]} />
              <meshStandardMaterial color="#10B981" roughness={0.55} />
            </mesh>
          </group>
        );

      case 'tv-led':
      case 'tv-oled': {
        const width = def.meshType === 'tv-oled' ? 1.48 : 1.24;
        const height = def.meshType === 'tv-oled' ? 0.84 : 0.72;
        return (
          <group>
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[0.42, 0.04, 0.2]} />
              <meshStandardMaterial color="#1E293B" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.1, 0.14, 0.06]} />
              <meshStandardMaterial color="#1E293B" roughness={0.5} />
            </mesh>
            <RoundedBox args={[width, height, 0.05]} radius={0.015} position={[0, height / 2 + 0.14, 0]}>
              <meshStandardMaterial color="#0F172A" roughness={0.4} />
            </RoundedBox>
            <mesh position={[0, height / 2 + 0.14, 0.03]}>
              <planeGeometry args={[width - 0.08, height - 0.08]} />
              <meshStandardMaterial
                color={isOn ? (def.meshType === 'tv-oled' ? '#38BDF8' : '#60A5FA') : '#1E293B'}
                emissive={isOn ? (def.meshType === 'tv-oled' ? '#0EA5E9' : '#2563EB') : '#000000'}
                emissiveIntensity={isOn ? 0.75 : 0}
                roughness={0.18}
              />
            </mesh>
          </group>
        );
      }

      case 'soundbar':
      case 'projector':
        return (
          <group>
            <RoundedBox args={[def.meshType === 'soundbar' ? 0.78 : 0.34, 0.1, 0.2]} radius={0.02} position={[0, 0.05, 0]}>
              <meshStandardMaterial color="#111827" roughness={0.4} />
            </RoundedBox>
          </group>
        );

      case 'console':
        return (
          <group>
            <RoundedBox args={[0.14, 0.34, 0.28]} radius={0.02} position={[0, 0.17, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.42} />
            </RoundedBox>
            <mesh position={[0, 0.17, 0]}>
              <boxGeometry args={[0.07, 0.33, 0.24]} />
              <meshStandardMaterial color="#0F172A" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.28, 0.143]}>
              <boxGeometry args={[0.03, 0.12, 0.01]} />
              <meshStandardMaterial
                color={isOn ? '#3B82F6' : isStandby ? '#F59E0B' : '#334155'}
                emissive={isOn ? '#3B82F6' : isStandby ? '#F59E0B' : '#000000'}
                emissiveIntensity={isOn || isStandby ? 1.0 : 0}
              />
            </mesh>
          </group>
        );

      case 'router':
        return (
          <group>
            <RoundedBox args={[0.28, 0.06, 0.18]} radius={0.015} position={[0, 0.03, 0]}>
              <meshStandardMaterial color="#1F2937" roughness={0.5} />
            </RoundedBox>
            <mesh position={[-0.09, 0.14, -0.05]}>
              <cylinderGeometry args={[0.008, 0.008, 0.18, 6]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
            <mesh position={[0.09, 0.14, -0.05]}>
              <cylinderGeometry args={[0.008, 0.008, 0.18, 6]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
            {[-0.06, 0, 0.06].map((x, i) => (
              <mesh key={i} position={[x, 0.035, 0.094]}>
                <sphereGeometry args={[0.012, 8, 8]} />
                <meshStandardMaterial
                  color={isOn ? '#10B981' : isStandby ? '#F59E0B' : '#475569'}
                  emissive={isOn ? '#10B981' : isStandby ? '#F59E0B' : '#000000'}
                  emissiveIntensity={0.9}
                />
              </mesh>
            ))}
          </group>
        );

      case 'ac-split':
        return (
          <group>
            <RoundedBox args={[0.98, 0.28, 0.24]} radius={0.04} position={[0, 0, 0]}>
              <meshStandardMaterial color="#FFFFFF" roughness={0.38} />
            </RoundedBox>
            <mesh position={[0, -0.09, 0.1]}>
              <boxGeometry args={[0.84, 0.05, 0.06]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.5} />
            </mesh>
            <mesh position={[0.36, 0.02, 0.123]}>
              <sphereGeometry args={[0.022, 10, 10]} />
              <meshStandardMaterial
                color={isOn ? '#38BDF8' : '#64748B'}
                emissive={isOn ? '#38BDF8' : '#000000'}
                emissiveIntensity={isOn ? 1.1 : 0}
              />
            </mesh>
            {isOn && (
              <group ref={airWaveRef}>
                {[0, 1, 2].map((i) => (
                  <mesh key={i}>
                    <boxGeometry args={[0.62, 0.025, 0.04]} />
                    <meshStandardMaterial color="#38BDF8" transparent opacity={0.5} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        );

      case 'heater-electric':
        return (
          <group>
            <RoundedBox args={[0.74, 0.56, 0.14]} radius={0.025} position={[0, 0.36, 0]}>
              <meshStandardMaterial color="#F8FAFC" roughness={0.52} />
            </RoundedBox>
            {[-0.22, -0.11, 0, 0.11, 0.22].map((x) => (
              <mesh key={x} position={[x, 0.38, 0.073]}>
                <boxGeometry args={[0.05, 0.34, 0.015]} />
                <meshStandardMaterial
                  color={isOn ? '#F97316' : '#CBD5E1'}
                  emissive={isOn ? '#EA580C' : '#000000'}
                  emissiveIntensity={isOn ? 0.85 : 0}
                />
              </mesh>
            ))}
            <mesh position={[-0.28, 0.05, 0]}>
              <boxGeometry args={[0.06, 0.1, 0.22]} />
              <meshStandardMaterial color="#475569" roughness={0.6} />
            </mesh>
            <mesh position={[0.28, 0.05, 0]}>
              <boxGeometry args={[0.06, 0.1, 0.22]} />
              <meshStandardMaterial color="#475569" roughness={0.6} />
            </mesh>
          </group>
        );

      case 'heater-oil':
        return (
          <group>
            {[-0.24, -0.14, -0.04, 0.06, 0.16, 0.26].map((x) => (
              <RoundedBox key={x} args={[0.06, 0.54, 0.22]} radius={0.02} position={[x, 0.34, 0]}>
                <meshStandardMaterial
                  color={isOn ? '#FEF3C7' : '#E5E7EB'}
                  emissive={isOn ? '#F59E0B' : '#000000'}
                  emissiveIntensity={isOn ? 0.35 : 0}
                  roughness={0.5}
                />
              </RoundedBox>
            ))}
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[0.58, 0.04, 0.28]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
          </group>
        );

      case 'ceiling-fan':
        return (
          <group>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.28, 10]} />
              <meshStandardMaterial color="#475569" roughness={0.5} />
            </mesh>
            <group ref={fanRef}>
              <mesh>
                <cylinderGeometry args={[0.14, 0.14, 0.08, 14]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
              </mesh>
              {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
                <group key={i} rotation={[0, ang, 0]}>
                  <mesh position={[0.42, 0, 0]}>
                    <boxGeometry args={[0.64, 0.02, 0.14]} />
                    <meshStandardMaterial color="#D9B382" roughness={0.65} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        );

      case 'floor-lamp':
        return (
          <group>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.2, 0.22, 0.06, 16]} />
              <meshStandardMaterial color="#334155" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.78, 0]}>
              <cylinderGeometry args={[0.025, 0.03, 1.48, 10]} />
              <meshStandardMaterial color="#475569" metalness={0.45} roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.56, 0]}>
              <cylinderGeometry args={[0.18, 0.26, 0.34, 16]} />
              <meshStandardMaterial
                color={isOn ? (placed.ecoMode || def.id === 'lampara-pie-led' ? '#ECFDF5' : '#FEF3C7') : '#E7E1D8'}
                emissive={isOn ? (placed.ecoMode || def.id === 'lampara-pie-led' ? '#6EE7B7' : '#F59E0B') : '#000000'}
                emissiveIntensity={isOn ? 1.05 : 0}
                roughness={0.7}
              />
            </mesh>
          </group>
        );

      default:
        return (
          <RoundedBox args={[0.38, 0.38, 0.38]} radius={0.04} position={[0, 0.19, 0]}>
            <meshStandardMaterial color="#94A3B8" roughness={0.6} />
          </RoundedBox>
        );
    }
  };

  const ringY = ELEVATED_TYPES.has(def.meshType) ? -0.18 : 0.03;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        if (interactive) {
          e.stopPropagation();
          setHovered(true);
        }
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (interactive) setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <group ref={bodyGroupRef}>{renderBody()}</group>
      <group ref={hitboxGroupRef} />

      {isStandby && (
        <mesh position={[0.2, 0.08, 0.22]}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshStandardMaterial
            ref={standbyLedRef}
            color="#F43F5E"
            emissive="#F43F5E"
            emissiveIntensity={0.8}
          />
        </mesh>
      )}

      {selected && (
        <mesh position={[0, ringY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.44, 0.54, 32]} />
          <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.5} />
        </mesh>
      )}

      {interactive && hovered && !selected && (
        <mesh position={[0, ringY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.5, 32]} />
          <meshStandardMaterial color="#111827" transparent opacity={0.45} />
        </mesh>
      )}

      {thermalAuraEnabled && (
        <mesh position={[0, ringY - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[auraLevel === 'vampire' ? 0.68 : 0.52, 28]} />
          <meshStandardMaterial
            ref={auraMatRef}
            color={auraColor}
            emissive={auraColor}
            emissiveIntensity={0.65}
            transparent
            opacity={0.55}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
};
