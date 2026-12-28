import React, { useState } from 'react';
import { Check, Clock, Home, Info, LayoutGrid, Plus, Share2, X, Zap } from 'lucide-react';
import type { HouseRoomInstance, TariffConfig, TariffMode } from '../../lib/types';
import { MAX_HOUSE_ROOMS } from '../../data/rooms';
import energyReference from '../../data/energy-reference.json';
import { calculateFixedPowerTerm } from '../../lib/energy-engine';
import type { SceneScope } from '../../store/houseStore';
import { formatEur, formatKw } from '../../lib/format';

interface TariffBarProps {
  sceneScope: SceneScope;
  rooms: HouseRoomInstance[];
  activeRoomInstanceId: string;
  tariff: TariffConfig;
  onSelectOverview: () => void;
  onEnterRoom: (roomInstanceId: string) => void;
  onOpenAddRoom: () => void;
  onRemoveRoom: (roomInstanceId: string) => void;
  onTariffChange: (patch: Partial<TariffConfig>) => void;
  onShare?: () => Promise<boolean>;
}

const POWER_OPTIONS = energyReference.power.contractedOptionsKw;

export const TariffBar: React.FC<TariffBarProps> = ({
  sceneScope,
  rooms,
  activeRoomInstanceId,
  tariff,
  onSelectOverview,
  onEnterRoom,
  onOpenAddRoom,
  onRemoveRoom,
  onTariffChange,
  onShare,
}) => {
  const [copied, setCopied] = useState(false);
  const fixedPower = calculateFixedPowerTerm(tariff.contractedPowerKw, tariff.includeTaxes);

  const handleShareClick = async () => {
    if (!onShare) return;
    const ok = await onShare();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <div className="card-warm p-3 sm:p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Selector de Casa completa + instancias de estancias + "+" */}
        <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#E7E1D8] overflow-x-auto max-w-full scrollbar-thin">
          <button
            type="button"
            onClick={onSelectOverview}
            className={`shrink-0 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer ${
              sceneScope === 'overview'
                ? 'bg-[#1F2937] text-white shadow-sm'
                : 'text-[#1F2937] hover:bg-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Casa completa
          </button>

          {rooms.map((rInst) => {
            const isActive =
              sceneScope === 'room' && activeRoomInstanceId === rInst.id;
            return (
              <div
                key={rInst.id}
                className={`shrink-0 flex items-center rounded-lg transition ${
                  isActive
                    ? 'bg-[#10B981] text-white shadow-sm'
                    : 'text-[#1F2937] hover:bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onEnterRoom(rInst.id)}
                  className="px-2.5 py-1.5 text-xs sm:text-sm font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5 hidden sm:inline opacity-85" />
                  <span>{rInst.name}</span>
                </button>
                {rooms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveRoom(rInst.id)}
                    className={`pr-1.5 pl-0.5 py-1.5 text-[10px] opacity-60 hover:opacity-100 cursor-pointer ${
                      isActive ? 'text-white' : 'text-[#6B7280] hover:text-[#F43F5E]'
                    }`}
                    title={`Eliminar ${rInst.name}`}
                    aria-label={`Eliminar ${rInst.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          {rooms.length < MAX_HOUSE_ROOMS && (
            <button
              type="button"
              onClick={onOpenAddRoom}
              className="shrink-0 px-2 py-1.5 rounded-lg text-xs font-bold text-[#059669] hover:bg-[#ECFDF5] border border-dashed border-[#10B981]/60 flex items-center gap-1 cursor-pointer ml-0.5"
              title="Añadir nueva estancia"
              aria-label="Añadir nueva estancia"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Añadir</span>
            </button>
          )}
        </div>

        {/* Botón compartir casa */}
        {onShare && (
          <button
            type="button"
            onClick={handleShareClick}
            className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
              copied
                ? 'bg-[#ECFDF5] border-[#10B981] text-[#047857]'
                : 'bg-white border-[#E7E1D8] hover:border-[#10B981] text-[#1F2937]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Enlace copiado
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#10B981]" />
                Compartir casa
              </>
            )}
          </button>
        )}
      </div>

      {/* Selector de tarifa + potencia + impuestos */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E7E1D8]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#E7E1D8]">
            {(
              [
                ['pvpc', 'PVPC hoy'],
                ['20td', '2.0TD'],
                ['fija', 'Fija'],
              ] as Array<[TariffMode, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => onTariffChange({ mode })}
                className={`px-2.5 py-1 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                  tariff.mode === mode
                    ? 'bg-white text-[#1F2937] shadow-sm border border-[#E7E1D8]'
                    : 'text-[#6B7280] hover:text-[#1F2937]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5 text-xs sm:text-sm text-[#6B7280] bg-[#FAF7F2] px-2.5 py-1.5 rounded-xl border border-[#E7E1D8]">
            <Zap className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span className="hidden sm:inline">Potencia:</span>
            <select
              value={tariff.contractedPowerKw}
              onChange={(e) =>
                onTariffChange({ contractedPowerKw: Number(e.target.value) })
              }
              className="bg-transparent font-semibold text-[#1F2937] focus:outline-none cursor-pointer"
              aria-label="Potencia contratada en kilovatios"
            >
              {POWER_OPTIONS.map((kw) => (
                <option key={kw} value={kw}>
                  {formatKw(kw)}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => onTariffChange({ includeTaxes: !tariff.includeTaxes })}
            className={`px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition cursor-pointer ${
              tariff.includeTaxes
                ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#047857]'
                : 'bg-[#FAF7F2] border-[#E7E1D8] text-[#6B7280]'
            }`}
            title={`Incluye Impuesto Eléctrico (${energyReference.taxes.ieePctLabel}) e IVA (${energyReference.taxes.ivaPctLabel})`}
          >
            {tariff.includeTaxes ? '✓ Impuestos incl.' : 'Sin impuestos'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6B7280]">
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E7E1D8] text-[#374151] font-medium tabular-nums"
            title={`Peajes + cargos 2.0TD: P1 ${energyReference.power.p1TotalEurKwYear.toFixed(2)} + P2 ${energyReference.power.p2TotalEurKwYear.toFixed(2)} €/kW·año · ${energyReference.power.source}`}
          >
            Fijo potencia: <strong className="text-[#1F2937]">{formatEur(fixedPower.monthlyEur)}/mes</strong>
          </span>
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#10B981]/30 text-[#065F46] font-medium"
            title={`Actualización diaria automática a las ${energyReference.schedule.hourLabel}: PVPC REE, peajes de potencia 2.0TD e impuestos (${energyReference.taxes.ieePctLabel} IEE + ${energyReference.taxes.ivaPctLabel} IVA)`}
          >
            <Clock className="w-3 h-3 text-[#10B981]" />
            Actualizado <strong className="text-[#047857]">{tariff.pvpcDate}</strong> · Auto 10:00 h
          </span>
        </div>
      </div>

      {tariff.mode === '20td' && (
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E7E1D8] text-xs sm:text-sm">
          <span className="text-[#6B7280] font-medium">Precios 2.0TD (€/kWh):</span>
          <label className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
            <span>Valle</span>
            <input
              type="number"
              step="0.01"
              min="0"
              max="2"
              value={tariff.vallePrice}
              onChange={(e) =>
                onTariffChange({ vallePrice: Math.max(0, Number(e.target.value)) })
              }
              className="w-20 px-2 py-1 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] text-[#1F2937] font-semibold"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
            <span>Llano</span>
            <input
              type="number"
              step="0.01"
              min="0"
              max="2"
              value={tariff.llanoPrice}
              onChange={(e) =>
                onTariffChange({ llanoPrice: Math.max(0, Number(e.target.value)) })
              }
              className="w-20 px-2 py-1 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] text-[#1F2937] font-semibold"
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" />
            <span>Punta</span>
            <input
              type="number"
              step="0.01"
              min="0"
              max="2"
              value={tariff.puntaPrice}
              onChange={(e) =>
                onTariffChange({ puntaPrice: Math.max(0, Number(e.target.value)) })
              }
              className="w-20 px-2 py-1 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] text-[#1F2937] font-semibold"
            />
          </label>
        </div>
      )}

      {tariff.mode === 'fija' && (
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E7E1D8] text-xs sm:text-sm">
          <span className="text-[#6B7280] font-medium">Precio fijo único (€/kWh):</span>
          <input
            type="number"
            step="0.01"
            min="0"
            max="2"
            value={tariff.fixedPrice}
            onChange={(e) =>
              onTariffChange({ fixedPrice: Math.max(0, Number(e.target.value)) })
            }
            className="w-24 px-2 py-1 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] text-[#1F2937] font-semibold"
          />
          <span className="text-[#6B7280] flex items-center gap-1">
            <Info className="w-3.5 h-3.5" />
            Mismo precio las 24 h (sin discriminación horaria).
          </span>
        </div>
      )}
    </div>
  );
};
