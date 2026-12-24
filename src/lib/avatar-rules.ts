import type {
  ApplianceDef,
  AvatarReaction,
  AvatarRecentEvent,
  HouseSummary,
  PlacedAppliance,
  TariffConfig,
} from './types';
import { formatEur, formatKw } from './format';

export interface EvaluateAvatarParams {
  placed: PlacedAppliance[];
  selectedInstanceId: string | null;
  applianceMap: Record<string, ApplianceDef>;
  summary: HouseSummary;
  tariff: TariffConfig;
  recentEvent?: AvatarRecentEvent | null;
}

export function evaluateAvatarReaction(
  params: EvaluateAvatarParams
): AvatarReaction {
  const { placed, selectedInstanceId, applianceMap, summary, tariff, recentEvent } =
    params;

  // 1. Celebración por acción positiva reciente
  if (
    recentEvent &&
    (recentEvent.type === 'eco_enabled' ||
      recentEvent.type === 'moved_valle' ||
      recentEvent.type === 'upgraded_class' ||
      recentEvent.type === 'replaced_efficient' ||
      recentEvent.type === 'turned_off_standby')
  ) {
    const savedText =
      recentEvent.savedEur && recentEvent.savedEur > 0.05
        ? ` Ahorras unos ${formatEur(recentEvent.savedEur)}/mes.`
        : '';

    const messageMap: Record<string, string> = {
      eco_enabled: `¡Genial! Modo Eco activado.${savedText} Así se cuida la factura.`,
      moved_valle: `¡Buena jugada! Pasado a hora valle.${savedText}`,
      upgraded_class: `¡Subidón de eficiencia! Etiqueta mejorada.${savedText}`,
      replaced_efficient: `¡Cambio inteligente!${savedText}`,
      turned_off_standby: `¡Adiós al consumo fantasma!${savedText}`,
    };

    return {
      id: `celebrate-${recentEvent.type}-${recentEvent.timestamp}`,
      priority: 100,
      mood: 'thumbs_up_celebrate',
      message: messageMap[recentEvent.type] ?? `¡Buen ahorro!${savedText}`,
    };
  }

  const selected = selectedInstanceId
    ? placed.find((item) => item.instanceId === selectedInstanceId)
    : undefined;
  const selectedDef = selected ? applianceMap[selected.applianceId] : undefined;
  const selectedCost = selected ? summary.byInstance[selected.instanceId] : undefined;

  // 2. Aparato seleccionado de alto consumo en punta o "vampiro"
  if (selected && selectedDef && selectedCost && selected.state === 'on') {
    const isHeavyPunta =
      selected.period === 'punta' &&
      selectedCost.effectiveWatts >= 1000 &&
      tariff.mode !== 'fija';
    const isHeating =
      selectedDef.category === 'calefaccion' && selected.period === 'punta';
    const isVampire = selectedCost.auraLevel === 'vampire';

    if (isHeating || isHeavyPunta || isVampire) {
      const altId = selectedDef.efficientAlternativeId;
      const altDef = altId ? applianceMap[altId] : undefined;

      if (altDef && (isHeating || isVampire)) {
        return {
          id: `shock-${selected.instanceId}`,
          priority: 95,
          mood: 'shock_sweat',
          message: `¡Ojo! ${selectedDef.shortName} consume unos ${formatEur(selectedCost.costMonthEur)}/mes${selected.period === 'punta' ? ' en hora punta' : ''}. Cambiarlo por ${altDef.shortName} te ahorra un dineral.`,
          ctaLabel: `Cambiar a ${altDef.shortName}`,
          ctaAction: {
            type: 'replace',
            instanceId: selected.instanceId,
            newApplianceId: altDef.id,
          },
        };
      }

      if (tariff.mode !== 'fija' && selected.period === 'punta') {
        return {
          id: `shock-punta-${selected.instanceId}`,
          priority: 92,
          mood: 'shock_sweat',
          message: `¡Uf! ${selectedDef.shortName} en hora punta cuesta ${formatEur(selectedCost.costMonthEur)}/mes. ¿Lo pasamos a hora valle?`,
          ctaLabel: 'Pasar a hora valle',
          ctaAction: { type: 'move_valle', instanceId: selected.instanceId },
        };
      }
    }
  }

  // 3. Alerta de sobrecarga ICP
  if (summary.icpWarning) {
    return {
      id: 'icp-warning',
      priority: 90,
      mood: 'shock_sweat',
      message: `¡Cuidado, salta el ICP! Estás pidiendo ${formatKw(summary.peakSimultaneousKw)} simultáneos frente a los ${formatKw(tariff.contractedPowerKw)} contratados.`,
    };
  }

  // 4. Alguno encendido en punta con efecto radiador/vampiro aunque no esté seleccionado
  const worstPuntaHeavy = placed
    .filter((item) => {
      const def = applianceMap[item.applianceId];
      const cost = summary.byInstance[item.instanceId];
      return (
        item.state === 'on' &&
        item.period === 'punta' &&
        def &&
        cost &&
        (def.category === 'calefaccion' || cost.auraLevel === 'vampire')
      );
    })
    .sort(
      (a, b) =>
        (summary.byInstance[b.instanceId]?.costMonthEur ?? 0) -
        (summary.byInstance[a.instanceId]?.costMonthEur ?? 0)
    )[0];

  if (worstPuntaHeavy && !selected) {
    const def = applianceMap[worstPuntaHeavy.applianceId];
    const cost = summary.byInstance[worstPuntaHeavy.instanceId];
    const altDef = def.efficientAlternativeId
      ? applianceMap[def.efficientAlternativeId]
      : undefined;

    return {
      id: `global-shock-${worstPuntaHeavy.instanceId}`,
      priority: 85,
      mood: 'shock_sweat',
      message: `¡Alerta de gasto! ${def.shortName} en punta suma ${formatEur(cost.costMonthEur)}/mes.`,
      ctaLabel: altDef ? `Probar ${altDef.shortName}` : 'Pasar a hora valle',
      ctaAction: altDef
        ? {
            type: 'replace',
            instanceId: worstPuntaHeavy.instanceId,
            newApplianceId: altDef.id,
          }
        : { type: 'move_valle', instanceId: worstPuntaHeavy.instanceId },
    };
  }

  // 5. Detección de consumo fantasma (3+ aparatos en standby)
  const standbyItems = placed.filter((item) => {
    const def = applianceMap[item.applianceId];
    return item.state === 'standby' && def && def.standbyWatts > 0;
  });

  if (standbyItems.length >= 3 || summary.standbyCostMonthEur >= 3) {
    return {
      id: 'standby-warning',
      priority: 75,
      mood: standbyItems.length >= 4 ? 'shock_sweat' : 'point_explain',
      message: `Tienes ${standbyItems.length} aparatos en standby (${formatEur(summary.standbyCostMonthEur)}/mes en consumo fantasma). ¡Apágalos con regleta!`,
      ctaLabel: 'Apagar todo standby',
      ctaAction: { type: 'turn_off_standby' },
    };
  }

  // 6. Explicación contextual del aparato seleccionado
  if (selected && selectedDef && selectedCost) {
    if (selected.state === 'off') {
      return {
        id: `explain-off-${selected.instanceId}`,
        priority: 60,
        mood: 'point_explain',
        message: `${selectedDef.name} está apagado: 0,00 €/mes. Enciéndelo en el panel inferior para simular su uso.`,
      };
    }

    if (!selected.ecoMode && selectedDef.ecoSavingsPct >= 0.1) {
      return {
        id: `explain-eco-${selected.instanceId}`,
        priority: 65,
        mood: 'point_explain',
        message: `${selectedDef.shortName} suma ${formatEur(selectedCost.costMonthEur)}/mes. ${selectedDef.ecoLabel ? `${selectedDef.ecoLabel}.` : selectedDef.savingTip}`,
        ctaLabel: `Activar Modo Eco`,
        ctaAction: { type: 'apply_eco', instanceId: selected.instanceId },
      };
    }

    if (
      tariff.mode !== 'fija' &&
      selected.period !== 'valle' &&
      selectedDef.category !== 'refrigeracion' &&
      selectedCost.costMonthEur >= 3
    ) {
      return {
        id: `explain-valle-${selected.instanceId}`,
        priority: 62,
        mood: 'point_explain',
        message: `${selectedDef.shortName} te cuesta ${formatEur(selectedCost.costMonthEur)}/mes. ${selectedDef.savingTip}`,
        ctaLabel: 'Mover a hora valle',
        ctaAction: { type: 'move_valle', instanceId: selected.instanceId },
      };
    }

    return {
      id: `explain-${selected.instanceId}`,
      priority: 55,
      mood: 'point_explain',
      message: `${selectedDef.shortName}: ${formatEur(selectedCost.costMonthEur)}/mes. ${selectedDef.savingTip}`,
    };
  }

  // 7. Estado positivo si la casa tiene letra A
  if (summary.efficiencyLetter === 'A' && placed.length > 0) {
    return {
      id: 'house-grade-a',
      priority: 40,
      mood: 'thumbs_up_celebrate',
      message: `¡Vivienda de nota A (${summary.efficiencyScore}/100)! Tu factura estimada está muy controlada: ${formatEur(summary.totalCostMonthEur)}/mes.`,
    };
  }

  // 8. Reposo amigable por defecto
  return {
    id: 'idle-default',
    priority: 10,
    mood: 'idle',
    message:
      'Haz clic en cualquier electrodoméstico del diorama para ver cuánto gasta al mes y cómo ahorrar con un toque.',
  };
}
