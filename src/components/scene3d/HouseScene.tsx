import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type {
  ApplianceCostResult,
  ApplianceState,
  AvatarMood,
  HouseRoomInstance,
  PlacedAppliance,
  RoomDef,
} from '../../lib/types';
import { APPLIANCE_MAP } from '../../data/appliances';
import { getNextFreeGridCell, getRoomById } from '../../data/rooms';
import { formatKw, formatWatts } from '../../lib/format';
import type { PeriodPreview, SceneScope } from '../../store/houseStore';
import { RoomDiorama } from './RoomDiorama';
import { ApplianceMesh } from './ApplianceMesh';
import { Avatar3D } from './Avatar3D';
import { Fallback2DSvg } from './Fallback2DSvg';

const ROOM_SPACING = 6.55;

interface HouseSceneProps {
  sceneScope: SceneScope;
  rooms: HouseRoomInstance[];
  activeRoomInstance: HouseRoomInstance;
  room: RoomDef;
  placed: PlacedAppliance[];
  allPlaced: PlacedAppliance[];
  costsByInstance: Record<string, ApplianceCostResult>;
  allCostsByInstance: Record<string, ApplianceCostResult>;
  roomMonthlyTotals: Record<string, number>;
  roomLiveWatts: Record<string, number>;
  liveWattsByInstance: Record<string, number>;
  selectedInstanceId: string | null;
  thermalAuraEnabled: boolean;
  period: PeriodPreview;
  avatarMood: AvatarMood;
  viewMode: '3d' | '2d';
  onSelectInstance: (instanceId: string) => void;
  onChangeApplianceState: (instanceId: string, state: ApplianceState) => void;
  onEmptySlotClick: (slotId: string) => void;
  onEnterRoom: (roomInstanceId: string) => void;
  onOpenAddRoom: () => void;
  onAutoFallback?: () => void;
}

function cycleApplianceState(state: ApplianceState): ApplianceState {
  if (state === 'on') return 'standby';
  if (state === 'standby') return 'off';
  return 'on';
}

const SLOT_BADGE_OVERRIDES: Record<string, [number, number, number]> = {
  'k-oven': [-0.22, 0.34, 0.48],
  'k-cooktop': [0.02, 0.34, 0.12],
  'k-hood': [0, 0.62, 0.05],
  'k-dishwasher': [0.08, 0.3, 0.46],
  'k-counter-1': [0.55, 1.26, 0.0],
  'k-counter-2': [0.18, 0.36, 0.0],
  'b-mirror-led': [0, 0.56, 0.05],
  'b-hairdryer': [0.12, 0.34, 0.08],
  'b-counter': [-0.12, 0.34, 0.08],
  'd-pc': [-0.1, 0.68, 0.22],
  'd-monitor': [0, 0.72, 0.0],
  'd-desk-lamp': [-0.15, 0.52, 0.05],
  'd-chargers': [0.1, 0.28, 0.15],
};

function getApplianceBadgeOffset(slotId: string, meshType: string): [number, number, number] {
  const override = SLOT_BADGE_OVERRIDES[slotId];
  if (override) return override;

  switch (meshType) {
    case 'fridge':
    case 'vertical-freezer':
    case 'american-fridge':
      return [0, 2.02, 0];
    case 'floor-lamp':
      return [0, 1.88, 0];
    case 'water-heater':
    case 'aerotermia-acs':
      return [0, 1.38, 0];
    case 'pellet-stove':
    case 'cordless-vacuum':
    case 'stand-fan':
      return [0, 1.28, 0];
    case 'washer':
    case 'dryer':
    case 'chest-freezer':
    case 'wine-cooler':
      return [0, 1.06, 0];
    case 'tv-led':
    case 'tv-oled':
      return [0, 1.1, 0];
    case 'heater-electric':
    case 'heater-oil':
    case 'air-purifier':
    case 'dehumidifier':
    case 'towel-rail':
      return [0, 0.72, 0];
    case 'ac-split':
    case 'wallbox-ev':
    case 'extractor':
    case 'bath-heater':
    case 'airfryer':
    case 'toaster':
    case 'coffee':
    case 'coffee-super':
    case 'kitchen-robot':
    case 'console':
    case 'printer':
      return [0, 0.46, 0];
    default:
      return [0, 0.36, 0];
  }
}

