import { describe, expect, it } from 'vitest';
import { PROVINCES, getProvinceBySlug } from '../src/data/provinces';
import { calculateSolar, getDefaultSolarInput } from '../src/lib/solar-engine';

describe('solar-engine', () => {
  it('contains all 52 Spanish provinces with valid PVGIS monthly series', () => {
    expect(PROVINCES.length).toBe(52);
    expect(new Set(PROVINCES.map((p) => p.slug)).size).toBe(52);
    for (const p of PROVINCES) {
      expect(p.annualKwhPerKwp).toBeGreaterThan(900);
      expect(p.monthlyKwhPerKwp.length).toBe(12);
      expect(p.monthlyKwhPerKwp.every((m) => m > 0)).toBe(true);
      expect(['A', 'B', 'C', 'D', 'E']).toContain(p.climateZone);
    }
  });

  it('produces more kWh/year in Sevilla than Madrid and Bilbao with identical panels', () => {
    const sevilla = getProvinceBySlug('sevilla')!;
    const madrid = getProvinceBySlug('madrid')!;
    const bilbao = getProvinceBySlug('vizcaya')!;

    const resSev = calculateSolar(getDefaultSolarInput(sevilla), sevilla);
    const resMad = calculateSolar(getDefaultSolarInput(madrid), madrid);
    const resBil = calculateSolar(getDefaultSolarInput(bilbao), bilbao);

    expect(resSev.annualProductionKwh).toBeGreaterThan(resMad.annualProductionKwh);
    expect(resMad.annualProductionKwh).toBeGreaterThan(resBil.annualProductionKwh);
  });

  it('reduces annual production when rotating from South (0°) to East (-90°)', () => {
    const madrid = getProvinceBySlug('madrid')!;
    const south = calculateSolar(
      { ...getDefaultSolarInput(madrid), azimuthDeg: 0 },
      madrid
    );
    const east = calculateSolar(
      { ...getDefaultSolarInput(madrid), azimuthDeg: -90 },
      madrid
    );
    expect(east.annualProductionKwh).toBeLessThan(south.annualProductionKwh);
  });

  it('increases selfConsumedKwh when using physical_battery vs none', () => {
    const valencia = getProvinceBySlug('valencia')!;
    const base = getDefaultSolarInput(valencia);
    const noBat = calculateSolar({ ...base, storageMode: 'none' }, valencia);
    const withBat = calculateSolar(
      { ...base, storageMode: 'physical_battery', batteryKwh: 5 },
      valencia
    );
    expect(withBat.selfConsumedKwh).toBeGreaterThan(noBat.selfConsumedKwh);
    expect(withBat.estimatedCostMidEur).toBeGreaterThan(noBat.estimatedCostMidEur);
  });

  it('applies IBI bonus and IRPF deduction to lower net cost and payback', () => {
    const sevilla = getProvinceBySlug('sevilla')!;
    const base = getDefaultSolarInput(sevilla);
    const noIncentives = calculateSolar(
      { ...base, ibiBonusPct: 0, irpfDeductionPct: 0 },
      sevilla
    );
    const withIncentives = calculateSolar(
      { ...base, ibiBonusPct: 50, ibiBonusYears: 3, irpfDeductionPct: 20 },
      sevilla
    );
    expect(withIncentives.netCostMidEur).toBeLessThan(noIncentives.netCostMidEur);
    expect(withIncentives.paybackYears).toBeLessThan(noIncentives.paybackYears);
  });
});
