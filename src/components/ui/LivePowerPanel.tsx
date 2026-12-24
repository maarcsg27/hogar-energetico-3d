import React from 'react';
import {
  AlertTriangle,
  ArrowDown,
  CheckCircle2,
  Flame,
  LayoutGrid,
  Power,
  RotateCcw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { HouseRoomInstance, LivePowerSummary } from '../../lib/types';
import { APPLIANCE_MAP } from '../../data/appliances';
import { formatEur, formatKw, formatWatts } from '../../lib/format';
import type { LivePreset, PeriodPreview, SceneScope } from '../../store/houseStore';

interface LivePowerPanelProps {
  sceneScope: SceneScope;
  roomName: string;
  rooms: HouseRoomInstance[];
  roomLiveWatts: Record<string, number>;
  roomLiveOnCounts: Record<string, number>;
  liveSummary: LivePowerSummary;
  houseLiveSummary: LivePowerSummary;
  activePeriod: PeriodPreview;
  onApplyPreset: (preset: LivePreset) => void;
  onEnterRoom: (roomInstanceId: string) => void;
  onExitToOverview: () => void;
  onSelectInstance: (instanceId: string) => void;
}

const PERIOD_LABELS: Record<PeriodPreview, string> = {
  valle: 'valle',
  llano: 'llano',
  punta: 'punta',
};

function formatLivePowerCompact(watts: number): string {
  if (watts >= 1000) return formatKw(watts / 1000);
  return formatWatts(watts);
}

export const LivePowerPanel: React.FC<LivePowerPanelProps> = ({
  sceneScope,
  roomName,
  rooms,
  roomLiveWatts,
  roomLiveOnCounts,
  liveSummary,
  houseLiveSummary,
  activePeriod,
  onApplyPreset,
  onEnterRoom,
  onExitToOverview,
  onSelectInstance,
}) => {
  const barPct = Math.min(100, Math.max(0, liveSummary.utilizationPct));
  const barColor =
    liveSummary.icpStatus === 'exceeded'
      ? '#F43F5E'
      : liveSummary.icpStatus === 'near'
      ? '#F59E0B'
      : '#10B981';

  const statusBoxClass =
    liveSummary.icpStatus === 'exceeded'
      ? 'bg-[#FFF1F2] border-[#F43F5E]/50 text-[#9F1239]'
      : liveSummary.icpStatus === 'near'
      ? 'bg-[#FFFBEB] border-[#F59E0B]/50 text-[#92400E]'
      : 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46]';

  const sortedRooms = [...rooms].sort(
    (a, b) => (roomLiveWatts[b.id] ?? 0) - (roomLiveWatts[a.id] ?? 0)
  );

  return (
    <aside className="card-warm p-4 sm:p-5 flex flex-col gap-3 h-full overflow-hidden">
      {/* Cabecera en directo */}
      <div className="flex items-start justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#059669] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse shrink-0" />
            Consumo en directo · ahora mismo
          </p>
          <p className="text-xs font-semibold text-[#6B7280] mt-0.5 truncate">
            {sceneScope === 'overview'
              ? `Casa completa · ${rooms.length} estancias`
              : `Estancia · ${roomName}`}
          </p>
        </div>

        {sceneScope === 'room' && (
          <button
            type="button"
            onClick={onExitToOverview}
            className={`shrink-0 inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-1 rounded-full border transition cursor-pointer tabular-nums ${
              houseLiveSummary.icpExceeded
                ? 'bg-[#FFF1F2] border-[#F43F5E]/50 text-[#9F1239] hover:bg-[#FFE4E6]'
                : 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46] hover:bg-[#D1FAE5]'
            }`}
            title="Ver potencia simultánea de toda la casa"
          >
            <LayoutGrid className="w-3 h-3" />
            Casa: {formatKw(houseLiveSummary.totalKw)}
          </button>
        )}
      </div>

      {/* Cifra principal kW + barra ICP */}
      <div className={`rounded-2xl p-3 border shrink-0 ${statusBoxClass}`}>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-3xl font-black tracking-tight tabular-nums leading-none">
            {formatKw(liveSummary.totalKw)}
          </p>
          <p className="text-xs font-bold tabular-nums opacity-90">
            de {formatKw(liveSummary.contractedPowerKw)}
          </p>
        </div>
        <p className="text-[11px] font-medium opacity-80 tabular-nums mt-0.5">
          {formatWatts(liveSummary.totalWatts)} demandados ahora ·{' '}
          {Math.round(liveSummary.utilizationPct)} % de tu potencia contratada
        </p>

        <div className="w-full h-2.5 rounded-full bg-white/80 overflow-hidden mt-2">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${barPct}%`, backgroundColor: barColor }}
          />
        </div>

        <p className="text-[11.5px] font-bold mt-2 flex items-center gap-1.5">
          {liveSummary.icpStatus === 'exceeded' ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              ¡Salta el ICP! Superas en +{formatKw(Math.abs(liveSummary.marginKw))}
            </>
          ) : liveSummary.icpStatus === 'near' ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Cerca del límite · Margen: {formatKw(liveSummary.marginKw)}
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Dentro de tu potencia · Margen: {formatKw(liveSummary.marginKw)}
            </>
          )}
        </p>
      </div>

      {/* 3 métricas rápidas en vivo */}
      <div className="grid grid-cols-3 gap-2 shrink-0">
        <div className="bg-[#FAF7F2] rounded-xl p-2 border border-[#E7E1D8]">
          <p className="text-[10px] text-[#6B7280] flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#10B981]" />
            Encendidos
          </p>
          <p className="text-xs font-extrabold text-[#1F2937] tabular-nums mt-0.5">
            {formatLivePowerCompact(liveSummary.activeWatts)}
          </p>
          <p className="text-[10px] text-[#6B7280] tabular-nums">
            {liveSummary.onCount} aparatos
          </p>
        </div>

        <div className="bg-[#FAF7F2] rounded-xl p-2 border border-[#E7E1D8]">
          <p className="text-[10px] text-[#6B7280] flex items-center gap-1">
            <Flame className="w-3 h-3 text-[#F59E0B]" />
            Standby
          </p>
          <p className="text-xs font-extrabold text-[#1F2937] tabular-nums mt-0.5">
            {formatWatts(liveSummary.standbyWatts)}
          </p>
          <p className="text-[10px] text-[#6B7280] tabular-nums">
            {liveSummary.standbyCount} aparatos
          </p>
        </div>

        <div className="bg-[#FAF7F2] rounded-xl p-2 border border-[#E7E1D8]">
          <p className="text-[10px] text-[#6B7280] truncate">A este ritmo</p>
          <p className="text-xs font-extrabold text-[#1F2937] tabular-nums mt-0.5">
            {formatEur(liveSummary.costPerHourEur)}/h
          </p>
          <p className="text-[10px] text-[#6B7280] truncate">
            en {PERIOD_LABELS[activePeriod]}
          </p>
        </div>
      </div>

      {/* Desglose en vivo con scroll interno */}
      <div className="flex-1 min-h-[88px] bg-[#FAF7F2] rounded-xl border border-[#E7E1D8] p-2.5 flex flex-col gap-1.5 overflow-hidden">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] px-0.5 shrink-0">
          {sceneScope === 'overview'
            ? 'Potencia ahora por estancia (clic para entrar)'
            : 'Aparatos consumiendo ahora'}
        </p>

        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin pr-0.5">
          {sceneScope === 'overview' ? (
            <ul className="space-y-1">
              {sortedRooms.map((rInst) => {
                const watts = roomLiveWatts[rInst.id] ?? 0;
                const onCount = roomLiveOnCounts[rInst.id] ?? 0;
                const highDraw = watts >= 2500;
                return (
                  <li key={rInst.id}>
                    <button
                      type="button"
                      onClick={() => onEnterRoom(rInst.id)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF5] border border-[#E7E1D8] hover:border-[#10B981]/50 flex items-center justify-between text-xs transition cursor-pointer"
                    >
                      <span className="font-semibold text-[#1F2937] truncate">
                        {rInst.name}{' '}
                        <span className="text-[10px] font-normal text-[#6B7280]">
                          · {onCount} enc.
                        </span>
                      </span>
                      <span
                        className={`font-extrabold tabular-nums shrink-0 ml-2 ${
                          watts === 0
                            ? 'text-[#9CA3AF]'
                            : highDraw
                            ? 'text-[#E11D48]'
                            : 'text-[#059669]'
                        }`}
                      >
                        {formatLivePowerCompact(watts)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : liveSummary.topConsumers.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center text-xs text-[#6B7280] py-3">
              Todo apagado en esta estancia (0 W).
            </div>
          ) : (
            <ul className="space-y-1">
              {liveSummary.topConsumers.map((entry) => {
                const def = APPLIANCE_MAP[entry.applianceId];
                const isStandby = entry.state === 'standby';
                return (
                  <li key={entry.instanceId}>
                    <button
                      type="button"
                      onClick={() => onSelectInstance(entry.instanceId)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF5] border border-[#E7E1D8] hover:border-[#10B981]/50 flex items-center justify-between text-xs transition cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isStandby ? 'bg-[#F59E0B]' : 'bg-[#10B981]'
                          }`}
                        />
                        <span className="font-semibold text-[#1F2937] truncate">
                          {def?.shortName ?? 'Aparato'}
                        </span>
                      </span>
                      <span
                        className={`font-extrabold tabular-nums shrink-0 ml-2 ${
                          isStandby ? 'text-[#B45309]' : 'text-[#059669]'
                        }`}
                      >
                        {formatLivePowerCompact(entry.liveWatts)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Presets rápidos de simulación en directo */}
      <div className="shrink-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
          Escenas rápidas en directo
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onApplyPreset('realistic')}
            className="px-2 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF5] border border-[#E7E1D8] hover:border-[#10B981] text-[11px] font-semibold text-[#1F2937] flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 text-[#059669]" />
            Escena típica
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('essentials')}
            className="px-2 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF5] border border-[#E7E1D8] hover:border-[#10B981] text-[11px] font-semibold text-[#1F2937] flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <ShieldCheck className="w-3 h-3 text-[#3B82F6]" />
            Solo base 24h
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('all_off')}
            className="px-2 py-1.5 rounded-lg bg-white hover:bg-[#F3F4F6] border border-[#E7E1D8] hover:border-[#6B7280] text-[11px] font-semibold text-[#1F2937] flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Power className="w-3 h-3 text-[#6B7280]" />
            Apagar todo
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset('no_standby')}
            className="px-2 py-1.5 rounded-lg bg-white hover:bg-[#FFFBEB] border border-[#E7E1D8] hover:border-[#F59E0B] text-[11px] font-semibold text-[#1F2937] flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Flame className="w-3 h-3 text-[#F59E0B]" />
            Sin standby
          </button>
        </div>
      </div>

      <a
        href="#simulador-gasto"
        className="shrink-0 text-[11px] font-bold text-[#059669] hover:text-[#047857] hover:underline flex items-center justify-center gap-1 pt-0.5"
      >
        <ArrowDown className="w-3 h-3" />
        Configurar gasto diario, semanal, mensual y anual
      </a>
    </aside>
  );
};
