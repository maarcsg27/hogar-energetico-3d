import type {
  ApplianceState,
  HouseRoomInstance,
  IndoorRoomType,
  PlacedAppliance,
  RoomDef,
  RoomId,
} from '../lib/types';
import { APPLIANCE_MAP } from './appliances';

export const ROOMS: RoomDef[] = [
  {
    id: 'cocina',
    slug: 'cocina',
    name: 'Cocina',
    description:
      'Analiza el frigorífico 24 h, horno, vitrocerámica frente a inducción, freidora de aire, lavavajillas y pequeños electrodomésticos en un diorama 3D interactivo.',
    floorColor: '#F3EFE6',
    wallColor: '#EFEAE0',
    availableInPhase: 1,
    slots: [
      {
        id: 'k-fridge',
        roomId: 'cocina',
        position: [-2.2, 0, -2.1],
        rotationY: 0,
        allowedCategories: ['refrigeracion'],
        avatarStop: [-1.4, 0, -1.0],
        defaultApplianceId: 'frigo-combi',
        defaultState: 'on',
      },
      {
        id: 'k-oven',
        roomId: 'cocina',
        position: [-0.9, 0, -2.2],
        rotationY: 0,
        allowedCategories: ['coccion'],
        avatarStop: [-0.85, 0, -1.0],
        defaultApplianceId: 'horno-elec',
        defaultState: 'on',
      },
      {
        id: 'k-cooktop',
        roomId: 'cocina',
        position: [-0.9, 0.92, -2.2],
        rotationY: 0,
        allowedCategories: ['coccion'],
        avatarStop: [-0.85, 0, -1.0],
        defaultApplianceId: 'vitro',
        defaultState: 'on',
      },
      {
        id: 'k-hood',
        roomId: 'cocina',
        position: [-0.9, 2.05, -2.55],
        rotationY: 0,
        allowedCategories: ['pequeno_cocina'],
        avatarStop: [-0.7, 0, -1.0],
        defaultApplianceId: 'campana',
        defaultState: 'on',
      },
      {
        id: 'k-dishwasher',
        roomId: 'cocina',
        position: [0.3, 0, -2.2],
        rotationY: 0,
        allowedCategories: ['lavado'],
        avatarStop: [0.35, 0, -1.0],
        defaultApplianceId: 'lavavajillas',
        defaultState: 'on',
      },
      {
        id: 'k-counter-1',
        roomId: 'cocina',
        position: [0.3, 0.92, -2.2],
        rotationY: 0,
        allowedCategories: ['pequeno_cocina'],
        avatarStop: [0.35, 0, -1.0],
        defaultApplianceId: 'microondas',
        defaultState: 'on',
      },
      {
        id: 'k-counter-2',
        roomId: 'cocina',
        position: [1.4, 0.92, -2.2],
        rotationY: 0,
        allowedCategories: ['pequeno_cocina'],
        avatarStop: [1.25, 0, -1.0],
        defaultApplianceId: 'cafetera-capsulas',
        defaultState: 'standby',
      },
      {
        id: 'k-counter-3',
        roomId: 'cocina',
        position: [-2.1, 0.92, -0.4],
        rotationY: Math.PI / 2,
        allowedCategories: ['pequeno_cocina'],
        avatarStop: [-1.05, 0, -0.35],
        defaultApplianceId: 'freidora-aire',
        defaultState: 'standby',
      },
      {
        id: 'k-freezer',
        roomId: 'cocina',
        position: [2.15, 0, -1.9],
        rotationY: -0.25,
        allowedCategories: ['refrigeracion'],
        avatarStop: [1.45, 0, -0.95],
      },
    ],
  },
  {
    id: 'salon',
    slug: 'salon',
    name: 'Salón',
    description:
      'Simula el impacto del aire acondicionado split, radiador eléctrico, televisor OLED frente a LED, videoconsola, router 24 h, ventilador y lámpara halógena.',
    floorColor: '#C9A27A',
    wallColor: '#F3EEE6',
    availableInPhase: 1,
    slots: [
      {
        id: 'l-tv',
        roomId: 'salon',
        position: [0.0, 0.55, -2.4],
        rotationY: 0,
        allowedCategories: ['ocio'],
        avatarStop: [0.0, 0, -1.15],
        defaultApplianceId: 'tv-led-55',
        defaultState: 'on',
      },
      {
        id: 'l-console',
        roomId: 'salon',
        position: [-0.9, 0.45, -2.35],
        rotationY: 0,
        allowedCategories: ['ocio'],
        avatarStop: [-0.85, 0, -1.15],
        defaultApplianceId: 'consola',
        defaultState: 'standby',
      },
      {
        id: 'l-router',
        roomId: 'salon',
        position: [0.9, 0.45, -2.35],
        rotationY: 0,
        allowedCategories: ['ocio'],
        avatarStop: [0.85, 0, -1.15],
        defaultApplianceId: 'router-deco',
        defaultState: 'on',
      },
      {
        id: 'l-ac',
        roomId: 'salon',
        position: [-2.78, 2.4, 0.2],
        rotationY: Math.PI / 2,
        allowedCategories: ['climatizacion'],
        avatarStop: [-1.55, 0, 0.25],
        defaultApplianceId: 'ac-split',
        defaultState: 'on',
      },
      {
        id: 'l-heater',
        roomId: 'salon',
        position: [1.8, 0, -2.35],
        rotationY: 0,
        allowedCategories: ['calefaccion'],
        avatarStop: [1.5, 0, -1.1],
        defaultApplianceId: 'radiador-elec',
        defaultState: 'on',
      },
      {
        id: 'l-ceiling-fan',
        roomId: 'salon',
        position: [0.0, 2.95, 0.0],
        rotationY: 0,
        allowedCategories: ['climatizacion'],
        avatarStop: [0.8, 0, 0.5],
        defaultApplianceId: 'ventilador-techo',
        defaultState: 'on',
      },
      {
        id: 'l-lamp',
        roomId: 'salon',
        position: [-2.1, 0, 1.5],
        rotationY: 0,
        allowedCategories: ['iluminacion'],
        avatarStop: [-1.15, 0, 1.15],
        defaultApplianceId: 'lampara-halogena',
        defaultState: 'on',
      },
      {
        id: 'l-humidifier',
        roomId: 'salon',
        position: [2.0, 0, 1.2],
        rotationY: -0.7,
        allowedCategories: ['calefaccion', 'climatizacion'],
        avatarStop: [1.2, 0, 0.95],
      },
    ],
  },
  {
    id: 'bano',
    slug: 'bano',
    name: 'Baño',
    description:
      'Calcula el consumo del termo eléctrico frente a aerotermia ACS, toallero eléctrico, calefactor de baño, secador de pelo, espejo LED y extractor.',
    floorColor: '#E2EEF0',
    wallColor: '#F4F8F9',
    availableInPhase: 2,
    slots: [
      {
        id: 'b-water-heater',
        roomId: 'bano',
        position: [-2.2, 0.85, -2.2],
        rotationY: 0,
        allowedCategories: ['agua_caliente'],
        avatarStop: [-1.35, 0, -1.0],
        defaultApplianceId: 'termo-electrico',
        defaultState: 'on',
      },
      {
        id: 'b-towel-rail',
        roomId: 'bano',
        position: [-2.82, 1.05, 0.55],
        rotationY: Math.PI / 2,
        allowedCategories: ['calefaccion'],
        avatarStop: [-1.55, 0, 0.55],
        defaultApplianceId: 'toallero-electrico',
        defaultState: 'on',
      },
      {
        id: 'b-mirror-led',
        roomId: 'bano',
        position: [0.0, 1.45, -2.86],
        rotationY: 0,
        allowedCategories: ['iluminacion'],
        avatarStop: [0.0, 0, -1.05],
        defaultApplianceId: 'espejo-led',
        defaultState: 'on',
      },
      {
        id: 'b-hairdryer',
        roomId: 'bano',
        position: [0.45, 0.92, -2.3],
        rotationY: 0,
        allowedCategories: ['agua_caliente'],
        avatarStop: [0.55, 0, -1.0],
        defaultApplianceId: 'secador-pelo',
        defaultState: 'off',
      },
      {
        id: 'b-counter',
        roomId: 'bano',
        position: [-0.45, 0.92, -2.3],
        rotationY: 0,
        allowedCategories: ['iluminacion', 'agua_caliente'],
        avatarStop: [-0.4, 0, -1.0],
        defaultApplianceId: 'cepillo-afeitadora',
        defaultState: 'standby',
      },
      {
        id: 'b-extractor',
        roomId: 'bano',
        position: [1.65, 2.35, -2.86],
        rotationY: 0,
        allowedCategories: ['climatizacion'],
        avatarStop: [1.2, 0, -1.1],
        defaultApplianceId: 'extractor-bano',
        defaultState: 'on',
      },
      {
        id: 'b-heater',
        roomId: 'bano',
        position: [1.75, 0, 0.95],
        rotationY: -0.75,
        allowedCategories: ['calefaccion'],
        avatarStop: [0.95, 0, 0.85],
        defaultApplianceId: 'calefactor-bano',
        defaultState: 'on',
      },
    ],
  },
  {
    id: 'despacho',
    slug: 'dormitorio-despacho',
    name: 'Despacho',
    description:
      'Simula el coste del teletrabajo y descanso: PC gamer frente a portátil, monitor 27", A/C dormitorio, radiador eléctrico, regleta de cargadores y manta eléctrica.',
    floorColor: '#D5B594',
    wallColor: '#F5F1EB',
    availableInPhase: 2,
    slots: [
      {
        id: 'd-pc',
        roomId: 'despacho',
        position: [-0.85, 0, -2.15],
        rotationY: 0,
        allowedCategories: ['informatica'],
        avatarStop: [-0.8, 0, -0.9],
        defaultApplianceId: 'pc-gamer',
        defaultState: 'on',
      },
      {
        id: 'd-monitor',
        roomId: 'despacho',
        position: [0.15, 0.78, -2.38],
        rotationY: 0,
        allowedCategories: ['informatica'],
        avatarStop: [0.15, 0, -0.95],
        defaultApplianceId: 'monitor-27',
        defaultState: 'on',
      },
      {
        id: 'd-laptop',
        roomId: 'despacho',
        position: [0.9, 0.78, -2.25],
        rotationY: -0.2,
        allowedCategories: ['informatica'],
        avatarStop: [0.9, 0, -0.95],
      },
      {
        id: 'd-desk-lamp',
        roomId: 'despacho',
        position: [-0.45, 0.78, -2.35],
        rotationY: 0,
        allowedCategories: ['iluminacion'],
        avatarStop: [-0.4, 0, -0.95],
        defaultApplianceId: 'lampara-escritorio-led',
        defaultState: 'on',
      },
      {
        id: 'd-ac',
        roomId: 'despacho',
        position: [-2.78, 2.38, -0.5],
        rotationY: Math.PI / 2,
        allowedCategories: ['climatizacion'],
        avatarStop: [-1.5, 0, -0.4],
        defaultApplianceId: 'ac-dormitorio',
        defaultState: 'off',
      },
      {
        id: 'd-heater',
        roomId: 'despacho',
        position: [2.05, 0, -2.25],
        rotationY: 0,
        allowedCategories: ['calefaccion'],
        avatarStop: [1.55, 0, -1.0],
        defaultApplianceId: 'radiador-dormitorio',
        defaultState: 'on',
      },
      {
        id: 'd-chargers',
        roomId: 'despacho',
        position: [0.95, 0.04, -1.75],
        rotationY: 0,
        allowedCategories: ['informatica'],
        avatarStop: [0.95, 0, -0.75],
        defaultApplianceId: 'regleta-cargadores',
        defaultState: 'standby',
      },
      {
        id: 'd-blanket',
        roomId: 'despacho',
        position: [-1.55, 0.52, 1.35],
        rotationY: 0,
        allowedCategories: ['calefaccion'],
        avatarStop: [-0.45, 0, 1.15],
        defaultApplianceId: 'manta-electrica',
        defaultState: 'on',
      },
    ],
  },
  {
    id: 'lavadero',
    slug: 'lavadero-garaje',
    name: 'Lavadero',
    description:
      'Evalúa la lavadora Eco, secadora de condensación frente a bomba de calor, arcón congelador, plancha, aspirador, deshumidificador y cargador Wallbox EV.',
    floorColor: '#E5E7EB',
    wallColor: '#F3F4F6',
    availableInPhase: 2,
    slots: [
      {
        id: 'g-washer',
        roomId: 'lavadero',
        position: [-1.95, 0, -2.2],
        rotationY: 0,
        allowedCategories: ['lavado'],
        avatarStop: [-1.6, 0, -0.95],
        defaultApplianceId: 'lavadora',
        defaultState: 'on',
      },
      {
        id: 'g-dryer',
        roomId: 'lavadero',
        position: [-0.85, 0, -2.2],
        rotationY: 0,
        allowedCategories: ['lavado'],
        avatarStop: [-0.75, 0, -0.95],
        defaultApplianceId: 'secadora-condensacion',
        defaultState: 'on',
      },
      {
        id: 'g-freezer',
        roomId: 'lavadero',
        position: [0.55, 0, -2.2],
        rotationY: 0,
        allowedCategories: ['refrigeracion'],
        avatarStop: [0.55, 0, -0.95],
        defaultApplianceId: 'arcon-congelador',
        defaultState: 'on',
      },
      {
        id: 'g-iron',
        roomId: 'lavadero',
        position: [1.85, 0.85, -2.2],
        rotationY: 0,
        allowedCategories: ['lavado'],
        avatarStop: [1.45, 0, -0.95],
        defaultApplianceId: 'plancha-vapor',
        defaultState: 'off',
      },
      {
        id: 'g-vacuum',
        roomId: 'lavadero',
        position: [2.25, 0, -0.45],
        rotationY: -Math.PI / 2,
        allowedCategories: ['lavado'],
        avatarStop: [1.35, 0, -0.35],
        defaultApplianceId: 'aspirador-sin-cable',
        defaultState: 'standby',
      },
      {
        id: 'g-dehumidifier',
        roomId: 'lavadero',
        position: [1.9, 0, 1.35],
        rotationY: -0.7,
        allowedCategories: ['climatizacion'],
        avatarStop: [1.0, 0, 1.0],
        defaultApplianceId: 'deshumidificador',
        defaultState: 'on',
      },
      {
        id: 'g-wallbox',
        roomId: 'lavadero',
        position: [-2.8, 1.32, 0.9],
        rotationY: Math.PI / 2,
        allowedCategories: ['movilidad'],
        avatarStop: [-1.45, 0, 0.9],
        defaultApplianceId: 'wallbox-ev',
        defaultState: 'on',
      },
    ],
  },
];

