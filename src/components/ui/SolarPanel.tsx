import React, { useCallback, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Box,
  Flame,
  Leaf,
  Map,
  Printer,
  Sun,
  Thermometer,
} from 'lucide-react';
import { PROVINCES, getProvinceBySlug } from '../../data/provinces';
import {
  calculateSolar,
  getDefaultSolarInput,
} from '../../lib/solar-engine';
import {
  calculateAerotermia,
  getDefaultAerotermiaInput,
} from '../../lib/aerotermia-engine';
import type {
  CurrentHeatingType,
  EmitterType,
  InsulationLevel,
} from '../../lib/types';
import { formatEur, formatKwh } from '../../lib/format';
import { RoofSolarScene } from '../scene3d/RoofSolarScene';

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

interface SolarPanelProps {
  initialProvinceSlug?: string;
  initialTab?: 'solar' | 'aerotermia' | 'combo';
}

export const SolarPanel: React.FC<SolarPanelProps> = ({
  initialProvinceSlug = 'madrid',
  initialTab = 'solar',
}) => {
  const defaultProv = getProvinceBySlug(initialProvinceSlug) ?? PROVINCES[0];
  const [provinceSlug, setProvinceSlug] = useState(defaultProv.slug);
  const [tab, setTab] = useState<'solar' | 'aerotermia' | 'combo'>(initialTab);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [sunHour, setSunHour] = useState(13);

  const province = getProvinceBySlug(provinceSlug) ?? defaultProv;

  // Estado solar
  const [solarInput, setSolarInput] = useState(() => getDefaultSolarInput(province));
  // Estado aerotermia
  const [aeroInput, setAeroInput] = useState(() => getDefaultAerotermiaInput(province));

  const handleProvinceChange = (slug: string) => {
    const next = getProvinceBySlug(slug);
    if (!next) return;
    setProvinceSlug(slug);
    setSolarInput((prev) => ({
      ...prev,
      provinceSlug: slug,
      ibiBonusPct: next.defaultIbiBonusPct,
    }));
    setAeroInput((prev) => ({
      ...prev,
      provinceSlug: slug,
    }));
  };

  const solarResult = useMemo(
    () => calculateSolar(solarInput, province),
    [solarInput, province]
  );

  const effectiveAeroInput = useMemo(
    () => ({
      ...aeroInput,
      combineWithSolarKwp:
        tab === 'combo' || tab === 'aerotermia'
          ? tab === 'combo'
            ? solarResult.peakPowerKwp
            : aeroInput.combineWithSolarKwp
          : 0,
    }),
    [aeroInput, tab, solarResult.peakPowerKwp]
  );

  const aeroResult = useMemo(
    () => calculateAerotermia(effectiveAeroInput, province),
    [effectiveAeroInput, province]
  );

  const monthlyData = useMemo(
    () =>
      MONTHS.map((label, i) => ({
        month: label,
        kwh: Math.round(solarResult.monthlyProductionKwh[i] ?? 0),
      })),
    [solarResult.monthlyProductionKwh]
  );

  const aeroChartData = useMemo(
    () => [
      {
        name: 'Sistema actual',
        coste: Math.round(aeroResult.currentSystemAnnualCostEur),
      },
      {
        name: 'Aerotermia',
        coste: Math.round(aeroResult.aerotermiaAnnualCostEur),
      },
      ...(aeroResult.solarOffsetEur > 0
        ? [
            {
              name: 'Aero. + Solar',
              coste: Math.round(
                Math.max(0, aeroResult.aerotermiaAnnualCostEur - aeroResult.solarOffsetEur)
              ),
            },
          ]
        : []),
    ],
    [aeroResult]
  );

  const handleAutoFallback = useCallback(() => setViewMode('2d'), []);

  const avatarMessage =
    tab === 'aerotermia'
      ? `En ${province.name} (zona CTE ${province.climateZone}), con ${aeroInput.areaM2} m² logras un SCOP de ${aeroResult.scop.toFixed(2).replace('.', ',')} y ahorras ${formatEur(Math.max(0, aeroResult.annualSavingsEur), 0)}/año.`
      : tab === 'combo'
      ? `Sinergia en ${province.name}: tus ${solarInput.panelCount} placas (${solarResult.peakPowerKwp.toFixed(1).replace('.', ',')} kWp) y la aerotermia suman ${formatEur(Math.max(0, solarResult.annualSavingsEur + aeroResult.combinedAnnualSavingsEur), 0)}/año de ahorro orientativo.`
      : `¡Sol de ${province.name}! ${solarInput.panelCount} placas generan ~${formatKwh(solarResult.annualProductionKwh, 1)}/año y se amortizan en ~${solarResult.paybackYears.toFixed(1).replace('.', ',')} años.`;

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Barra superior: provincia + modo + imprimir */}
      <div className="card-warm p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1F2937] bg-[#FAF7F2] px-3 py-1.5 rounded-xl border border-[#E7E1D8]">
            <Sun className="w-4 h-4 text-[#F59E0B]" />
            <select
              value={provinceSlug}
              onChange={(e) => handleProvinceChange(e.target.value)}
              className="bg-transparent font-bold focus:outline-none cursor-pointer"
              aria-label="Seleccionar provincia española"
            >
              {PROVINCES.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} ({p.annualKwhPerKwp} kWh/kWp · CTE {p.climateZone})
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#E7E1D8]">
            {(
              [
                ['solar', 'Placas solares'],
                ['aerotermia', 'Aerotermia'],
                ['combo', 'Solar + Aero'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  tab === id
                    ? 'bg-[#10B981] text-white shadow-sm'
                    : 'text-[#6B7280] hover:text-[#1F2937]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#E7E1D8] hover:border-[#10B981] text-xs sm:text-sm font-semibold text-[#1F2937] flex items-center gap-1.5 transition cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[#10B981]" />
          Imprimir informe
        </button>
      </div>

      {/* Escena exterior 3D + KPIs en vivo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 card-warm overflow-hidden relative min-h-[420px] sm:min-h-[480px] h-[440px] sm:h-[500px] bg-[#E0F2FE] no-print">
          <RoofSolarScene
            panelCount={solarInput.panelCount}
            tiltDeg={solarInput.tiltDeg}
            azimuthDeg={solarInput.azimuthDeg}
            sunHour={sunHour}
            hasPhysicalBattery={solarInput.storageMode === 'physical_battery'}
            aerotermiaEnabled={tab === 'aerotermia' || tab === 'combo'}
            viewMode={viewMode}
            provinceName={province.name}
            onAutoFallback={handleAutoFallback}
          />

          <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
              className="pointer-events-auto px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white border border-[#E7E1D8] shadow-sm text-xs font-semibold text-[#1F2937] flex items-center gap-1.5 cursor-pointer"
            >
              {viewMode === '3d' ? (
                <>
                  <Map className="w-3.5 h-3.5 text-[#3B82F6]" />
                  Plano superior 2D
                </>
              ) : (
                <>
                  <Box className="w-3.5 h-3.5 text-[#10B981]" />
                  Vista 3D
                </>
              )}
            </button>

            <label className="pointer-events-auto bg-white/92 backdrop-blur-sm border border-[#E7E1D8] rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs font-semibold text-[#1F2937] shadow-sm">
              <Sun className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>{sunHour}:00 h</span>
              <input
                type="range"
                min="7"
                max="20"
                step="1"
                value={sunHour}
                onChange={(e) => setSunHour(Number(e.target.value))}
                className="w-20 accent-[#F59E0B] cursor-pointer"
                aria-label="Hora solar"
              />
            </label>
          </div>

          <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
            <div className="max-w-md bg-white/95 backdrop-blur-sm border border-[#E7E1D8] rounded-2xl shadow-md px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#1F2937]">
              {avatarMessage}
            </div>
          </div>
        </div>

        {/* Panel lateral KPIs */}
        <aside className="lg:col-span-4 card-warm p-4 sm:p-5 flex flex-col gap-3.5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              {province.name} · {province.community}
            </p>
            <p className="text-xs text-[#059669] font-semibold mt-0.5">
              Zona climática CTE: {province.climateZone} · {province.annualKwhPerKwp} kWh/kWp·año
            </p>
          </div>

          {(tab === 'solar' || tab === 'combo') && (
            <div className="space-y-2.5 pb-3 border-b border-[#E7E1D8]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1F2937] flex items-center gap-1">
                  <Sun className="w-4 h-4 text-[#F59E0B]" />
                  Fotovoltaica ({solarResult.peakPowerKwp.toFixed(1).replace('.', ',')} kWp)
                </span>
                <span className="text-lg font-extrabold text-[#059669] tabular-nums">
                  {formatEur(solarResult.annualSavingsEur, 0)}/año
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#E7E1D8]">
                  <p className="text-[#6B7280]">Producción</p>
                  <p className="font-bold text-[#1F2937] tabular-nums">
                    {formatKwh(solarResult.annualProductionKwh, 0)}/año
                  </p>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#E7E1D8]">
                  <p className="text-[#6B7280]">Amortización</p>
                  <p className="font-bold text-[#059669] tabular-nums">
                    {solarResult.paybackYears.toFixed(1).replace('.', ',')} años
                  </p>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#E7E1D8]">
                  <p className="text-[#6B7280]">Inversión est.</p>
                  <p className="font-bold text-[#1F2937] tabular-nums">
                    {formatEur(solarResult.estimatedCostMidEur, 0)}
                  </p>
                  <p className="text-[10px] text-[#6B7280]">
                    {formatEur(solarResult.estimatedCostLowEur, 0)} – {formatEur(solarResult.estimatedCostHighEur, 0)}
                  </p>
                </div>
                <div className="bg-[#ECFDF5] rounded-xl p-2.5 border border-[#10B981]/30">
                  <p className="text-[#065F46]">Coste neto</p>
                  <p className="font-bold text-[#065F46] tabular-nums">
                    {formatEur(solarResult.netCostMidEur, 0)}
                  </p>
                  <p className="text-[10px] text-[#047857]">
                    IBI+IRPF: -{formatEur(solarResult.ibiTotalBonusEur + solarResult.irpfDeductionEur, 0)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#6B7280]">
                <span className="flex items-center gap-1">
                  <Leaf className="w-3.5 h-3.5 text-[#10B981]" />
                  Ahorro neto 25 años
                </span>
                <span className="font-bold text-[#1F2937] tabular-nums">
                  {formatEur(solarResult.savings25YearsEur, 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#6B7280]">
                <span>CO₂ evitado anual</span>
                <span className="font-bold text-[#059669] tabular-nums">
                  {Math.round(solarResult.co2SavedKgYear)} kg/año
                </span>
              </div>
            </div>
          )}

          {(tab === 'aerotermia' || tab === 'combo') && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1F2937] flex items-center gap-1">
                  <Thermometer className="w-4 h-4 text-[#F97316]" />
                  Aerotermia (SCOP {aeroResult.scop.toFixed(2).replace('.', ',')})
                </span>
                <span className="text-lg font-extrabold text-[#059669] tabular-nums">
                  {formatEur(Math.max(0, aeroResult.combinedAnnualSavingsEur), 0)}/año
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#E7E1D8]">
                  <p className="text-[#6B7280]">Demanda térmica</p>
                  <p className="font-bold text-[#1F2937] tabular-nums">
                    {formatKwh(aeroResult.thermalDemandKwhYear, 0)}
                  </p>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#E7E1D8]">
                  <p className="text-[#6B7280]">Coste actual</p>
                  <p className="font-bold text-[#F43F5E] tabular-nums">
                    {formatEur(aeroResult.currentSystemAnnualCostEur, 0)}/año
                  </p>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#E7E1D8]">
                  <p className="text-[#6B7280]">Aerotermia</p>
                  <p className="font-bold text-[#059669] tabular-nums">
                    {formatEur(aeroResult.aerotermiaAnnualCostEur, 0)}/año
                  </p>
                </div>
                <div className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#E7E1D8]">
                  <p className="text-[#6B7280]">Amortización</p>
                  <p className="font-bold text-[#1F2937] tabular-nums">
                    {aeroResult.paybackYears < 50
                      ? `${aeroResult.paybackYears.toFixed(1).replace('.', ',')} años`
                      : '—'}
                  </p>
                </div>
              </div>

              {aeroResult.solarOffsetEur > 0 && (
                <p className="text-[11px] font-semibold text-[#047857] bg-[#ECFDF5] rounded-lg px-2.5 py-1.5 border border-[#10B981]/30">
                  Bonus sinergia solar: +{formatEur(aeroResult.solarOffsetEur, 0)}/año extra.
                </p>
              )}
            </div>
          )}

          <p className="text-[10px] text-[#6B7280] mt-auto pt-2 border-t border-[#E7E1D8]">
            Estimación orientativa sin valor contractual ni asesoría fiscal.
          </p>
        </aside>
      </div>

      {/* Controles detallados */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 no-print">
        {(tab === 'solar' || tab === 'combo') && (
          <div className={`${tab === 'combo' ? 'lg:col-span-6' : 'lg:col-span-7'} card-warm p-4 sm:p-5 space-y-3`}>
            <h3 className="text-sm sm:text-base font-extrabold text-[#1F2937] flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-[#F59E0B]" />
              Configuración fotovoltaica
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">
                  Nº paneles: <strong className="text-[#1F2937]">{solarInput.panelCount}</strong>
                </span>
                <input
                  type="range"
                  min="2"
                  max="20"
                  value={solarInput.panelCount}
                  onChange={(e) =>
                    setSolarInput((s) => ({ ...s, panelCount: Number(e.target.value) }))
                  }
                  className="accent-[#F59E0B]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Potencia panel</span>
                <select
                  value={solarInput.panelWatts}
                  onChange={(e) =>
                    setSolarInput((s) => ({ ...s, panelWatts: Number(e.target.value) }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                >
                  <option value={400}>400 W</option>
                  <option value={450}>450 W</option>
                  <option value={500}>500 W</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">
                  Orientación: <strong className="text-[#1F2937]">{solarInput.azimuthDeg === 0 ? 'Sur (0°)' : `${solarInput.azimuthDeg}°`}</strong>
                </span>
                <input
                  type="range"
                  min="-90"
                  max="90"
                  step="15"
                  value={solarInput.azimuthDeg}
                  onChange={(e) =>
                    setSolarInput((s) => ({ ...s, azimuthDeg: Number(e.target.value) }))
                  }
                  className="accent-[#F59E0B]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">
                  Inclinación tejado: <strong className="text-[#1F2937]">{solarInput.tiltDeg}°</strong>
                </span>
                <input
                  type="range"
                  min="5"
                  max="45"
                  step="5"
                  value={solarInput.tiltDeg}
                  onChange={(e) =>
                    setSolarInput((s) => ({ ...s, tiltDeg: Number(e.target.value) }))
                  }
                  className="accent-[#F59E0B]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Factura luz mensual (€)</span>
                <input
                  type="number"
                  min="20"
                  max="500"
                  value={solarInput.monthlyBillEur}
                  onChange={(e) =>
                    setSolarInput((s) => ({ ...s, monthlyBillEur: Math.max(0, Number(e.target.value)) }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Almacenamiento</span>
                <select
                  value={solarInput.storageMode}
                  onChange={(e) =>
                    setSolarInput((s) => ({
                      ...s,
                      storageMode: e.target.value as 'none' | 'virtual_battery' | 'physical_battery',
                    }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                >
                  <option value="none">Sin batería (solo excedentes)</option>
                  <option value="virtual_battery">Batería virtual</option>
                  <option value="physical_battery">Batería física</option>
                </select>
              </label>

              {solarInput.storageMode === 'physical_battery' && (
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-[#6B7280]">Capacidad batería (kWh)</span>
                  <select
                    value={solarInput.batteryKwh}
                    onChange={(e) =>
                      setSolarInput((s) => ({ ...s, batteryKwh: Number(e.target.value) }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                  >
                    <option value={5}>5 kWh</option>
                    <option value={7.5}>7,5 kWh</option>
                    <option value={10}>10 kWh</option>
                  </select>
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Bonificación IBI (%)</span>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={solarInput.ibiBonusPct}
                  onChange={(e) =>
                    setSolarInput((s) => ({ ...s, ibiBonusPct: Math.min(50, Math.max(0, Number(e.target.value))) }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Deducción IRPF orientativa</span>
                <select
                  value={solarInput.irpfDeductionPct}
                  onChange={(e) =>
                    setSolarInput((s) => ({ ...s, irpfDeductionPct: Number(e.target.value) }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                >
                  <option value={0}>0 % (sin aplicar)</option>
                  <option value={20}>20 %</option>
                  <option value={40}>40 %</option>
                  <option value={60}>60 %</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {(tab === 'aerotermia' || tab === 'combo') && (
          <div className={`${tab === 'combo' ? 'lg:col-span-6' : 'lg:col-span-7'} card-warm p-4 sm:p-5 space-y-3`}>
            <h3 className="text-sm sm:text-base font-extrabold text-[#1F2937] flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#F97316]" />
              Configuración de aerotermia (CTE zona {province.climateZone})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">
                  Superficie vivienda: <strong className="text-[#1F2937]">{aeroInput.areaM2} m²</strong>
                </span>
                <input
                  type="range"
                  min="50"
                  max="300"
                  step="10"
                  value={aeroInput.areaM2}
                  onChange={(e) =>
                    setAeroInput((a) => ({ ...a, areaM2: Number(e.target.value) }))
                  }
                  className="accent-[#F97316]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Aislamiento</span>
                <select
                  value={aeroInput.insulation}
                  onChange={(e) =>
                    setAeroInput((a) => ({ ...a, insulation: e.target.value as InsulationLevel }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                >
                  <option value="bueno">Bueno (reciente / reformado)</option>
                  <option value="medio">Medio (estándar)</option>
                  <option value="antiguo">Antiguo (sin aislar)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Emisores</span>
                <select
                  value={aeroInput.emitter}
                  onChange={(e) =>
                    setAeroInput((a) => ({ ...a, emitter: e.target.value as EmitterType }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                >
                  <option value="suelo_radiante">Suelo radiante (máximo SCOP)</option>
                  <option value="fancoils">Fancoils</option>
                  <option value="radiadores_baja_temp">Radiadores baja temp.</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#6B7280]">Calefacción actual</span>
                <select
                  value={aeroInput.currentSystem}
                  onChange={(e) =>
                    setAeroInput((a) => ({
                      ...a,
                      currentSystem: e.target.value as CurrentHeatingType,
                    }))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E1D8] bg-[#FAF7F2] font-semibold"
                >
                  <option value="gas_natural">Gas natural</option>
                  <option value="gasoil">Gasoil</option>
                  <option value="radiadores_electricos">Radiadores eléctricos</option>
                </select>
              </label>

              <label className="flex items-center gap-2 font-semibold text-[#1F2937] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={aeroInput.includeDomesticHotWater}
                  onChange={(e) =>
                    setAeroInput((a) => ({ ...a, includeDomesticHotWater: e.target.checked }))
                  }
                  className="accent-[#10B981] w-4 h-4"
                />
                Incluir Agua Caliente Sanitaria (ACS)
              </label>
            </div>
          </div>
        )}

        {/* Gráfico principal derecho */}
        {(tab === 'solar' || tab === 'aerotermia') && (
          <div className="lg:col-span-5 card-warm p-4 sm:p-5">
            {tab === 'solar' ? (
              <>
                <h3 className="text-sm font-extrabold text-[#1F2937] mb-2">
                  Producción solar mensual (kWh) en {province.name}
                </h3>
                <div className="w-full h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E1D8" />
                      <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6B7280' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} />
                      <Tooltip formatter={(val: number) => `${val} kWh`} />
                      <Bar dataKey="kwh" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-sm font-extrabold text-[#1F2937] mb-2">
                  Coste anual de calefacción (€/año)
                </h3>
                <div className="w-full h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={aeroChartData} margin={{ top: 8, right: 6, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E1D8" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#374151' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} />
                      <Tooltip formatter={(val: number) => formatEur(val, 0)} />
                      <Bar dataKey="coste" fill="#10B981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
