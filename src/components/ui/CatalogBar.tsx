import React from 'react';
import { Moon, Plus, RotateCcw, Sun, Sunset } from 'lucide-react';
import type { ApplianceDef, HouseRoomInstance, PlacedAppliance } from '../../lib/types';
import { formatHours } from '../../lib/format';
import type { PeriodPreview } from '../../store/houseStore';

interface CatalogBarProps {
  roomAppliances: ApplianceDef[];
  placedInRoom: PlacedAppliance[];
  selectedInstanceId: string | null;
  activePeriodPreview: PeriodPreview;
  rooms?: HouseRoomInstance[];
  activeRoomInstanceId?: string;
  activeRoomName?: string;
  onSwitchRoom?: (roomInstanceId: string) => void;
  onSelectPeriodPreview: (period: PeriodPreview) => void;
  onQuickAddOrSelect: (applianceId: string) => void;
  onResetRoom: () => void;
}

export const CatalogBar: React.FC<CatalogBarProps> = ({
  roomAppliances,
  placedInRoom,
  selectedInstanceId,
  activePeriodPreview,
  rooms,
  activeRoomInstanceId,
  activeRoomName,
  onSwitchRoom,
  onSelectPeriodPreview,
  onQuickAddOrSelect,
  onResetRoom,
}) => {
  const placedByAppliance = new Map(placedInRoom.map((p) => [p.applianceId, p]));

  return (
    <div className="card-warm p-3.5 sm:p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-[#1F2937]">
            Creador y catálogo de aparatos{activeRoomName ? ` · ${activeRoomName}` : ''}
          </p>
          <p className="text-[11px] text-[#6B7280]">
            Pulsa un aparato para añadirlo o editar su etiqueta energética, horas de uso y franja horaria.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Selector de luz / franja horaria 2.0TD */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-[#6B7280]">Luz escena:</span>
            <div className="inline-flex items-center bg-[#FAF7F2] p-0.5 rounded-xl border border-[#E7E1D8]">
              <button
                type="button"
                onClick={() => onSelectPeriodPreview('valle')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer ${
                  activePeriodPreview === 'valle'
                    ? 'bg-[#38BDF8] text-white shadow-sm'
                    : 'text-[#6B7280] hover:text-[#1F2937]'
                }`}
              >
                <Moon className="w-3 h-3" />
                Valle
              </button>
              <button
                type="button"
                onClick={() => onSelectPeriodPreview('llano')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer ${
                  activePeriodPreview === 'llano'
                    ? 'bg-[#F59E0B] text-white shadow-sm'
                    : 'text-[#6B7280] hover:text-[#1F2937]'
                }`}
              >
                <Sunset className="w-3 h-3" />
                Llano
              </button>
              <button
                type="button"
                onClick={() => onSelectPeriodPreview('punta')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer ${
                  activePeriodPreview === 'punta'
                    ? 'bg-[#F43F5E] text-white shadow-sm'
                    : 'text-[#6B7280] hover:text-[#1F2937]'
                }`}
              >
                <Sun className="w-3 h-3" />
                Punta
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetRoom}
            className="text-xs font-medium text-[#6B7280] hover:text-[#1F2937] flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[#FAF7F2] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar estancia
          </button>
        </div>
      </div>

      {/* Selector rápido de estancia dentro del creador */}
      {rooms && rooms.length > 1 && onSwitchRoom && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-thin">
          {rooms.map((rInst) => {
            const active = rInst.id === activeRoomInstanceId;
            return (
              <button
                key={rInst.id}
                type="button"
                onClick={() => onSwitchRoom(rInst.id)}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-[#1F2937] text-white border-[#1F2937]'
                    : 'bg-[#FAF7F2] text-[#4B5563] border-[#E7E1D8] hover:border-[#10B981]'
                }`}
              >
                {rInst.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Catálogo horizontal tipo Los Sims */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {roomAppliances.map((def) => {
          const placed = placedByAppliance.get(def.id);
          const isSelected = placed && placed.instanceId === selectedInstanceId;
          const isSporadic =
            placed ? placed.daysPerWeek < 1 || !Number.isInteger(placed.daysPerWeek) : false;
          const usageLabel = !placed
            ? ''
            : placed.hoursPerDay === 0
            ? 'Sin uso'
            : placed.hoursPerDay === 24 && placed.daysPerWeek === 7
            ? '24 h · diario'
            : isSporadic
            ? `${formatHours(placed.hoursPerDay)} · esporádico`
            : `${formatHours(placed.hoursPerDay)} · ${
                placed.daysPerWeek === 7 ? 'diario' : `${placed.daysPerWeek} d/sem`
              }`;

          return (
            <button
              key={def.id}
              type="button"
              onClick={() => onQuickAddOrSelect(def.id)}
              className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                isSelected
                  ? 'border-[#10B981] bg-[#ECFDF5] shadow-sm'
                  : placed
                  ? 'border-[#E7E1D8] bg-white hover:border-[#10B981]/50'
                  : 'border-dashed border-[#D6CEC2] bg-[#FAF7F2] hover:bg-white hover:border-[#10B981]'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  placed ? 'bg-[#10B981]' : 'bg-[#D6CEC2]'
                }`}
              />
              <div className="leading-tight">
                <p className="text-xs font-semibold text-[#1F2937] whitespace-nowrap">
                  {def.shortName}
                </p>
                <p className="text-[10px] text-[#6B7280] whitespace-nowrap flex items-center gap-0.5 tabular-nums">
                  {placed ? (
                    usageLabel
                  ) : (
                    <>
                      <Plus className="w-2.5 h-2.5" /> Añadir
                    </>
                  )}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