export const PHASE1_ROOMS = ROOMS.filter((r) => r.availableInPhase === 1);
export const ACTIVE_ROOMS = ROOMS.filter((r) => r.availableInPhase <= 2);

export function getRoomById(id: RoomId): RoomDef | undefined {
  return ROOMS.find((room) => room.id === id);
}

export function getRoomBySlug(slug: string): RoomDef | undefined {
  return ROOMS.find((room) => room.slug === slug);
}

export const MAX_HOUSE_ROOMS = 12;
export const GRID_COLS = 4;
export const GRID_ROWS = 3;

export const DEFAULT_HOUSE_ROOMS: HouseRoomInstance[] = [
  { id: 'room-bano-1', roomType: 'bano', name: 'Baño', gridCol: 0, gridRow: 0 },
  { id: 'room-despacho-1', roomType: 'despacho', name: 'Dormitorio', gridCol: 1, gridRow: 0 },
  { id: 'room-lavadero-1', roomType: 'lavadero', name: 'Lavadero', gridCol: 2, gridRow: 0 },
  { id: 'room-salon-1', roomType: 'salon', name: 'Salón', gridCol: 0, gridRow: 1 },
  { id: 'room-cocina-1', roomType: 'cocina', name: 'Cocina', gridCol: 1, gridRow: 1 },
];

