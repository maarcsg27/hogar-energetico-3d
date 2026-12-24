import type { PlacedAppliance, RoomDef, RoomId } from '../lib/types';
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
];

export const PHASE1_ROOMS = ROOMS.filter((r) => r.availableInPhase === 1);

export function getRoomById(id: RoomId): RoomDef | undefined {
  return ROOMS.find((room) => room.id === id);
}

export function buildDefaultPlacedForRoom(roomId: RoomId): PlacedAppliance[] {
  const room = getRoomById(roomId);
  if (!room) return [];

  const result: PlacedAppliance[] = [];
  for (const slot of room.slots) {
    if (!slot.defaultApplianceId) continue;
    const def = APPLIANCE_MAP[slot.defaultApplianceId];
    if (!def) continue;
    result.push({
      instanceId: `${slot.id}-${def.id}`,
      slotId: slot.id,
      roomId: room.id,
      applianceId: def.id,
      state: slot.defaultState ?? 'on',
      energyClass: def.defaultEnergyClass,
      hoursPerDay: def.defaultHoursPerDay,
      daysPerWeek: def.defaultDaysPerWeek,
      period: def.defaultPeriod,
      ecoMode: false,
    });
  }
  return result;
}
