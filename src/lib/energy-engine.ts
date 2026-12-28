import type {
  ApplianceCostResult,
  ApplianceDef,
  EnergyClass,
  HouseSavingTip,
  HouseSummary,
  LiveDevicePower,
  LivePowerSummary,
  PlacedAppliance,
  TariffConfig,
  TariffPeriod,
  UpgradePaybackResult,
} from './types';
import energyReference from '../data/energy-reference.json';

export const ENERGY_CLASS_FACTOR: Record<EnergyClass, number> = {
  A: 0.72,
  B: 0.80,
  C: 0.90,
  D: 1.00,
  E: 1.12,
  F: 1.25,
  G: 1.40,
};

export const ENERGY_CLASS_PENALTY: Record<EnergyClass, number> = {
  A: 0,
  B: 4,
  C: 9,
  D: 16,
  E: 24,
  F: 33,
  G: 42,
};

/** Impuesto Especial sobre la Electricidad (5,1127%) */
export const IEE_MULTIPLIER = energyReference.taxes.ieeMultiplier;
/** IVA general en España (21%) */
export const IVA_MULTIPLIER = energyReference.taxes.ivaMultiplier;
/** Multiplicador fiscal combinado (~1.27186) */
export const TAX_MULTIPLIER = IEE_MULTIPLIER * IVA_MULTIPLIER;
/** Referencia energética centralizada (actualización diaria automática a las 10:00 h) */
export const ENERGY_REFERENCE = energyReference;

export interface FixedPowerTermResult {
  powerKw: number;
  p1EurKwYear: number;
  p2EurKwYear: number;
  totalEurKwYear: number;
  annualEur: number;
  monthlyEur: number;
  dailyEur: number;
}

export function calculateFixedPowerTerm(
  contractedPowerKw: number,
  includeTaxes: boolean
): FixedPowerTermResult {
  const powerKw = Math.max(0, contractedPowerKw);
  const taxMult = includeTaxes ? TAX_MULTIPLIER : 1;
  const baseAnnualEur = powerKw * energyReference.power.totalEurKwYear;
  const annualEur = baseAnnualEur * taxMult;
  return {
    powerKw,
    p1EurKwYear: energyReference.power.p1TotalEurKwYear,
    p2EurKwYear: energyReference.power.p2TotalEurKwYear,
    totalEurKwYear: energyReference.power.totalEurKwYear,
    annualEur,
    monthlyEur: annualEur / 12,
    dailyEur: annualEur / 365,
  };
}

