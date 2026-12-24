import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_HOUSE_ROOMS,
  MAX_HOUSE_ROOMS,
  getNextFreeGridCell,
} from '../src/data/rooms';
import { useHouseStore } from '../src/store/houseStore';
import { decodeShareState, encodeShareState } from '../src/lib/share-url';

describe('multi-room house engine', () => {
  beforeEach(() => {
    useHouseStore.getState().resetHouse('overview');
  });

  it('starts with 5 default rooms on unique grid cells and exposes a free + cell', () => {
    expect(DEFAULT_HOUSE_ROOMS.length).toBe(5);
    const cells = new Set(DEFAULT_HOUSE_ROOMS.map((r) => `${r.gridCol},${r.gridRow}`));
    expect(cells.size).toBe(5);
    const next = getNextFreeGridCell(DEFAULT_HOUSE_ROOMS);
    expect(next).not.toBeNull();
    expect(cells.has(`${next!.gridCol},${next!.gridRow}`)).toBe(false);
  });

  it('adds a second bathroom with independent appliances and enters it', () => {
    const store = useHouseStore.getState();
    store.initialize('cocina', undefined, 'overview');
    const initialCount = useHouseStore.getState().rooms.length;
    const initialBath1Placed = useHouseStore
      .getState()
      .placedAppliances.filter((p) => p.roomInstanceId === 'room-bano-1');

    const newId = useHouseStore.getState().addRoom('bano', 'Baño suite');
    expect(newId).toBeTruthy();

    const after = useHouseStore.getState();
    expect(after.rooms.length).toBe(initialCount + 1);
    expect(after.sceneScope).toBe('room');
    expect(after.activeRoomInstanceId).toBe(newId);
    expect(after.rooms.find((r) => r.id === newId)?.name).toBe('Baño suite');

    const bath2Placed = after.placedAppliances.filter((p) => p.roomInstanceId === newId);
    expect(bath2Placed.length).toBe(initialBath1Placed.length);
    expect(bath2Placed[0].instanceId).not.toBe(initialBath1Placed[0].instanceId);
  });

  it('enforces max 12 rooms and prevents removing the last remaining room', () => {
    const store = useHouseStore.getState();
    store.initialize('cocina', undefined, 'overview');

    while (useHouseStore.getState().rooms.length < MAX_HOUSE_ROOMS) {
      expect(useHouseStore.getState().addRoom('despacho')).toBeTruthy();
    }
    expect(useHouseStore.getState().rooms.length).toBe(MAX_HOUSE_ROOMS);
    expect(useHouseStore.getState().addRoom('bano')).toBeNull();

    while (useHouseStore.getState().rooms.length > 1) {
      const id = useHouseStore.getState().rooms[0].id;
      useHouseStore.getState().removeRoom(id);
    }
    expect(useHouseStore.getState().rooms.length).toBe(1);
    const onlyId = useHouseStore.getState().rooms[0].id;
    useHouseStore.getState().removeRoom(onlyId);
    expect(useHouseStore.getState().rooms.length).toBe(1);
  });

  it('roundtrips v2 multi-room state through share URL encoding cleanly', () => {
    const store = useHouseStore.getState();
    store.initialize('cocina', undefined, 'overview');
    const addedId = useHouseStore.getState().addRoom('bano', 'Aseo invitados');
    useHouseStore.getState().exitToHouseOverview();

    const exported = useHouseStore.getState().exportShareState();
    const encoded = encodeShareState(exported);
    const decoded = decodeShareState(encoded);

    expect(decoded).not.toBeNull();
    expect(decoded!.sceneScope).toBe('overview');
    expect(decoded!.rooms?.length).toBe(6);
    expect(decoded!.rooms?.some((r) => r.id === addedId && r.name === 'Aseo invitados')).toBe(
      true
    );
    expect(decoded!.placed.some((p) => p.roomInstanceId === addedId)).toBe(true);
  });
});
