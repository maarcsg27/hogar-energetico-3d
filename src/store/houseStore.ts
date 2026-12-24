import { create } from 'zustand';
import type {
  AvatarCtaAction,
  AvatarRecentEvent,
  HouseRoomInstance,
  HouseSavingTip,
  IndoorRoomType,
  PlacedAppliance,
  RoomId,
  TariffConfig,
} from '../lib/types';
import { APPLIANCE_MAP } from '../data/appliances';
import {
  DEFAULT_HOUSE_ROOMS,
  ESSENTIAL_24H_APPLIANCE_IDS,
  MAX_HOUSE_ROOMS,
  ROOM_TYPE_LABELS,
  buildDefaultPlacedForRoom,
  getDefaultLiveState,
  getNextFreeGridCell,
  getRoomById,
} from '../data/rooms';
import pvpcFallback from '../data/pvpc-fallback.json';
import { calculateApplianceCost } from '../lib/energy-engine';
import type { ShareableHouseState, ShareableRoomId } from '../lib/share-url';

export type ActiveRoom = ShareableRoomId;
export type ActivePhase1Room = ActiveRoom;
export type PeriodPreview = 'valle' | 'llano' | 'punta';
export type SceneScope = 'overview' | 'room';
export type LivePreset = 'realistic' | 'essentials' | 'all_off' | 'no_standby';

function buildInitialHouseData(): {
  rooms: HouseRoomInstance[];
  placedAppliances: PlacedAppliance[];
} {
  const rooms = DEFAULT_HOUSE_ROOMS.map((r) => ({ ...r }));
  const placedAppliances = rooms.flatMap((r) =>
    buildDefaultPlacedForRoom(r.roomType, r.id)
  );
  return { rooms, placedAppliances };
}

const DEFAULT_TARIFF: TariffConfig = {
  mode: 'pvpc',
  fixedPrice: 0.15,
  puntaPrice: 0.24,
  llanoPrice: 0.16,
  vallePrice: 0.10,
  pvpcHourly: pvpcFallback.hourly,
  pvpcDate: pvpcFallback.date,
  contractedPowerKw: 4.6,
  includeTaxes: true,
};

let uidCounter = 1;
function nextInstanceId(roomInstanceId: string, slotId: string, applianceId: string): string {
  uidCounter += 1;
  return `${roomInstanceId}-${slotId}-${applianceId}-${uidCounter}`;
}

let roomCounter = 10;
function nextRoomInstanceId(roomType: IndoorRoomType): string {
  roomCounter += 1;
  return `room-${roomType}-${roomCounter}`;
}

function getSuggestedRoomName(rooms: HouseRoomInstance[], roomType: IndoorRoomType): string {
  const base = ROOM_TYPE_LABELS[roomType];
  const existingCount = rooms.filter((r) => r.roomType === roomType).length;
  return existingCount === 0 ? base : `${base} ${existingCount + 1}`;
}

const initialHouse = buildInitialHouseData();

export interface HouseStoreState {
  rooms: HouseRoomInstance[];
  sceneScope: SceneScope;
  activeRoomInstanceId: string;
  activeRoomId: ActiveRoom;
  placedAppliances: PlacedAppliance[];
  selectedInstanceId: string | null;
  tariff: TariffConfig;
  activePeriodPreview: PeriodPreview;
  thermalAuraEnabled: boolean;
  viewMode: '3d' | '2d';
  recentEvent: AvatarRecentEvent | null;
  initializedKey: string | null;

