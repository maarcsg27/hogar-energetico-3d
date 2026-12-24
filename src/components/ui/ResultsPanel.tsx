import React from 'react';
import { AlertTriangle, Flame, LayoutGrid, Leaf, Power, TrendingDown, Zap } from 'lucide-react';
import type { EnergyClass, HouseRoomInstance, HouseSavingTip, HouseSummary } from '../../lib/types';
import type { SceneScope } from '../../store/houseStore';
import { formatEur, formatKw, formatKwh } from '../../lib/format';

interface ResultsPanelProps {
  sceneScope: SceneScope;
  roomName: string;
  rooms: HouseRoomInstance[];
  roomMonthlyTotals: Record<string, number>;
  houseTotalMonthEur: number;
  summary: HouseSummary;
  contractedPowerKw: number;
  onApplyTip: (tip: HouseSavingTip) => void;
  onTurnOffStandby: () => void;
  onEnterRoom: (roomInstanceId: string) => void;
  onExitToOverview: () => void;
}

const LETTER_STYLES: Record<EnergyClass, string> = {
  A: 'bg-[#10B981] text-white',
  B: 'bg-[#34D399] text-white',
  C: 'bg-[#84CC16] text-white',
  D: 'bg-[#F59E0B] text-white',
  E: 'bg-[#F97316] text-white',
  F: 'bg-[#EF4444] text-white',
  G: 'bg-[#BE123C] text-white',
};

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  sceneScope,
  roomName,
  rooms,
  roomMonthlyTotals,
  houseTotalMonthEur,
  summary,
  contractedPowerKw,
  onApplyTip,
  onTurnOffStandby,
  onEnterRoom,
  onExitToOverview,
}) => {
  const powerPct = Math.min(100, (summary.peakSimultaneousKw / Math.max(0.5, contractedPowerKw)) * 100);
  const sortedRooms = [...rooms].sort(
    (a, b) => (roomMonthlyTotals[b.id] ?? 0) - (roomMonthlyTotals[a.id] ?? 0)
  );

  return (
    <aside className="card-warm p-4 sm:p-5 flex flex-col gap-3.5 h-full">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] truncate">
            {sceneScope === 'overview'
              ? `Casa completa · ${rooms.length} estancias`
              : `Estancia · ${roomName}`}
          </p>
          <p className="text-3xl font-extrabold text-[#1F2937] mt-0.5 tabular-nums">
            {formatEur(summary.totalCostMonthEur)}
            <span className="text-sm font-medium text-[#6B7280]"> / mes</span>
          </p>
          {sceneScope === 'room' && (
            <button
              type="button"
              onClick={onExitToOverview}
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669] bg-[#ECFDF5] px-2 py-0.5 rounded-full hover:bg-[#D1FAE5] transition cursor-pointer"
            >
              <LayoutGrid className="w-3 h-3" />
              Total casa: {formatEur(houseTotalMonthEur)}/mes
            </button>
          )}
        </div>

        <div className="flex flex-col items-end shrink-0">
          <span className="text-[11px] font-medium text-[#6B7280]">
            {sceneScope === 'overview' ? 'Nota casa' : 'Nota'}
          </span>
          <span
            className={`mt-0.5 w-11 h-11 rounded-xl flex items-center justify-center text-2xl font-black shadow-sm ${
              LETTER_STYLES[summary.efficiencyLetter]
            }`}
            title={`Puntuación de eficiencia: ${summary.efficiencyScore}/100`}
          >
            {summary.efficiencyLetter}
          </span>
        </div>
      </div>

      {/* Desglose día / año / kWh */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[#FAF7F2] rounded-xl p-2 border border-[#E7E1D8]">
          <p className="text-[10px] text-[#6B7280]">Al día</p>
          <p className="text-xs sm:text-sm font-bold text-[#1F2937] tabular-nums">
            {formatEur(summary.totalCostDayEur)}
          </p>
        </div>
        <div className="bg-[#FAF7F2] rounded-xl p-2 border border-[#E7E1D8]">
          <p className="text-[10px] text-[#6B7280]">Al año</p>
          <p className="text-xs sm:text-sm font-bold text-[#1F2937] tabular-nums">
            {formatEur(summary.totalCostYearEur, 0)}
          </p>
        </div>
        <div className="bg-[#FAF7F2] rounded-xl p-2 border border-[#E7E1D8]">
          <p className="text-[10px] text-[#6B7280]">Consumo</p>
          <p className="text-xs sm:text-sm font-bold text-[#1F2937] tabular-nums">
            {formatKwh(summary.totalKwhMonth, 0)}
          </p>
        </div>
      </div>

      {/* Desglose clicable por estancia cuando estamos en Casa completa */}
      {sceneScope === 'overview' && (
        <div className="bg-[#FAF7F2] rounded-xl border border-[#E7E1D8] p-2.5 flex flex-col gap-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] px-1">
            Gasto por estancia (clic para entrar)
          </p>
          <ul className="space-y-1 max-h-36 overflow-y-auto scrollbar-thin">
            {sortedRooms.map((rInst) => {
              const rTotal = roomMonthlyTotals[rInst.id] ?? 0;
              return (
                <li key={rInst.id}>
                  <button
                    type="button"
                    onClick={() => onEnterRoom(rInst.id)}
                    className="w-full px-2 py-1 rounded-lg bg-white hover:bg-[#ECFDF5] border border-[#E7E1D8] hover:border-[#10B981]/50 flex items-center justify-between text-xs transition cursor-pointer"
                  >
                    <span className="font-semibold text-[#1F2937] truncate">{rInst.name}</span>
                    <span className="font-bold text-[#059669] tabular-nums shrink-0 ml-2">
                      {formatEur(rTotal)}/mes
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Barra puntuación energética */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-[#6B7280] flex items-center gap-1">
            <Leaf className="w-3.5 h-3.5 text-[#10B981]" />
            Índice de eficiencia
          </span>
          <span className="font-bold text-[#1F2937]">{summary.efficiencyScore} / 100</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#E7E1D8] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${summary.efficiencyScore}%`,
              backgroundColor:
                summary.efficiencyScore >= 75
                  ? '#10B981'
                  : summary.efficiencyScore >= 50
                  ? '#F59E0B'
                  : '#F43F5E',
            }}
          />
        </div>
      </div>

      {/* Potencia simultánea / ICP */}
      <div
        className={`rounded-xl p-2.5 border text-xs ${
          summary.icpWarning
            ? 'bg-[#FFF1F2] border-[#F43F5E]/50 text-[#9F1239]'
            : 'bg-[#FAF7F2] border-[#E7E1D8] text-[#1F2937]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-semibold flex items-center gap-1">
            {summary.icpWarning ? (
              <AlertTriangle className="w-3.5 h-3.5 text-[#F43F5E]" />
            ) : (
              <Zap className="w-3.5 h-3.5 text-[#F59E0B]" />
            )}
            Potencia simultánea
          </span>
          <span className="font-bold tabular-nums">
            {formatKw(summary.peakSimultaneousKw)} / {formatKw(contractedPowerKw)}
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-white/80 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${powerPct}%`,
              backgroundColor: summary.icpWarning ? '#F43F5E' : '#38BDF8',
            }}
          />
        </div>
      </div>

      {/* Standby / consumo fantasma */}
      <div className="flex items-center justify-between gap-2 bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#E7E1D8]">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#1F2937] flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-[#F43F5E]" />
            Standby
          </p>
          <p className="text-[11px] text-[#6B7280] tabular-nums">
            {formatEur(summary.standbyCostMonthEur)} / mes invisible
          </p>
        </div>
        {summary.standbyCostMonthEur > 0.1 && (
          <button
            type="button"
            onClick={onTurnOffStandby}
            className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-[#E7E1D8] hover:border-[#F43F5E] hover:text-[#F43F5E] text-[#1F2937] flex items-center gap-1 transition cursor-pointer"
          >
            <Power className="w-3 h-3" />
            Apagar
          </button>
        )}
      </div>

      {/* Top 3 cambios de ahorro */}
      <div className="flex-1 flex flex-col gap-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] flex items-center gap-1.5">
          <TrendingDown className="w-3.5 h-3.5 text-[#10B981]" />
          Top 3 cambios de ahorro
        </h3>

        {summary.topTips.length === 0 ? (
          <p className="text-xs text-[#6B7280] bg-[#ECFDF5] border border-[#10B981]/30 rounded-xl p-2.5">
            ¡Muy optimizado! No hay cambios grandes pendientes.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {summary.topTips.map((tip) => (
              <li
                key={tip.id}
                className="rounded-xl border border-[#E7E1D8] bg-white p-2 flex items-center justify-between gap-2 hover:border-[#10B981]/50 transition"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#1F2937] leading-snug truncate">
                    {tip.title}
                  </p>
                  <p className="text-[10px] font-bold text-[#059669] tabular-nums">
                    Ahorras ~{formatEur(tip.monthlySavingEur)}/mes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyTip(tip)}
                  className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white transition cursor-pointer"
                >
                  Aplicar
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
};
