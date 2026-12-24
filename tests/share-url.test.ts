import { describe, expect, it } from 'vitest';
import {
  buildShareUrl,
  decodeShareState,
  encodeShareState,
  type ShareableHouseState,
} from '../src/lib/share-url';

const sampleState: ShareableHouseState = {
  roomId: 'lavadero',
  tariff: {
    mode: '20td',
    fixedPrice: 0.15,
    puntaPrice: 0.25,
    llanoPrice: 0.16,
    vallePrice: 0.09,
    contractedPowerKw: 5.75,
    includeTaxes: true,
  },
  placed: [
    {
      instanceId: 'g-wallbox-1',
      slotId: 'g-wallbox',
      roomId: 'lavadero',
      applianceId: 'wallbox-ev',
      state: 'on',
      energyClass: 'A',
      hoursPerDay: 3.5,
      daysPerWeek: 4,
      period: 'valle',
      ecoMode: true,
      customWatts: 3700,
    },
    {
      instanceId: 'g-washer-1',
      slotId: 'g-washer',
      roomId: 'lavadero',
      applianceId: 'lavadora',
      state: 'standby',
      energyClass: 'C',
      hoursPerDay: 1.5,
      daysPerWeek: 5,
      period: 'llano',
      ecoMode: false,
    },
  ],
};

describe('share-url', () => {
  it('roundtrips room, tariff, appliances, ecoMode, and customWatts cleanly', () => {
    const encoded = encodeShareState(sampleState);
    expect(encoded).toMatch(/^[A-Za-z0-9\-_]+$/);

    const decoded = decodeShareState(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded!.roomId).toBe('lavadero');
    expect(decoded!.tariff).toEqual(sampleState.tariff);
    expect(decoded!.placed).toHaveLength(2);

    const wallbox = decoded!.placed[0];
    expect(wallbox.applianceId).toBe('wallbox-ev');
    expect(wallbox.ecoMode).toBe(true);
    expect(wallbox.customWatts).toBe(3700);
    expect(wallbox.period).toBe('valle');
    expect(wallbox.hoursPerDay).toBe(3.5);
  });

  it('builds a valid URL containing the state query parameter', () => {
    const url = buildShareUrl('https://hogar-energetico-3d.vercel.app/', sampleState);
    const parsed = new URL(url);
    const param = parsed.searchParams.get('state');
    expect(param).toBeTruthy();
    expect(decodeShareState(param!)?.roomId).toBe('lavadero');
  });

  it('returns null safely on corrupted, invalid, or oversized strings', () => {
    expect(decodeShareState('')).toBeNull();
    expect(decodeShareState('not-valid-base64!!!')).toBeNull();
    expect(decodeShareState('a'.repeat(9000))).toBeNull();
    const badJson = Buffer.from('{"v":99,"r":"marte"}').toString('base64url');
    expect(decodeShareState(badJson)).toBeNull();
  });

  it('filters unknown appliance IDs and clamps out-of-range numeric values', () => {
    const crafted = {
      v: 1,
      r: 'cocina',
      t: { m: 'fija', f: 99, p: -2, l: 0.15, v: 0.1, k: 100, x: 1 },
      p: [
        ['k-oven', 'aparato-inexistente', 'on', 'A', 2, 5, 'punta', 0, null],
        ['k-oven', 'horno-elec', 'on', 'D', 48, 20, 'punta', 1, 99999],
      ],
    };
    const encoded = Buffer.from(JSON.stringify(crafted)).toString('base64url');
    const decoded = decodeShareState(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded!.tariff.fixedPrice).toBe(5);
    expect(decoded!.tariff.puntaPrice).toBe(0);
    expect(decoded!.tariff.contractedPowerKw).toBe(20);
    expect(decoded!.placed).toHaveLength(1);
    expect(decoded!.placed[0].hoursPerDay).toBe(24);
    expect(decoded!.placed[0].daysPerWeek).toBe(7);
    expect(decoded!.placed[0].customWatts).toBe(15000);
  });
});