  initialize: (
    roomId: ActiveRoom,
    highlightApplianceId?: string,
    initialScope?: SceneScope
  ) => void;
  loadFromShareState: (shared: ShareableHouseState) => void;
  exportShareState: () => ShareableHouseState;
  enterRoom: (roomInstanceId: string) => void;
  exitToHouseOverview: () => void;
  addRoom: (roomType: IndoorRoomType, customName?: string) => string | null;
  renameRoom: (roomInstanceId: string, newName: string) => void;
  removeRoom: (roomInstanceId: string) => void;
  setActiveRoom: (roomId: ActiveRoom) => void;
  selectInstance: (instanceId: string | null) => void;
  addApplianceToSlot: (slotId: string, applianceId: string) => void;
  quickAddAppliance: (applianceId: string) => void;
  removeAppliance: (instanceId: string) => void;
  replaceAppliance: (instanceId: string, newApplianceId: string) => void;
  updateAppliance: (instanceId: string, patch: Partial<PlacedAppliance>) => void;
  setTariff: (patch: Partial<TariffConfig>) => void;
  setActivePeriodPreview: (period: PeriodPreview) => void;
  toggleThermalAura: () => void;
  setViewMode: (mode: '3d' | '2d') => void;
  turnOffAllStandby: (allHouse?: boolean) => void;
  applyLivePreset: (preset: LivePreset, allHouse?: boolean) => void;
  applyAvatarAction: (action: AvatarCtaAction) => void;
  applySavingTip: (tip: HouseSavingTip) => void;
  resetCurrentRoom: () => void;
  resetHouse: (initialScope?: SceneScope) => void;
}

