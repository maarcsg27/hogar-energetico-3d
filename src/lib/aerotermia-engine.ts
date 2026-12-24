import type {
  AerotermiaInput,
  AerotermiaResult,
  ClimateZoneCTE,
  EmitterType,
  InsulationLevel,
  ProvinceSolarData,
} from './types';

export const CTE_THERMAL_DEMAND: Record<ClimateZoneCTE, number> = {
  A: 32,
  B: 48,
  C: 70,
  D: 95,
  E: 120,
};

export const INSULATION_MULT: Record<InsulationLevel, number> = {
  bueno: 0.7,
  medio: 1.0,
  antiguo: 1.38,
};

export const EMITTER_SCOP_BASE: Record<EmitterType, number> = {
  suelo_radiante: 4.3,
  fancoils: 3.7,
  radiadores_baja_temp: 3.2,
};

export const CTE_SCOP_ADJ: Record<ClimateZoneCTE, number> = {
  A: 0.25,
  B: 0.25,
  C: 0,
  D: -0.25,
  E: -0.45,
};

export const CTE_SOLAR_OVERLAP: Record<ClimateZoneCTE, number> = {
  A: 0.45,
  B: 0.4,
  C: 0.35,
  D: 0.3,
  E: 0.25,
};

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function getDefaultAerotermiaInput(
  province: ProvinceSolarData
): AerotermiaInput {
  return {
    provinceSlug: province.slug,
    areaM2: 120,
    insulation: 'medio',
    emitter: 'suelo_radiante',
    currentSystem: 'gas_natural',
    electricityPriceEurPerKwh: 0.17,
    includeDomesticHotWater: true,
    combineWithSolarKwp: 0,
  };
}

export function calculateAerotermia(
  input: AerotermiaInput,
  province: ProvinceSolarData
): AerotermiaResult {
  const areaM2 = clamp(input.areaM2, 25, 500);
  const zone = province.climateZone;

  const heatingDemandKwh =
    areaM2 * CTE_THERMAL_DEMAND[zone] * INSULATION_MULT[input.insulation];
  const dhwDemandKwh = input.includeDomesticHotWater
    ? 2400 * clamp(areaM2 / 100, 0.75, 1.45)
    : 0;
  const thermalDemandKwhYear = heatingDemandKwh + dhwDemandKwh;

  const scop = Math.max(2.2, EMITTER_SCOP_BASE[input.emitter] + CTE_SCOP_ADJ[zone]);
  const electricConsumptionKwhYear = thermalDemandKwhYear / scop;
  const electricityPrice = Math.max(0.01, input.electricityPriceEurPerKwh);
  const aerotermiaAnnualCostEur = electricConsumptionKwhYear * electricityPrice;

  let currentSystemAnnualCostEur = 0;
  if (input.currentSystem === 'gas_natural') {
    currentSystemAnnualCostEur = (thermalDemandKwhYear / 0.9) * 0.095;
  } else if (input.currentSystem === 'gasoil') {
    currentSystemAnnualCostEur = (thermalDemandKwhYear / 0.85) * 0.135;
  } else {
    currentSystemAnnualCostEur = (thermalDemandKwhYear / 1.0) * electricityPrice;
  }

  const annualSavingsEur = currentSystemAnnualCostEur - aerotermiaAnnualCostEur;

  const solarOffsetEur =
    input.combineWithSolarKwp > 0
      ? aerotermiaAnnualCostEur *
        CTE_SOLAR_OVERLAP[zone] *
        Math.min(1, input.combineWithSolarKwp / 3.5)
      : 0;

  const combinedAnnualSavingsEur = annualSavingsEur + solarOffsetEur;

  const emitterExtra =
    input.emitter === 'suelo_radiante'
      ? 2400
      : input.emitter === 'fancoils'
      ? 1400
      : 600;
  const estimatedCostMidEur = 7200 + areaM2 * 30 + emitterExtra;
  const paybackYears =
    combinedAnnualSavingsEur > 0
      ? estimatedCostMidEur / combinedAnnualSavingsEur
      : 99;

  return {
    thermalDemandKwhYear,
    scop,
    electricConsumptionKwhYear,
    aerotermiaAnnualCostEur,
    currentSystemAnnualCostEur,
    annualSavingsEur,
    solarOffsetEur,
    combinedAnnualSavingsEur,
    estimatedCostMidEur,
    paybackYears,
  };
}
