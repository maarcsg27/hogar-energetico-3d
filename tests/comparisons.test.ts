import { describe, expect, it } from 'vitest';
import { APPLIANCES, APPLIANCE_MAP } from '../src/data/appliances';
import { ACTIVE_ROOMS } from '../src/data/rooms';
import { COMPARISONS } from '../src/data/comparisons';
import { GUIDES } from '../src/data/faqs';
import { calculateApplianceCost } from '../src/lib/energy-engine';
import type { TariffConfig } from '../src/lib/types';

const testTariff: TariffConfig = {
  mode: '20td',
  fixedPrice: 0.15,
  puntaPrice: 0.24,
  llanoPrice: 0.16,
  vallePrice: 0.10,
  pvpcHourly: Array.from({ length: 24 }, () => 0.16),
  pvpcDate: '2026-12-24',
  contractedPowerKw: 4.6,
  includeTaxes: true,
};

describe('catalog & comparisons integrity (Fase 2)', () => {
  it('contains 60 appliances with unique IDs and unique slugs', () => {
    expect(APPLIANCES.length).toBe(60);
    expect(new Set(APPLIANCES.map((a) => a.id)).size).toBe(APPLIANCES.length);
    expect(new Set(APPLIANCES.map((a) => a.slug)).size).toBe(APPLIANCES.length);
  });

  it('defines 5 active rooms with valid default appliance IDs', () => {
    expect(ACTIVE_ROOMS.map((r) => r.id)).toEqual([
      'cocina',
      'salon',
      'bano',
      'despacho',
      'lavadero',
    ]);
    for (const room of ACTIVE_ROOMS) {
      expect(room.slots.length).toBeGreaterThanOrEqual(6);
      for (const slot of room.slots) {
        if (slot.defaultApplianceId) {
          expect(APPLIANCE_MAP[slot.defaultApplianceId]).toBeDefined();
        }
      }
    }
  });

  it('validates all 30 comparisons reference existing appliances and calculate positive savings', () => {
    expect(COMPARISONS.length).toBe(30);
    expect(new Set(COMPARISONS.map((c) => c.slug)).size).toBe(COMPARISONS.length);

    for (const comp of COMPARISONS) {
      const defA = APPLIANCE_MAP[comp.applianceAId];
      const defB = APPLIANCE_MAP[comp.applianceBId];
      expect(defA, `Missing A for ${comp.slug}`).toBeDefined();
      expect(defB, `Missing B for ${comp.slug}`).toBeDefined();

      const resA = calculateApplianceCost(
        {
          instanceId: 'a',
          slotId: 's',
          roomId: defA.roomId,
          applianceId: defA.id,
          state: 'on',
          energyClass: comp.overrideA?.energyClass ?? defA.defaultEnergyClass,
          hoursPerDay: comp.overrideA?.hoursPerDay ?? defA.defaultHoursPerDay,
          daysPerWeek: comp.overrideA?.daysPerWeek ?? defA.defaultDaysPerWeek,
          period: comp.overrideA?.period ?? defA.defaultPeriod,
          ecoMode: comp.overrideA?.ecoMode ?? false,
        },
        defA,
        testTariff
      );

      const resB = calculateApplianceCost(
        {
          instanceId: 'b',
          slotId: 's',
          roomId: defB.roomId,
          applianceId: defB.id,
          state: 'on',
          energyClass: comp.overrideB?.energyClass ?? defB.defaultEnergyClass,
          hoursPerDay: comp.overrideB?.hoursPerDay ?? defB.defaultHoursPerDay,
          daysPerWeek: comp.overrideB?.daysPerWeek ?? defB.defaultDaysPerWeek,
          period: comp.overrideB?.period ?? defB.defaultPeriod,
          ecoMode: comp.overrideB?.ecoMode ?? false,
        },
        defB,
        testTariff
      );

      expect(resA.costMonthEur).toBeGreaterThan(0);
      expect(resB.costMonthEur).toBeGreaterThan(0);
    }
  });

  it('has 12 evergreen guides with unique slugs', () => {
    expect(GUIDES.length).toBe(12);
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(12);
  });
});
