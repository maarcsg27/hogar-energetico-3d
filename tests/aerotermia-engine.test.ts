import { describe, expect, it } from 'vitest';
import { getProvinceBySlug } from '../src/data/provinces';
import {
  calculateAerotermia,
  getDefaultAerotermiaInput,
} from '../src/lib/aerotermia-engine';

describe('aerotermia-engine', () => {
  it('demands much more thermal energy in Zone E (antiguo) than Zone A (bueno)', () => {
    const avila = getProvinceBySlug('avila')!; // Zone E
    const malaga = getProvinceBySlug('malaga')!; // Zone A

    const resE = calculateAerotermia(
      { ...getDefaultAerotermiaInput(avila), insulation: 'antiguo', areaM2: 120 },
      avila
    );
    const resA = calculateAerotermia(
      { ...getDefaultAerotermiaInput(malaga), insulation: 'bueno', areaM2: 120 },
      malaga
    );

    expect(resE.thermalDemandKwhYear).toBeGreaterThan(resA.thermalDemandKwhYear * 2.5);
  });

  it('gives higher SCOP to suelo_radiante than radiadores_baja_temp', () => {
    const madrid = getProvinceBySlug('madrid')!;
    const base = getDefaultAerotermiaInput(madrid);

    const floorHeat = calculateAerotermia(
      { ...base, emitter: 'suelo_radiante' },
      madrid
    );
    const lowTempRad = calculateAerotermia(
      { ...base, emitter: 'radiadores_baja_temp' },
      madrid
    );

    expect(floorHeat.scop).toBeGreaterThan(lowTempRad.scop);
    expect(floorHeat.aerotermiaAnnualCostEur).toBeLessThan(
      lowTempRad.aerotermiaAnnualCostEur
    );
  });

  it('increases combined savings and shortens payback when combined with solar', () => {
    const zaragoza = getProvinceBySlug('zaragoza')!;
    const base = getDefaultAerotermiaInput(zaragoza);

    const solo = calculateAerotermia({ ...base, combineWithSolarKwp: 0 }, zaragoza);
    const combo = calculateAerotermia({ ...base, combineWithSolarKwp: 3.6 }, zaragoza);

    expect(combo.solarOffsetEur).toBeGreaterThan(0);
    expect(combo.combinedAnnualSavingsEur).toBeGreaterThan(solo.combinedAnnualSavingsEur);
    expect(combo.paybackYears).toBeLessThan(solo.paybackYears);
  });
});
