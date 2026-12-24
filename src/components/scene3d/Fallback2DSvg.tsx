import React from 'react';
import type {
  ApplianceCostResult,
  AvatarMood,
  HouseRoomInstance,
  PlacedAppliance,
  RoomDef,
} from '../../lib/types';
import { APPLIANCE_MAP } from '../../data/appliances';
import { GRID_COLS, GRID_ROWS, getNextFreeGridCell } from '../../data/rooms';
import { formatEur } from '../../lib/format';
import type { PeriodPreview, SceneScope } from '../../store/houseStore';

interface Fallback2DSvgProps {
  sceneScope: SceneScope;
  rooms: HouseRoomInstance[];
  room: RoomDef;
  placed: PlacedAppliance[];
  costsByInstance: Record<string, ApplianceCostResult>;
  roomMonthlyTotals: Record<string, number>;
  selectedInstanceId: string | null;
  thermalAuraEnabled: boolean;
  period: PeriodPreview;
  avatarMood: AvatarMood;
  onSelectInstance: (instanceId: string) => void;
  onEmptySlotClick: (slotId: string) => void;
  onEnterRoom: (roomInstanceId: string) => void;
  onOpenAddRoom: () => void;
}

const AURA_COLORS: Record<'low' | 'medium' | 'high' | 'vampire', string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#F97316',
  vampire: '#F43F5E',
};

const BG_TINTS: Record<PeriodPreview, string> = {
  valle: '#EFF6FF',
  llano: '#FFFBEB',
  punta: '#FFF1F2',
};

const FLOOR_FILLS: Record<string, string> = {
  cocina: '#F3EFE6',
  salon: '#EADBC8',
  bano: '#E2EEF0',
  despacho: '#EFE3D3',
  lavadero: '#E5E7EB',
};

function toPlan(x: number, z: number): [number, number] {
  const px = 28 + ((x + 3) / 6) * 304;
  const py = 28 + ((z + 3) / 6) * 304;
  return [px, py];
}

