import React from 'react';
import { Home, Info, Zap } from 'lucide-react';
import type { TariffConfig, TariffMode } from '../../lib/types';
import type { ActivePhase1Room } from '../../store/houseStore';
import { formatKw } from '../../lib/format';

interface TariffBarProps {
  activeRoomId: ActivePhase1Room;
  tariff: TariffConfig;
  onRoomChange: (roomId: ActivePhase1Room) => void;
  onTariffChange: (patch: Partial<TariffConfig>) => void;
}

const POWER_OPTIONS = [3.45, 4.6, 5.75, 6.9];

export const TariffBar: React.FC<TariffBarProps> = ({
  activeRoomId,
  tariff,
  onRoomChange,
  onTariffChange,
}) => {
  return (
    <div className="card-warm p-3 sm:p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Selector de estancia */}
        <div className="flex items-center gap-1.5 bg-[#FAF7F2] p-1 rounded-xl border border-[#E7E1D8]">
          <button
            type="button"
            onClick={() => onRoomChange('cocina')}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeRoomId === 'cocina'
                ? 'bg-[#10B981] text-white shadow-sm'
                : 'text-[#1F2937] hover:bg-white'
            }`}
          >
            <Home className="w-4 h-4" />
            Cocina
          </button>
          <button
            type="button"
            onClick={() => onRoomChange('salon')}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              activeRoomId === 'salon'
                ? 'bg-[#10B981] text-white shadow-sm'
                : 'text-[#1F2937] hover:bg-white'
            }`}
          >
            <Home className="w-4 h-4" />
            Salón
          </button>
        </div>

        {/* Selector de tarifa */}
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

          {/* Potencia contratada */}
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

          {/* Toggle impuestos */}
          <button
            type="button"
            onClick={() => onTariffChange({ includeTaxes: !tariff.includeTaxes })}
            className={`px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition cursor-pointer ${
              tariff.includeTaxes
                ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#047857]'
                : 'bg-[#FAF7F2] border-[#E7E1D8] text-[#6B7280]'
            }`}
            title="Incluye Impuesto Eléctrico (5,1127%) e IVA (21%)"
          >
            {tariff.includeTaxes ? '✓ Impuestos incl.' : 'Sin impuestos'}
          </button>
        </div>
      </div>

      {/* Controles editables según modo */}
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

      {tariff.mode === 'pvpc' && (
        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#E7E1D8] text-xs text-[#6B7280]">
          <span>
            Curva PVPC cargada: <strong className="text-[#1F2937]">{tariff.pvpcDate}</strong> ·
            Valores orientativos antes de peajes variables.
          </span>
        </div>
      )}
    </div>
  );
};