const SCENE_LIGHTING: Record<
  PeriodPreview,
  { bg: string; ambient: number; dirColor: string; dirIntensity: number; hemiSky: string }
> = {
  valle: {
    bg: '#DBEAFE',
    ambient: 0.58,
    dirColor: '#BFDBFE',
    dirIntensity: 0.9,
    hemiSky: '#BFDBFE',
  },
  llano: {
    bg: '#FEF3C7',
    ambient: 0.78,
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

const ROOM_LIGHTING: Record<
  PeriodPreview,
  { bg: string; ambient: number; dirColor: string; dirIntensity: number; hemiSky: string }
> = {
  valle: {
    bg: '#E8F0FA',
    ambient: 0.72,
    dirColor: '#F8FAFC',
    dirIntensity: 1.0,
    hemiSky: '#F1F5F9',
  },
  llano: {
    bg: '#F3F4F6',
    ambient: 0.85,
    dirColor: '#FFFFFF',
    dirIntensity: 1.18,
    hemiSky: '#FAFAF9',
  },
  punta: {
    bg: '#F9ECEF',
    ambient: 0.88,
    dirColor: '#FFFBFB',
    dirIntensity: 1.22,
    hemiSky: '#FDF4F5',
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
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface CameraGoal {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  onArrive?: () => void;
}

const CameraRig: React.FC<{
  goalRef: React.MutableRefObject<CameraGoal | null>;
  controlsRef: React.MutableRefObject<any>;
}> = ({ goalRef, controlsRef }) => {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const goal = goalRef.current;
    if (!goal || !controlsRef.current) return;

    const alpha = Math.min(1, delta * 5.8);
    camera.position.lerp(goal.pos, alpha);
    controlsRef.current.target.lerp(goal.target, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goal.pos) < 0.25 &&
      controlsRef.current.target.distanceTo(goal.target) < 0.25
    ) {
      const cb = goal.onArrive;
      goalRef.current = null;
      if (cb) {
        cb();
      }
    }
  });

  return null;
};

/** Proyecta coordenadas 3D a píxeles de pantalla sin usar portales `<Html>` de Drei */
const LabelProjector: React.FC<{
  anchors: Array<{ key: string; pos: [number, number, number] }>;
  labelElsRef: React.MutableRefObject<Record<string, HTMLElement | null>>;
  enabled: boolean;
  clampTopPx?: number;
}> = ({ anchors, labelElsRef, enabled, clampTopPx }) => {
  const { camera, size } = useThree();
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (!enabled) return;
    for (const anchor of anchors) {
      const el = labelElsRef.current[anchor.key];
      if (!el) continue;
      tempVec.set(anchor.pos[0], anchor.pos[1], anchor.pos[2]);
      tempVec.project(camera);

      const visible = tempVec.z >= -1 && tempVec.z <= 1;
      if (!visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      const x = (tempVec.x * 0.5 + 0.5) * size.width;
      let y = (-tempVec.y * 0.5 + 0.5) * size.height;
      if (clampTopPx !== undefined && y < clampTopPx) {
        y = clampTopPx;
      }
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  });

  return null;
};

const EmptyPlusCube: React.FC<{
  position: [number, number, number];
  hovered: boolean;
  onHover: (v: boolean) => void;
  onClick: () => void;
}> = ({ position, hovered, onHover, onClick }) => {
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHover(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[6.1, 0.24, 6.1]} />
        <meshStandardMaterial
          color={hovered ? '#10B981' : '#ECFDF5'}
          transparent
          opacity={hovered ? 0.55 : 0.72}
          roughness={0.6}
        />
      </mesh>
      <mesh position={[0, 0.02, -3.0]}>
        <boxGeometry args={[6.1, 0.08, 0.12]} />
        <meshStandardMaterial color="#10B981" />
      </mesh>
      <mesh position={[0, 0.02, 3.0]}>
        <boxGeometry args={[6.1, 0.08, 0.12]} />
        <meshStandardMaterial color="#10B981" />
      </mesh>
      <mesh position={[-3.0, 0.02, 0]}>
        <boxGeometry args={[0.12, 0.08, 6.1]} />
        <meshStandardMaterial color="#10B981" />
      </mesh>
      <mesh position={[3.0, 0.02, 0]}>
        <boxGeometry args={[0.12, 0.08, 6.1]} />
        <meshStandardMaterial color="#10B981" />
      </mesh>
      {[
        [-2.95, -2.95],
        [2.95, -2.95],
        [-2.95, 2.95],
        [2.95, 2.95],
      ].map(([cx, cz], i) => (
        <mesh key={i} position={[cx, 0.55, cz]}>
          <boxGeometry args={[0.12, 1.1, 0.12]} />
          <meshStandardMaterial color="#10B981" transparent opacity={0.65} />
        </mesh>
      ))}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.65, 0.06, 0.34]} />
        <meshStandardMaterial color={hovered ? '#FFFFFF' : '#10B981'} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.34, 0.06, 1.65]} />
        <meshStandardMaterial color={hovered ? '#FFFFFF' : '#10B981'} />
      </mesh>
    </group>
  );
};

