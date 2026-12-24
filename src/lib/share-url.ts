import type {
  ApplianceState,
  EnergyClass,
  PlacedAppliance,
  RoomId,
  TariffConfig,
  TariffMode,
  TariffPeriod,
} from './types';
import { APPLIANCE_MAP } from '../data/appliances';
import { getRoomById } from '../data/rooms';

export type ShareableRoomId = 'cocina' | 'salon' | 'bano' | 'despacho' | 'lavadero';

const VALID_ROOMS: ReadonlySet<string> = new Set<ShareableRoomId>([
  'cocina',
  'salon',
  'bano',
  'despacho',
  'lavadero',
]);

const VALID_MODES: ReadonlySet<string> = new Set<TariffMode>(['pvpc', '20td', 'fija']);
const VALID_STATES: ReadonlySet<string> = new Set<ApplianceState>(['on', 'standby', 'off']);
const VALID_CLASSES: ReadonlySet<string> = new Set<EnergyClass>([
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
]);
const VALID_PERIODS: ReadonlySet<string> = new Set<TariffPeriod>([
  'punta',
  'llano',
  'valle',
  'auto',
]);

export interface ShareableHouseState {
  roomId: ShareableRoomId;
  tariff: Pick<
    TariffConfig,
    'mode' | 'fixedPrice' | 'puntaPrice' | 'llanoPrice' | 'vallePrice' | 'contractedPowerKw' | 'includeTaxes'
  >;
  placed: PlacedAppliance[];
}

interface CompactPayload {
  v: 1;
  r: ShareableRoomId;
  t: {
    m: TariffMode;
    f: number;
    p: number;
    l: number;
    v: number;
    k: number;
    x: 0 | 1;
  };
  p: Array<[
    string, // slotId
    string, // applianceId
    ApplianceState,
    EnergyClass,
    number, // hoursPerDay
    number, // daysPerWeek
    TariffPeriod,
    0 | 1, // ecoMode
    number | null // customWatts
  ]>;
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function toBase64Url(input: string): string {
  let b64: string;
  if (typeof Buffer !== 'undefined') {
    b64 = Buffer.from(input, 'utf-8').toString('base64');
  } else {
    const bytes = new TextEncoder().encode(input);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    b64 = btoa(binary);
  }
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string | null {
  if (!encoded || encoded.length > 8000) return null;
  if (!/^[A-Za-z0-9\-_]+$/.test(encoded)) return null;
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLen);

  try {
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(base64, 'base64').toString('utf-8');
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeShareState(state: ShareableHouseState): string {
  const roomPlaced = state.placed.filter((item) => item.roomId === state.roomId);
  const payload: CompactPayload = {
    v: 1,
    r: state.roomId,
    t: {
      m: state.tariff.mode,
      f: Number(state.tariff.fixedPrice.toFixed(3)),
      p: Number(state.tariff.puntaPrice.toFixed(3)),
      l: Number(state.tariff.llanoPrice.toFixed(3)),
      v: Number(state.tariff.vallePrice.toFixed(3)),
      k: Number(state.tariff.contractedPowerKw.toFixed(2)),
      x: state.tariff.includeTaxes ? 1 : 0,
    },
    p: roomPlaced.map((item) => [
      item.slotId,
      item.applianceId,
      item.state,
      item.energyClass,
      Number(item.hoursPerDay.toFixed(2)),
      item.daysPerWeek,
      item.period,
      item.ecoMode ? 1 : 0,
      typeof item.customWatts === 'number' && item.customWatts > 0
        ? Math.round(item.customWatts)
        : null,
    ]),
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeShareState(encoded: string): ShareableHouseState | null {
  try {
    const json = fromBase64Url(encoded);
    if (!json) return null;
    const raw = JSON.parse(json) as Partial<CompactPayload>;
    if (!raw || raw.v !== 1 || !raw.r || !VALID_ROOMS.has(raw.r)) {
      return null;
    }

    const roomId = raw.r as ShareableRoomId;
    const room = getRoomById(roomId as RoomId);
    if (!room) return null;
    const validSlotIds = new Set(room.slots.map((s) => s.id));

    const t = raw.t;
    if (!t || typeof t !== 'object' || !VALID_MODES.has(t.m)) {
      return null;
    }

    const placed: PlacedAppliance[] = [];
    if (Array.isArray(raw.p)) {
      raw.p.forEach((entry, idx) => {
        if (!Array.isArray(entry) || entry.length < 8) return;
        const [slotId, applianceId, st, cls, hrs, days, per, eco, customW] = entry;
        if (typeof slotId !== 'string' || !validSlotIds.has(slotId)) return;
        if (typeof applianceId !== 'string' || !APPLIANCE_MAP[applianceId]) return;
        if (!VALID_STATES.has(st) || !VALID_CLASSES.has(cls) || !VALID_PERIODS.has(per)) return;

        const cleanCustomW =
          typeof customW === 'number' && Number.isFinite(customW) && customW > 0
            ? clamp(Math.round(customW), 5, 15000)
            : undefined;

        placed.push({
          instanceId: `${slotId}-${applianceId}-s${idx}`,
          slotId,
          roomId,
          applianceId,
          state: st as ApplianceState,
          energyClass: cls as EnergyClass,
          hoursPerDay: clamp(Number(hrs), 0, 24),
          daysPerWeek: Math.round(clamp(Number(days), 1, 7)),
          period: per as TariffPeriod,
          ecoMode: eco === 1,
          customWatts: cleanCustomW,
        });
      });
    }

    return {
      roomId,
      tariff: {
        mode: t.m as TariffMode,
        fixedPrice: clamp(Number(t.f), 0, 5),
        puntaPrice: clamp(Number(t.p), 0, 5),
        llanoPrice: clamp(Number(t.l), 0, 5),
        vallePrice: clamp(Number(t.v), 0, 5),
        contractedPowerKw: clamp(Number(t.k), 1, 20),
        includeTaxes: t.x === 1,
      },
      placed,
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(baseUrl: string, state: ShareableHouseState): string {
  const encoded = encodeShareState(state);
  const url = new URL(baseUrl);
  url.searchParams.set('state', encoded);
  return url.toString();
}
