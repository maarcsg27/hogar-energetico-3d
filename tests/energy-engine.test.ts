import { describe, expect, it } from 'vitest';
import {
  TAX_MULTIPLIER,
  calculateApplianceCost,
  calculateHouseSummary,
  calculateUpgradePayback,
  getEffectivePricePerKwh,
} from '../src/lib/energy-engine';
import { APPLIANCE_MAP } from '../src/data/appliances';
import type { PlacedAppliance, TariffConfig } from '../src/lib/types';

const baseTariff: TariffConfig = {
  mode: '20td',
  fixedPrice: 0.15,
  puntaPrice: 0.25,
  llanoPrice: 0.16,
  vallePrice: 0.10,
  pvpcHourly: [
    0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.08, // 0..7 valle => 0.08
    0.15, 0.15,                                      // 8..9 llano
    0.24, 0.24, 0.24, 0.24,                          // 10..13 punta
    0.15, 0.15, 0.15, 0.15,                          // 14..17 llano
    0.24, 0.24, 0.24, 0.24,                          // 18..21 punta
    0.15, 0.15,                                      // 22..23 llano
  ],
  pvpcDate: '2026-12-23',
  contractedPowerKw: 4.6,
  includeTaxes: false,
};

function makePlaced(overrides: Partial<PlacedAppliance> = {}): PlacedAppliance {
  return {
    instanceId: 'test-1',
    slotId: 'k-oven',
    roomId: 'cocina',
    applianceId: 'horno-elec',
    state: 'on',
    energyClass: 'D',
    hoursPerDay: 2,
    daysPerWeek: 7,
    period: 'punta',
    ecoMode: false,
    ...overrides,
  };
}