export const HouseScene: React.FC<HouseSceneProps> = ({
  sceneScope,
  rooms,
  activeRoomInstance,
  room,
  placed,
  allPlaced,
  costsByInstance,
  allCostsByInstance,
  roomMonthlyTotals,
  roomLiveWatts,
  liveWattsByInstance,
  selectedInstanceId,
  thermalAuraEnabled,
  period,
  avatarMood,
  viewMode,
  onSelectInstance,
  onChangeApplianceState,
  onEmptySlotClick,
  onEnterRoom,
  onOpenAddRoom,
  onAutoFallback,
}) => {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);
  const [plusHovered, setPlusHovered] = useState(false);
  const [isZooming, setIsZooming] = useState(false);

  const fallbackCalledRef = useRef(false);
  const controlsRef = useRef<any>(null);
  const cameraGoalRef = useRef<CameraGoal | null>(null);
  const labelElsRef = useRef<Record<string, HTMLElement | null>>({});
  const applianceLabelElsRef = useRef<Record<string, HTMLElement | null>>({});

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

  const nextFreeCell = useMemo(() => getNextFreeGridCell(rooms), [rooms]);

  const overviewBounds = useMemo(() => {
    const allCells = nextFreeCell
      ? [...rooms.map((r) => ({ gridCol: r.gridCol, gridRow: r.gridRow })), nextFreeCell]
      : rooms.map((r) => ({ gridCol: r.gridCol, gridRow: r.gridRow }));
    let minC = Infinity,
      maxC = -Infinity,
      minR = Infinity,
      maxR = -Infinity;
    for (const cell of allCells) {
      minC = Math.min(minC, cell.gridCol);
      maxC = Math.max(maxC, cell.gridCol);
      minR = Math.min(minR, cell.gridRow);
      maxR = Math.max(maxR, cell.gridRow);
    }
    const cx = ((minC + maxC) / 2) * ROOM_SPACING;
    const cz = ((minR + maxR) / 2) * ROOM_SPACING;
    const span = Math.max(maxC - minC + 1, maxR - minR + 1);
    const width = (maxC - minC + 1) * ROOM_SPACING + 9;
    const depth = (maxR - minR + 1) * ROOM_SPACING + 9;
    const dist = Math.max(15.5, span * 7.8 + 4.5);
    return { cx, cz, width, depth, dist };
  }, [rooms, nextFreeCell]);

  const labelAnchors = useMemo(() => {
    const list: Array<{ key: string; pos: [number, number, number] }> = rooms.map((rInst) => ({
      key: rInst.id,
      pos: [rInst.gridCol * ROOM_SPACING, 3.65, rInst.gridRow * ROOM_SPACING],
    }));
    if (nextFreeCell) {
      list.push({
        key: '__plus__',
        pos: [nextFreeCell.gridCol * ROOM_SPACING, 1.85, nextFreeCell.gridRow * ROOM_SPACING],
      });
    }
    return list;
  }, [rooms, nextFreeCell]);

  useEffect(() => {
    setIsZooming(false);
    if (sceneScope === 'overview') {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(
          overviewBounds.cx + overviewBounds.dist * 0.62,
          overviewBounds.dist * 0.72,
          overviewBounds.cz + overviewBounds.dist * 0.72
        ),
        target: new THREE.Vector3(overviewBounds.cx, 0.5, overviewBounds.cz),
      };
    } else {
      cameraGoalRef.current = {
        pos: new THREE.Vector3(6.4, 5.4, 6.8),
        target: new THREE.Vector3(0, 0.85, -0.35),
      };
    }
  }, [sceneScope, activeRoomInstance.id, overviewBounds.cx, overviewBounds.cz, overviewBounds.dist]);

  const handleRoomClickWithZoom = (targetRoom: HouseRoomInstance) => {
    if (isZooming) return;
    setIsZooming(true);
    const rx = targetRoom.gridCol * ROOM_SPACING;
    const rz = targetRoom.gridRow * ROOM_SPACING;
    cameraGoalRef.current = {
      pos: new THREE.Vector3(rx + 6.2, 5.2, rz + 6.6),
      target: new THREE.Vector3(rx, 0.9, rz),
      onArrive: () => {
        setHoveredRoomId(null);
        setIsZooming(false);
        onEnterRoom(targetRoom.id);
      },
    };
  };

  const roomApplianceAnchors = useMemo(() => {
    const slotLookup = new Map(room.slots.map((s) => [s.id, s]));
    const anchors: Array<{ key: string; pos: [number, number, number] }> = [];
    for (const item of placed) {
      const slot = slotLookup.get(item.slotId);
      const def = APPLIANCE_MAP[item.applianceId];
      if (!slot || !def) continue;
      const [ox, oy, oz] = getApplianceBadgeOffset(slot.id, def.meshType);
      anchors.push({
        key: item.instanceId,
        pos: [slot.position[0] + ox, slot.position[1] + oy, slot.position[2] + oz],
      });
    }
    return anchors;
  }, [placed, room.slots]);

  const fallbackNode = (
    <Fallback2DSvg
      sceneScope={sceneScope}
      rooms={rooms}
      room={room}
      placed={placed}
      allPlaced={allPlaced}
      costsByInstance={costsByInstance}
      allCostsByInstance={allCostsByInstance}
      roomMonthlyTotals={roomMonthlyTotals}
      roomLiveWatts={roomLiveWatts}
      liveWattsByInstance={liveWattsByInstance}
      selectedInstanceId={selectedInstanceId}
      thermalAuraEnabled={thermalAuraEnabled}
      period={period}
      avatarMood={avatarMood}
      onSelectInstance={onSelectInstance}
      onChangeApplianceState={onChangeApplianceState}
      onEmptySlotClick={onEmptySlotClick}
      onEnterRoom={onEnterRoom}
      onOpenAddRoom={onOpenAddRoom}
    />
  );

  if (viewMode === '2d' || webglReady === false || contextLost) {
    return fallbackNode;
  }

  if (webglReady === null) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#FAF7F2] text-[#6B7280] text-sm">
        Preparando casa 3D interactiva…
      </div>
    );
  }

  const lighting = sceneScope === 'room' ? ROOM_LIGHTING[period] : SCENE_LIGHTING[period];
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

  const initialCamPos: [number, number, number] =
    sceneScope === 'overview'
      ? [
          overviewBounds.cx + overviewBounds.dist * 0.62,
          overviewBounds.dist * 0.72,
          overviewBounds.cz + overviewBounds.dist * 0.72,
        ]
      : [6.4, 5.4, 6.8];

  const initialTarget: [number, number, number] =
    sceneScope === 'overview'
      ? [overviewBounds.cx, 0.5, overviewBounds.cz]
      : [0, 0.85, -0.35];

  return (
    <div className="relative w-full h-full overflow-hidden">
      <SceneErrorBoundary fallback={fallbackNode} onError={() => setContextLost(true)}>
        <Canvas
          key="house-canvas-3d"
          dpr={[1, 1.75]}
          camera={{ position: initialCamPos, fov: 38, near: 0.1, far: 140 }}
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
          <color attach="background" args={[sceneScope === 'overview' ? '#D6F0D1' : lighting.bg]} />

          <hemisphereLight
            args={[lighting.hemiSky, sceneScope === 'room' ? '#CBD5E1' : '#A7D79A', 0.85]}
          />
          <ambientLight intensity={lighting.ambient} />
          <directionalLight
            position={[14, 22, 12]}
            color={lighting.dirColor}
            intensity={lighting.dirIntensity}
          />

          {sceneScope === 'overview' ? (
            <group key="scene-overview-group">
              <mesh position={[overviewBounds.cx, -0.36, overviewBounds.cz]} receiveShadow>
                <boxGeometry args={[overviewBounds.width, 0.16, overviewBounds.depth]} />
                <meshStandardMaterial color="#8AD078" roughness={0.94} />
              </mesh>
              {[
                [overviewBounds.cx - overviewBounds.width / 2 + 1.4, overviewBounds.cz - overviewBounds.depth / 2 + 1.4],
                [overviewBounds.cx + overviewBounds.width / 2 - 1.4, overviewBounds.cz - overviewBounds.depth / 2 + 1.4],
                [overviewBounds.cx - overviewBounds.width / 2 + 1.4, overviewBounds.cz + overviewBounds.depth / 2 - 1.4],
                [overviewBounds.cx + overviewBounds.width / 2 - 1.4, overviewBounds.cz + overviewBounds.depth / 2 - 1.4],
              ].map(([tx, tz], i) => (
                <group key={i} position={[tx, -0.2, tz]}>
                  <mesh position={[0, 0.85, 0]}>
                    <cylinderGeometry args={[0.22, 0.28, 1.7, 10]} />
                    <meshStandardMaterial color="#7C5A3C" roughness={0.9} />
                  </mesh>
                  <mesh position={[0, 2.25, 0]}>
                    <sphereGeometry args={[1.1, 12, 12]} />
                    <meshStandardMaterial color={i % 2 === 0 ? '#16A34A' : '#15803D'} roughness={0.85} />
                  </mesh>
                </group>
              ))}

              {rooms.map((rInst) => {
                const rDef = getRoomById(rInst.roomType);
                if (!rDef) return null;
                const rSlotMap = new Map(rDef.slots.map((s) => [s.id, s]));
                const rPlaced = allPlaced.filter((p) => p.roomInstanceId === rInst.id);
                const rOccupied = new Set(rPlaced.map((p) => p.slotId));
                const isHovered = hoveredRoomId === rInst.id;

                return (
                  <group
                    key={rInst.id}
                    position={[rInst.gridCol * ROOM_SPACING, 0, rInst.gridRow * ROOM_SPACING]}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRoomClickWithZoom(rInst);
                    }}
                    onPointerOver={(e) => {
                      e.stopPropagation();
                      setHoveredRoomId(rInst.id);
                      document.body.style.cursor = 'pointer';
                    }}
                    onPointerOut={() => {
                      setHoveredRoomId((prev) => (prev === rInst.id ? null : prev));
                      document.body.style.cursor = 'auto';
                    }}
                  >
                    <RoomDiorama
                      roomId={rDef.id}
                      period={period}
                      occupiedSlotIds={rOccupied}
                      onEmptySlotClick={() => handleRoomClickWithZoom(rInst)}
                      slots={rDef.slots}
                      hideEmptySlotMarkers
                      highlighted={isHovered}
                      sceneScope="overview"
                    />
                    {rPlaced.map((item) => {
                      const def = APPLIANCE_MAP[item.applianceId];
                      const slot = rSlotMap.get(item.slotId);
                      if (!def || !slot) return null;
                      return (
                        <ApplianceMesh
                          key={item.instanceId}
                          placed={item}
                          def={def}
                          cost={allCostsByInstance[item.instanceId]}
                          position={slot.position}
                          rotationY={slot.rotationY}
                          selected={false}
                          thermalAuraEnabled={thermalAuraEnabled}
                          showOutline={false}
                          interactive={false}
                          onSelect={() => handleRoomClickWithZoom(rInst)}
                        />
                      );
                    })}
                  </group>
                );
              })}

              {nextFreeCell && (
                <EmptyPlusCube
                  position={[
                    nextFreeCell.gridCol * ROOM_SPACING,
                    0,
                    nextFreeCell.gridRow * ROOM_SPACING,
                  ]}
                  hovered={plusHovered}
                  onHover={setPlusHovered}
                  onClick={onOpenAddRoom}
                />
              )}

              <LabelProjector
                anchors={labelAnchors}
                labelElsRef={labelElsRef}
                enabled={!isZooming}
              />
            </group>
          ) : (
            <group key={`scene-room-${activeRoomInstance.id}`}>
              <RoomDiorama
                roomId={room.id}
                period={period}
                occupiedSlotIds={occupiedSlotIds}
                onEmptySlotClick={onEmptySlotClick}
                slots={room.slots}
                sceneScope="room"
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
                    showOutline={true}
                    interactive={true}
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
                key={`${activeRoomInstance.id}-${placed.length}`}
                position={[0, 0.025, 0]}
                opacity={0.32}
                scale={8.5}
                blur={2.4}
                far={4.5}
                resolution={256}
                frames={1}
              />

              <LabelProjector
                anchors={roomApplianceAnchors}
                labelElsRef={applianceLabelElsRef}
                enabled={sceneScope === 'room'}
                clampTopPx={54}
              />
            </group>
          )}

          <CameraRig goalRef={cameraGoalRef} controlsRef={controlsRef} />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            enablePan={sceneScope === 'overview'}
            enableDamping
            dampingFactor={0.08}
            minDistance={sceneScope === 'overview' ? 9 : 5.2}
            maxDistance={sceneScope === 'overview' ? 44 : 13}
            minPolarAngle={0.32}
            maxPolarAngle={1.25}
            minAzimuthAngle={sceneScope === 'overview' ? -Math.PI : 0.1}
            maxAzimuthAngle={sceneScope === 'overview' ? Math.PI : 1.45}
            target={initialTarget}
            onStart={() => {
              cameraGoalRef.current = null;
            }}
          />
        </Canvas>
      </SceneErrorBoundary>

      {/* Capa React normal de etiquetas proyectadas (cero errores removeChild de Drei Html) */}
      {sceneScope === 'overview' && !isZooming && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
          {rooms.map((rInst) => {
            const isHovered = hoveredRoomId === rInst.id;
            const liveW = roomLiveWatts[rInst.id] ?? 0;
            const liveLabel = liveW >= 1000 ? formatKw(liveW / 1000) : formatWatts(liveW);
            const liveColorClass = isHovered
              ? 'text-white/95'
              : liveW === 0
              ? 'text-[#6B7280]'
              : liveW >= 3000
              ? 'text-[#E11D48]'
              : 'text-[#059669]';
            return (
              <button
                key={rInst.id}
                ref={(el) => {
                  labelElsRef.current[rInst.id] = el;
                }}
                type="button"
                onClick={() => handleRoomClickWithZoom(rInst)}
                onMouseEnter={() => setHoveredRoomId(rInst.id)}
                onMouseLeave={() => setHoveredRoomId((prev) => (prev === rInst.id ? null : prev))}
                style={{ opacity: 0, position: 'absolute', left: 0, top: 0 }}
                className={`px-2.5 py-1 rounded-full shadow-md border text-[11px] font-bold whitespace-nowrap cursor-pointer flex items-center gap-1.5 transition-colors ${
                  isHovered
                    ? 'bg-[#10B981] text-white border-white'
                    : 'bg-white/95 text-[#1F2937] border-[#E7E1D8] hover:border-[#10B981]'
                }`}
              >
                <span>{rInst.name}</span>
                <span className={`text-[10px] font-extrabold tabular-nums ${liveColorClass}`}>
                  {liveLabel}
                </span>
              </button>
            );
          })}

          {nextFreeCell && (
            <button
              key="__plus__"
              ref={(el) => {
                labelElsRef.current['__plus__'] = el;
              }}
              type="button"
              onClick={onOpenAddRoom}
              onMouseEnter={() => setPlusHovered(true)}
              onMouseLeave={() => setPlusHovered(false)}
              style={{ opacity: 0, position: 'absolute', left: 0, top: 0 }}
              className="px-3 py-1.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-extrabold shadow-lg border-2 border-white whitespace-nowrap flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span className="text-sm leading-none">+</span> Añadir estancia
            </button>
          )}
        </div>
      )}

      {/* Controles rápidos ON/Stby/OFF proyectados sobre cada aparato en la estancia 3D */}
      {sceneScope === 'room' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
          {placed.map((item) => {
            const def = APPLIANCE_MAP[item.applianceId];
            if (!def) return null;
            const isSelected = item.instanceId === selectedInstanceId;
            const stateBadgeClass =
              item.state === 'on'
                ? 'bg-[#10B981] hover:bg-[#059669] text-white'
                : item.state === 'standby'
                ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white'
                : 'bg-[#6B7280] hover:bg-[#4B5563] text-white';
            const stateLabel =
              item.state === 'on' ? 'ON' : item.state === 'standby' ? 'Stby' : 'OFF';
            const stateTitle =
              item.state === 'on'
                ? 'Encendido — clic para pasar a Standby'
                : item.state === 'standby'
                ? 'Standby — clic para apagar'
                : 'Apagado — clic para encender';

            return (
              <div
                key={item.instanceId}
                ref={(el) => {
                  applianceLabelElsRef.current[item.instanceId] = el;
                }}
                style={{ opacity: 0, position: 'absolute', left: 0, top: 0 }}
                className={`flex items-center rounded-full shadow-md border overflow-hidden whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-[#ECFDF5] border-[#059669] ring-1 ring-[#10B981]'
                    : 'bg-white/95 border-[#D1D5DB] hover:border-[#9CA3AF]'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectInstance(item.instanceId);
                  }}
                  className="px-2 py-0.5 text-[10px] font-bold text-[#1F2937] max-w-[88px] truncate cursor-pointer hover:bg-black/5 transition-colors"
                  title={`Editar ${def.name}`}
                >
                  {def.shortName}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChangeApplianceState(item.instanceId, cycleApplianceState(item.state));
                  }}
                  title={stateTitle}
                  aria-label={`${def.name}: ${stateLabel}. Cambiar estado (ON → Standby → OFF)`}
                  className={`px-1.5 py-0.5 text-[9.5px] font-extrabold tracking-tight flex items-center gap-1 cursor-pointer transition-colors ${stateBadgeClass}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white/90 shrink-0" />
                  <span>{stateLabel}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