export const ROOM_TYPE_LABELS: Record<IndoorRoomType, string> = {
  cocina: 'Cocina',
  salon: 'Salón',
  bano: 'Baño',
  despacho: 'Dormitorio',
  lavadero: 'Lavadero',
};

const PREFERRED_GRID_ORDER: Array<{ gridCol: number; gridRow: number }> = [
  { gridCol: 0, gridRow: 0 },
  { gridCol: 1, gridRow: 0 },
  { gridCol: 2, gridRow: 0 },
  { gridCol: 0, gridRow: 1 },
  { gridCol: 1, gridRow: 1 },
  { gridCol: 2, gridRow: 1 },
  { gridCol: 3, gridRow: 0 },
  { gridCol: 3, gridRow: 1 },
  { gridCol: 0, gridRow: 2 },
  { gridCol: 1, gridRow: 2 },
  { gridCol: 2, gridRow: 2 },
  { gridCol: 3, gridRow: 2 },
];

export function getNextFreeGridCell(
  rooms: HouseRoomInstance[]
): { gridCol: number; gridRow: number } | null {
  if (rooms.length >= MAX_HOUSE_ROOMS) return null;
  const occupied = new Set(rooms.map((r) => `${r.gridCol},${r.gridRow}`));
  for (const cell of PREFERRED_GRID_ORDER) {
    if (!occupied.has(`${cell.gridCol},${cell.gridRow}`)) {
      return cell;
    }
  }
  return null;
}

