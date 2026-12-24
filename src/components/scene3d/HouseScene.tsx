import React, { Component, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import type { ApplianceCostResult, AvatarMood, PlacedAppliance, RoomDef } from '../../lib/types';
import { APPLIANCE_MAP } from '../../data/appliances';
import type { PeriodPreview } from '../../store/houseStore';
import { RoomDiorama } from './RoomDiorama';
import { ApplianceMesh } from './ApplianceMesh';
import { Avatar3D } from './Avatar3D';
import { Fallback2DSvg } from './Fallback2DSvg';

interface HouseSceneProps {
  room: RoomDef;
  placed: PlacedAppliance[];
  costsByInstance: Record<string, ApplianceCostResult>;
  selectedInstanceId: string | null;
  thermalAuraEnabled: boolean;
  period: PeriodPreview;
  avatarMood: AvatarMood;
  viewMode: '3d' | '2d';
  onSelectInstance: (instanceId: string) => void;
  onEmptySlotClick: (slotId: string) => void;
  onAutoFallback?: () => void;
}

const SCENE_LIGHTING: Record<
  PeriodPreview,
  { bg: string; ambient: number; dirColor: string; dirIntensity: number; hemiSky: string }
> = {
  valle: {
    bg: '#DBEAFE',
    ambient: 0.55,
    dirColor: '#BFDBFE',
    dirIntensity: 0.9,
    hemiSky: '#BFDBFE',
  },
  llano: {
    bg: '#FEF3C7',
    ambient: 0.75,
    dirColor: '#FDE68A',
    dirIntensity: 1.25,
    hemiSky: '#FEF3C7',
  },
  punta: {
    bg: '#FFE4E6',
    ambient: 0.85,
    dirColor: '#FFF1F2',
    dirIntensity: 1.35,
    hemiSky: '#FFE4E6',
  },
};

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode; onError?: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const HouseScene: React.FC<HouseSceneProps> = ({
  room,
  placed,
  costsByInstance,
  selectedInstanceId,
  thermalAuraEnabled,
  period,
  avatarMood,
  viewMode,
  onSelectInstance,
  onEmptySlotClick,
  onAutoFallback,
}) => {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const fallbackCalledRef = useRef(false);

  useEffect(() => {
    const supported = detectWebGL();
    setWebglReady(supported);
    if (!supported && onAutoFallback && !fallbackCalledRef.current) {
      fallbackCalledRef.current = true;
      onAutoFallback();
    }
  }, [onAutoFallback]);

  useEffect(() => {
    if (viewMode === '3d') {
      setContextLost(false);
    }
  }, [viewMode]);

  const fallbackNode = (
    <Fallback2DSvg
      room={room}
      placed={placed}
      costsByInstance={costsByInstance}
      selectedInstanceId={selectedInstanceId}
      thermalAuraEnabled={thermalAuraEnabled}
      period={period}
      avatarMood={avatarMood}
      onSelectInstance={onSelectInstance}
      onEmptySlotClick={onEmptySlotClick}
    />
  );

  if (viewMode === '2d' || webglReady === false || contextLost) {
    return fallbackNode;
  }

  if (webglReady === null) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#FAF7F2] text-[#6B7280] text-sm">
        Preparando diorama 3D interactivo…
      </div>
    );
  }

  const lighting = SCENE_LIGHTING[period];
  const slotMap = new Map(room.slots.map((s) => [s.id, s]));
  const occupiedSlotIds = new Set(placed.map((p) => p.slotId));

  const selectedPlaced = selectedInstanceId
    ? placed.find((p) => p.instanceId === selectedInstanceId)
    : undefined;
  const selectedSlot = selectedPlaced ? slotMap.get(selectedPlaced.slotId) : undefined;
  const avatarTarget: [number, number, number] = selectedSlot
    ? selectedSlot.avatarStop
    : [0.35, 0, 0.3];
  const avatarLookAt: [number, number, number] | undefined = selectedSlot
    ? selectedSlot.position
    : undefined;

  return (
    <SceneErrorBoundary fallback={fallbackNode} onError={() => setContextLost(true)}>
      <Canvas
        key="house-canvas-3d"
        dpr={[1, 1.75]}
        camera={{ position: [6.4, 5.4, 6.8], fov: 38, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            if (document.body.contains(canvas)) {
              setContextLost(true);
            }
          };
          canvas.addEventListener('webglcontextlost', handleLost, { once: true });
        }}
      >
        <color attach="background" args={[lighting.bg]} />

        <hemisphereLight args={[lighting.hemiSky, '#D6CEC2', 0.8]} />
        <ambientLight intensity={lighting.ambient} />
        <directionalLight
          position={[6, 9, 5]}
          color={lighting.dirColor}
          intensity={lighting.dirIntensity}
        />

        <RoomDiorama
          roomId={room.id}
          period={period}
          occupiedSlotIds={occupiedSlotIds}
          onEmptySlotClick={onEmptySlotClick}
          slots={room.slots}
        />

        {placed.map((item) => {
          const def = APPLIANCE_MAP[item.applianceId];
          const slot = slotMap.get(item.slotId);
          if (!def || !slot) return null;
          return (
            <ApplianceMesh
              key={item.instanceId}
              placed={item}
              def={def}
              cost={costsByInstance[item.instanceId]}
              position={slot.position}
              rotationY={slot.rotationY}
              selected={item.instanceId === selectedInstanceId}
              thermalAuraEnabled={thermalAuraEnabled}
              onSelect={() => onSelectInstance(item.instanceId)}
            />
          );
        })}

        <Avatar3D
          targetPosition={avatarTarget}
          mood={avatarMood}
          lookAtPoint={avatarLookAt}
        />

        <ContactShadows
          key={`${room.id}-${placed.length}`}
          position={[0, 0.025, 0]}
          opacity={0.32}
          scale={8.5}
          blur={2.4}
          far={4.5}
          resolution={256}
          frames={1}
        />

        <OrbitControls
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={5.2}
          maxDistance={13}
          minPolarAngle={0.45}
          maxPolarAngle={1.25}
          minAzimuthAngle={0.1}
          maxAzimuthAngle={1.45}
          target={[0, 0.85, -0.35]}
        />
      </Canvas>
    </SceneErrorBoundary>
  );
};