export const Fallback2DSvg: React.FC<Fallback2DSvgProps> = ({
  sceneScope,
  rooms,
  room,
  placed,
  costsByInstance,
  roomMonthlyTotals,
  selectedInstanceId,
  thermalAuraEnabled,
  period,
  avatarMood,
  onSelectInstance,
  onEmptySlotClick,
  onEnterRoom,
  onOpenAddRoom,
}) => {
  if (sceneScope === 'overview') {
    const nextFreeCell = getNextFreeGridCell(rooms);
    const cellW = 112;
    const cellH = 88;
    const gap = 12;
    const padX = 22;
    const padY = 20;

    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 pt-16 pb-20 bg-[#D6F0D1]/70 overflow-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-[560px]">
          {rooms.map((rInst) => {
            const total = roomMonthlyTotals[rInst.id] ?? 0;
            const bgColor = FLOOR_FILLS[rInst.roomType] ?? '#F3EFE6';
            const auraBorder =
              thermalAuraEnabled
                ? total < 15
                  ? '#10B981'
                  : total < 40
                  ? '#F59E0B'
                  : '#F43F5E'
                : '#374151';

            return (
              <button
                key={rInst.id}
                type="button"
                onClick={() => onEnterRoom(rInst.id)}
                className="rounded-2xl p-3 text-left shadow-sm hover:shadow-md hover:-translate-y-0.5 transition flex flex-col justify-between min-h-[96px] cursor-pointer"
                style={{
                  backgroundColor: bgColor,
                  border: `2.5px solid ${auraBorder}`,
                }}
              >
                <span className="text-xs font-extrabold text-[#1F2937] leading-tight">
                  {rInst.name}
                </span>
                <div className="mt-2">
                  <span className="text-sm font-black text-[#059669] tabular-nums block">
                    {formatEur(total, 0)}/mes
                  </span>
                  <span className="text-[10px] font-semibold text-[#6B7280]">
                    Clic para entrar →
                  </span>
                </div>
              </button>
            );
          })}

          {nextFreeCell && (
            <button
              type="button"
              onClick={onOpenAddRoom}
              className="rounded-2xl p-3 border-2 border-dashed border-[#10B981] bg-[#ECFDF5]/90 hover:bg-[#ECFDF5] transition flex flex-col items-center justify-center gap-1 min-h-[96px] cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-[#10B981] text-white text-xl font-black flex items-center justify-center leading-none">
                +
              </span>
              <span className="text-[11px] font-bold text-[#047857]">Añadir estancia</span>
            </button>
          )}
        </div>

        <p className="text-[11px] font-semibold text-[#166534] mt-3">
          Plano superior casa completa · {rooms.length} / {GRID_COLS * GRID_ROWS} estancias
        </p>
        <span className="hidden">{cellW + cellH + gap + padX + padY}</span>
      </div>
    );
  }

  const placedBySlot = new Map(placed.map((p) => [p.slotId, p]));
  const indexedSlots = room.slots.map((slot, index) => ({
    slot,
    number: index + 1,
    item: placedBySlot.get(slot.id) ?? null,
  }));

  const selectedSlot = selectedInstanceId
    ? room.slots.find(
        (s) => placed.find((p) => p.instanceId === selectedInstanceId)?.slotId === s.id
      )
    : undefined;
  const avatarPlan = selectedSlot
    ? toPlan(selectedSlot.avatarStop[0], selectedSlot.avatarStop[2])
    : toPlan(0.2, 0.35);

  const moodEmoji =
    avatarMood === 'shock_sweat'
      ? '😰'
      : avatarMood === 'thumbs_up_celebrate'
      ? '🎉'
      : avatarMood === 'point_explain'
      ? '👉'
      : '🙂';

  return (
    <div
      className="w-full h-full flex flex-col sm:flex-row items-stretch gap-3 p-3 pt-14 pb-20 sm:pb-16 overflow-hidden"
      style={{ backgroundColor: BG_TINTS[period] }}
    >
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg
          viewBox="0 0 360 360"
          className="w-full h-full max-w-[340px] max-h-[340px] select-none"
          role="img"
          aria-label={`Plano visto desde arriba de ${room.name}`}
        >
          <rect
            x="24"
            y="24"
            width="312"
            height="312"
            rx="10"
            fill={FLOOR_FILLS[room.id] ?? '#F3EFE6'}
            stroke="#9CA3AF"
            strokeWidth="4"
          />
          <line x1="22" y1="24" x2="338" y2="24" stroke="#374151" strokeWidth="8" strokeLinecap="round" />
          <line x1="24" y1="22" x2="24" y2="338" stroke="#374151" strokeWidth="8" strokeLinecap="round" />

          {room.id === 'cocina' && (
            <g fill="#D9B382" fillOpacity="0.45" stroke="#B68E5E" strokeWidth="1.5">
              <rect x="86" y="28" width="198" height="48" rx="4" />
              <rect x="28" y="108" width="48" height="90" rx="4" />
              <rect x="220" y="34" width="38" height="28" rx="3" fill="#CBD5E1" stroke="#64748B" />
            </g>
          )}
          {room.id === 'salon' && (
            <g>
              <rect x="78" y="142" width="174" height="114" rx="8" fill="#FFFFFF" fillOpacity="0.55" stroke="#D6CEC2" />
              <rect x="108" y="28" width="144" height="34" rx="4" fill="#D9B382" fillOpacity="0.55" stroke="#B68E5E" />
              <rect x="92" y="218" width="136" height="46" rx="8" fill="#5F8D8B" fillOpacity="0.7" stroke="#3B6260" />
              <rect x="132" y="158" width="66" height="32" rx="5" fill="#E6C9A8" stroke="#B68E5E" />
            </g>
          )}
          {room.id === 'bano' && (
            <g>
              <rect x="138" y="28" width="84" height="44" rx="4" fill="#D9B382" fillOpacity="0.55" stroke="#B68E5E" />
              <rect x="242" y="28" width="88" height="78" rx="6" fill="#BAE6FD" fillOpacity="0.45" stroke="#38BDF8" strokeDasharray="4 3" />
              <circle cx="180" cy="48" r="11" fill="#FFFFFF" stroke="#94A3B8" />
            </g>
          )}
          {room.id === 'despacho' && (
            <g>
              <rect x="128" y="28" width="128" height="46" rx="4" fill="#C89F72" fillOpacity="0.55" stroke="#9C7A5B" />
              <rect x="52" y="186" width="88" height="106" rx="6" fill="#5F8D8B" fillOpacity="0.55" stroke="#3B6260" />
              <rect x="56" y="190" width="80" height="26" rx="4" fill="#FFFFFF" fillOpacity="0.85" />
            </g>
          )}
          {room.id === 'lavadero' && (
            <g>
              <rect x="228" y="28" width="76" height="42" rx="4" fill="#CBD5E1" stroke="#64748B" />
              <rect x="34" y="172" width="128" height="72" rx="4" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="6 4" />
              <text x="98" y="212" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">
                PLAZA EV
              </text>
            </g>
          )}

          <g transform={`translate(${avatarPlan[0]}, ${avatarPlan[1]})`}>
            <circle r="13" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="2.5" />
            <text textAnchor="middle" dy="4.5" fontSize="11">
              {moodEmoji}
            </text>
          </g>

          {indexedSlots.map(({ slot, number, item }) => {
            const [sx, sy] = toPlan(slot.position[0], slot.position[2]);

            if (!item) {
              return (
                <g
                  key={slot.id}
                  transform={`translate(${sx}, ${sy})`}
                  onClick={() => onEmptySlotClick(slot.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle r="13" fill="#FFFFFF" fillOpacity="0.9" stroke="#10B981" strokeDasharray="3 2" strokeWidth="2" />
                  <text textAnchor="middle" dy="4.5" fontSize="13" fontWeight="800" fill="#059669">
                    +
                  </text>
                </g>
              );
            }

            const cost = costsByInstance[item.instanceId];
            const isSelected = item.instanceId === selectedInstanceId;
            const auraColor = AURA_COLORS[cost?.auraLevel ?? 'low'];
            const fillColor =
              item.state === 'on' ? '#10B981' : item.state === 'standby' ? '#F59E0B' : '#9CA3AF';

            return (
              <g
                key={item.instanceId}
                transform={`translate(${sx}, ${sy})`}
                onClick={() => onSelectInstance(item.instanceId)}
                style={{ cursor: 'pointer' }}
              >
                {thermalAuraEnabled && (
                  <circle r="22" fill={auraColor} fillOpacity="0.28" stroke={auraColor} strokeWidth="2" />
                )}
                <circle
                  r={isSelected ? 15 : 13}
                  fill={fillColor}
                  stroke={isSelected ? '#1F2937' : '#FFFFFF'}
                  strokeWidth={isSelected ? '3' : '2'}
                />
                <text textAnchor="middle" dy="4" fontSize="11" fontWeight="800" fill="#FFFFFF">
                  {number}
                </text>
              </g>
            );
          })}

          <text x="332" y="349" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#6B7280">
            Vista cenital · {room.name}
          </text>
        </svg>
      </div>

      <div className="sm:w-64 bg-white/95 rounded-2xl border border-[#E7E1D8] shadow-sm flex flex-col min-h-0 max-h-[160px] sm:max-h-full overflow-hidden">
        <div className="px-3 py-2 border-b border-[#E7E1D8] flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
            En {room.name}
          </span>
          <span className="text-[10px] font-semibold text-[#6B7280]">
            {placed.length} aparatos
          </span>
        </div>

        <ul className="overflow-y-auto divide-y divide-[#E7E1D8] flex-1 scrollbar-thin">
          {indexedSlots.map(({ number, item }) => {
            if (!item) return null;
            const def = APPLIANCE_MAP[item.applianceId];
            const cost = costsByInstance[item.instanceId];
            const isSelected = item.instanceId === selectedInstanceId;
            const dotColor =
              item.state === 'on' ? '#10B981' : item.state === 'standby' ? '#F59E0B' : '#9CA3AF';
            const auraColor = AURA_COLORS[cost?.auraLevel ?? 'low'];

            return (
              <li key={item.instanceId}>
                <button
                  type="button"
                  onClick={() => onSelectInstance(item.instanceId)}
                  className={`w-full px-3 py-2 flex items-center gap-2 text-left transition cursor-pointer ${
                    isSelected ? 'bg-[#ECFDF5]' : 'hover:bg-[#FAF7F2]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full text-[10px] font-extrabold text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: thermalAuraEnabled ? auraColor : dotColor }}
                  >
                    {number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#1F2937] truncate">
                      {def?.shortName ?? 'Aparato'}
                    </p>
                    <p className="text-[10px] text-[#6B7280]">
                      {item.state === 'on'
                        ? `Clase ${item.energyClass} · Encendido`
                        : item.state === 'standby'
                        ? 'Standby'
                        : 'Apagado'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#1F2937] tabular-nums shrink-0">
                    {formatEur(cost?.costMonthEur ?? 0)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
