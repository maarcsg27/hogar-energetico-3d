import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Box, Flame, List, Plus, X } from 'lucide-react';
import { APPLIANCE_MAP, getAppliancesByRoom } from '../../data/appliances';
import { MAX_HOUSE_ROOMS, ROOM_TYPE_LABELS, getRoomById } from '../../data/rooms';
import { calculateHouseSummary, calculateLivePower, toBillPlacedList } from '../../lib/energy-engine';
import { evaluateAvatarReaction } from '../../lib/avatar-rules';
import { buildShareUrl, decodeShareState } from '../../lib/share-url';
import type { IndoorRoomType } from '../../lib/types';
import { type ActiveRoom, type SceneScope, useHouseStore } from '../../store/houseStore';
import { HouseScene } from '../scene3d/HouseScene';
import { TariffBar } from './TariffBar';
import { LivePowerPanel } from './LivePowerPanel';
import { ResultsPanel } from './ResultsPanel';
import { AvatarBubble } from './AvatarBubble';
import { CatalogBar } from './CatalogBar';
import { ApplianceDrawer } from './ApplianceDrawer';
import { HourlyChart } from './HourlyChart';
import { AdSlot } from './AdSlot';

interface SimulatorAppProps {
  initialRoom?: ActiveRoom;
  initialApplianceId?: string;
  initialScope?: SceneScope;
}

const ROOM_TEMPLATES: Array<{ type: IndoorRoomType; label: string; desc: string }> = [
  { type: 'despacho', label: 'Dormitorio / Despacho', desc: 'PC, portátil, monitor, A/C, manta eléctrica' },
  { type: 'bano', label: 'Baño', desc: 'Termo eléctrico, toallero, calefactor, secador' },
  { type: 'salon', label: 'Salón', desc: 'TV, A/C Split, radiador, consola, lámpara' },
  { type: 'cocina', label: 'Cocina', desc: 'Frigorífico, horno, vitro/inducción, lavavajillas' },
  { type: 'lavadero', label: 'Lavadero / Garaje', desc: 'Lavadora, secadora, arcón, Wallbox EV' },
];

