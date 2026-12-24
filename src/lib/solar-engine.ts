import type {
  ProvinceSolarData,
  SolarInput,
  SolarResult,
} from './types';

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function getDefaultSolarInput(province: ProvinceSolarData): SolarInput {
  return {
    provinceSlug: province.slug,
    monthlyBillEur: 85,
    roofAreaM2: 45,
    panelWatts: 450,
    panelCount: 8,
    azimuthDeg: 0,
    tiltDeg: 30,
    storageMode: 'none',
    batteryKwh: 5,
    gridPriceEurPerKwh: 0.19,
    surplusPriceEurPerKwh: 0.06,
    annualIbiEur: 420,
    ibiBonusPct: province.defaultIbiBonusPct,
    ibiBonusYears: 3,
    irpfDeductionPct: 20,
  };
}

export function calculateSolar(
  input: SolarInput,
  province: ProvinceSolarData
): SolarResult {
  const panelCount = Math.round(clamp(input.panelCount, 1, 40));
  const panelWatts = clamp(input.panelWatts, 200, 800);
  const peakPowerKwp = (panelCount * panelWatts) / 1000;

  const azimuthAbs = Math.abs(clamp(input.azimuthDeg, -180, 180));
  const azimuthPenalty = 1 - Math.min(0.28, (azimuthAbs / 90) * 0.18);

  const tiltOptimal = 33;
  const tiltClamped = clamp(input.tiltDeg, 0, 75);
  const tiltPenalty = 1 - Math.min(0.18, (Math.abs(tiltClamped - tiltOptimal) / 35) * 0.12);

  const orientationFactor = azimuthPenalty * tiltPenalty;

  const annualProductionKwh =
    peakPowerKwp * province.annualKwhPerKwp * orientationFactor;
  const monthlyProductionKwh = province.monthlyKwhPerKwp.map(
    (m) => peakPowerKwp * m * orientationFactor
  );

  let selfConsumptionRatio = 0.4;
  if (input.storageMode === 'physical_battery') {
    selfConsumptionRatio = Math.min(0.8, 0.4 + Math.max(0, input.batteryKwh) * 0.045);
  }

  const selfConsumedKwh = annualProductionKwh * selfConsumptionRatio;
  const surplusKwh = Math.max(0, annualProductionKwh - selfConsumedKwh);

  const directSavings = selfConsumedKwh * Math.max(0, input.gridPriceEurPerKwh);
  const annualBillEur = Math.max(0, input.monthlyBillEur * 12);

  // Tope realista: en batería virtual compensa casi todo el término de energía/factura;
  // en compensación simplificada normal el tope es ~78% para dejar término fijo.
  const maxAnnualBillOffset =
    input.storageMode === 'virtual_battery'
      ? Math.max(0, annualBillEur * 0.95 - directSavings)
      : Math.max(0, annualBillEur * 0.78 - directSavings);

  const surplusSavings = Math.min(
    surplusKwh * Math.max(0, input.surplusPriceEurPerKwh),
    maxAnnualBillOffset
  );

  const annualSavingsEur = directSavings + surplusSavings;

  const costPerKwp =
    peakPowerKwp <= 3 ? 1750 : peakPowerKwp <= 5 ? 1450 : 1250;
  const batteryCost =
    input.storageMode === 'physical_battery'
      ? Math.max(0, input.batteryKwh) * 550
      : 0;

  const estimatedCostMidEur = peakPowerKwp * costPerKwp + batteryCost;
  const estimatedCostLowEur = estimatedCostMidEur * 0.85;
  const estimatedCostHighEur = estimatedCostMidEur * 1.15;

  const ibiTotalBonusEur =
    Math.max(0, input.annualIbiEur) *
    (clamp(input.ibiBonusPct, 0, 100) / 100) *
    clamp(input.ibiBonusYears, 0, 10);

  const irpfDeductionEur =
    estimatedCostMidEur * (clamp(input.irpfDeductionPct, 0, 60) / 100);

  const netCostMidEur = Math.max(
    0,
    estimatedCostMidEur - ibiTotalBonusEur - irpfDeductionEur
  );

  const paybackYears = netCostMidEur / Math.max(1, annualSavingsEur);

  // Ahorro acumulado a 25 años con degradación ligera del 0,5% anual
  let cumulativeSavings25 = 0;
  for (let year = 0; year < 25; year += 1) {
    cumulativeSavings25 += annualSavingsEur * Math.pow(1 - 0.005, year);
  }
  const savings25YearsEur = cumulativeSavings25 - netCostMidEur;
  const co2SavedKgYear = annualProductionKwh * 0.25;

  return {
    peakPowerKwp,
    annualProductionKwh,
    monthlyProductionKwh,
    selfConsumedKwh,
    surplusKwh,
    annualSavingsEur,
    estimatedCostLowEur,
    estimatedCostMidEur,
    estimatedCostHighEur,
    ibiTotalBonusEur,
    irpfDeductionEur,
    netCostMidEur,
    paybackYears,
    savings25YearsEur,
    co2SavedKgYear,
  };
}
