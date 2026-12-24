import React from 'react';
import type { ApplianceCostResult, AvatarMood, PlacedAppliance, RoomDef } from '../../lib/types';
import { APPLIANCE_MAP } from '../../data/appliances';
import { formatEur } from '../../lib/format';
import type { PeriodPreview } from '../../store/houseStore';

interface Fallback2DSvgProps {
  room: RoomDef;
  placed: PlacedAppliance[];
  costsByInstance: Record<string, ApplianceCostResult>;
  selectedInstanceId: string | null;
  thermalAuraEnabled: boolean;
  period: PeriodPreview;
  avatarMood: AvatarMood;
  onSelectInstance: (instanceId: string) => void;
  onEmptySlotClick: (slotId: string) => void;
}

const AURA_COLORS: Record<'low' | 'medium' | 'high' | 'vampire', string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#F97316',
  vampire: '#F43F5E',
};

const BG_GRADIENTS: Record<PeriodPreview, [string, string]> = {
  valle: ['#DBEAFE', '#BFDBFE'],
  llano: ['#FEF3C7', '#FDE68A'],
  punta: ['#FFE4E6', '#FECDD3'],
};

function getSlotOffset2D(slotId: string): [number, number] {
  switch (slotId) {
    case 'l-console':
      return [-36, 20];
    case 'l-tv':
      return [0, -28];
    case 'l-router':
      return [38, 22];
    case 'l-heater':
      return [48, -6];
    case 'k-oven':
      return [0, 32];
    case 'k-cooktop':
      return [0, -22];
    case 'k-dishwasher':
      return [0, 30];
    case 'k-counter-1':
      return [6, -24];
    default:
      return [0, 0];
  }
}

function projectToSvg(x: number, y: number, z: number): [number, number] {
  const cx = 360;
  const cy = 235;
  const scaleX = 52;
  const scaleZ = 34;
  const scaleY = 42;
  const sx = cx + (x - z * 0.58) * scaleX;
  const sy = cy + (z + x * 0.42) * scaleZ - y * scaleY;
  return [sx, sy];
}