export const SimulatorApp: React.FC<SimulatorAppProps> = ({
  initialRoom = 'cocina',
  initialApplianceId,
  initialScope = 'room',
}) => {
  const {
    rooms,
    sceneScope,
    activeRoomInstanceId,
    activeRoomId,
    placedAppliances,
    selectedInstanceId,
    tariff,
    activePeriodPreview,
    thermalAuraEnabled,
    viewMode,
    recentEvent,
    initialize,
    loadFromShareState,
    exportShareState,
    enterRoom,
    exitToHouseOverview,
    addRoom,
    removeRoom,
    selectInstance,
    addApplianceToSlot,
    quickAddAppliance,
    removeAppliance,
    replaceAppliance,
    updateAppliance,
    setTariff,
    setActivePeriodPreview,
    toggleThermalAura,
    setViewMode,
    turnOffAllStandby,
    applyLivePreset,
    applyAvatarAction,
    applySavingTip,
    resetCurrentRoom,
  } = useHouseStore();

  const [slotPickerId, setSlotPickerId] = useState<string | null>(null);
  const [addRoomModalOpen, setAddRoomModalOpen] = useState(false);
  const [newRoomType, setNewRoomType] = useState<IndoorRoomType>('bano');
  const [newRoomName, setNewRoomName] = useState('');
  const [billScope, setBillScope] = useState<'house' | 'room'>(
    initialScope === 'overview' ? 'house' : 'room'
  );

  const handleAutoFallback = useCallback(() => setViewMode('2d'), [setViewMode]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stateParam = new URLSearchParams(window.location.search).get('state');
      if (stateParam) {
        const decoded = decodeShareState(stateParam);
        if (decoded) {
          loadFromShareState(decoded);
          return;
        }
      }
    }
    initialize(initialRoom, initialApplianceId, initialScope);
  }, [initialize, loadFromShareState, initialRoom, initialApplianceId, initialScope]);

  const handleShare = useCallback(async () => {
    if (typeof window === 'undefined') return false;
    const shareUrl = buildShareUrl(
      `${window.location.origin}${window.location.pathname}`,
      exportShareState()
    );
    window.history.replaceState(null, '', shareUrl);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      return true;
    } catch {
      return true;
    }
  }, [exportShareState]);

  const activeRoomInstance =
    rooms.find((r) => r.id === activeRoomInstanceId) ?? rooms[0];
  const currentRoom =
    getRoomById(activeRoomInstance?.roomType ?? activeRoomId) ??
    getRoomById('cocina')!;

  const roomAppliances = useMemo(
    () => getAppliancesByRoom(currentRoom.id),
    [currentRoom.id]
  );

  const placedInRoom = useMemo(
    () =>
      placedAppliances.filter(
        (item) => item.roomInstanceId === activeRoomInstance?.id
      ),
    [placedAppliances, activeRoomInstance?.id]
  );

  // APARTADO 1: Potencia instantánea EN DIRECTO (usa item.state)
  const houseLiveSummary = useMemo(
    () => calculateLivePower(placedAppliances, APPLIANCE_MAP, tariff, activePeriodPreview),
    [placedAppliances, tariff, activePeriodPreview]
  );

  const roomLiveSummary = useMemo(
    () => calculateLivePower(placedInRoom, APPLIANCE_MAP, tariff, activePeriodPreview),
    [placedInRoom, tariff, activePeriodPreview]
  );

  const displayedLiveSummary = sceneScope === 'overview' ? houseLiveSummary : roomLiveSummary;

  const { roomLiveWatts, roomLiveOnCounts, liveWattsByInstance } = useMemo(() => {
    const wattsByRoom: Record<string, number> = {};
    const onCountsByRoom: Record<string, number> = {};
    const wattsByInst: Record<string, number> = {};
    for (const r of rooms) {
      wattsByRoom[r.id] = 0;
      onCountsByRoom[r.id] = 0;
    }
    for (const item of placedAppliances) {
      const liveEntry = houseLiveSummary.byInstance[item.instanceId];
      const w = liveEntry?.liveWatts ?? 0;
      wattsByInst[item.instanceId] = w;
      if (item.roomInstanceId) {
        wattsByRoom[item.roomInstanceId] = (wattsByRoom[item.roomInstanceId] ?? 0) + w;
        if (item.state === 'on') {
          onCountsByRoom[item.roomInstanceId] = (onCountsByRoom[item.roomInstanceId] ?? 0) + 1;
        }
      }
    }
    return {
      roomLiveWatts: wattsByRoom,
      roomLiveOnCounts: onCountsByRoom,
      liveWattsByInstance: wattsByInst,
    };
  }, [rooms, placedAppliances, houseLiveSummary.byInstance]);

  // APARTADO 2: Gasto energético real habitual (usa item.billState ?? item.state)
  const billPlacedAll = useMemo(() => toBillPlacedList(placedAppliances), [placedAppliances]);
  const billPlacedInRoom = useMemo(() => toBillPlacedList(placedInRoom), [placedInRoom]);

  const houseBillSummary = useMemo(
    () => calculateHouseSummary(billPlacedAll, APPLIANCE_MAP, tariff),
    [billPlacedAll, tariff]
  );

  const roomBillSummary = useMemo(
    () => calculateHouseSummary(billPlacedInRoom, APPLIANCE_MAP, tariff),
    [billPlacedInRoom, tariff]
  );

  // Totales mensuales de factura por instancia de estancia
  const roomMonthlyTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const r of rooms) totals[r.id] = 0;
    for (const item of placedAppliances) {
      const ri = item.roomInstanceId;
      if (!ri) continue;
      totals[ri] =
        (totals[ri] ?? 0) + (houseBillSummary.byInstance[item.instanceId]?.costMonthEur ?? 0);
    }
    return totals;
  }, [rooms, placedAppliances, houseBillSummary.byInstance]);

  const displayedBillSummary = billScope === 'house' ? houseBillSummary : roomBillSummary;

  const avatarReaction = useMemo(
    () =>
      evaluateAvatarReaction({
        placed: sceneScope === 'overview' ? billPlacedAll : billPlacedInRoom,
        selectedInstanceId: sceneScope === 'overview' ? null : selectedInstanceId,
        applianceMap: APPLIANCE_MAP,
        summary: {
          ...(sceneScope === 'overview' ? houseBillSummary : roomBillSummary),
          peakSimultaneousKw: displayedLiveSummary.totalKw,
          icpWarning: displayedLiveSummary.icpExceeded,
        },
        tariff,
        recentEvent,
      }),
    [
      sceneScope,
      billPlacedAll,
      billPlacedInRoom,
      selectedInstanceId,
      houseBillSummary,
      roomBillSummary,
      displayedLiveSummary.totalKw,
      displayedLiveSummary.icpExceeded,
      tariff,
      recentEvent,
    ]
  );

  const selectedPlaced = selectedInstanceId
    ? placedInRoom.find((p) => p.instanceId === selectedInstanceId) ?? null
    : null;
  const selectedDef = selectedPlaced ? APPLIANCE_MAP[selectedPlaced.applianceId] ?? null : null;
  const selectedCost = selectedPlaced
    ? roomBillSummary.byInstance[selectedPlaced.instanceId] ?? null
    : null;
  const alternativeDef = selectedDef?.efficientAlternativeId
    ? APPLIANCE_MAP[selectedDef.efficientAlternativeId] ?? null
    : null;

  const slotPickerDef = slotPickerId
    ? currentRoom.slots.find((s) => s.id === slotPickerId) ?? null
    : null;
  const slotPickerOptions = slotPickerDef
    ? roomAppliances.filter((def) => slotPickerDef.allowedCategories.includes(def.category))
    : [];

  const openAddRoomDialog = () => {
    setNewRoomName('');
    setAddRoomModalOpen(true);
  };

  const confirmAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    addRoom(newRoomType, newRoomName || undefined);
    setAddRoomModalOpen(false);
    setNewRoomName('');
  };

  const suggestedName = useMemo(() => {
    const count = rooms.filter((r) => r.roomType === newRoomType).length;
    const base = ROOM_TYPE_LABELS[newRoomType];
    return count === 0 ? base : `${base} ${count + 1}`;
  }, [rooms, newRoomType]);

  return (
    <div className="w-full flex flex-col gap-4">
      <TariffBar
        sceneScope={sceneScope}
        rooms={rooms}
        activeRoomInstanceId={activeRoomInstance.id}
        tariff={tariff}
        onSelectOverview={() => {
          setSlotPickerId(null);
          exitToHouseOverview();
        }}
        onEnterRoom={(id) => {
          setSlotPickerId(null);
          enterRoom(id);
        }}
        onOpenAddRoom={openAddRoomDialog}
        onRemoveRoom={removeRoom}
        onTariffChange={setTariff}
        onShare={handleShare}
      />

      {/* APARTADO 1: Simulación EN DIRECTO (3D / Lista 2D + Potencia instantánea / ICP) */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
          <div>
            <span className="inline-block text-[10.5px] font-extrabold uppercase tracking-wider text-[#047857] bg-[#ECFDF5] border border-[#10B981]/30 px-2.5 py-0.5 rounded-full">
              Apartado 1 · Simulación en directo
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1F2937] mt-1">
              Consumo en directo y límite de potencia (ICP)
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5 max-w-3xl">
              Enciende, pon en standby o apaga aparatos <strong>a la vez</strong> en el visor 3D o
              en la Lista 2D para comprobar al instante cuántos kW estás demandando y si te pasas de
              tu potencia contratada.
            </p>
          </div>
          <a
            href="#simulador-gasto"
            className="text-xs font-bold text-[#059669] hover:text-[#047857] hover:underline shrink-0"
          >
            Ir al gasto diario / mensual / anual ↓
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div
            className={`lg:col-span-8 card-warm overflow-hidden relative min-h-[430px] sm:min-h-[500px] h-[450px] sm:h-[520px] ${
              viewMode === '2d' ? 'bg-[#FAF7F2]' : 'bg-[#D6F0D1]'
            }`}
          >
            <HouseScene
              sceneScope={sceneScope}
              rooms={rooms}
              activeRoomInstance={activeRoomInstance}
              room={currentRoom}
              placed={placedInRoom}
              allPlaced={placedAppliances}
              costsByInstance={roomBillSummary.byInstance}
              allCostsByInstance={houseBillSummary.byInstance}
              roomMonthlyTotals={roomMonthlyTotals}
              roomLiveWatts={roomLiveWatts}
              liveWattsByInstance={liveWattsByInstance}
              selectedInstanceId={selectedInstanceId}
              thermalAuraEnabled={thermalAuraEnabled}
              period={activePeriodPreview}
              avatarMood={avatarReaction.mood}
              viewMode={viewMode}
              onSelectInstance={(id) => {
                setSlotPickerId(null);
                selectInstance(id);
              }}
              onChangeApplianceState={(instanceId, state) =>
                updateAppliance(instanceId, { state })
              }
              onEmptySlotClick={(slotId) => setSlotPickerId(slotId)}
              onEnterRoom={(id) => {
                setSlotPickerId(null);
                enterRoom(id);
                setBillScope('room');
              }}
              onOpenAddRoom={openAddRoomDialog}
              onAutoFallback={handleAutoFallback}
            />

          {/* Controles superiores en visor */}
          <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
            <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
              {sceneScope === 'room' ? (
                <button
                  type="button"
                  onClick={() => {
                    setSlotPickerId(null);
                    exitToHouseOverview();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#1F2937] hover:bg-[#111827] text-white shadow-md text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Volver a casa completa
                </button>
              ) : (
                rooms.length < MAX_HOUSE_ROOMS && (
                  <button
                    type="button"
                    onClick={openAddRoomDialog}
                    className="px-3 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white shadow-md text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Añadir estancia
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
                className="px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white border border-[#E7E1D8] shadow-sm text-xs font-semibold text-[#1F2937] flex items-center gap-1.5 backdrop-blur-sm transition cursor-pointer"
              >
                {viewMode === '3d' ? (
                  <>
                    <List className="w-3.5 h-3.5 text-[#3B82F6]" />
                    Lista 2D
                  </>
                ) : (
                  <>
                    <Box className="w-3.5 h-3.5 text-[#10B981]" />
                    Vista 3D
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleThermalAura}
                className={`px-3 py-1.5 rounded-xl border shadow-sm text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm transition cursor-pointer ${
                  thermalAuraEnabled
                    ? 'bg-[#F43F5E] border-[#E11D48] text-white'
                    : 'bg-white/95 hover:bg-white border-[#E7E1D8] text-[#1F2937]'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                Aura térmica
              </button>
            </div>

            {viewMode === '3d' && (
              <span className="hidden md:inline-flex px-2.5 py-1 rounded-lg bg-white/85 border border-[#E7E1D8] text-[11px] font-medium text-[#6B7280] backdrop-blur-sm">
                {sceneScope === 'overview'
                  ? 'Clica una estancia para hacer zoom'
                  : 'Arrastra para rotar · Rueda para zoom'}
              </span>
            )}
          </div>

          {/* Bocadillo del avatar (solo en vista 3D para no tapar la lista 2D) */}
          {viewMode === '3d' && (
            <div className="absolute bottom-3 left-3 right-3 flex justify-start pointer-events-none z-10">
              {sceneScope === 'overview' ? (
                <div className="pointer-events-auto bg-white/92 backdrop-blur-sm border border-[#E7E1D8] rounded-2xl shadow-md px-3.5 py-2 text-xs font-medium text-[#1F2937] max-w-md">
                  🏠 Estás viendo tu <strong>casa completa ({rooms.length} estancias)</strong>. Pulsa
                  cualquier habitación para hacer zoom o clica el cubo <strong>+</strong> para añadir
                  otro baño, dormitorio o salón.
                </div>
              ) : (
                <AvatarBubble reaction={avatarReaction} onAction={applyAvatarAction} />
              )}
            </div>
          )}

          {/* Mini-selector para añadir aparato en slot vacío */}
          {sceneScope === 'room' && slotPickerDef && slotPickerOptions.length > 0 && (
            <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 mx-auto max-w-xs bg-white rounded-2xl border border-[#E7E1D8] shadow-xl p-3.5 z-20">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-[#1F2937]">Añadir en este espacio</p>
                <button
                  type="button"
                  onClick={() => setSlotPickerId(null)}
                  className="text-xs text-[#6B7280] hover:text-[#1F2937] cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
              <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto scrollbar-thin">
                {slotPickerOptions.map((def) => (
                  <button
                    key={def.id}
                    type="button"
                    onClick={() => {
                      addApplianceToSlot(slotPickerDef.id, def.id);
                      setSlotPickerId(null);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl border border-[#E7E1D8] hover:border-[#10B981] hover:bg-[#ECFDF5] text-xs font-semibold text-[#1F2937] transition cursor-pointer"
                  >
                    + {def.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Modal para añadir nueva estancia */}
          {addRoomModalOpen && (
            <div className="absolute inset-0 bg-[#1F2937]/45 backdrop-blur-xs flex items-center justify-center p-4 z-30">
              <form
                onSubmit={confirmAddRoom}
                className="bg-white rounded-2xl border border-[#E7E1D8] shadow-2xl p-5 w-full max-w-md space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-[#1F2937]">
                    Añadir nueva estancia
                  </h3>
                  <button
                    type="button"
                    onClick={() => setAddRoomModalOpen(false)}
                    className="text-[#6B7280] hover:text-[#1F2937] cursor-pointer"
                    aria-label="Cerrar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-1.5 max-h-52 overflow-y-auto scrollbar-thin">
                  {ROOM_TEMPLATES.map((tpl) => {
                    const active = newRoomType === tpl.type;
                    return (
                      <button
                        key={tpl.type}
                        type="button"
                        onClick={() => setNewRoomType(tpl.type)}
                        className={`text-left px-3 py-2 rounded-xl border transition cursor-pointer ${
                          active
                            ? 'bg-[#ECFDF5] border-[#10B981] ring-1 ring-[#10B981]'
                            : 'bg-[#FAF7F2] border-[#E7E1D8] hover:border-[#10B981]/60'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#1F2937]">{tpl.label}</p>
                        <p className="text-[11px] text-[#6B7280]">{tpl.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <label className="block text-xs">
                  <span className="font-semibold text-[#6B7280] block mb-1">
                    Nombre personalizado (opcional)
                  </span>
                  <input
                    type="text"
                    maxLength={32}
                    placeholder={suggestedName}
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E7E1D8] bg-[#FAF7F2] font-semibold text-[#1F2937]"
                  />
                </label>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAddRoomModalOpen(false)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#FAF7F2] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold cursor-pointer"
                  >
                    + Añadir {newRoomName.trim() || suggestedName}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

          <div className="lg:col-span-4 h-[480px] sm:h-[520px]">
            <LivePowerPanel
              sceneScope={sceneScope}
              roomName={activeRoomInstance.name}
              rooms={rooms}
              roomLiveWatts={roomLiveWatts}
              roomLiveOnCounts={roomLiveOnCounts}
              liveSummary={displayedLiveSummary}
              houseLiveSummary={houseLiveSummary}
              activePeriod={activePeriodPreview}
              onApplyPreset={(preset) =>
                applyLivePreset(preset, sceneScope === 'overview')
              }
              onEnterRoom={(id) => {
                setSlotPickerId(null);
                enterRoom(id);
                setBillScope('room');
              }}
              onExitToOverview={() => {
                setSlotPickerId(null);
                exitToHouseOverview();
                setBillScope('house');
              }}
              onSelectInstance={(id) => {
                setSlotPickerId(null);
                selectInstance(id);
              }}
            />
          </div>
        </div>
      </section>

      {/* Separación >= 24px garantizada por AdSlot (my-6) */}
      <AdSlot format="horizontal" />

      {/* APARTADO 2: Simulador de gasto energético real (Diario, Semanal, Mensual y Anual) + Configurador */}
      <section id="simulador-gasto" className="flex flex-col gap-4 scroll-mt-20">
        <div>
          <span className="inline-block text-[10.5px] font-extrabold uppercase tracking-wider text-[#92400E] bg-[#FEF3C7] border border-[#F59E0B]/35 px-2.5 py-0.5 rounded-full">
            Apartado 2 · Simulador de gasto real y ahorro
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#1F2937] mt-1">
            Previsión de gasto energético diario, semanal, mensual y anual
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5 max-w-3xl">
            Sin botones de encendido ni apagado: simplemente indica el{' '}
            <strong>tiempo de uso diario y la frecuencia</strong> (de 1 a 7 días/semana o uso
            esporádico), junto a la etiqueta energética y la franja horaria, para calcular tu
            previsión de gasto real y tu ahorro.
          </p>
        </div>

        <ResultsPanel
          billScope={billScope}
          onChangeBillScope={setBillScope}
          roomName={activeRoomInstance.name}
          rooms={rooms}
          roomMonthlyTotals={roomMonthlyTotals}
          summary={displayedBillSummary}
          contractedPowerKw={tariff.contractedPowerKw}
          includeTaxes={tariff.includeTaxes}
          onApplyTip={applySavingTip}
          onTurnOffStandby={() => turnOffAllStandby(billScope === 'house')}
          onSelectRoomForBill={(id) => {
            setSlotPickerId(null);
            enterRoom(id);
            setBillScope('room');
          }}
        />

        {/* Creador y catálogo de aparatos (siempre visible para añadir y configurar) */}
        <CatalogBar
          roomAppliances={roomAppliances}
          placedInRoom={placedInRoom}
          selectedInstanceId={selectedInstanceId}
          activePeriodPreview={activePeriodPreview}
          rooms={rooms}
          activeRoomInstanceId={activeRoomInstance.id}
          activeRoomName={activeRoomInstance.name}
          onSwitchRoom={(id) => {
            setSlotPickerId(null);
            enterRoom(id);
            setBillScope('room');
          }}
          onSelectPeriodPreview={setActivePeriodPreview}
          onQuickAddOrSelect={quickAddAppliance}
          onResetRoom={resetCurrentRoom}
        />

        {/* Configurador detallado del aparato + Gráfico horario 24h */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <ApplianceDrawer
              placed={selectedPlaced}
              def={selectedDef}
              cost={selectedCost}
              alternativeDef={alternativeDef}
              tariff={tariff}
              onUpdate={(patch) =>
                selectedPlaced && updateAppliance(selectedPlaced.instanceId, patch)
              }
              onReplace={(newId) =>
                selectedPlaced && replaceAppliance(selectedPlaced.instanceId, newId)
              }
              onRemove={() => selectedPlaced && removeAppliance(selectedPlaced.instanceId)}
            />
          </div>
          <div className="lg:col-span-5">
            <HourlyChart tariff={tariff} />
          </div>
        </div>
      </section>
    </div>
  );
};