describe('energy-engine', () => {
  it('returns 0 kWh and 0 € when appliance state is off', () => {
    const def = APPLIANCE_MAP['horno-elec'];
    const result = calculateApplianceCost(makePlaced({ state: 'off' }), def, baseTariff);
    expect(result.activeKwhDay).toBe(0);
    expect(result.standbyKwhDay).toBe(0);
    expect(result.totalKwhDay).toBe(0);
    expect(result.costDayEur).toBe(0);
    expect(result.costMonthEur).toBe(0);
    expect(result.costYearEur).toBe(0);
  });

  it('charges only standbyWatts * 24 / 1000 when state is standby', () => {
    const def = APPLIANCE_MAP['consola']; // standbyWatts: 10
    const result = calculateApplianceCost(
      makePlaced({ applianceId: 'consola', state: 'standby' }),
      def,
      baseTariff
    );
    expect(result.activeKwhDay).toBe(0);
    expect(result.standbyKwhDay).toBeCloseTo((10 * 24) / 1000, 6);
    expect(result.totalKwhDay).toBeCloseTo(0.24, 6);
    expect(result.costDayEur).toBeCloseTo(0.24 * 0.25, 6);
  });

  it('class A consumes exactly 28% less active energy than class D', () => {
    const def = APPLIANCE_MAP['radiador-elec']; // standbyWatts: 0
    const resD = calculateApplianceCost(
      makePlaced({ applianceId: 'radiador-elec', energyClass: 'D' }),
      def,
      baseTariff
    );
    const resA = calculateApplianceCost(
      makePlaced({ applianceId: 'radiador-elec', energyClass: 'A' }),
      def,
      baseTariff
    );
    expect(resA.activeKwhDay / resD.activeKwhDay).toBeCloseTo(0.72, 6);
    expect(resA.costMonthEur / resD.costMonthEur).toBeCloseTo(0.72, 6);
  });

  it('includeTaxes multiplies costs by 1.0511269 * 1.21', () => {
    const def = APPLIANCE_MAP['lavavajillas'];
    const withoutTax = calculateApplianceCost(
      makePlaced({ applianceId: 'lavavajillas' }),
      def,
      { ...baseTariff, includeTaxes: false }
    );
    const withTax = calculateApplianceCost(
      makePlaced({ applianceId: 'lavavajillas' }),
      def,
      { ...baseTariff, includeTaxes: true }
    );
    expect(withTax.costDayEur / withoutTax.costDayEur).toBeCloseTo(1.0511269 * 1.21, 6);
    expect(withTax.costMonthEur).toBeCloseTo(withoutTax.costMonthEur * TAX_MULTIPLIER, 6);
  });

  it('in 20td mode, moving from punta to valle scales cost by vallePrice / puntaPrice', () => {
    const def = APPLIANCE_MAP['radiador-elec'];
    const punta = calculateApplianceCost(
      makePlaced({ applianceId: 'radiador-elec', period: 'punta' }),
      def,
      baseTariff
    );
    const valle = calculateApplianceCost(
      makePlaced({ applianceId: 'radiador-elec', period: 'valle' }),
      def,
      baseTariff
    );
    expect(valle.costMonthEur / punta.costMonthEur).toBeCloseTo(
      baseTariff.vallePrice / baseTariff.puntaPrice,
      6
    );
  });

  it('computes PVPC hourly period averages correctly', () => {
    const pvpcTariff: TariffConfig = { ...baseTariff, mode: 'pvpc' };
    expect(getEffectivePricePerKwh(pvpcTariff, 'valle')).toBeCloseTo(0.08, 6);
    expect(getEffectivePricePerKwh(pvpcTariff, 'llano')).toBeCloseTo(0.15, 6);
    expect(getEffectivePricePerKwh(pvpcTariff, 'punta')).toBeCloseTo(0.24, 6);
    expect(getEffectivePricePerKwh(pvpcTariff, 'auto')).toBeCloseTo((0.08 + 0.15 + 0.24) / 3, 6);
  });

  it('triggers icpWarning when simultaneous active power exceeds contractedPowerKw', () => {
    const placed: PlacedAppliance[] = [
      makePlaced({ instanceId: 'a', applianceId: 'horno-elec', state: 'on', energyClass: 'D' }), // 2400 W
      makePlaced({ instanceId: 'b', applianceId: 'radiador-elec', state: 'on', energyClass: 'D' }), // 2000 W
      makePlaced({ instanceId: 'c', applianceId: 'hervidor', state: 'on', energyClass: 'D' }), // 2200 W
    ];
    const summary = calculateHouseSummary(placed, APPLIANCE_MAP, {
      ...baseTariff,
      contractedPowerKw: 4.6,
    });
    expect(summary.peakSimultaneousKw).toBeCloseTo(6.6, 2);
    expect(summary.icpWarning).toBe(true);
  });

  it('does not trigger icpWarning when active power stays under contractedPowerKw', () => {
    const placed: PlacedAppliance[] = [
      makePlaced({ instanceId: 'a', applianceId: 'tv-led-55', state: 'on', energyClass: 'C' }),
      makePlaced({ instanceId: 'b', applianceId: 'router-deco', state: 'on', energyClass: 'C' }),
    ];
    const summary = calculateHouseSummary(placed, APPLIANCE_MAP, {
      ...baseTariff,
      contractedPowerKw: 3.45,
    });
    expect(summary.icpWarning).toBe(false);
    expect(summary.topTips.length).toBeLessThanOrEqual(3);
  });

  it('calculates upgrade payback accurately and returns null without savings', () => {
    expect(calculateUpgradePayback(10, 12, 300)).toBeNull();
    expect(calculateUpgradePayback(10, 10, 300)).toBeNull();
    const payback = calculateUpgradePayback(35, 10, 500);
    expect(payback).not.toBeNull();
    expect(payback!.monthlySavingEur).toBeCloseTo(25, 6);
    expect(payback!.months).toBeCloseTo(20, 6);
    expect(payback!.saving10YearsEur).toBeCloseTo(25 * 120 - 500, 6);
  });
});
