import React from 'react';
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  Clock,
  Flame,
  Home,
  Leaf,
  Power,
  TrendingDown,
  Zap,
} from 'lucide-react';
import type { EnergyClass, HouseRoomInstance, HouseSavingTip, HouseSummary } from '../../lib/types';
import energyReference from '../../data/energy-reference.json';
import { calculateFixedPowerTerm } from '../../lib/energy-engine';
import { formatEur, formatKw, formatKwh } from '../../lib/format';

interface ResultsPanelProps {
  billScope: 'house' | 'room';
  onChangeBillScope: (scope: 'house' | 'room') => void;
  roomName: string;
  rooms: HouseRoomInstance[];
  roomMonthlyTotals: Record<string, number>;
  summary: HouseSummary;
  contractedPowerKw: number;
  includeTaxes: boolean;
  onApplyTip: (tip: HouseSavingTip) => void;
  onTurnOffStandby: () => void;
  onSelectRoomForBill: (roomInstanceId: string) => void;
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
  billScope,
  onChangeBillScope,
  roomName,
  rooms,
  roomMonthlyTotals,
  summary,
  contractedPowerKw,
  includeTaxes,
  onApplyTip,
  onTurnOffStandby,
  onSelectRoomForBill,
}) => {
  const sortedRooms = [...rooms].sort(
    (a, b) => (roomMonthlyTotals[b.id] ?? 0) - (roomMonthlyTotals[a.id] ?? 0)
  );
  const standbyYearEur = (summary.standbyCostMonthEur / 30) * 365;
  const totalKwhYear = summary.totalKwhDay * 365;
  const fixedPower = calculateFixedPowerTerm(contractedPowerKw, includeTaxes);

  return (
    <div className="card-warm p-4 sm:p-6 flex flex-col gap-5">
      {/* Cabecera: alcance + nota de eficiencia */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E7E1D8]">
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Alcance de la previsión de gasto"
            className="inline-flex items-center p-1 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8]"
          >
            <button
              type="button"
              onClick={() => onChangeBillScope('house')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                billScope === 'house'
                  ? 'bg-[#1F2937] text-white shadow-xs'
                  : 'text-[#6B7280] hover:text-[#1F2937]'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              Toda la casa ({rooms.length})
            </button>
            <button
              type="button"
              onClick={() => onChangeBillScope('room')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                billScope === 'room'
                  ? 'bg-[#10B981] text-white shadow-xs'
                  : 'text-[#6B7280] hover:text-[#1F2937]'
              }`}
            >
              Solo {roomName}
            </button>
          </div>
          <span className="text-[11px] font-medium text-[#6B7280]">
            IEE ({energyReference.taxes.ieePctLabel}) + IVA ({energyReference.taxes.ivaPctLabel}) · Actualizado {energyReference.date} (auto 10:00 h)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[11px] font-medium text-[#6B7280] flex items-center justify-end gap-1">
              <Leaf className="w-3.5 h-3.5 text-[#10B981]" />
              Índice de eficiencia
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-24 h-2 rounded-full bg-[#E7E1D8] overflow-hidden">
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
              <span className="text-xs font-extrabold text-[#1F2937] tabular-nums">
                {summary.efficiencyScore}/100
              </span>
            </div>
          </div>

          <span
            className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl font-black shadow-sm shrink-0 ${
              LETTER_STYLES[summary.efficiencyLetter]
            }`}
            title={`Nota de eficiencia: ${summary.efficiencyLetter} (${summary.efficiencyScore}/100)`}
          >
            {summary.efficiencyLetter}
          </span>
        </div>
      </div>

      {/* 4 Horizontes temporales: Diario, Semanal, Mensual, Anual */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#FAF7F2] rounded-2xl p-3.5 border border-[#E7E1D8] flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#3B82F6]" />
            Gasto diario
          </span>
          <p className="text-2xl font-extrabold text-[#1F2937] tabular-nums mt-1.5">
            {formatEur(summary.totalCostDayEur)}
          </p>
          <p className="text-xs text-[#6B7280] tabular-nums mt-0.5">
            {formatKwh(summary.totalKwhDay, 1)} / día
          </p>
        </div>

        <div className="bg-[#FAF7F2] rounded-2xl p-3.5 border border-[#E7E1D8] flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-[#8B5CF6]" />
            Gasto semanal
          </span>
          <p className="text-2xl font-extrabold text-[#1F2937] tabular-nums mt-1.5">
            {formatEur(summary.totalCostWeekEur)}
          </p>
          <p className="text-xs text-[#6B7280] tabular-nums mt-0.5">
            {formatKwh(summary.totalKwhWeek, 1)} / semana
          </p>
        </div>

        <div className="bg-[#ECFDF5] rounded-2xl p-3.5 border-2 border-[#10B981]/60 flex flex-col justify-between shadow-xs">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#047857] flex items-center gap-1.5">
            <CalendarRange className="w-3.5 h-3.5 text-[#059669]" />
            Gasto mensual
          </span>
          <p className="text-2xl sm:text-3xl font-black text-[#065F46] tabular-nums mt-1">
            {formatEur(summary.totalCostMonthEur)}
          </p>
          <p className="text-xs font-semibold text-[#047857] tabular-nums mt-0.5">
            {formatKwh(summary.totalKwhMonth, 0)} / mes (30 días)
          </p>
        </div>

        <div className="bg-[#FAF7F2] rounded-2xl p-3.5 border border-[#E7E1D8] flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" />
            Gasto anual
          </span>
          <p className="text-2xl font-extrabold text-[#1F2937] tabular-nums mt-1.5">
            {formatEur(summary.totalCostYearEur, 0)}
          </p>
          <p className="text-xs text-[#6B7280] tabular-nums mt-0.5">
            {formatKwh(totalKwhYear, 0)} / año (365 días)
          </p>
        </div>
      </div>

      {/* Término fijo de potencia contratada (peajes 2.0TD) + factura total estimada */}
      {billScope === 'house' && (
        <div className="rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#374151]">
            <Zap className="w-4 h-4 text-[#F59E0B] shrink-0" />
            <span>
              <strong>Término fijo de potencia ({formatKw(contractedPowerKw)}):</strong>{' '}
              <span className="tabular-nums font-semibold">+{formatEur(fixedPower.monthlyEur)}/mes</span>{' '}
              <span className="text-[#6B7280] tabular-nums">
                ({formatEur(fixedPower.annualEur, 0)}/año · peajes 2.0TD CNMC{' '}
                {includeTaxes ? '+ IEE/IVA' : 'sin impuestos'})
              </span>
            </span>
          </div>
          <div className="text-[#065F46] font-extrabold bg-[#ECFDF5] border border-[#10B981]/35 px-2.5 py-1 rounded-lg tabular-nums">
            Factura total est.: ≈ {formatEur(summary.totalCostMonthEur + fixedPower.monthlyEur)}/mes
          </div>
        </div>
      )}

      {/* Fila inferior: Standby + Desglose estancias | Top 3 cambios de ahorro */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Standby / consumo fantasma */}
          <div className="flex items-center justify-between gap-3 bg-[#FFFBEB]/70 rounded-xl px-3.5 py-3 border border-[#F59E0B]/35">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#92400E] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
                Consumo fantasma (standby)
              </p>
              <p className="text-xs text-[#78350F] tabular-nums mt-0.5">
                <strong>{formatEur(summary.standbyCostMonthEur)}/mes</strong> ·{' '}
                {formatEur(standbyYearEur, 0)}/año
              </p>
            </div>
            {summary.standbyCostMonthEur > 0.1 && (
              <button
                type="button"
                onClick={onTurnOffStandby}
                className="shrink-0 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-white border border-[#F59E0B]/40 hover:border-[#E11D48] hover:text-[#E11D48] text-[#92400E] flex items-center gap-1 transition cursor-pointer"
              >
                <Power className="w-3 h-3" />
                Eliminar standby
              </button>
            )}
          </div>

          {/* Desglose mensual por estancia */}
          {billScope === 'house' && (
            <div className="bg-[#FAF7F2] rounded-xl border border-[#E7E1D8] p-3 flex flex-col gap-1.5">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#6B7280] px-0.5">
                Gasto mensual por estancia (clic para ajustar)
              </p>
              <ul className="space-y-1 max-h-40 overflow-y-auto scrollbar-thin">
                {sortedRooms.map((rInst) => {
                  const rTotal = roomMonthlyTotals[rInst.id] ?? 0;
                  return (
                    <li key={rInst.id}>
                      <button
                        type="button"
                        onClick={() => onSelectRoomForBill(rInst.id)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF5] border border-[#E7E1D8] hover:border-[#10B981]/50 flex items-center justify-between text-xs transition cursor-pointer"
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
        </div>

        {/* Top 3 cambios de ahorro */}
        <div className="lg:col-span-7 flex flex-col gap-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280] flex items-center gap-1.5">
            <TrendingDown className="w-4 h-4 text-[#10B981]" />
            Top 3 cambios de ahorro recomendados
          </h3>

          {summary.topTips.length === 0 ? (
            <p className="text-xs text-[#065F46] bg-[#ECFDF5] border border-[#10B981]/30 rounded-xl p-3">
              ¡Muy optimizado! No hay cambios grandes pendientes para esta selección.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {summary.topTips.map((tip) => (
                <li
                  key={tip.id}
                  className="rounded-xl border border-[#E7E1D8] bg-white p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:border-[#10B981]/60 transition"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#1F2937] leading-snug">
                      {tip.title}
                    </p>
                    <p className="text-[11px] text-[#6B7280] mt-0.5">{tip.detail}</p>
                    <p className="text-xs font-extrabold text-[#059669] tabular-nums mt-0.5">
                      Ahorras ~{formatEur(tip.monthlySavingEur)}/mes (
                      {formatEur(tip.monthlySavingEur * 12, 0)}/año)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyTip(tip)}
                    className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white transition cursor-pointer"
                  >
                    Aplicar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
