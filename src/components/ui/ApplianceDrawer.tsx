import React from 'react';
import { ArrowRightLeft, Leaf, Trash2, Zap } from 'lucide-react';
import type {
  ApplianceCostResult,
  ApplianceDef,
  ApplianceState,
  EnergyClass,
  PlacedAppliance,
  TariffConfig,
  TariffPeriod,
} from '../../lib/types';
import { calculateApplianceCost, calculateUpgradePayback } from '../../lib/energy-engine';
import { formatEur, formatHours, formatMonthsToYears, formatPercent, formatWatts } from '../../lib/format';

interface ApplianceDrawerProps {
  placed: PlacedAppliance | null;
  def: ApplianceDef | null;
  cost: ApplianceCostResult | null;
  alternativeDef: ApplianceDef | null;
  tariff: TariffConfig;
  onUpdate: (patch: Partial<PlacedAppliance>) => void;
  onReplace: (newApplianceId: string) => void;
  onRemove: () => void;
}

const ENERGY_CLASSES: EnergyClass[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const CLASS_COLORS: Record<EnergyClass, string> = {
  A: '#10B981',
  B: '#34D399',
  C: '#84CC16',
  D: '#F59E0B',
  E: '#F97316',
  F: '#EF4444',
  G: '#BE123C',
};

export const ApplianceDrawer: React.FC<ApplianceDrawerProps> = ({
  placed,
  def,
  cost,
  alternativeDef,
  tariff,
  onUpdate,
  onReplace,
  onRemove,
}) => {
  if (!placed || !def || !cost) {
    return (
      <div className="card-warm p-5 flex flex-col items-center justify-center text-center min-h-[220px]">
        <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] flex items-center justify-center text-[#10B981] mb-3">
          <Zap className="w-5 h-5" />
        </div>
        <h3 className="text-base font-bold text-[#1F2937]">
          Selecciona un electrodoméstico
        </h3>
        <p className="text-sm text-[#6B7280] max-w-sm mt-1">
          Haz clic en cualquier aparato del diorama 3D o de la barra inferior para ajustar sus
          horas, etiqueta energética, franja 2.0TD o compararlo con una alternativa más eficiente.
        </p>
      </div>
    );
  }

  const effectiveBillState = placed.billState ?? placed.state;
  const ecoPreviewCost = calculateApplianceCost(
    { ...placed, state: effectiveBillState, ecoMode: true },
    def,
    tariff
  );
  const ecoSavingMonth = Math.max(0, cost.costMonthEur - ecoPreviewCost.costMonthEur);

  let altComparison: {
    altCostMonth: number;
    paybackMonths: number | null;
    monthlySaving: number;
  } | null = null;

  if (alternativeDef) {
    const altPlaced: PlacedAppliance = {
      ...placed,
      state: effectiveBillState,
      applianceId: alternativeDef.id,
      energyClass: alternativeDef.defaultEnergyClass,
      hoursPerDay:
        def.id === 'horno-elec' && alternativeDef.id === 'freidora-aire'
          ? Math.max(0.25, placed.hoursPerDay * 0.65)
          : placed.hoursPerDay,
      ecoMode: false,
      customWatts: undefined,
    };
    const altResult = calculateApplianceCost(altPlaced, alternativeDef, tariff);
    const payback = calculateUpgradePayback(
      cost.costMonthEur,
      altResult.costMonthEur,
      alternativeDef.typicalUpgradeCostEur ?? 0
    );
    altComparison = {
      altCostMonth: altResult.costMonthEur,
      paybackMonths: payback?.months ?? null,
      monthlySaving: cost.costMonthEur - altResult.costMonthEur,
    };
  }

  return (
    <div className="card-warm p-4 sm:p-5 flex flex-col gap-4">
      {/* Cabecera */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#E7E1D8]">
        <div>
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#059669] bg-[#ECFDF5] px-2 py-0.5 rounded-full">
            Editando aparato
          </span>
          <h3 className="text-lg font-extrabold text-[#1F2937] mt-1">{def.name}</h3>
          <p className="text-xs text-[#6B7280] max-w-md mt-0.5">{def.summary}</p>
        </div>

        <div className="text-right">
          <p className="text-2xl font-extrabold text-[#1F2937] tabular-nums">
            {formatEur(cost.costMonthEur)}
            <span className="text-xs font-medium text-[#6B7280]"> / mes</span>
          </p>
          <p className="text-xs text-[#6B7280] tabular-nums">
            {formatEur(cost.costDayEur)}/día · {formatEur(cost.costWeekEur)}/sem ·{' '}
            {formatEur(cost.costYearEur, 0)}/año
          </p>
          <p className="text-[11px] text-[#6B7280] tabular-nums mt-0.5">
            Potencia efectiva: <strong className="text-[#1F2937]">{formatWatts(cost.effectiveWatts)}</strong>
          </p>
        </div>
      </div>

      {/* Estado Encendido / Standby / Apagado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-3">
          <div>
            <span className="text-xs font-semibold text-[#6B7280] block mb-1.5">
              Uso en tu simulación de gasto (factura)
            </span>
            <div className="grid grid-cols-3 gap-1.5 bg-[#FAF7F2] p-1 rounded-xl border border-[#E7E1D8]">
              {(
                [
                  ['on', 'Activo en rutina'],
                  ['standby', 'Solo standby'],
                  ['off', 'Sin uso'],
                ] as Array<[ApplianceState, string]>
              ).map(([stateVal, label]) => (
                <button
                  key={stateVal}
                  type="button"
                  onClick={() => onUpdate({ billState: stateVal })}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                    effectiveBillState === stateVal
                      ? stateVal === 'on'
                        ? 'bg-[#10B981] text-white'
                        : stateVal === 'standby'
                        ? 'bg-[#F59E0B] text-white'
                        : 'bg-[#6B7280] text-white'
                      : 'text-[#6B7280] hover:text-[#1F2937]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Etiqueta energética A-G */}
          <div>
            <span className="text-xs font-semibold text-[#6B7280] block mb-1.5">
              Etiqueta energética
            </span>
            <div className="flex items-center gap-1">
              {ENERGY_CLASSES.map((cls) => {
                const active = placed.energyClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => onUpdate({ energyClass: cls })}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      active ? 'text-white ring-2 ring-[#1F2937] ring-offset-1' : 'text-white/90 opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: CLASS_COLORS[cls] }}
                    aria-label={`Clase energética ${cls}`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Franja 2.0TD */}
          <div>
            <span className="text-xs font-semibold text-[#6B7280] block mb-1.5">
              Franja horaria preferida
            </span>
            <div className="grid grid-cols-4 gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#E7E1D8]">
              {(
                [
                  ['auto', 'Auto'],
                  ['valle', 'Valle'],
                  ['llano', 'Llano'],
                  ['punta', 'Punta'],
                ] as Array<[TariffPeriod, string]>
              ).map(([pVal, label]) => (
                <button
                  key={pVal}
                  type="button"
                  onClick={() => onUpdate({ period: pVal })}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    placed.period === pVal
                      ? pVal === 'valle'
                        ? 'bg-[#38BDF8] text-white'
                        : pVal === 'llano'
                        ? 'bg-[#F59E0B] text-white'
                        : pVal === 'punta'
                        ? 'bg-[#F43F5E] text-white'
                        : 'bg-[#1F2937] text-white'
                      : 'text-[#6B7280] hover:text-[#1F2937]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {/* Slider horas al día */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-[#6B7280]">Uso diario</span>
              <span className="font-bold text-[#1F2937] tabular-nums">
                {formatHours(placed.hoursPerDay)} / día
              </span>
            </div>
            <input
              type="range"
              min="0.25"
              max="24"
              step="0.25"
              value={placed.hoursPerDay}
              onChange={(e) => onUpdate({ hoursPerDay: Number(e.target.value) })}
              className="w-full accent-[#10B981] cursor-pointer"
              aria-label="Horas de uso diario"
            />
          </div>

          {/* Días a la semana */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#6B7280]">Días / semana</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onUpdate({ daysPerWeek: d })}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${
                    placed.daysPerWeek === d
                      ? 'bg-[#1F2937] text-white'
                      : 'bg-[#FAF7F2] border border-[#E7E1D8] text-[#6B7280] hover:text-[#1F2937]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Potencia personalizada */}
          <label className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#6B7280]">Potencia nominal (W)</span>
            <input
              type="number"
              min="5"
              max="10000"
              placeholder={String(def.watts)}
              value={placed.customWatts ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                onUpdate({
                  customWatts: raw === '' ? undefined : Math.max(5, Number(raw)),
                });
              }}
              className="w-24 px-2 py-1 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] text-right font-semibold text-[#1F2937]"
            />
          </label>

          {/* Toggle Modo Eco */}
          <button
            type="button"
            onClick={() => onUpdate({ ecoMode: !placed.ecoMode })}
            className={`w-full rounded-xl p-2.5 border text-left flex items-start gap-2.5 transition cursor-pointer ${
              placed.ecoMode
                ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                : 'bg-[#FAF7F2] border-[#E7E1D8] hover:border-[#10B981]/50 text-[#1F2937]'
            }`}
          >
            <Leaf
              className={`w-4 h-4 mt-0.5 shrink-0 ${
                placed.ecoMode ? 'text-[#10B981]' : 'text-[#6B7280]'
              }`}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">
                  Modo Eco {placed.ecoMode ? 'activado' : `(-${formatPercent(def.ecoSavingsPct)})`}
                </span>
                {!placed.ecoMode && ecoSavingMonth > 0.05 && (
                  <span className="text-[11px] font-bold text-[#059669]">
                    -{formatEur(ecoSavingMonth)}/mes
                  </span>
                )}
              </div>
              {def.ecoLabel && (
                <p className="text-[11px] text-[#6B7280] leading-snug mt-0.5">
                  {def.ecoLabel}
                </p>
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Alternativa eficiente */}
      {alternativeDef && altComparison && (
        <div className="rounded-xl border border-[#10B981]/40 bg-[#ECFDF5]/60 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#065F46] flex items-center gap-1.5">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Alternativa recomendada: {alternativeDef.name}
            </p>
            <p className="text-xs text-[#047857] mt-0.5">
              {altComparison.monthlySaving > 0 ? (
                <>
                  Ahorrarías <strong>{formatEur(altComparison.monthlySaving)}/mes</strong> ({formatEur(altComparison.altCostMonth)}/mes frente a {formatEur(cost.costMonthEur)}/mes)
                  {altComparison.paybackMonths
                    ? ` · Amortización aprox.: ${formatMonthsToYears(altComparison.paybackMonths)}`
                    : ''}
                  .
                </>
              ) : (
                <>Compara el rendimiento real directamente en tu estancia.</>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onReplace(alternativeDef.id)}
            className="shrink-0 text-xs font-semibold px-3 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white transition cursor-pointer"
          >
            Sustituir en la estancia
          </button>
        </div>
      )}

      {/* Acción eliminar */}
      <div className="flex items-center justify-between pt-2 border-t border-[#E7E1D8]">
        <a
          href={`/electrodomesticos/${def.slug}`}
          className="text-xs font-semibold text-[#059669] hover:underline"
        >
          Ver tabla completa de consumo y guía →
        </a>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs font-semibold text-[#F43F5E] hover:bg-[#FFF1F2] px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Quitar aparato
        </button>
      </div>
    </div>
  );
};
