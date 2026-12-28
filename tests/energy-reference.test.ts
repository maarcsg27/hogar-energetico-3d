import { describe, expect, it } from 'vitest';
import energyReference from '../src/data/energy-reference.json';
import {
  IEE_MULTIPLIER,
  IVA_MULTIPLIER,
  TAX_MULTIPLIER,
  calculateFixedPowerTerm,
} from '../src/lib/energy-engine';

describe('energy-reference', () => {
  it('contains valid daily date, 24h PVPC prices, and 10:00 Europe/Madrid schedule', () => {
    expect(energyReference.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(energyReference.schedule.cron).toBe('0 10 * * *');
    expect(energyReference.schedule.timezone).toBe('Europe/Madrid');
    expect(energyReference.pvpc.hourly).toHaveLength(24);
    expect(
      energyReference.pvpc.hourly.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)
    ).toBe(true);
  });

  it('keeps statutory Spanish taxes and contracted power options valid', () => {
    expect(energyReference.taxes.ieeMultiplier).toBeCloseTo(1.0511269, 7);
    expect(energyReference.taxes.ivaMultiplier).toBeCloseTo(1.21, 6);
    expect(IEE_MULTIPLIER).toBeCloseTo(1.0511269, 7);
    expect(IVA_MULTIPLIER).toBeCloseTo(1.21, 6);
    expect(energyReference.power.contractedOptionsKw).toContain(4.6);
    expect(energyReference.power.totalEurKwYear).toBeGreaterThan(0);
  });

  it('calculates fixed power term accurately with and without taxes', () => {
    const noTax = calculateFixedPowerTerm(4.6, false);
    expect(noTax.annualEur).toBeCloseTo(4.6 * energyReference.power.totalEurKwYear, 6);
    expect(noTax.monthlyEur).toBeCloseTo(noTax.annualEur / 12, 6);
    expect(noTax.dailyEur).toBeCloseTo(noTax.annualEur / 365, 6);

    const withTax = calculateFixedPowerTerm(4.6, true);
    expect(withTax.monthlyEur).toBeCloseTo(noTax.monthlyEur * TAX_MULTIPLIER, 6);
    expect(withTax.annualEur).toBeCloseTo(noTax.annualEur * TAX_MULTIPLIER, 6);
  });
});
