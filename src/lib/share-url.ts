import type {
  ApplianceState,
  EnergyClass,
  HouseRoomInstance,
  IndoorRoomType,
  PlacedAppliance,
  RoomId,
  TariffConfig,
  TariffMode,
  TariffPeriod,
} from './types';
import { APPLIANCE_MAP } from '../data/appliances';
import {
  DEFAULT_HOUSE_ROOMS,
  GRID_COLS,
  GRID_ROWS,
  MAX_HOUSE_ROOMS,
  getRoomById,
} from '../data/rooms';

export type ShareableRoomId = IndoorRoomType;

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
  sceneScope?: 'overview' | 'room';
  activeRoomInstanceId?: string;
  rooms?: HouseRoomInstance[];
  tariff: Pick<
    TariffConfig,
    'mode' | 'fixedPrice' | 'puntaPrice' | 'llanoPrice' | 'vallePrice' | 'contractedPowerKw' | 'includeTaxes'
  >;
  placed: PlacedAppliance[];
}

interface CompactPayloadV1 {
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
    string,
    string,
    ApplianceState,
    EnergyClass,
    number,
    number,
    TariffPeriod,
    0 | 1,
    number | null
  ]>;
}

interface CompactPayloadV2 {
  v: 2;
  s: 'overview' | 'room';
  ar: string;
  rs: Array<[string, ShareableRoomId, string, number, number]>;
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
    string, // roomInstanceId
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
  if (!encoded || encoded.length > 24000) return null;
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
  // Si incluye rooms (v2 multi-estancia), serializamos la casa completa
  if (state.rooms && state.rooms.length > 0) {
    const validRoomIds = new Set(state.rooms.map((r) => r.id));
    const filteredPlaced = state.placed.filter(
      (item) => item.roomInstanceId && validRoomIds.has(item.roomInstanceId)
    );
    const payloadV2: CompactPayloadV2 = {
      v: 2,
      s: state.sceneScope ?? 'overview',
      ar: state.activeRoomInstanceId ?? state.rooms[0].id,
      rs: state.rooms.slice(0, MAX_HOUSE_ROOMS).map((r) => [
        r.id,
        r.roomType,
        r.name.slice(0, 32),
        r.gridCol,
        r.gridRow,
      ]),
      t: {
        m: state.tariff.mode,
        f: Number(state.tariff.fixedPrice.toFixed(3)),
        p: Number(state.tariff.puntaPrice.toFixed(3)),
        l: Number(state.tariff.llanoPrice.toFixed(3)),
        v: Number(state.tariff.vallePrice.toFixed(3)),
        k: Number(state.tariff.contractedPowerKw.toFixed(2)),
        x: state.tariff.includeTaxes ? 1 : 0,
      },
      p: filteredPlaced.map((item) => [
        item.roomInstanceId!,
        item.slotId,
        item.applianceId,
        item.state,
        item.energyClass,
        Number(item.hoursPerDay.toFixed(2)),
        Number(item.daysPerWeek.toFixed(2)),
        item.period,
        item.ecoMode ? 1 : 0,
        typeof item.customWatts === 'number' && item.customWatts > 0
          ? Math.round(item.customWatts)
          : null,
      ]),
    };
    return toBase64Url(JSON.stringify(payloadV2));
  }

  // Formato v1 retrocompatible para una sola estancia
  const roomPlaced = state.placed.filter((item) => item.roomId === state.roomId);
  const payloadV1: CompactPayloadV1 = {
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
      Number(item.daysPerWeek.toFixed(2)),
      item.period,
      item.ecoMode ? 1 : 0,
      typeof item.customWatts === 'number' && item.customWatts > 0
        ? Math.round(item.customWatts)
        : null,
    ]),
  };
  return toBase64Url(JSON.stringify(payloadV1));
}

