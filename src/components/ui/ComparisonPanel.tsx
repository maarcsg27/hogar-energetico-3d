import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRightLeft, Award, Clock } from 'lucide-react';
import { APPLIANCES, APPLIANCE_MAP } from '../../data/appliances';
import pvpcFallback from '../../data/pvpc-fallback.json';
import { calculateApplianceCost, calculateUpgradePayback } from '../../lib/energy-engine';
import type { EnergyClass, TariffConfig, TariffMode, TariffPeriod } from '../../lib/types';
import type { ComparisonOverride } from '../../data/comparisons';
import { formatEur, formatKwh, formatMonthsToYears } from '../../lib/format';

interface ComparisonPanelProps {
  initialAId: string;
  initialBId: string;
  overrideA?: ComparisonOverride;
  overrideB?: ComparisonOverride;
  initialUpgradeCostEur?: number;
}

const ENERGY_CLASSES: EnergyClass[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

export const ComparisonPanel: React.FC<ComparisonPanelProps> = ({
  initialAId,
  initialBId,
  overrideA,
  overrideB,
  initialUpgradeCostEur,
}) => {
  const defAInit = APPLIANCE_MAP[initialAId] ?? APPLIANCES[0];
  const defBInit = APPLIANCE_MAP[initialBId] ?? APPLIANCES[1];

  const [idA, setIdA] = useState(defAInit.id);
  const [idB, setIdB] = useState(defBInit.id);

  const [hoursA, setHoursA] = useState(overrideA?.hoursPerDay ?? defAInit.defaultHoursPerDay);
  const [hoursB, setHoursB] = useState(overrideB?.hoursPerDay ?? defBInit.defaultHoursPerDay);
  const [daysA, setDaysA] = useState(overrideA?.daysPerWeek ?? defAInit.defaultDaysPerWeek);
  const [daysB, setDaysB] = useState(overrideB?.daysPerWeek ?? defBInit.defaultDaysPerWeek);
  const [classA, setClassA] = useState<EnergyClass>(overrideA?.energyClass ?? defAInit.defaultEnergyClass);
  const [classB, setClassB] = useState<EnergyClass>(overrideB?.energyClass ?? defBInit.defaultEnergyClass);
  const [periodA, setPeriodA] = useState<TariffPeriod>(overrideA?.period ?? defAInit.defaultPeriod);
  const [periodB, setPeriodB] = useState<TariffPeriod>(overrideB?.period ?? defBInit.defaultPeriod);
  const [ecoA, setEcoA] = useState(overrideA?.ecoMode ?? false);
  const [ecoB, setEcoB] = useState(overrideB?.ecoMode ?? false);

  const [tariffMode, setTariffMode] = useState<TariffMode>('pvpc');
  const [includeTaxes, setIncludeTaxes] = useState(true);
  const [upgradeCost, setUpgradeCost] = useState(
    initialUpgradeCostEur ?? defBInit.typicalUpgradeCostEur ?? 300
  );

  const defA = APPLIANCE_MAP[idA] ?? defAInit;
  const defB = APPLIANCE_MAP[idB] ?? defBInit;

  const tariff: TariffConfig = useMemo(
    () => ({
      mode: tariffMode,
      fixedPrice: 0.15,
      puntaPrice: 0.24,
      llanoPrice: 0.16,
      vallePrice: 0.10,
      pvpcHourly: pvpcFallback.hourly,
      pvpcDate: pvpcFallback.date,
      contractedPowerKw: 4.6,
      includeTaxes,
    }),
    [tariffMode, includeTaxes]
  );

  const resultA = useMemo(
    () =>
      calculateApplianceCost(
        {
          instanceId: 'comp-a',
          slotId: 's',
          roomId: defA.roomId,
          applianceId: defA.id,
          state: 'on',
          energyClass: classA,
          hoursPerDay: hoursA,
          daysPerWeek: daysA,
          period: periodA,
          ecoMode: ecoA,
        },
        defA,
        tariff
      ),
    [defA, classA, hoursA, daysA, periodA, ecoA, tariff]
  );

  const resultB = useMemo(
    () =>
      calculateApplianceCost(
        {
          instanceId: 'comp-b',
          slotId: 's',
          roomId: defB.roomId,
          applianceId: defB.id,
          state: 'on',
          energyClass: classB,
          hoursPerDay: hoursB,
          daysPerWeek: daysB,
          period: periodB,
          ecoMode: ecoB,
        },
        defB,
        tariff
      ),
    [defB, classB, hoursB, daysB, periodB, ecoB, tariff]
  );

  const aWins = resultA.costMonthEur <= resultB.costMonthEur;
  const expensiveCost = aWins ? resultB.costMonthEur : resultA.costMonthEur;
  const cheapCost = aWins ? resultA.costMonthEur : resultB.costMonthEur;
  const monthlyDiff = expensiveCost - cheapCost;
  const annualDiff = (aWins ? resultB.costYearEur - resultA.costYearEur : resultA.costYearEur - resultB.costYearEur);
  const payback = calculateUpgradePayback(expensiveCost, cheapCost, upgradeCost);

  const labelA = overrideA?.label && idA === initialAId ? overrideA.label : defA.shortName;
  const labelB = overrideB?.label && idB === initialBId ? overrideB.label : defB.shortName;

  const chartData = [
    {
      horizon: '1 año',
      [labelA]: Math.round(resultA.costYearEur),
      [labelB]: Math.round(resultB.costYearEur),
    },
    {
      horizon: '5 años',
      [labelA]: Math.round(resultA.costYearEur * 5),
      [labelB]: Math.round(resultB.costYearEur * 5),
    },
    {
      horizon: '10 años',
      [labelA]: Math.round(resultA.costYearEur * 10),
      [labelB]: Math.round(resultB.costYearEur * 10),
    },
  ];

  const handleSelectA = (newId: string) => {
    const d = APPLIANCE_MAP[newId];
    if (!d) return;
    setIdA(newId);
    setHoursA(d.defaultHoursPerDay);
    setDaysA(d.defaultDaysPerWeek);
    setClassA(d.defaultEnergyClass);
    setPeriodA(d.defaultPeriod);
    setEcoA(false);
  };

  const handleSelectB = (newId: string) => {
    const d = APPLIANCE_MAP[newId];
    if (!d) return;
    setIdB(newId);
    setHoursB(d.defaultHoursPerDay);
    setDaysB(d.defaultDaysPerWeek);
    setClassB(d.defaultEnergyClass);
    setPeriodB(d.defaultPeriod);
    setEcoB(false);
    if (d.typicalUpgradeCostEur) setUpgradeCost(d.typicalUpgradeCostEur);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Barra tarifa común */}
      <div className="card-warm p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <ArrowRightLeft className="w-4 h-4 text-[#10B981]" />
          <span className="font-bold text-[#1F2937]">Tarifa de comparación:</span>
          <div className="flex items-center gap-1 bg-[#FAF7F2] p-0.5 rounded-xl border border-[#E7E1D8]">
            {(
              [
                ['pvpc', 'PVPC'],
                ['20td', '2.0TD'],
                ['fija', 'Fija'],
              ] as Array<[TariffMode, string]>
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setTariffMode(m)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  tariffMode === m ? 'bg-white text-[#1F2937] shadow-sm' : 'text-[#6B7280]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIncludeTaxes(!includeTaxes)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
            includeTaxes
              ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#047857]'
              : 'bg-[#FAF7F2] border-[#E7E1D8] text-[#6B7280]'
          }`}
        >
          {includeTaxes ? '✓ Impuestos incl. (IEE + IVA)' : 'Sin impuestos'}
        </button>
      </div>

      {/* Tarjetas lado a lado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            side: 'A',
            winner: aWins && monthlyDiff > 0.05,
            id: idA,
            onSelect: handleSelectA,
            label: labelA,
            def: defA,
            result: resultA,
            hours: hoursA,
            setHours: setHoursA,
            days: daysA,
            setDays: setDaysA,
            cls: classA,
            setCls: setClassA,
            period: periodA,
            setPeriod: setPeriodA,
            eco: ecoA,
            setEco: setEcoA,
          },
          {
            side: 'B',
            winner: !aWins && monthlyDiff > 0.05,
            id: idB,
            onSelect: handleSelectB,
            label: labelB,
            def: defB,
            result: resultB,
            hours: hoursB,
            setHours: setHoursB,
            days: daysB,
            setDays: setDaysB,
            cls: classB,
            setCls: setClassB,
            period: periodB,
            setPeriod: setPeriodB,
            eco: ecoB,
            setEco: setEcoB,
          },
        ].map((item) => (
          <div
            key={item.side}
            className={`card-warm p-4 sm:p-5 flex flex-col gap-3 ${
              item.winner ? 'border-[#10B981] ring-2 ring-[#10B981]/20' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                Opción {item.side}
              </span>
              {item.winner && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-[11px] font-bold">
                  <Award className="w-3.5 h-3.5" /> Más económico
                </span>
              )}
            </div>

            <select
              value={item.id}
              onChange={(e) => item.onSelect(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E7E1D8] bg-[#FAF7F2] text-sm font-bold text-[#1F2937]"
              aria-label={`Electrodoméstico opción ${item.side}`}
            >
              {APPLIANCES.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name} ({app.watts} W)
                </option>
              ))}
            </select>

            <div className="grid grid-cols-3 gap-2 text-center bg-[#FAF7F2] rounded-xl p-3 border border-[#E7E1D8]">
              <div>
                <p className="text-[10px] text-[#6B7280]">Al mes</p>
                <p className="text-lg font-extrabold text-[#1F2937] tabular-nums">
                  {formatEur(item.result.costMonthEur)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#6B7280]">Al año</p>
                <p className="text-lg font-extrabold text-[#059669] tabular-nums">
                  {formatEur(item.result.costYearEur, 0)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#6B7280]">kWh/año</p>
                <p className="text-sm font-bold text-[#1F2937] tabular-nums mt-1">
                  {formatKwh(item.result.totalKwhDay * 365, 1)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Horas / día: {item.hours} h</span>
                <input
                  type="range"
                  min="0.1"
                  max="24"
                  step="0.1"
                  value={item.hours}
                  onChange={(e) => item.setHours(Number(e.target.value))}
                  className="accent-[#10B981]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Días / semana</span>
                <input
                  type="number"
                  min="1"
                  max="7"
                  value={item.days}
                  onChange={(e) => item.setDays(Math.min(7, Math.max(1, Number(e.target.value))))}
                  className="px-2 py-1 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Etiqueta</span>
                <select
                  value={item.cls}
                  onChange={(e) => item.setCls(e.target.value as EnergyClass)}
                  className="px-2 py-1 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                >
                  {ENERGY_CLASSES.map((c) => (
                    <option key={c} value={c}>
                      Clase {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Franja</span>
                <select
                  value={item.period}
                  onChange={(e) => item.setPeriod(e.target.value as TariffPeriod)}
                  className="px-2 py-1 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                >
                  <option value="auto">Auto</option>
                  <option value="valle">Valle</option>
                  <option value="llano">Llano</option>
                  <option value="punta">Punta</option>
                </select>
              </label>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#1F2937] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={item.eco}
                onChange={(e) => item.setEco(e.target.checked)}
                className="accent-[#10B981] w-4 h-4"
              />
              Activar Modo Eco (-{Math.round(item.def.ecoSavingsPct * 100)} %)
            </label>
          </div>
        ))}
      </div>

      {/* Resultado del duelo + amortización */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 card-warm p-5 bg-[#ECFDF5]/70 border-[#10B981]/40 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
              Resumen del duelo
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#065F46] mt-1 tabular-nums">
              {formatEur(annualDiff, 0)}
              <span className="text-sm font-medium"> / año de ahorro</span>
            </p>
            <p className="text-sm text-[#047857] mt-1">
              {monthlyDiff > 0.05 ? (
                <>
                  Elegir <strong>{aWins ? labelA : labelB}</strong> te ahorra{' '}
                  <strong>{formatEur(monthlyDiff)}/mes</strong> frente a {aWins ? labelB : labelA}.
                </>
              ) : (
                <>Empate técnico con esta configuración de horas y franja.</>
              )}
            </p>
          </div>

          <div className="bg-white/90 rounded-xl p-3.5 border border-[#10B981]/30 space-y-2 text-xs">
            <label className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#1F2937]">Inversión del cambio (€)</span>
              <input
                type="number"
                min="0"
                step="10"
                value={upgradeCost}
                onChange={(e) => setUpgradeCost(Math.max(0, Number(e.target.value)))}
                className="w-24 px-2 py-1 rounded-lg border border-[#E7E1D8] text-right font-bold text-[#1F2937]"
              />
            </label>
            <div className="flex items-center justify-between pt-1.5 border-t border-[#E7E1D8]">
              <span className="flex items-center gap-1 text-[#6B7280]">
                <Clock className="w-3.5 h-3.5 text-[#10B981]" />
                Amortización aprox.
              </span>
              <span className="font-extrabold text-[#065F46]">
                {payback ? formatMonthsToYears(payback.months) : 'No se amortiza solo por luz'}
              </span>
            </div>
            {payback && (
              <div className="flex items-center justify-between text-[#047857]">
                <span>Balance neto a 10 años</span>
                <span className="font-bold">{formatEur(payback.saving10YearsEur, 0)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 card-warm p-5">
          <h3 className="text-sm font-extrabold text-[#1F2937] mb-3">
            Coste acumulado estimado (€) a 1, 5 y 10 años
          </h3>
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E1D8" />
                <XAxis dataKey="horizon" tick={{ fontSize: 12, fill: '#374151' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} />
                <Tooltip formatter={(val: number) => formatEur(val, 0)} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey={labelA} fill="#F59E0B" radius={[6, 6, 0, 0]} />
                <Bar dataKey={labelB} fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