/**
 * Escena típica realista de tarde en una vivienda española (~2,5 kW simultáneos)
 * para el simulador de potencia EN DIRECTO (no todos los aparatos a la vez).
 */
export const DEFAULT_LIVE_STATES_BY_SLOT: Record<string, ApplianceState> = {
  // Cocina
  'k-fridge': 'on',
  'k-cooktop': 'on',
  'k-counter-1': 'standby',
  'k-counter-2': 'standby',
  'k-counter-3': 'standby',
  'k-oven': 'off',
  'k-hood': 'off',
  'k-dishwasher': 'off',
  // Salón
  'l-tv': 'on',
  'l-router': 'on',
  'l-lamp': 'on',
  'l-console': 'standby',
  'l-ac': 'off',
  'l-heater': 'off',
  'l-ceiling-fan': 'off',
  // Baño
  'b-mirror-led': 'on',
  'b-counter': 'standby',
  'b-water-heater': 'off',
  'b-towel-rail': 'off',
  'b-hairdryer': 'off',
  'b-extractor': 'off',
  'b-heater': 'off',
  // Dormitorio / Despacho
  'd-pc': 'on',
  'd-monitor': 'on',
  'd-desk-lamp': 'on',
  'd-chargers': 'standby',
  'd-ac': 'off',
  'd-heater': 'off',
  'd-blanket': 'off',
  // Lavadero / Garaje
  'g-freezer': 'on',
  'g-vacuum': 'standby',
  'g-washer': 'off',
  'g-dryer': 'off',
  'g-iron': 'off',
  'g-dehumidifier': 'off',
  'g-wallbox': 'off',
};