export const PVPC_HOURS: Record<'punta' | 'llano' | 'valle', number[]> = {
  punta: [10, 11, 12, 13, 18, 19, 20, 21],
  llano: [8, 9, 14, 15, 16, 17, 22, 23],
  valle: [0, 1, 2, 3, 4, 5, 6, 7],
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

export function getHourPeriod(hour: number): 'punta' | 'llano' | 'valle' {
  if (PVPC_HOURS.punta.includes(hour)) return 'punta';
  if (PVPC_HOURS.llano.includes(hour)) return 'llano';
  return 'valle';
}

export function getEffectivePricePerKwh(
  tariff: TariffConfig,
  period: TariffPeriod
): number {
  if (tariff.mode === 'fija') {
    return Math.max(0, tariff.fixedPrice);
  }

  if (tariff.mode === '20td') {
    switch (period) {
      case 'punta':
        return Math.max(0, tariff.puntaPrice);
      case 'llano':
        return Math.max(0, tariff.llanoPrice);
      case 'valle':
        return Math.max(0, tariff.vallePrice);
      case 'auto':
      default:
        return Math.max(
          0,
          0.25 * tariff.puntaPrice +
            0.35 * tariff.llanoPrice +
            0.40 * tariff.vallePrice
        );
    }
  }

  // Modo PVPC con 24 horas
  if (tariff.pvpcHourly && tariff.pvpcHourly.length === 24) {
    if (period === 'auto') {
      return Math.max(0, average(tariff.pvpcHourly));
    }
    const hours = PVPC_HOURS[period];
    const slice = hours.map((h) => tariff.pvpcHourly[h] ?? 0);
    return Math.max(0, average(slice));
  }

  // Respaldo seguro si faltaran horas PVPC
  return Math.max(
    0,
    0.25 * tariff.puntaPrice + 0.35 * tariff.llanoPrice + 0.40 * tariff.vallePrice
  );
}

export function getAuraLevel(
  costMonthEur: number
): 'low' | 'medium' | 'high' | 'vampire' {
  if (costMonthEur < 3) return 'low';
  if (costMonthEur < 10) return 'medium';
  if (costMonthEur < 25) return 'high';
  return 'vampire';
}

export function getEfficiencyLetter(score: number): EnergyClass {
  if (score >= 85) return 'A';
  if (score >= 75) return 'B';
  if (score >= 65) return 'C';
  if (score >= 50) return 'D';
  if (score >= 35) return 'E';
  if (score >= 20) return 'F';
  return 'G';
}

export function calculateApplianceCost(
  placed: PlacedAppliance,
  def: ApplianceDef,
  tariff: TariffConfig
): ApplianceCostResult {
  const usageFactor = clamp(placed.daysPerWeek / 7, 0, 1);
  const baseWatts =
    typeof placed.customWatts === 'number' && placed.customWatts > 0
      ? placed.customWatts
      : def.watts;

  const classFactor = ENERGY_CLASS_FACTOR[placed.energyClass] ?? 1;
  const ecoFactor = placed.ecoMode ? clamp(1 - def.ecoSavingsPct, 0.05, 1) : 1;
  const effectiveWatts = baseWatts * classFactor * ecoFactor;

  let activeKwhDay = 0;
  let standbyKwhDay = 0;

  if (placed.state === 'off') {
    activeKwhDay = 0;
    standbyKwhDay = 0;
  } else if (placed.state === 'standby') {
    activeKwhDay = 0;
    standbyKwhDay = placed.avoidStandby ? 0 : (def.standbyWatts * 24) / 1000;
  } else {
    const dailyOnHours = clamp(placed.hoursPerDay, 0, 24) * usageFactor;
    activeKwhDay = (effectiveWatts * def.dutyCycle * dailyOnHours) / 1000;
    const standbyHours = Math.max(0, 24 - dailyOnHours);
    standbyKwhDay = placed.avoidStandby ? 0 : (def.standbyWatts * standbyHours) / 1000;
  }

  const totalKwhDay = activeKwhDay + standbyKwhDay;
  const effectivePricePerKwh = getEffectivePricePerKwh(tariff, placed.period);
  const taxMult = tariff.includeTaxes ? TAX_MULTIPLIER : 1;

  const costDayEur = totalKwhDay * effectivePricePerKwh * taxMult;
  const costWeekEur = costDayEur * 7;
  const costMonthEur = costDayEur * 30;
  const costYearEur = costDayEur * 365;

  return {
    instanceId: placed.instanceId,
    applianceId: placed.applianceId,
    activeKwhDay,
    standbyKwhDay,
    totalKwhDay,
    costDayEur,
    costWeekEur,
    costMonthEur,
    costYearEur,
    effectiveWatts,
    effectivePricePerKwh,
    auraLevel: getAuraLevel(costMonthEur),
  };
}

export function toBillPlacedList(placedList: PlacedAppliance[]): PlacedAppliance[] {
  return placedList.map((p) => ({ ...p, state: 'on' as const }));
}

export function calculateLivePower(
  placedList: PlacedAppliance[],
  applianceMap: Record<string, ApplianceDef>,
  tariff: TariffConfig,
  activePeriod: TariffPeriod = 'llano'
): LivePowerSummary {
  const byInstance: Record<string, LiveDevicePower> = {};
  const taxMult = tariff.includeTaxes ? TAX_MULTIPLIER : 1;
  const priceWithTax = getEffectivePricePerKwh(tariff, activePeriod) * taxMult;

  let activeWatts = 0;
  let standbyWatts = 0;
  let onCount = 0;
  let standbyCount = 0;
  let offCount = 0;

  for (const placed of placedList) {
    const def = applianceMap[placed.applianceId];
    if (!def) continue;

    let liveWatts = 0;
    if (placed.state === 'on') {
      const baseWatts =
        typeof placed.customWatts === 'number' && placed.customWatts > 0
          ? placed.customWatts
          : def.watts;
      const classFactor = ENERGY_CLASS_FACTOR[placed.energyClass] ?? 1;
      const ecoFactor = placed.ecoMode ? clamp(1 - def.ecoSavingsPct, 0.05, 1) : 1;
      const effectiveWatts = baseWatts * classFactor * ecoFactor;
      const liveFactor = def.category === 'refrigeracion' ? def.dutyCycle : 1;
      liveWatts = effectiveWatts * liveFactor;
      activeWatts += liveWatts;
      onCount += 1;
    } else if (placed.state === 'standby') {
      liveWatts = Math.max(0, def.standbyWatts);
      standbyWatts += liveWatts;
      standbyCount += 1;
    } else {
      offCount += 1;
    }

    byInstance[placed.instanceId] = {
      instanceId: placed.instanceId,
      applianceId: placed.applianceId,
      state: placed.state,
      liveWatts,
      costPerHourEur: (liveWatts / 1000) * priceWithTax,
    };
  }

  const totalWatts = activeWatts + standbyWatts;
  const totalKw = totalWatts / 1000;
  const contractedPowerKw = Math.max(0.5, tariff.contractedPowerKw);
  const marginKw = tariff.contractedPowerKw - totalKw;
  const utilizationPct = (totalKw / contractedPowerKw) * 100;
  const icpExceeded = totalKw > tariff.contractedPowerKw;
  const icpStatus: 'ok' | 'near' | 'exceeded' = icpExceeded
    ? 'exceeded'
    : utilizationPct >= 85
    ? 'near'
    : 'ok';
  const costPerHourEur = totalKw * priceWithTax;

  const topConsumers = Object.values(byInstance)
    .filter((entry) => entry.liveWatts > 0)
    .sort((a, b) => b.liveWatts - a.liveWatts);

  return {
    byInstance,
    activeWatts,
    standbyWatts,
    totalWatts,
    totalKw,
    contractedPowerKw: tariff.contractedPowerKw,
    marginKw,
    utilizationPct,
    icpStatus,
    icpExceeded,
    costPerHourEur,
    onCount,
    standbyCount,
    offCount,
    topConsumers,
  };
}

export function calculateUpgradePayback(
  currentMonthlyCostEur: number,
  newMonthlyCostEur: number,
  upgradeCostEur: number
): UpgradePaybackResult | null {
  const monthlySavingEur = currentMonthlyCostEur - newMonthlyCostEur;
  if (monthlySavingEur <= 0 || upgradeCostEur <= 0) {
    return null;
  }
  const months = upgradeCostEur / monthlySavingEur;
  const years = months / 12;
  const saving10YearsEur = monthlySavingEur * 120 - upgradeCostEur;
  return {
    monthlySavingEur,
    months,
    years,
    saving10YearsEur,
  };
}

export function calculateHouseSummary(
  placedList: PlacedAppliance[],
  applianceMap: Record<string, ApplianceDef>,
  tariff: TariffConfig,
  options?: { solarKwp?: number }
): HouseSummary {
  const byInstance: Record<string, ApplianceCostResult> = {};
  let totalKwhDay = 0;
  let totalCostDayEur = 0;
  let totalStandbyCostDayEur = 0;
  let peakSimultaneousWatts = 0;
  let weightedClassPenaltyNum = 0;
  let weightedClassPenaltyDen = 0;
  let heavyInPuntaCount = 0;
  const taxMult = tariff.includeTaxes ? TAX_MULTIPLIER : 1;

  const tips: HouseSavingTip[] = [];
  let standbyContributingCount = 0;

  for (const placed of placedList) {
    const def = applianceMap[placed.applianceId];
    if (!def) continue;

    const result = calculateApplianceCost(placed, def, tariff);
    byInstance[placed.instanceId] = result;

    totalKwhDay += result.totalKwhDay;
    totalCostDayEur += result.costDayEur;
    totalStandbyCostDayEur += result.standbyKwhDay * result.effectivePricePerKwh * taxMult;

    if (result.standbyKwhDay > 0) {
      standbyContributingCount += 1;
    }

    if (placed.state === 'on') {
      const simultaneousFactor = def.category === 'refrigeracion' ? def.dutyCycle : 1;
      peakSimultaneousWatts += result.effectiveWatts * simultaneousFactor;

      if (placed.period === 'punta' && result.effectiveWatts >= 1000) {
        heavyInPuntaCount += 1;
      }

      if (result.totalKwhDay > 0) {
        weightedClassPenaltyNum +=
          result.totalKwhDay * ENERGY_CLASS_PENALTY[placed.energyClass];
        weightedClassPenaltyDen += result.totalKwhDay;
      }

      // Tip 1: Modo Eco
      if (!placed.ecoMode && def.ecoSavingsPct >= 0.08) {
        const ecoResult = calculateApplianceCost(
          { ...placed, ecoMode: true },
          def,
          tariff
        );
        const saving = result.costMonthEur - ecoResult.costMonthEur;
        if (saving >= 0.5) {
          tips.push({
            id: `eco-${placed.instanceId}`,
            instanceId: placed.instanceId,
            title: `Activar modo Eco en ${def.shortName}`,
            detail: def.ecoLabel ?? `Reduce un ${Math.round(def.ecoSavingsPct * 100)} % su consumo.`,
            monthlySavingEur: saving,
            actionType: 'eco',
          });
        }
      }

      // Tip 2: Mover a hora Valle (si no es tarifa fija y está en punta/llano)
      if (
        tariff.mode !== 'fija' &&
        (placed.period === 'punta' || placed.period === 'llano') &&
        def.category !== 'refrigeracion'
      ) {
        const valleResult = calculateApplianceCost(
          { ...placed, period: 'valle' },
          def,
          tariff
        );
        const saving = result.costMonthEur - valleResult.costMonthEur;
        if (saving >= 0.8) {
          tips.push({
            id: `valle-${placed.instanceId}`,
            instanceId: placed.instanceId,
            title: `Mover ${def.shortName} a hora valle`,
            detail: 'Usarlo entre 00:00 y 08:00 o en fin de semana reduce el precio del kWh.',
            monthlySavingEur: saving,
            actionType: 'valle',
          });
        }
      }

      // Tip 3: Sustituir por alternativa eficiente
      if (def.efficientAlternativeId) {
        const altDef = applianceMap[def.efficientAlternativeId];
        if (altDef) {
          const altResult = calculateApplianceCost(
            {
              ...placed,
              applianceId: altDef.id,
              energyClass: altDef.defaultEnergyClass,
              hoursPerDay:
                def.id === 'horno-elec' && altDef.id === 'freidora-aire'
                  ? placed.hoursPerDay * 0.65
                  : placed.hoursPerDay,
              ecoMode: false,
            },
            altDef,
            tariff
          );
          const saving = result.costMonthEur - altResult.costMonthEur;
          if (saving >= 1.5) {
            tips.push({
              id: `replace-${placed.instanceId}`,
              instanceId: placed.instanceId,
              title: `Cambiar ${def.shortName} por ${altDef.shortName}`,
              detail: `Alternativa más eficiente en lugar de ${def.name.toLowerCase()}.`,
              monthlySavingEur: saving,
              actionType: 'replace',
              targetApplianceId: altDef.id,
            });
          }
        }
      }

      // Tip 4: Subir clase energética a A
      if (placed.energyClass !== 'A' && !def.efficientAlternativeId) {
        const classAResult = calculateApplianceCost(
          { ...placed, energyClass: 'A' },
          def,
          tariff
        );
        const saving = result.costMonthEur - classAResult.costMonthEur;
        if (saving >= 1.2) {
          tips.push({
            id: `class-${placed.instanceId}`,
            instanceId: placed.instanceId,
            title: `Mejorar ${def.shortName} a clase A`,
            detail: `Pasar de etiqueta ${placed.energyClass} a A reduce el gasto eléctrico.`,
            monthlySavingEur: saving,
            actionType: 'upgrade_class',
          });
        }
      }
    }
  }

  const standbyCostMonthEur = totalStandbyCostDayEur * 30;
  if (standbyContributingCount >= 2 && standbyCostMonthEur >= 0.8) {
    tips.push({
      id: 'turn-off-standby',
      title: `Eliminar standby en ${standbyContributingCount} aparatos`,
      detail: 'Elimina el consumo fantasma usando regleta con interruptor.',
      monthlySavingEur: standbyCostMonthEur,
      actionType: 'turn_off_standby',
    });
  }

  const topTips = tips
    .sort((a, b) => b.monthlySavingEur - a.monthlySavingEur)
    .slice(0, 3);

  const avgClassPenalty =
    weightedClassPenaltyDen > 0
      ? weightedClassPenaltyNum / weightedClassPenaltyDen
      : 0;
  const standbyPenalty = Math.min(15, standbyCostMonthEur * 1.2);
  const puntaPenalty = Math.min(18, heavyInPuntaCount * 6);
  const solarBonus =
    options?.solarKwp && options.solarKwp > 0
      ? Math.min(10, options.solarKwp * 2.5)
      : 0;

  const rawScore = 100 - avgClassPenalty - standbyPenalty - puntaPenalty + solarBonus;
  const efficiencyScore = Math.round(clamp(rawScore, 0, 100));
  const efficiencyLetter = getEfficiencyLetter(efficiencyScore);

  const peakSimultaneousKw = peakSimultaneousWatts / 1000;
  const icpWarning = peakSimultaneousKw > tariff.contractedPowerKw;

  return {
    byInstance,
    totalKwhDay,
    totalKwhWeek: totalKwhDay * 7,
    totalKwhMonth: totalKwhDay * 30,
    totalCostDayEur,
    totalCostWeekEur: totalCostDayEur * 7,
    totalCostMonthEur: totalCostDayEur * 30,
    totalCostYearEur: totalCostDayEur * 365,
    standbyCostMonthEur,
    peakSimultaneousKw,
    icpWarning,
    efficiencyScore,
    efficiencyLetter,
    topTips,
  };
}