export function decodeShareState(encoded: string): ShareableHouseState | null {
  try {
    const json = fromBase64Url(encoded);
    if (!json) return null;
    const raw = JSON.parse(json) as Partial<CompactPayloadV1 & CompactPayloadV2>;
    if (!raw || typeof raw !== 'object') return null;

    // Decodificador v2 (casa completa multi-estancia)
    if (raw.v === 2) {
      const t = raw.t;
      if (!t || typeof t !== 'object' || !VALID_MODES.has(t.m)) return null;
      if (!Array.isArray(raw.rs) || raw.rs.length === 0) return null;

      const rooms: HouseRoomInstance[] = [];
      const seenIds = new Set<string>();
      const seenCells = new Set<string>();

      for (const entry of raw.rs.slice(0, MAX_HOUSE_ROOMS)) {
        if (!Array.isArray(entry) || entry.length < 5) continue;
        const [id, rType, name, col, row] = entry;
        if (typeof id !== 'string' || !id || seenIds.has(id)) continue;
        if (typeof rType !== 'string' || !VALID_ROOMS.has(rType)) continue;
        const cleanCol = Math.round(clamp(Number(col), 0, GRID_COLS - 1));
        const cleanRow = Math.round(clamp(Number(row), 0, GRID_ROWS - 1));
        const cellKey = `${cleanCol},${cleanRow}`;
        if (seenCells.has(cellKey)) continue;

        seenIds.add(id);
        seenCells.add(cellKey);
        rooms.push({
          id: id.slice(0, 48),
          roomType: rType as IndoorRoomType,
          name: (typeof name === 'string' && name.trim() ? name.trim() : rType).slice(0, 32),
          gridCol: cleanCol,
          gridRow: cleanRow,
        });
      }

      if (rooms.length === 0) return null;
      const roomMap = new Map(rooms.map((r) => [r.id, r]));
      const activeRoom =
        (typeof raw.ar === 'string' && roomMap.get(raw.ar)) || rooms[0];

      const placed: PlacedAppliance[] = [];
      if (Array.isArray(raw.p)) {
        raw.p.forEach((entry, idx) => {
          if (!Array.isArray(entry) || entry.length < 9) return;
          const [riId, slotId, applianceId, st, cls, hrs, days, per, eco, customW] = entry;
          if (typeof riId !== 'string' || !roomMap.has(riId)) return;
          const rInst = roomMap.get(riId)!;
          const roomDef = getRoomById(rInst.roomType);
          if (!roomDef || !roomDef.slots.some((s) => s.id === slotId)) return;
          if (typeof applianceId !== 'string' || !APPLIANCE_MAP[applianceId]) return;
          if (!VALID_STATES.has(st) || !VALID_CLASSES.has(cls) || !VALID_PERIODS.has(per)) return;

          const cleanCustomW =
            typeof customW === 'number' && Number.isFinite(customW) && customW > 0
              ? clamp(Math.round(customW), 5, 15000)
              : undefined;

          placed.push({
            instanceId: `${riId}-${slotId}-${applianceId}-s${idx}`,
            slotId,
            roomId: rInst.roomType,
            roomInstanceId: riId,
            applianceId,
            state: st as ApplianceState,
            energyClass: cls as EnergyClass,
            hoursPerDay: clamp(Number(hrs), 0, 24),
            daysPerWeek: Number(clamp(Number(days), 0, 7).toFixed(2)),
            period: per as TariffPeriod,
            ecoMode: eco === 1,
            customWatts: cleanCustomW,
          });
        });
      }

      return {
        roomId: activeRoom.roomType,
        sceneScope: raw.s === 'room' ? 'room' : 'overview',
        activeRoomInstanceId: activeRoom.id,
        rooms,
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
    }

    // Decodificador v1 (retrocompatible)
    if (raw.v !== 1 || !raw.r || !VALID_ROOMS.has(raw.r)) {
      return null;
    }

    const roomId = raw.r as ShareableRoomId;
    const room = getRoomById(roomId as RoomId);
    if (!room) return null;
    const validSlotIds = new Set(room.slots.map((s) => s.id));
    const defaultInstance =
      DEFAULT_HOUSE_ROOMS.find((r) => r.roomType === roomId)?.id ?? `room-${roomId}-1`;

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
          roomInstanceId: defaultInstance,
          applianceId,
          state: st as ApplianceState,
          energyClass: cls as EnergyClass,
          hoursPerDay: clamp(Number(hrs), 0, 24),
          daysPerWeek: Number(clamp(Number(days), 0, 7).toFixed(2)),
          period: per as TariffPeriod,
          ecoMode: eco === 1,
          customWatts: cleanCustomW,
        });
      });
    }

    return {
      roomId,
      sceneScope: 'room',
      activeRoomInstanceId: defaultInstance,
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
