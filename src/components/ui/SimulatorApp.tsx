import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Flame, Map } from 'lucide-react';
import { APPLIANCE_MAP, getAppliancesByRoom } from '../../data/appliances';
import { getRoomById } from '../../data/rooms';
import { calculateHouseSummary } from '../../lib/energy-engine';
import { evaluateAvatarReaction } from '../../lib/avatar-rules';
import { buildShareUrl, decodeShareState } from '../../lib/share-url';
import { type ActiveRoom, useHouseStore } from '../../store/houseStore';
import { HouseScene } from '../scene3d/HouseScene';
import { TariffBar } from './TariffBar';
import { ResultsPanel } from './ResultsPanel';
import { AvatarBubble } from './AvatarBubble';
import { CatalogBar } from './CatalogBar';
import { ApplianceDrawer } from './ApplianceDrawer';
import { HourlyChart } from './HourlyChart';
import { AdSlot } from './AdSlot';

interface SimulatorAppProps {
  initialRoom?: ActiveRoom;
  initialApplianceId?: string;
}

export const SimulatorApp: React.FC<SimulatorAppProps> = ({
  initialRoom = 'cocina',
  initialApplianceId,
}) => {
  const {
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
    setActiveRoom,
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
    applyAvatarAction,
    applySavingTip,
    resetCurrentRoom,
  } = useHouseStore();

  const [slotPickerId, setSlotPickerId] = useState<string | null>(null);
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
    initialize(initialRoom, initialApplianceId);
  }, [initialize, loadFromShareState, initialRoom, initialApplianceId]);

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

  const currentRoom = getRoomById(activeRoomId) ?? getRoomById('cocina')!;
  const roomAppliances = useMemo(() => getAppliancesByRoom(activeRoomId), [activeRoomId]);
  const placedInRoom = useMemo(
    () => placedAppliances.filter((item) => item.roomId === activeRoomId),
    [placedAppliances, activeRoomId]
  );

  const summary = useMemo(
    () => calculateHouseSummary(placedInRoom, APPLIANCE_MAP, tariff),
    [placedInRoom, tariff]
  );

  const avatarReaction = useMemo(
    () =>
      evaluateAvatarReaction({
        placed: placedInRoom,
        selectedInstanceId,
        applianceMap: APPLIANCE_MAP,
        summary,
        tariff,
        recentEvent,
      }),
    [placedInRoom, selectedInstanceId, summary, tariff, recentEvent]
  );

  const selectedPlaced = selectedInstanceId
    ? placedInRoom.find((p) => p.instanceId === selectedInstanceId) ?? null
    : null;
  const selectedDef = selectedPlaced ? APPLIANCE_MAP[selectedPlaced.applianceId] ?? null : null;
  const selectedCost = selectedPlaced ? summary.byInstance[selectedPlaced.instanceId] ?? null : null;
  const alternativeDef = selectedDef?.efficientAlternativeId
    ? APPLIANCE_MAP[selectedDef.efficientAlternativeId] ?? null
    : null;

  const slotPickerDef = slotPickerId
    ? currentRoom.slots.find((s) => s.id === slotPickerId) ?? null
    : null;
  const slotPickerOptions = slotPickerDef
    ? roomAppliances.filter((def) => slotPickerDef.allowedCategories.includes(def.category))
    : [];

  return (
    <div className="w-full flex flex-col gap-4">
      <TariffBar
        activeRoomId={activeRoomId}
        tariff={tariff}
        onRoomChange={(room) => {
          setSlotPickerId(null);
          setActiveRoom(room);
        }}
        onTariffChange={setTariff}
        onShare={handleShare}
      />

      {/* Bloque principal: Diorama 3D / Plano superior 2D + Resultados en vivo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 card-warm overflow-hidden relative min-h-[420px] sm:min-h-[480px] h-[440px] sm:h-[500px] bg-[#FAF7F2]">
          <HouseScene
            room={currentRoom}
            placed={placedInRoom}
            costsByInstance={summary.byInstance}
            selectedInstanceId={selectedInstanceId}
            thermalAuraEnabled={thermalAuraEnabled}
            period={activePeriodPreview}
            avatarMood={avatarReaction.mood}
            viewMode={viewMode}
            onSelectInstance={(id) => {
              setSlotPickerId(null);
              selectInstance(id);
            }}
            onEmptySlotClick={(slotId) => setSlotPickerId(slotId)}
            onAutoFallback={handleAutoFallback}
          />

          {/* Controles superiores en visor */}
          <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
                className="px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white border border-[#E7E1D8] shadow-sm text-xs font-semibold text-[#1F2937] flex items-center gap-1.5 backdrop-blur-sm transition cursor-pointer"
              >
                {viewMode === '3d' ? (
                  <>
                    <Map className="w-3.5 h-3.5 text-[#3B82F6]" />
                    Plano superior 2D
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
              <span className="hidden sm:inline-flex px-2.5 py-1 rounded-lg bg-white/85 border border-[#E7E1D8] text-[11px] font-medium text-[#6B7280] backdrop-blur-sm">
                Arrastra para rotar · Rueda para zoom
              </span>
            )}
          </div>

          {/* Leyenda de aura térmica (solo en 3D para no invadir el plano cenital) */}
          {thermalAuraEnabled && viewMode === '3d' && (
            <div className="absolute top-14 left-3 bg-white/92 backdrop-blur-sm border border-[#E7E1D8] rounded-xl px-2.5 py-1.5 flex flex-wrap gap-2 text-[10px] font-semibold text-[#1F2937] shadow-sm pointer-events-none">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" /> &lt;3 €
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> 3–10 €
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#F97316]" /> 10–25 €
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#F43F5E]" /> &gt;25 €
              </span>
            </div>
          )}

          {/* Bocadillo del avatar */}
          <div className="absolute bottom-3 left-3 right-3 flex justify-start pointer-events-none">
            <AvatarBubble reaction={avatarReaction} onAction={applyAvatarAction} />
          </div>

          {/* Mini-selector para añadir aparato en slot vacío */}
          {slotPickerDef && slotPickerOptions.length > 0 && (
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
        </div>

        <div className="lg:col-span-4">
          <ResultsPanel
            roomName={currentRoom.name}
            summary={summary}
            contractedPowerKw={tariff.contractedPowerKw}
            onApplyTip={applySavingTip}
            onTurnOffStandby={turnOffAllStandby}
          />
        </div>
      </div>

      {/* Barra catálogo tipo Los Sims */}
      <CatalogBar
        roomAppliances={roomAppliances}
        placedInRoom={placedInRoom}
        selectedInstanceId={selectedInstanceId}
        activePeriodPreview={activePeriodPreview}
        onSelectPeriodPreview={setActivePeriodPreview}
        onQuickAddOrSelect={quickAddAppliance}
        onResetRoom={resetCurrentRoom}
      />

      {/* Separación >= 24px garantizada por AdSlot (my-6) */}
      <AdSlot format="horizontal" />

      {/* Controles del aparato + Gráfico horario 24h */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <ApplianceDrawer
            placed={selectedPlaced}
            def={selectedDef}
            cost={selectedCost}
            alternativeDef={alternativeDef}
            tariff={tariff}
            onUpdate={(patch) => selectedPlaced && updateAppliance(selectedPlaced.instanceId, patch)}
            onReplace={(newId) => selectedPlaced && replaceAppliance(selectedPlaced.instanceId, newId)}
            onRemove={() => selectedPlaced && removeAppliance(selectedPlaced.instanceId)}
          />
        </div>
        <div className="lg:col-span-5">
          <HourlyChart tariff={tariff} />
        </div>
      </div>
    </div>
  );
};
