import React from 'react';
import type {
  ApplianceCostResult,
  ApplianceState,
  AvatarMood,
  HouseRoomInstance,
  PlacedAppliance,
  RoomDef,
} from '../../lib/types';
import { APPLIANCE_MAP } from '../../data/appliances';
import { MAX_HOUSE_ROOMS } from '../../data/rooms';
import { formatEur, formatHours } from '../../lib/format';
import type { PeriodPreview, SceneScope } from '../../store/houseStore';

interface Fallback2DSvgProps {
  sceneScope: SceneScope;
  rooms: HouseRoomInstance[];
  room: RoomDef;
  placed: PlacedAppliance[];
  allPlaced: PlacedAppliance[];
  costsByInstance: Record<string, ApplianceCostResult>;
  allCostsByInstance: Record<string, ApplianceCostResult>;
  roomMonthlyTotals: Record<string, number>;
  selectedInstanceId: string | null;
  thermalAuraEnabled: boolean;
  period: PeriodPreview;
  avatarMood: AvatarMood;
  onSelectInstance: (instanceId: string) => void;
  onChangeApplianceState: (instanceId: string, state: ApplianceState) => void;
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

const ROOM_DOT_COLORS: Record<string, string> = {
  cocina: '#6FA984',
  salon: '#D99B66',
  bano: '#4CA6CC',
  despacho: '#8D82C9',
  lavadero: '#64748B',
};

const STATE_OPTIONS: Array<{ value: ApplianceState; label: string; shortLabel: string }> = [
  { value: 'on', label: 'ON', shortLabel: 'ON' },
  { value: 'standby', label: 'Standby', shortLabel: 'Stby' },
  { value: 'off', label: 'OFF', shortLabel: 'OFF' },
];

const StateSegmentedToggle: React.FC<{
  state: ApplianceState;
  applianceName: string;
  onChange: (nextState: ApplianceState) => void;
}> = ({ state, applianceName, onChange }) => {
  return (
    <div
      role="group"
      aria-label={`Estado de ${applianceName}`}
      className="inline-flex items-center p-0.5 rounded-xl bg-[#F3EFE9] border border-[#E7E1D8] shrink-0"
      onClick={(e) => e.stopPropagation()}
    >
      {STATE_OPTIONS.map((opt) => {
        const active = state === opt.value;
        const activeClass =
          opt.value === 'on'
            ? 'bg-[#10B981] text-white shadow-xs'
            : opt.value === 'standby'
            ? 'bg-[#F59E0B] text-white shadow-xs'
            : 'bg-[#4B5563] text-white shadow-xs';

        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={(e) => {
              e.stopPropagation();
              onChange(opt.value);
            }}
            className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
              active ? activeClass : 'text-[#6B7280] hover:text-[#1F2937]'
            }`}
          >
            <span className="hidden sm:inline">{opt.label}</span>
            <span className="sm:hidden">{opt.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
};

interface ApplianceRowCardProps {
  item: PlacedAppliance;
  cost: ApplianceCostResult | undefined;
  isSelected: boolean;
  thermalAuraEnabled: boolean;
  onCardClick: () => void;
  onChangeState: (state: ApplianceState) => void;
}

const ApplianceRowCard: React.FC<ApplianceRowCardProps> = ({
  item,
  cost,
  isSelected,
  thermalAuraEnabled,
  onCardClick,
  onChangeState,
}) => {
  const def = APPLIANCE_MAP[item.applianceId];
  if (!def) return null;

  const isOff = item.state === 'off';
  const dotColor = thermalAuraEnabled
    ? AURA_COLORS[cost?.auraLevel ?? 'low']
    : item.state === 'on'
    ? '#10B981'
    : item.state === 'standby'
    ? '#F59E0B'
    : '#9CA3AF';

  return (
    <div
      onClick={onCardClick}
      className={`rounded-xl border bg-white px-3 py-2.5 flex items-center justify-between gap-2.5 shadow-2xs transition cursor-pointer ${
        isSelected
          ? 'border-[#10B981] bg-[#ECFDF5]/60 ring-1 ring-[#10B981]/60'
          : 'border-[#E7E1D8] hover:border-[#10B981]/60 hover:bg-[#FFFEFC]'
      }`}
    >
      <div className={`min-w-0 flex-1 flex items-center gap-2.5 ${isOff ? 'opacity-65' : ''}`}>
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: dotColor }}
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs sm:text-[13px] font-bold text-[#1F2937] truncate">
            {def.name}
          </p>
          <p className="text-[11px] text-[#6B7280] tabular-nums truncate">
            Clase {item.energyClass} · {formatHours(item.hoursPerDay)}/día ·{' '}
            <strong className={isOff ? 'text-[#6B7280]' : 'text-[#059669]'}>
              {formatEur(cost?.costMonthEur ?? 0)}/mes
            </strong>
          </p>
        </div>
      </div>

      <StateSegmentedToggle
        state={item.state}
        applianceName={def.name}
        onChange={onChangeState}
      />
    </div>
  );
};

function countStates(items: PlacedAppliance[]): { on: number; standby: number; off: number } {
  let on = 0;
  let standby = 0;
  let off = 0;
  for (const item of items) {
    if (item.state === 'on') on += 1;
    else if (item.state === 'standby') standby += 1;
    else off += 1;
  }
  return { on, standby, off };
}

export const Fallback2DSvg: React.FC<Fallback2DSvgProps> = ({
  sceneScope,
  rooms,
  room,
  placed,
  allPlaced,
  costsByInstance,
  allCostsByInstance,
  roomMonthlyTotals,
  selectedInstanceId,
  thermalAuraEnabled,
  onSelectInstance,
  onChangeApplianceState,
  onEmptySlotClick,
  onEnterRoom,
  onOpenAddRoom,
}) => {
  if (sceneScope === 'overview') {
    const counts = countStates(allPlaced);

    return (
      <div className="w-full h-full flex flex-col pt-14 pb-3 px-3 sm:px-4 bg-[#FAF7F2] overflow-hidden">
        <div className="pb-2.5 mb-2 border-b border-[#E7E1D8] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div>
            <p className="text-xs font-extrabold text-[#1F2937]">
              Casa completa · {allPlaced.length} aparatos en {rooms.length} estancias
            </p>
            <p className="text-[11px] text-[#6B7280] tabular-nums">
              {counts.on} encendidos · {counts.standby} standby · {counts.off} apagados
            </p>
          </div>
          <span className="text-[10.5px] font-semibold text-[#6B7280]">
            Pulsa ON / Standby / OFF para simular
          </span>
        </div>

        <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 pr-0.5 scrollbar-thin">
          {rooms.map((rInst) => {
            const roomItems = allPlaced.filter((p) => p.roomInstanceId === rInst.id);
            const roomTotal = roomMonthlyTotals[rInst.id] ?? 0;
            const dotColor = ROOM_DOT_COLORS[rInst.roomType] ?? '#6B7280';

            return (
              <section key={rInst.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: dotColor }}
                    />
                    <h3 className="text-xs font-extrabold text-[#1F2937] truncate">
                      {rInst.name}
                    </h3>
                    <span className="text-[11px] font-bold text-[#059669] tabular-nums shrink-0">
                      {formatEur(roomTotal)}/mes
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterRoom(rInst.id)}
                    className="text-[11px] font-semibold text-[#059669] hover:text-[#047857] hover:underline shrink-0 cursor-pointer"
                  >
                    Ver estancia →
                  </button>
                </div>

                {roomItems.length === 0 ? (
                  <p className="text-[11px] text-[#6B7280] italic px-2 py-1.5">
                    Sin aparatos colocados en esta estancia.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {roomItems.map((item) => (
                      <ApplianceRowCard
                        key={item.instanceId}
                        item={item}
                        cost={allCostsByInstance[item.instanceId]}
                        isSelected={false}
                        thermalAuraEnabled={thermalAuraEnabled}
                        onCardClick={() => onEnterRoom(rInst.id)}
                        onChangeState={(nextState) =>
                          onChangeApplianceState(item.instanceId, nextState)
                        }
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}

          {rooms.length < MAX_HOUSE_ROOMS && (
            <button
              type="button"
              onClick={onOpenAddRoom}
              className="mt-1 mb-1 w-full py-2.5 rounded-xl border-2 border-dashed border-[#10B981] bg-[#ECFDF5]/70 hover:bg-[#ECFDF5] text-xs font-bold text-[#047857] transition cursor-pointer"
            >
              + Añadir estancia
            </button>
          )}
        </div>
      </div>
    );
  }

  const occupiedSlotIds = new Set(placed.map((p) => p.slotId));
  const freeSlot = room.slots.find((s) => !occupiedSlotIds.has(s.id));
  const counts = countStates(placed);

  return (
    <div className="w-full h-full flex flex-col pt-14 pb-3 px-3 sm:px-4 bg-[#FAF7F2] overflow-hidden">
      <div className="pb-2.5 mb-2 border-b border-[#E7E1D8] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div>
          <p className="text-xs font-extrabold text-[#1F2937]">
            {room.name} · {placed.length} aparatos
          </p>
          <p className="text-[11px] text-[#6B7280] tabular-nums">
            {counts.on} encendidos · {counts.standby} standby · {counts.off} apagados
          </p>
        </div>
        {freeSlot && (
          <button
            type="button"
            onClick={() => onEmptySlotClick(freeSlot.id)}
            className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#10B981]/50 text-[11px] font-bold text-[#047857] transition cursor-pointer"
          >
            + Añadir
          </button>
        )}
      </div>

      {placed.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
          <p className="text-xs font-semibold text-[#6B7280]">
            No hay aparatos en esta estancia.
          </p>
          {freeSlot && (
            <button
              type="button"
              onClick={() => onEmptySlotClick(freeSlot.id)}
              className="mt-2 px-3 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold cursor-pointer"
            >
              + Añadir aparato
            </button>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-0.5 scrollbar-thin">
          {placed.map((item) => (
            <ApplianceRowCard
              key={item.instanceId}
              item={item}
              cost={costsByInstance[item.instanceId]}
              isSelected={item.instanceId === selectedInstanceId}
              thermalAuraEnabled={thermalAuraEnabled}
              onCardClick={() => onSelectInstance(item.instanceId)}
              onChangeState={(nextState) =>
                onChangeApplianceState(item.instanceId, nextState)
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
