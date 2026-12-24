import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Avatar3D } from './Avatar3D';

export interface RoofSolarSceneProps {
  panelCount: number;
  tiltDeg: number;
  azimuthDeg: number;
  sunHour: number; // 7..20
  hasPhysicalBattery: boolean;
  aerotermiaEnabled: boolean;
  viewMode: '3d' | '2d';
  provinceName: string;
  onAutoFallback?: () => void;
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

class SolarErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const FlowParticles: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  count?: number;
  speed?: number;
}> = ({ start, end, color, count = 4, speed = 0.75 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const startV = useMemo(() => new THREE.Vector3(...start), [start]);
  const endV = useMemo(() => new THREE.Vector3(...end), [end]);

  useFrame((state) => {
    const grp = groupRef.current;
    if (!grp) return;
    const t = state.clock.elapsedTime;
    grp.children.forEach((child, idx) => {
      const p = (t * speed + idx / count) % 1;
      child.position.lerpVectors(startV, endV, p);
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.1}
          />
        </mesh>
      ))}
    </group>
  );
};

const ExteriorHouseContent: React.FC<
  Omit<RoofSolarSceneProps, 'viewMode' | 'provinceName' | 'onAutoFallback'>
> = ({ panelCount, tiltDeg, azimuthDeg, sunHour, hasPhysicalBattery, aerotermiaEnabled }) => {
  const aeroFanRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (aeroFanRef.current && aerotermiaEnabled) {
      aeroFanRef.current.rotation.z += delta * 5.8;
    }
  });

  // Posición del sol recorriendo un arco según la hora (7h..20h)
  const dayT = Math.min(1, Math.max(0, (sunHour - 7) / 13));
  const sunAngle = dayT * Math.PI;
  const sunX = -Math.cos(sunAngle) * 6.5;
  const sunY = Math.sin(sunAngle) * 4.2 + 2.6;
  const sunZ = 3.2;

  const isBright = sunHour >= 9 && sunHour <= 18;
  const houseRotY = (azimuthDeg * Math.PI) / 180;
  const slopeRad = (Math.min(45, Math.max(8, tiltDeg)) * Math.PI) / 180;

  // Matriz de paneles sobre el faldón sur (hasta 20 módulos en rejilla 5×4)
  const clampedCount = Math.min(20, Math.max(1, Math.round(panelCount)));
  const cols = clampedCount <= 4 ? clampedCount : clampedCount <= 10 ? 5 : 5;
  const rows = Math.ceil(clampedCount / cols);
  const panelPositions: Array<[number, number]> = [];
  for (let i = 0; i < clampedCount; i += 1) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = (c - (cols - 1) / 2) * 0.72;
    const z = (r - (rows - 1) / 2) * 0.52;
    panelPositions.push([x, z]);
  }

  return (
    <group>
      {/* Sol animado */}
      <mesh position={[sunX, sunY, sunZ]}>
        <sphereGeometry args={[0.58, 22, 22]} />
        <meshStandardMaterial
          color="#FBBF24"
          emissive="#F59E0B"
          emissiveIntensity={isBright ? 1.4 : 0.85}
        />
      </mesh>
      <directionalLight
        position={[sunX, sunY, sunZ]}
        color={isBright ? '#FEF3C7' : '#FDBA74'}
        intensity={isBright ? 1.55 : 0.95}
      />

      {/* Parcela de césped (#9CD08F) */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <boxGeometry args={[9.2, 0.34, 8.4]} />
        <meshStandardMaterial color="#8BC47D" roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.005, 0]} receiveShadow>
        <boxGeometry args={[8.8, 0.02, 8.0]} />
        <meshStandardMaterial color="#9CD08F" roughness={0.92} />
      </mesh>

      {/* Camino de piedra */}
      {[1.8, 2.5, 3.2].map((z, i) => (
        <mesh key={i} position={[0, 0.015, z]}>
          <boxGeometry args={[0.95, 0.03, 0.5]} />
          <meshStandardMaterial color="#E7E1D8" roughness={0.9} />
        </mesh>
      ))}

      {/* Árboles decorativos */}
      {[
        [-3.4, -2.1],
        [3.3, -1.9],
      ].map(([tx, tz], idx) => (
        <group key={idx} position={[tx, 0, tz]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 1.1, 10]} />
            <meshStandardMaterial color="#7C5A3C" roughness={0.92} />
          </mesh>
          <mesh position={[0, 1.45, 0]}>
            <sphereGeometry args={[0.68, 12, 12]} />
            <meshStandardMaterial color={idx === 0 ? '#10B981' : '#059669'} roughness={0.86} />
          </mesh>
          <mesh position={[0.35, 1.25, 0.25]}>
            <sphereGeometry args={[0.42, 10, 10]} />
            <meshStandardMaterial color="#34D399" roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Casa unifamiliar girable por orientación (azimuthDeg) */}
      <group rotation={[0, -houseRotY * 0.45, 0]}>
        {/* Cuerpo principal */}
        <RoundedBox args={[4.4, 2.15, 3.3]} radius={0.05} position={[0, 1.075, 0]}>
          <meshStandardMaterial color="#FAF7F2" roughness={0.82} />
        </RoundedBox>
        {/* Zócalo piedra */}
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[4.48, 0.44, 3.38]} />
          <meshStandardMaterial color="#D6CEC2" roughness={0.88} />
        </mesh>

        {/* Puerta y ventanas fachada */}
        <mesh position={[0, 0.72, 1.66]}>
          <boxGeometry args={[0.78, 1.38, 0.05]} />
          <meshStandardMaterial color="#9C6B43" roughness={0.78} />
        </mesh>
        <mesh position={[-1.3, 1.15, 1.66]}>
          <boxGeometry args={[0.92, 0.72, 0.05]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={0.28} />
        </mesh>
        <mesh position={[1.3, 1.15, 1.66]}>
          <boxGeometry args={[0.92, 0.72, 0.05]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={0.28} />
        </mesh>

        {/* Tejado a dos aguas inclinado */}
        <group position={[0, 2.15, 0]}>
          {/* Faldón trasero */}
          <mesh position={[0, 0.52, -0.92]} rotation={[-slopeRad, 0, 0]}>
            <boxGeometry args={[4.85, 0.14, 2.15]} />
            <meshStandardMaterial color="#B45309" roughness={0.8} />
          </mesh>
          {/* Faldón delantero (Sur) con array dinámico de paneles */}
          <group position={[0, 0.52, 0.92]} rotation={[slopeRad, 0, 0]}>
            <mesh>
              <boxGeometry args={[4.85, 0.14, 2.15]} />
              <meshStandardMaterial color="#C2410C" roughness={0.8} />
            </mesh>
            {/* Array fotovoltaico */}
            <group position={[0, 0.11, 0]}>
              {panelPositions.map(([px, pz], idx) => (
                <group key={idx} position={[px, 0, pz]}>
                  <mesh>
                    <boxGeometry args={[0.66, 0.05, 0.46]} />
                    <meshStandardMaterial color="#CBD5E1" metalness={0.5} roughness={0.35} />
                  </mesh>
                  <mesh position={[0, 0.028, 0]}>
                    <boxGeometry args={[0.6, 0.01, 0.4]} />
                    <meshStandardMaterial
                      color="#1E3A8A"
                      metalness={0.35}
                      roughness={0.22}
                      emissive="#1D4ED8"
                      emissiveIntensity={isBright ? 0.28 : 0.05}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
          {/* Cumbrera */}
          <mesh position={[0, 0.52 + Math.sin(slopeRad) * 1.0, 0]}>
            <boxGeometry args={[4.88, 0.16, 0.2]} />
            <meshStandardMaterial color="#9A3412" roughness={0.8} />
          </mesh>
        </group>

        {/* Inversor solar en pared lateral derecha */}
        <group position={[2.24, 1.28, 0.45]} rotation={[0, Math.PI / 2, 0]}>
          <RoundedBox args={[0.42, 0.54, 0.14]} radius={0.03}>
            <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
          </RoundedBox>
          <mesh position={[0, 0.12, 0.075]}>
            <boxGeometry args={[0.24, 0.12, 0.01]} />
            <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.85} />
          </mesh>
        </group>

        {/* Batería física opcional */}
        {hasPhysicalBattery && (
          <group position={[2.28, 0.62, -0.35]} rotation={[0, Math.PI / 2, 0]}>
            <RoundedBox args={[0.58, 0.96, 0.18]} radius={0.04}>
              <meshStandardMaterial color="#F1F5F9" roughness={0.38} />
            </RoundedBox>
            <mesh position={[0, 0.1, 0.095]}>
              <boxGeometry args={[0.08, 0.56, 0.01]} />
              <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.0} />
            </mesh>
          </group>
        )}

        {/* Unidad exterior de Aerotermia */}
        {aerotermiaEnabled && (
          <group position={[2.55, 0.48, -1.25]} rotation={[0, Math.PI / 2, 0]}>
            <RoundedBox args={[0.88, 0.92, 0.36]} radius={0.03}>
              <meshStandardMaterial color="#E2E8F0" roughness={0.48} />
            </RoundedBox>
            <mesh position={[-0.12, 0, 0.185]}>
              <circleGeometry args={[0.28, 18]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            <group ref={aeroFanRef} position={[-0.12, 0, 0.195]}>
              {[0, Math.PI * 0.66, Math.PI * 1.33].map((ang, i) => (
                <mesh key={i} rotation={[0, 0, ang]}>
                  <boxGeometry args={[0.46, 0.09, 0.01]} />
                  <meshStandardMaterial color="#94A3B8" />
                </mesh>
              ))}
            </group>
          </group>
        )}

        {/* Partículas animadas de flujo energético */}
        {isBright && (
          <>
            <FlowParticles
              start={[0, 2.95, 0.9]}
              end={[2.24, 1.35, 0.45]}
              color="#10B981"
              count={4}
              speed={0.65}
            />
            {hasPhysicalBattery && (
              <FlowParticles
                start={[2.28, 1.25, 0.35]}
                end={[2.32, 0.72, -0.35]}
                color="#38BDF8"
                count={3}
                speed={0.85}
              />
            )}
            {aerotermiaEnabled && (
              <FlowParticles
                start={[2.28, 1.25, 0.25]}
                end={[2.55, 0.55, -1.25]}
                color="#F59E0B"
                count={3}
                speed={0.7}
              />
            )}
          </>
        )}
      </group>

      {/* Flujo Sol -> Paneles */}
      {isBright && (
        <FlowParticles
          start={[sunX * 0.62, sunY * 0.78, sunZ * 0.62]}
          end={[0, 3.05, 0.85]}
          color="#FBBF24"
          count={5}
          speed={0.55}
        />
      )}

      {/* Avatar guía en el jardín mirando al tejado/sol */}
      <Avatar3D
        targetPosition={[-1.9, 0, 2.65]}
        mood="solar_look_up"
        lookAtPoint={[0, 2.8, 0.9]}
      />
    </group>
  );
};

const RoofTopDown2D: React.FC<{
  panelCount: number;
  azimuthDeg: number;
  hasPhysicalBattery: boolean;
  aerotermiaEnabled: boolean;
  provinceName: string;
}> = ({ panelCount, azimuthDeg, hasPhysicalBattery, aerotermiaEnabled, provinceName }) => {
  const clamped = Math.min(20, Math.max(1, Math.round(panelCount)));
  const cols = 5;
  const cells = Array.from({ length: clamped }, (_, i) => ({
    col: i % cols,
    row: Math.floor(i / cols),
  }));

  return (
    <div className="w-full h-full flex flex-col sm:flex-row items-center justify-center gap-4 p-4 pt-14 pb-20 bg-[#ECFDF5]/60">
      <svg viewBox="0 0 360 320" className="w-full h-full max-w-[360px] max-h-[300px]" role="img" aria-label={`Plano superior del tejado solar en ${provinceName}`}>
        {/* Parcela césped */}
        <rect x="20" y="20" width="320" height="280" rx="16" fill="#BBF7D0" stroke="#86EFAC" strokeWidth="2" />
        {/* Brújula */}
        <g transform="translate(304, 52)">
          <circle r="18" fill="#FFFFFF" stroke="#E7E1D8" strokeWidth="1.5" />
          <text textAnchor="middle" dy="-5" fontSize="8" fontWeight="700" fill="#6B7280">N</text>
          <text textAnchor="middle" dy="12" fontSize="9" fontWeight="800" fill="#F59E0B">S</text>
        </g>

        {/* Huella casa y tejado girado */}
        <g transform={`translate(175, 160) rotate(${-azimuthDeg * 0.45})`}>
          {/* Faldón Norte */}
          <rect x="-105" y="-76" width="210" height="76" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
          {/* Faldón Sur (con placas) */}
          <rect x="-105" y="0" width="210" height="76" rx="4" fill="#C2410C" stroke="#7C2D12" strokeWidth="1.5" />
          {/* Cumbrera */}
          <line x1="-105" y1="0" x2="105" y2="0" stroke="#FED7AA" strokeWidth="4" />

          {/* Placas solares dibujadas en el faldón Sur */}
          {cells.map((c, idx) => (
            <rect
              key={idx}
              x={-84 + c.col * 34}
              y={8 + c.row * 16}
              width="30"
              height="13"
              rx="1.5"
              fill="#1E3A8A"
              stroke="#CBD5E1"
              strokeWidth="1"
            />
          ))}

          {/* Inversor / Batería / Aerotermia en lateral */}
          <circle cx="116" cy="22" r="9" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
          {hasPhysicalBattery && (
            <circle cx="116" cy="-12" r="9" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          )}
          {aerotermiaEnabled && (
            <circle cx="116" cy="-46" r="9" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
          )}
        </g>

        <text x="180" y="290" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">
          Plano cenital cubierta · {provinceName} ({clamped} placas)
        </text>
      </svg>

      {/* Leyenda lateral limpia */}
      <div className="bg-white/95 rounded-2xl border border-[#E7E1D8] p-3.5 text-xs space-y-2 shadow-sm min-w-[180px]">
        <p className="font-bold text-[#1F2937]">Elementos en cubierta</p>
        <p className="flex items-center gap-2 text-[#374151]">
          <span className="w-3 h-3 rounded-sm bg-[#1E3A8A]" /> {clamped} paneles solares
        </p>
        <p className="flex items-center gap-2 text-[#374151]">
          <span className="w-3 h-3 rounded-full bg-[#10B981]" /> Inversor solar
        </p>
        {hasPhysicalBattery && (
          <p className="flex items-center gap-2 text-[#374151]">
            <span className="w-3 h-3 rounded-full bg-[#38BDF8]" /> Batería física
          </p>
        )}
        {aerotermiaEnabled && (
          <p className="flex items-center gap-2 text-[#374151]">
            <span className="w-3 h-3 rounded-full bg-[#F59E0B]" /> Unidad aerotermia
          </p>
        )}
      </div>
    </div>
  );
};

export const RoofSolarScene: React.FC<RoofSolarSceneProps> = ({
  panelCount,
  tiltDeg,
  azimuthDeg,
  sunHour,
  hasPhysicalBattery,
  aerotermiaEnabled,
  viewMode,
  provinceName,
  onAutoFallback,
}) => {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const fallbackCalledRef = useRef(false);

  const handleFallback = useCallback(() => {
    if (onAutoFallback && !fallbackCalledRef.current) {
      fallbackCalledRef.current = true;
      onAutoFallback();
    }
  }, [onAutoFallback]);

  useEffect(() => {
    const ok = detectWebGL();
    setWebglReady(ok);
    if (!ok) handleFallback();
  }, [handleFallback]);

  useEffect(() => {
    if (viewMode === '3d') {
      setContextLost(false);
    }
  }, [viewMode]);

  const fallbackNode = (
    <RoofTopDown2D
      panelCount={panelCount}
      azimuthDeg={azimuthDeg}
      hasPhysicalBattery={hasPhysicalBattery}
      aerotermiaEnabled={aerotermiaEnabled}
      provinceName={provinceName}
    />
  );

  if (viewMode === '2d' || webglReady === false || contextLost) {
    return fallbackNode;
  }

  if (webglReady === null) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#E0F2FE] text-sm text-[#0369A1]">
        Preparando casa exterior 3D…
      </div>
    );
  }

  const skyBg = sunHour >= 9 && sunHour <= 17 ? '#E0F2FE' : '#FEF3C7';

  return (
    <SolarErrorBoundary fallback={fallbackNode} onError={() => setContextLost(true)}>
      <Canvas
        key="roof-canvas-3d"
        dpr={[1, 1.75]}
        camera={{ position: [7.6, 5.6, 8.6], fov: 38, near: 0.1, far: 80 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              if (document.body.contains(canvas)) setContextLost(true);
            },
            { once: true }
          );
        }}
      >
        <color attach="background" args={[skyBg]} />
        <hemisphereLight args={['#BAE6FD', '#86EFAC', 0.85]} />
        <ambientLight intensity={0.6} />

        <ExteriorHouseContent
          panelCount={panelCount}
          tiltDeg={tiltDeg}
          azimuthDeg={azimuthDeg}
          sunHour={sunHour}
          hasPhysicalBattery={hasPhysicalBattery}
          aerotermiaEnabled={aerotermiaEnabled}
        />

        <ContactShadows
          position={[0, 0.02, 0]}
          opacity={0.3}
          scale={12}
          blur={2.5}
          far={6}
          resolution={256}
          frames={1}
        />

        <OrbitControls
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={6.2}
          maxDistance={16}
          minPolarAngle={0.4}
          maxPolarAngle={1.32}
          target={[0, 1.45, 0]}
        />
      </Canvas>
    </SolarErrorBoundary>
  );
};
