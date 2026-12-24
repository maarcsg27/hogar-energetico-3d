import { create } from 'zustand';
import type {
  AvatarCtaAction,
  AvatarRecentEvent,
  HouseSavingTip,
  PlacedAppliance,
  RoomId,
  TariffConfig,
} from '../lib/types';
import { APPLIANCE_MAP } from '../data/appliances';
import { buildDefaultPlacedForRoom, getRoomById } from '../data/rooms';
import pvpcFallback from '../data/pvpc-fallback.json';
import { calculateApplianceCost } from '../lib/energy-engine';
import type { ShareableHouseState, ShareableRoomId } from '../lib/share-url';

export type ActiveRoom = ShareableRoomId;
export type ActivePhase1Room = ActiveRoom;
export type PeriodPreview = 'valle' | 'llano' | 'punta';

const ACTIVE_ROOM_IDS: ActiveRoom[] = ['cocina', 'salon', 'bano', 'despacho', 'lavadero'];

function buildInitialPlaced(): PlacedAppliance[] {
  return ACTIVE_ROOM_IDS.flatMap((roomId) => buildDefaultPlacedForRoom(roomId));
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
function nextInstanceId(slotId: string, applianceId: string): string {
  uidCounter += 1;
  return `${slotId}-${applianceId}-${uidCounter}`;
}

export interface HouseStoreState {
  activeRoomId: ActiveRoom;
  placedAppliances: PlacedAppliance[];
  selectedInstanceId: string | null;
  tariff: TariffConfig;
  activePeriodPreview: PeriodPreview;
  thermalAuraEnabled: boolean;
  viewMode: '3d' | '2d';
  recentEvent: AvatarRecentEvent | null;
  initializedKey: string | null;

  initialize: (roomId: ActiveRoom, highlightApplianceId?: string) => void;
  loadFromShareState: (shared: ShareableHouseState) => void;
  exportShareState: () => ShareableHouseState;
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
  turnOffAllStandby: () => void;
  applyAvatarAction: (action: AvatarCtaAction) => void;
  applySavingTip: (tip: HouseSavingTip) => void;
  resetCurrentRoom: () => void;
}

export const useHouseStore = create<HouseStoreState>((set, get) => ({
  activeRoomId: 'cocina',
  placedAppliances: buildInitialPlaced(),
  selectedInstanceId: null,
  tariff: DEFAULT_TARIFF,
  activePeriodPreview: 'llano',
  thermalAuraEnabled: false,
  viewMode: '3d',
  recentEvent: null,
  initializedKey: null,

  initialize: (roomId, highlightApplianceId) => {
    const key = `${roomId}:${highlightApplianceId ?? ''}`;
    if (get().initializedKey === key) return;

    let placed = buildInitialPlaced();
    let selectedInstanceId: string | null = null;

    if (highlightApplianceId) {
      const def = APPLIANCE_MAP[highlightApplianceId];
      const existing = placed.find(
        (item) => item.roomId === roomId && item.applianceId === highlightApplianceId
      );

      if (existing) {
        placed = placed.map((item) =>
          item.instanceId === existing.instanceId
            ? { ...item, state: 'on' }
            : item
        );
        selectedInstanceId = existing.instanceId;
      } else if (def) {
        const room = getRoomById(roomId);
        const compatibleSlots = room
          ? room.slots.filter((s) => s.allowedCategories.includes(def.category))
          : [];
        const occupiedSlotIds = new Set(
          placed.filter((p) => p.roomId === roomId).map((p) => p.slotId)
        );
        const freeSlot = compatibleSlots.find((s) => !occupiedSlotIds.has(s.id));
        const targetSlot = freeSlot ?? compatibleSlots[0] ?? room?.slots[0];

        if (targetSlot) {
          placed = placed.filter(
            (item) => !(item.roomId === roomId && item.slotId === targetSlot.id)
          );
          const created: PlacedAppliance = {
            instanceId: nextInstanceId(targetSlot.id, def.id),
            slotId: targetSlot.id,
            roomId,
            applianceId: def.id,
            state: 'on',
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
      activeRoomId: roomId,
      placedAppliances: placed,
      selectedInstanceId,
      recentEvent: null,
      initializedKey: key,
    });
  },

  loadFromShareState: (shared) => {
    const others = buildInitialPlaced().filter((item) => item.roomId !== shared.roomId);
    set((state) => ({
      activeRoomId: shared.roomId,
      placedAppliances: [...others, ...shared.placed],
      selectedInstanceId: null,
      tariff: {
        ...state.tariff,
        ...shared.tariff,
      },
      recentEvent: {
        type: 'room_changed',
        label: 'Configuración compartida cargada',
        timestamp: Date.now(),
      },
      initializedKey: `shared:${shared.roomId}`,
    }));
  },

  exportShareState: () => {
    const { activeRoomId, placedAppliances, tariff } = get();
    return {
      roomId: activeRoomId,
      tariff: {
        mode: tariff.mode,
        fixedPrice: tariff.fixedPrice,
        puntaPrice: tariff.puntaPrice,
        llanoPrice: tariff.llanoPrice,
        vallePrice: tariff.vallePrice,
        contractedPowerKw: tariff.contractedPowerKw,
        includeTaxes: tariff.includeTaxes,
      },
      placed: placedAppliances.filter((item) => item.roomId === activeRoomId),
    };
  },

  setActiveRoom: (roomId) => {
    set({
      activeRoomId: roomId,
      selectedInstanceId: null,
      recentEvent: {
        type: 'room_changed',
        timestamp: Date.now(),
      },
    });
  },

  selectInstance: (instanceId) => {
    set({ selectedInstanceId: instanceId, recentEvent: null });
  },

  addApplianceToSlot: (slotId, applianceId) => {
    const def = APPLIANCE_MAP[applianceId];
    if (!def) return;
    const { activeRoomId, placedAppliances } = get();
    const filtered = placedAppliances.filter(
      (item) => !(item.roomId === activeRoomId && item.slotId === slotId)
    );
    const created: PlacedAppliance = {
      instanceId: nextInstanceId(slotId, def.id),
      slotId,
      roomId: activeRoomId,
      applianceId: def.id,
      state: 'on',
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
    const { activeRoomId, placedAppliances } = get();
    const existing = placedAppliances.find(
      (item) => item.roomId === activeRoomId && item.applianceId === applianceId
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
        .filter((p) => p.roomId === activeRoomId)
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
      ? calculateApplianceCost(current, oldDef, tariff).costMonthEur
      : 0;
    const nextItem: PlacedAppliance = {
      ...current,
      instanceId: nextInstanceId(current.slotId, newDef.id),
      applianceId: newDef.id,
      energyClass: newDef.defaultEnergyClass,
      hoursPerDay:
        current.applianceId === 'horno-elec' && newDef.id === 'freidora-aire'
          ? Math.max(0.25, Number((current.hoursPerDay * 0.65).toFixed(2)))
          : current.hoursPerDay,
      ecoMode: false,
      customWatts: undefined,
    };
    const newCost = calculateApplianceCost(nextItem, newDef, tariff).costMonthEur;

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
    const oldCost = calculateApplianceCost(current, def, tariff).costMonthEur;
    const newCost = calculateApplianceCost(updated, def, tariff).costMonthEur;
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

  turnOffAllStandby: () => {
    const { placedAppliances, activeRoomId, tariff } = get();
    let savedEur = 0;
    const nextList = placedAppliances.map((item) => {
      if (item.roomId === activeRoomId && item.state === 'standby') {
        const def = APPLIANCE_MAP[item.applianceId];
        if (def) {
          savedEur += calculateApplianceCost(item, def, tariff).costMonthEur;
        }
        return { ...item, state: 'off' as const };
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
        get().turnOffAllStandby();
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
      get().turnOffAllStandby();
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
    const { activeRoomId, placedAppliances } = get();
    const others = placedAppliances.filter((item) => item.roomId !== activeRoomId);
    const defaults = buildDefaultPlacedForRoom(activeRoomId);
    set({
      placedAppliances: [...others, ...defaults],
      selectedInstanceId: null,
      recentEvent: null,
    });
  },
}));
