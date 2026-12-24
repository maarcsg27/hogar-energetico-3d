import { describe, expect, it } from 'vitest';
import { APPLIANCE_MAP } from '../src/data/appliances';
import { calculateHouseSummary } from '../src/lib/energy-engine';
import { evaluateAvatarReaction } from '../src/lib/avatar-rules';
import type { PlacedAppliance, TariffConfig } from '../src/lib/types';

const tariff: TariffConfig = {
  mode: '20td',
  fixedPrice: 0.15,
  puntaPrice: 0.24,
  llanoPrice: 0.16,
  vallePrice: 0.10,
  pvpcHourly: Array.from({ length: 24 }, (_, h) => (h < 8 ? 0.10 : h >= 10 && h < 14 ? 0.24 : 0.16)),
  pvpcDate: '2026-12-23',
  contractedPowerKw: 4.6,
  includeTaxes: true,
};

describe('avatar-rules', () => {
  it('triggers shock_sweat with actionable CTA when electric radiator runs in punta', () => {
    const placed: PlacedAppliance[] = [
      {
        instanceId: 'heater-1',
        slotId: 'l-heater',
        roomId: 'salon',
        applianceId: 'radiador-elec',
        state: 'on',
        energyClass: 'F',
        hoursPerDay: 5,
        daysPerWeek: 7,
        period: 'punta',
        ecoMode: false,
      },
    ];
    const summary = calculateHouseSummary(placed, APPLIANCE_MAP, tariff);
    const reaction = evaluateAvatarReaction({
      placed,
      selectedInstanceId: 'heater-1',
      applianceMap: APPLIANCE_MAP,
      summary,
      tariff,
    });

    expect(reaction.mood).toBe('shock_sweat');
    expect(reaction.ctaAction).toBeDefined();
    expect(reaction.ctaLabel).toBeTruthy();
  });

  it('triggers thumbs_up_celebrate when user activates Eco mode', () => {
    const placed: PlacedAppliance[] = [
      {
        instanceId: 'dw-1',
        slotId: 'k-dishwasher',
        roomId: 'cocina',
        applianceId: 'lavavajillas',
        state: 'on',
        energyClass: 'D',
        hoursPerDay: 1.5,
        daysPerWeek: 5,
        period: 'valle',
        ecoMode: true,
      },
    ];
    const summary = calculateHouseSummary(placed, APPLIANCE_MAP, tariff);
    const reaction = evaluateAvatarReaction({
      placed,
      selectedInstanceId: 'dw-1',
      applianceMap: APPLIANCE_MAP,
      summary,
      tariff,
      recentEvent: {
        type: 'eco_enabled',
        instanceId: 'dw-1',
        savedEur: 4.2,
        timestamp: 123456,
      },
    });

    expect(reaction.mood).toBe('thumbs_up_celebrate');
    expect(reaction.message).toContain('Eco');
  });

  it('warns about phantom consumption when 3+ appliances are left in standby', () => {
    const placed: PlacedAppliance[] = [
      {
        instanceId: 's-1',
        slotId: 'l-console',
        roomId: 'salon',
        applianceId: 'consola',
        state: 'standby',
        energyClass: 'D',
        hoursPerDay: 2,
        daysPerWeek: 5,
        period: 'auto',
        ecoMode: false,
      },
      {
        instanceId: 's-2',
        slotId: 'l-router',
        roomId: 'salon',
        applianceId: 'router-deco',
        state: 'standby',
        energyClass: 'C',
        hoursPerDay: 24,
        daysPerWeek: 7,
        period: 'auto',
        ecoMode: false,
      },
      {
        instanceId: 's-3',
        slotId: 'k-counter-1',
        roomId: 'cocina',
        applianceId: 'microondas',
        state: 'standby',
        energyClass: 'C',
        hoursPerDay: 0.25,
        daysPerWeek: 7,
        period: 'auto',
        ecoMode: false,
      },
    ];
    const summary = calculateHouseSummary(placed, APPLIANCE_MAP, tariff);
    const reaction = evaluateAvatarReaction({
      placed,
      selectedInstanceId: null,
      applianceMap: APPLIANCE_MAP,
      summary,
      tariff,
    });

    expect(reaction.message.toLowerCase()).toContain('standby');
    expect(reaction.ctaAction?.type).toBe('turn_off_standby');
  });
});