export const ESSENTIAL_24H_APPLIANCE_IDS = new Set([
  'frigo-combi',
  'frigo-americano',
  'congelador-vertical',
  'arcon-congelador',
  'router-deco',
]);

export function getDefaultLiveState(
  slotId: string,
  fallback: ApplianceState = 'off'
): ApplianceState {
  return DEFAULT_LIVE_STATES_BY_SLOT[slotId] ?? fallback;
}

export function buildDefaultPlacedForRoom(
  roomId: RoomId,
  roomInstanceId?: string
): PlacedAppliance[] {
  const room = getRoomById(roomId);
  if (!room) return [];

  const result: PlacedAppliance[] = [];
  for (const slot of room.slots) {
    if (!slot.defaultApplianceId) continue;
    const def = APPLIANCE_MAP[slot.defaultApplianceId];
    if (!def) continue;
    const routineState = slot.defaultState ?? 'on';
    result.push({
      instanceId: roomInstanceId
        ? `${roomInstanceId}-${slot.id}-${def.id}`
        : `${slot.id}-${def.id}`,
      slotId: slot.id,
      roomId: room.id,
      roomInstanceId,
      applianceId: def.id,
      state: getDefaultLiveState(slot.id, 'off'),
      billState: routineState,
      energyClass: def.defaultEnergyClass,
      hoursPerDay: def.defaultHoursPerDay,
      daysPerWeek: def.defaultDaysPerWeek,
      period: def.defaultPeriod,
      ecoMode: false,
    });
  }
  return result;
}