export const useHouseStore = create<HouseStoreState>((set, get) => ({
  rooms: initialHouse.rooms,
  sceneScope: 'overview',
  activeRoomInstanceId: 'room-cocina-1',
  activeRoomId: 'cocina',
  placedAppliances: initialHouse.placedAppliances,
  selectedInstanceId: null,
  tariff: DEFAULT_TARIFF,
  activePeriodPreview: 'llano',
  thermalAuraEnabled: false,
  viewMode: '3d',
  recentEvent: null,
  initializedKey: null,

  initialize: (roomId, highlightApplianceId, initialScope = 'room') => {
    const key = `${initialScope}:${roomId}:${highlightApplianceId ?? ''}`;
    if (get().initializedKey === key) return;

    const { rooms, placedAppliances: basePlaced } = buildInitialHouseData();
    let placed = basePlaced;
    let selectedInstanceId: string | null = null;

    const targetRoom =
      rooms.find((r) => r.roomType === roomId) ?? rooms[0];

    if (highlightApplianceId && targetRoom) {
      const def = APPLIANCE_MAP[highlightApplianceId];
      const existing = placed.find(
        (item) =>
          item.roomInstanceId === targetRoom.id &&
          item.applianceId === highlightApplianceId
      );

      if (existing) {
        placed = placed.map((item) =>
          item.instanceId === existing.instanceId
            ? { ...item, state: 'on', billState: 'on' }
            : item
        );
        selectedInstanceId = existing.instanceId;
      } else if (def) {
        const roomDef = getRoomById(targetRoom.roomType);
        const compatibleSlots = roomDef
          ? roomDef.slots.filter((s) => s.allowedCategories.includes(def.category))
          : [];
        const occupiedSlotIds = new Set(
          placed
            .filter((p) => p.roomInstanceId === targetRoom.id)
            .map((p) => p.slotId)
        );
        const freeSlot = compatibleSlots.find((s) => !occupiedSlotIds.has(s.id));
        const targetSlot = freeSlot ?? compatibleSlots[0] ?? roomDef?.slots[0];

        if (targetSlot) {
          placed = placed.filter(
            (item) =>
              !(item.roomInstanceId === targetRoom.id && item.slotId === targetSlot.id)
          );
          const created: PlacedAppliance = {
            instanceId: nextInstanceId(targetRoom.id, targetSlot.id, def.id),
            slotId: targetSlot.id,
            roomId: targetRoom.roomType,
            roomInstanceId: targetRoom.id,
            applianceId: def.id,
            state: 'on',
            billState: 'on',
            energyClass: def.defaultEnergyClass,
            hoursPerDay: def.defaultHoursPerDay,
            daysPerWeek: def.defaultDaysPerWeek,
            period: def.defaultPeriod,
            ecoMode: false,
          };
          placed.push(created);
          selectedInstanceId = created.instanceId;
        }
      }
    }

    set({
      rooms,
      sceneScope: initialScope,
      activeRoomInstanceId: targetRoom.id,
      activeRoomId: targetRoom.roomType,
      placedAppliances: placed,
      selectedInstanceId,
      recentEvent: null,
      initializedKey: key,
    });
  },

  loadFromShareState: (shared) => {
    if (shared.rooms && shared.rooms.length > 0) {
      const target =
        shared.rooms.find((r) => r.id === shared.activeRoomInstanceId) ??
        shared.rooms[0];
      set((state) => ({
        rooms: shared.rooms!,
        sceneScope: shared.sceneScope ?? 'overview',
        activeRoomInstanceId: target.id,
        activeRoomId: target.roomType,
        placedAppliances: shared.placed,
        selectedInstanceId: null,
        tariff: { ...state.tariff, ...shared.tariff },
        recentEvent: {
          type: 'room_changed',
          label: 'Casa compartida cargada',
          timestamp: Date.now(),
        },
        initializedKey: `shared-v2:${target.id}`,
      }));
      return;
    }

    // Retrocompatibilidad v1
    const base = buildInitialHouseData();
    const targetRoom =
      base.rooms.find((r) => r.roomType === shared.roomId) ?? base.rooms[0];
    const others = base.placedAppliances.filter(
      (item) => item.roomInstanceId !== targetRoom.id
    );
    const tagged = shared.placed.map((item) => ({
      ...item,
      roomInstanceId: targetRoom.id,
    }));

    set((state) => ({
      rooms: base.rooms,
      sceneScope: 'room',
      activeRoomInstanceId: targetRoom.id,
      activeRoomId: targetRoom.roomType,
      placedAppliances: [...others, ...tagged],
      selectedInstanceId: null,
      tariff: { ...state.tariff, ...shared.tariff },
      recentEvent: {
        type: 'room_changed',
        label: 'Configuración compartida cargada',
        timestamp: Date.now(),
      },
      initializedKey: `shared:${targetRoom.id}`,
    }));
  },

  exportShareState: () => {
    const {
      rooms,
      sceneScope,
      activeRoomInstanceId,
      activeRoomId,
      placedAppliances,
      tariff,
    } = get();
    return {
      roomId: activeRoomId,
      sceneScope,
      activeRoomInstanceId,
      rooms,
      tariff: {
        mode: tariff.mode,
        fixedPrice: tariff.fixedPrice,
        puntaPrice: tariff.puntaPrice,
        llanoPrice: tariff.llanoPrice,
        vallePrice: tariff.vallePrice,
        contractedPowerKw: tariff.contractedPowerKw,
        includeTaxes: tariff.includeTaxes,
      },
      placed: placedAppliances,
    };
  },

  enterRoom: (roomInstanceId) => {
    const target = get().rooms.find((r) => r.id === roomInstanceId);
    if (!target) return;
    set({
      sceneScope: 'room',
      activeRoomInstanceId: target.id,
      activeRoomId: target.roomType,
      selectedInstanceId: null,
      recentEvent: {
        type: 'room_changed',
        timestamp: Date.now(),
      },
    });
  },

  exitToHouseOverview: () => {
    set({
      sceneScope: 'overview',
      selectedInstanceId: null,
      recentEvent: null,
    });
  },

  addRoom: (roomType, customName) => {
    const { rooms, placedAppliances } = get();
    if (rooms.length >= MAX_HOUSE_ROOMS) return null;
    const cell = getNextFreeGridCell(rooms);
    if (!cell) return null;

    const id = nextRoomInstanceId(roomType);
    const name = (customName?.trim() || getSuggestedRoomName(rooms, roomType)).slice(0, 32);
    const newRoom: HouseRoomInstance = {
      id,
      roomType,
      name,
      gridCol: cell.gridCol,
      gridRow: cell.gridRow,
    };
    const defaults = buildDefaultPlacedForRoom(roomType, id);

    set({
      rooms: [...rooms, newRoom],
      placedAppliances: [...placedAppliances, ...defaults],
      sceneScope: 'room',
      activeRoomInstanceId: id,
      activeRoomId: roomType,
      selectedInstanceId: null,
      recentEvent: {
        type: 'appliance_added',
        label: `Estancia ${name} añadida`,
        timestamp: Date.now(),
      },
    });

    return id;
  },

  renameRoom: (roomInstanceId, newName) => {
    const clean = newName.trim().slice(0, 32);
    if (!clean) return;
    set((state) => ({
      rooms: state.rooms.map((r) =>
        r.id === roomInstanceId ? { ...r, name: clean } : r
      ),
    }));
  },

  removeRoom: (roomInstanceId) => {
    const { rooms, placedAppliances, activeRoomInstanceId, sceneScope } = get();
    if (rooms.length <= 1) return;
    const nextRooms = rooms.filter((r) => r.id !== roomInstanceId);
    const nextPlaced = placedAppliances.filter(
      (item) => item.roomInstanceId !== roomInstanceId
    );
    const removingActive = activeRoomInstanceId === roomInstanceId;
    const fallbackRoom = nextRooms[0];

    set({
      rooms: nextRooms,
      placedAppliances: nextPlaced,
      activeRoomInstanceId: removingActive ? fallbackRoom.id : activeRoomInstanceId,
      activeRoomId: removingActive ? fallbackRoom.roomType : get().activeRoomId,
      sceneScope: removingActive ? 'overview' : sceneScope,
      selectedInstanceId: removingActive ? null : get().selectedInstanceId,
      recentEvent: null,
    });
  },

  setActiveRoom: (roomId) => {
    const existing = get().rooms.find((r) => r.roomType === roomId);
    if (existing) {
      get().enterRoom(existing.id);
    } else {
      get().addRoom(roomId);
    }
  },

  selectInstance: (instanceId) => {
    set({ selectedInstanceId: instanceId, recentEvent: null });
  },

  addApplianceToSlot: (slotId, applianceId) => {
    const def = APPLIANCE_MAP[applianceId];
    if (!def) return;
    const { activeRoomInstanceId, activeRoomId, placedAppliances } = get();
    const filtered = placedAppliances.filter(
      (item) =>
        !(item.roomInstanceId === activeRoomInstanceId && item.slotId === slotId)
    );
    const created: PlacedAppliance = {
      instanceId: nextInstanceId(activeRoomInstanceId, slotId, def.id),
      slotId,
      roomId: activeRoomId,
      roomInstanceId: activeRoomInstanceId,
      applianceId: def.id,
      state: 'on',
      billState: 'on',
      energyClass: def.defaultEnergyClass,
      hoursPerDay: def.defaultHoursPerDay,
      daysPerWeek: def.defaultDaysPerWeek,
      period: def.defaultPeriod,
      ecoMode: false,
    };
    set({
      placedAppliances: [...filtered, created],
      selectedInstanceId: created.instanceId,
      recentEvent: {
        type: 'appliance_added',
        instanceId: created.instanceId,
        timestamp: Date.now(),
      },
    });
  },

  quickAddAppliance: (applianceId) => {
    const def = APPLIANCE_MAP[applianceId];
    if (!def) return;
    const { activeRoomInstanceId, activeRoomId, placedAppliances } = get();
    const existing = placedAppliances.find(
      (item) =>
        item.roomInstanceId === activeRoomInstanceId &&
        item.applianceId === applianceId
    );
    if (existing) {
      set({ selectedInstanceId: existing.instanceId, recentEvent: null });
      return;
    }

    const room = getRoomById(activeRoomId as RoomId);
    if (!room) return;
    const compatibleSlots = room.slots.filter((s) =>
      s.allowedCategories.includes(def.category)
    );
    const occupied = new Set(
      placedAppliances
        .filter((p) => p.roomInstanceId === activeRoomInstanceId)
        .map((p) => p.slotId)
    );
    const freeSlot = compatibleSlots.find((s) => !occupied.has(s.id));
    const targetSlot = freeSlot ?? compatibleSlots[0] ?? room.slots[0];
    if (!targetSlot) return;

    get().addApplianceToSlot(targetSlot.id, applianceId);
  },

  removeAppliance: (instanceId) => {
    set((state) => ({
      placedAppliances: state.placedAppliances.filter(
        (item) => item.instanceId !== instanceId
      ),
      selectedInstanceId:
        state.selectedInstanceId === instanceId ? null : state.selectedInstanceId,
      recentEvent: null,
    }));
  },

  replaceAppliance: (instanceId, newApplianceId) => {
    const { placedAppliances, tariff } = get();
    const current = placedAppliances.find((item) => item.instanceId === instanceId);
    const newDef = APPLIANCE_MAP[newApplianceId];
    if (!current || !newDef) return;
    const oldDef = APPLIANCE_MAP[current.applianceId];

    const oldCost = oldDef
      ? calculateApplianceCost(
          { ...current, state: current.billState ?? current.state },
          oldDef,
          tariff
        ).costMonthEur
      : 0;
    const riId = current.roomInstanceId ?? get().activeRoomInstanceId;
    const nextBillState = current.billState ?? current.state;
    const nextItem: PlacedAppliance = {
      ...current,
      instanceId: nextInstanceId(riId, current.slotId, newDef.id),
      applianceId: newDef.id,
      billState: nextBillState,
      energyClass: newDef.defaultEnergyClass,
      hoursPerDay:
        current.applianceId === 'horno-elec' && newDef.id === 'freidora-aire'
          ? Math.max(0.25, Number((current.hoursPerDay * 0.65).toFixed(2)))
          : current.hoursPerDay,
      ecoMode: false,
      customWatts: undefined,
    };
    const newCost = calculateApplianceCost(
      { ...nextItem, state: nextItem.billState ?? nextItem.state },
      newDef,
      tariff
    ).costMonthEur;

    set({
      placedAppliances: placedAppliances.map((item) =>
        item.instanceId === instanceId ? nextItem : item
      ),
      selectedInstanceId: nextItem.instanceId,
      recentEvent: {
        type: 'replaced_efficient',
        instanceId: nextItem.instanceId,
        savedEur: Math.max(0, oldCost - newCost),
        timestamp: Date.now(),
      },
    });
  },

  updateAppliance: (instanceId, patch) => {
    const { placedAppliances, tariff } = get();
    const current = placedAppliances.find((item) => item.instanceId === instanceId);
    if (!current) return;
    const def = APPLIANCE_MAP[current.applianceId];
    if (!def) return;

    const updated: PlacedAppliance = { ...current, ...patch };
    const oldCost = calculateApplianceCost(
      { ...current, state: current.billState ?? current.state },
      def,
      tariff
    ).costMonthEur;
    const newCost = calculateApplianceCost(
      { ...updated, state: updated.billState ?? updated.state },
      def,
      tariff
    ).costMonthEur;
    const savedEur = Math.max(0, oldCost - newCost);

    let recentEvent: AvatarRecentEvent | null = null;
    if (patch.ecoMode === true && !current.ecoMode) {
      recentEvent = {
        type: 'eco_enabled',
        instanceId,
        savedEur,
        timestamp: Date.now(),
      };
    } else if (patch.period === 'valle' && current.period !== 'valle') {
      recentEvent = {
        type: 'moved_valle',
        instanceId,
        savedEur,
        timestamp: Date.now(),
      };
    } else if (patch.energyClass && patch.energyClass < current.energyClass) {
      recentEvent = {
        type: 'upgraded_class',
        instanceId,
        savedEur,
        timestamp: Date.now(),
      };
    }

    set({
      placedAppliances: placedAppliances.map((item) =>
        item.instanceId === instanceId ? updated : item
      ),
      recentEvent,
    });
  },

  setTariff: (patch) => {
    set((state) => ({
      tariff: { ...state.tariff, ...patch },
    }));
  },

  setActivePeriodPreview: (period) => {
    set({ activePeriodPreview: period });
  },

  toggleThermalAura: () => {
    set((state) => ({ thermalAuraEnabled: !state.thermalAuraEnabled }));
  },

  setViewMode: (mode) => {
    set({ viewMode: mode });
  },

  turnOffAllStandby: (allHouse = false) => {
    const { placedAppliances, activeRoomInstanceId, tariff } = get();
    let savedEur = 0;
    const nextList = placedAppliances.map((item) => {
      const inTarget = allHouse || item.roomInstanceId === activeRoomInstanceId;
      const effectiveBill = item.billState ?? item.state;
      if (inTarget && (effectiveBill === 'standby' || item.state === 'standby')) {
        const def = APPLIANCE_MAP[item.applianceId];
        if (def && effectiveBill === 'standby') {
          savedEur += calculateApplianceCost(
            { ...item, state: 'standby' },
            def,
            tariff
          ).costMonthEur;
        }
        return {
          ...item,
          billState: effectiveBill === 'standby' ? ('off' as const) : effectiveBill,
          state: item.state === 'standby' ? ('off' as const) : item.state,
        };
      }
      return item;
    });
    set({
      placedAppliances: nextList,
      recentEvent: {
        type: 'turned_off_standby',
        savedEur,
        timestamp: Date.now(),
      },
    });
  },

  applyLivePreset: (preset, allHouse = true) => {
    const { placedAppliances, activeRoomInstanceId } = get();
    const nextList = placedAppliances.map((item) => {
      const inTarget = allHouse || item.roomInstanceId === activeRoomInstanceId;
      if (!inTarget) return item;

      if (preset === 'realistic') {
        return { ...item, state: getDefaultLiveState(item.slotId, 'off') };
      }
      if (preset === 'essentials') {
        return {
          ...item,
          state: ESSENTIAL_24H_APPLIANCE_IDS.has(item.applianceId)
            ? ('on' as const)
            : ('off' as const),
        };
      }
      if (preset === 'all_off') {
        return { ...item, state: 'off' as const };
      }
      // 'no_standby'
      return item.state === 'standby' ? { ...item, state: 'off' as const } : item;
    });
    set({ placedAppliances: nextList, recentEvent: null });
  },

  applyAvatarAction: (action) => {
    switch (action.type) {
      case 'apply_eco':
        get().updateAppliance(action.instanceId, { ecoMode: true });
        break;
      case 'move_valle':
        get().updateAppliance(action.instanceId, { period: 'valle' });
        get().setActivePeriodPreview('valle');
        break;
      case 'turn_off_standby':
        get().turnOffAllStandby(get().sceneScope === 'overview');
        break;
      case 'replace':
        get().replaceAppliance(action.instanceId, action.newApplianceId);
        break;
      default:
        break;
    }
  },

  applySavingTip: (tip) => {
    if (tip.actionType === 'turn_off_standby') {
      get().turnOffAllStandby(get().sceneScope === 'overview');
      return;
    }
    if (!tip.instanceId) return;
    if (tip.actionType === 'eco') {
      get().updateAppliance(tip.instanceId, { ecoMode: true });
    } else if (tip.actionType === 'valle') {
      get().updateAppliance(tip.instanceId, { period: 'valle' });
      get().setActivePeriodPreview('valle');
    } else if (tip.actionType === 'upgrade_class') {
      get().updateAppliance(tip.instanceId, { energyClass: 'A' });
    } else if (tip.actionType === 'replace' && tip.targetApplianceId) {
      get().replaceAppliance(tip.instanceId, tip.targetApplianceId);
    }
  },

  resetCurrentRoom: () => {
    const { activeRoomInstanceId, activeRoomId, placedAppliances } = get();
    const others = placedAppliances.filter(
      (item) => item.roomInstanceId !== activeRoomInstanceId
    );
    const defaults = buildDefaultPlacedForRoom(activeRoomId, activeRoomInstanceId);
    set({
      placedAppliances: [...others, ...defaults],
      selectedInstanceId: null,
      recentEvent: null,
    });
  },

  resetHouse: (initialScope = 'overview') => {
    const fresh = buildInitialHouseData();
    set({
      rooms: fresh.rooms,
      placedAppliances: fresh.placedAppliances,
      sceneScope: initialScope,
      activeRoomInstanceId: 'room-cocina-1',
      activeRoomId: 'cocina',
      selectedInstanceId: null,
      recentEvent: null,
      initializedKey: null,
    });
  },
}));