export const Fallback2DSvg: React.FC<Fallback2DSvgProps> = ({
  room,
  placed,
  costsByInstance,
  selectedInstanceId,
  thermalAuraEnabled,
  period,
  avatarMood,
  onSelectInstance,
  onEmptySlotClick,
}) => {
  const [bgA, bgB] = BG_GRADIENTS[period];
  const isKitchen = room.id === 'cocina';

  const floorPts = [
    projectToSvg(-3, 0, -3),
    projectToSvg(3, 0, -3),
    projectToSvg(3, 0, 3),
    projectToSvg(-3, 0, 3),
  ]
    .map((p) => p.join(','))
    .join(' ');

  const backWallPts = [
    projectToSvg(-3, 0, -3),
    projectToSvg(3, 0, -3),
    projectToSvg(3, 3.0, -3),
    projectToSvg(-3, 3.0, -3),
  ]
    .map((p) => p.join(','))
    .join(' ');

  const leftWallPts = [
    projectToSvg(-3, 0, -3),
    projectToSvg(-3, 0, 3),
    projectToSvg(-3, 3.0, 3),
    projectToSvg(-3, 3.0, -3),
  ]
    .map((p) => p.join(','))
    .join(' ');

  const placedBySlot = new Map(placed.map((p) => [p.slotId, p]));
  const selectedSlot = selectedInstanceId
    ? room.slots.find(
        (s) => placed.find((p) => p.instanceId === selectedInstanceId)?.slotId === s.id
      )
    : undefined;
  const avatarPos = selectedSlot
    ? projectToSvg(selectedSlot.avatarStop[0], 0, selectedSlot.avatarStop[2])
    : projectToSvg(0.2, 0, 0.25);

  const moodEmoji =
    avatarMood === 'shock_sweat'
      ? '😰'
      : avatarMood === 'thumbs_up_celebrate'
      ? '🎉'
      : avatarMood === 'point_explain'
      ? '👉'
      : '🙂';

  return (
    <div className="w-full h-full flex items-center justify-center relative select-none">
      <svg
        viewBox="0 0 720 460"
        className="w-full h-full max-h-[500px]"
        role="img"
        aria-label={`Plano isométrico interactivo 2D de ${room.name}`}
      >
        <defs>
          <linearGradient id={`bg-${room.id}-${period}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bgA} />
            <stop offset="100%" stopColor={bgB} />
          </linearGradient>
        </defs>

        <rect width="720" height="460" fill={`url(#bg-${room.id}-${period})`} rx="12" />

        {/* Paredes */}
        <polygon points={backWallPts} fill={isKitchen ? '#EFEAE0' : '#F3EEE6'} stroke="#D6CFC4" strokeWidth="2" />
        <polygon points={leftWallPts} fill={isKitchen ? '#E5DDD1' : '#E8E1D5'} stroke="#D6CFC4" strokeWidth="2" />

        {/* Suelo */}
        <polygon
          points={floorPts}
          fill={isKitchen ? '#E8ECE6' : '#C9A27A'}
          stroke="#B9AE9D"
          strokeWidth="2.5"
        />

        {/* Etiqueta discreta inferior derecha (no solapa controles superiores ni aura) */}
        <text x="696" y="424" textAnchor="end" fontSize="12" fontWeight="700" fill="#1F2937">
          {room.name} · Plano 2D ligero
        </text>
        <text x="696" y="441" textAnchor="end" fontSize="10.5" fill="#4B5563">
          Toca un aparato para editarlo
        </text>

        {/* Slots y electrodomésticos */}
        {room.slots.map((slot) => {
          const item = placedBySlot.get(slot.id);
          const [rawX, rawY] = projectToSvg(slot.position[0], slot.position[1] * 0.45, slot.position[2]);
          const [ox, oy] = getSlotOffset2D(slot.id);
          const sx = rawX + ox;
          const sy = rawY + oy;

          if (!item) {
            return (
              <g
                key={slot.id}
                transform={`translate(${sx}, ${sy})`}
                onClick={() => onEmptySlotClick(slot.id)}
                style={{ cursor: 'pointer' }}
              >
                <circle r="18" fill="#10B981" fillOpacity="0.16" stroke="#10B981" strokeDasharray="4 3" strokeWidth="2" />
                <text textAnchor="middle" dy="5" fontSize="16" fontWeight="700" fill="#059669">
                  +
                </text>
              </g>
            );
          }

          const def = APPLIANCE_MAP[item.applianceId];
          const cost = costsByInstance[item.instanceId];
          const isSelected = item.instanceId === selectedInstanceId;
          const auraColor = AURA_COLORS[cost?.auraLevel ?? 'low'];
          const stateColor =
            item.state === 'on' ? '#10B981' : item.state === 'standby' ? '#F59E0B' : '#9CA3AF';

          return (
            <g
              key={item.instanceId}
              transform={`translate(${sx}, ${sy})`}
              onClick={() => onSelectInstance(item.instanceId)}
              style={{ cursor: 'pointer' }}
            >
              {thermalAuraEnabled && (
                <circle r="34" fill={auraColor} fillOpacity="0.28" stroke={auraColor} strokeWidth="2.5" />
              )}
              <rect
                x="-46"
                y="-22"
                width="92"
                height="44"
                rx="10"
                fill="#FFFFFF"
                stroke={isSelected ? '#10B981' : '#D6CEC2'}
                strokeWidth={isSelected ? '3' : '1.5'}
              />
              <circle cx="-34" cy="-9" r="4.5" fill={stateColor} />
              <text x="-24" y="-5" fontSize="10.5" fontWeight="700" fill="#1F2937">
                {(def?.shortName ?? 'Aparato').slice(0, 12)}
              </text>
              <text x="0" y="13" textAnchor="middle" fontSize="11" fontWeight="700" fill={item.state === 'off' ? '#6B7280' : '#059669'}>
                {formatEur(cost?.costMonthEur ?? 0)}/mes
              </text>
            </g>
          );
        })}

        {/* Avatar 2D */}
        <g transform={`translate(${avatarPos[0]}, ${avatarPos[1] + 24})`}>
          <circle r="17" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="3" />
          <text textAnchor="middle" dy="6" fontSize="15">
            {moodEmoji}
          </text>
        </g>
      </svg>
    </div>
  );
};
