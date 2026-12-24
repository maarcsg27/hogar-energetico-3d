export type RoomId =
  | 'cocina'
  | 'salon'
  | 'bano'
  | 'despacho'
  | 'lavadero'
  | 'tejado';

export type IndoorRoomType = 'cocina' | 'salon' | 'bano' | 'despacho' | 'lavadero';

export interface HouseRoomInstance {
  id: string;
  roomType: IndoorRoomType;
  name: string;
  gridCol: number;
  gridRow: number;
}

export type ApplianceCategory =
  | 'refrigeracion'
  | 'coccion'
  | 'pequeno_cocina'
  | 'lavado'
  | 'climatizacion'
  | 'calefaccion'
  | 'agua_caliente'
  | 'ocio'
  | 'iluminacion'
  | 'informatica'
  | 'movilidad';

export type EnergyClass = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export type TariffPeriod = 'punta' | 'llano' | 'valle' | 'auto';
export type TariffMode = 'pvpc' | '20td' | 'fija';
export type ApplianceState = 'on' | 'standby' | 'off';

export interface ApplianceDef {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  roomId: RoomId;
  category: ApplianceCategory;
  /** Potencia nominal en vatios (W) */
  watts: number;
  /** Fracción real media de trabajo cuando está encendido (ej. frigorífico 0.35, termo 0.50, TV 1.0) */
  dutyCycle: number;
  /** Potencia en espera (standby) en W */
  standbyWatts: number;
  /** Horas medias de uso diario por defecto */
  defaultHoursPerDay: number;
  /** Días de uso a la semana por defecto (1..7) */
  defaultDaysPerWeek: number;
  /** Clase energética inicial por defecto */
  defaultEnergyClass: EnergyClass;
  /** Franja preferida por defecto */
  defaultPeriod: TariffPeriod;
  /** Ahorro porcentual al activar Modo Eco (0..0.9) */
  ecoSavingsPct: number;
  /** Descripción breve del modo eco */
  ecoLabel?: string;
  /** ID de otro aparato recomendado para sustituirlo o compararlo */
  efficientAlternativeId?: string;
  /** Precio orientativo de renovación a clase A (€) para amortización */
  typicalUpgradeCostEur?: number;
  /** Geometría procedural en ApplianceMesh.tsx */
  meshType: string;
  /** Ruta opcional a futuro modelo .glb comprimido con Draco */
  modelUrl?: string;
  /** Texto corto para SEO / tooltip */
  summary: string;
  /** Consejo principal si el gasto es elevado */
  savingTip: string;
}

export interface RoomSlot {
  id: string;
  roomId: RoomId;
  position: [number, number, number];
  rotationY: number;
  allowedCategories: ApplianceCategory[];
  /** Punto seguro donde se para el avatar para señalar este slot */
  avatarStop: [number, number, number];
  defaultApplianceId?: string;
  defaultState?: ApplianceState;
}

export interface RoomDef {
  id: RoomId;
  slug: string;
  name: string;
  description: string;
  floorColor: string;
  wallColor: string;
  slots: RoomSlot[];
  availableInPhase: 1 | 2 | 3;
}

export interface PlacedAppliance {
  instanceId: string;
  slotId: string;
  roomId: RoomId;
  /** Identificador de instancia de estancia para soportar varias habitaciones del mismo tipo */
  roomInstanceId?: string;
  applianceId: string;
  /** Estado en directo (simulación instantánea de potencia e ICP) */
  state: ApplianceState;
  /** Estado habitual en la rutina para el simulador de gasto (diario/semanal/mensual/anual) */
  billState?: ApplianceState;
  /** Si el usuario desenchufa o usa regleta para eliminar el consumo en espera (standby) */
  avoidStandby?: boolean;
  energyClass: EnergyClass;
  hoursPerDay: number;
  daysPerWeek: number;
  period: TariffPeriod;
  ecoMode: boolean;
  /** Si el usuario quiere sobrescribir la potencia nominal manualmente */
  customWatts?: number;
}

export interface TariffConfig {
  mode: TariffMode;
  /** Precio único en tarifa fija (€/kWh) */
  fixedPrice: number;
  /** Precios 2.0TD editables (€/kWh) */
  puntaPrice: number;
  llanoPrice: number;
  vallePrice: number;
  /** 24 precios horarios PVPC del día actual (€/kWh) */
  pvpcHourly: number[];
  /** Fecha YYYY-MM-DD de los datos PVPC cargados */
  pvpcDate: string;
  /** Potencia contratada en kW para avisos ICP */
  contractedPowerKw: number;
  /** Incluir Impuesto Eléctrico (5,1127%) e IVA (21%) en los resultados € */
  includeTaxes: boolean;
}

export interface ApplianceCostResult {
  instanceId: string;
  applianceId: string;
  activeKwhDay: number;
  standbyKwhDay: number;
  totalKwhDay: number;
  costDayEur: number;
  costWeekEur: number;
  costMonthEur: number;
  costYearEur: number;
  effectiveWatts: number;
  effectivePricePerKwh: number;
  auraLevel: 'low' | 'medium' | 'high' | 'vampire';
}

export interface HouseSavingTip {
  id: string;
  instanceId?: string;
  title: string;
  detail: string;
  monthlySavingEur: number;
  actionType: 'eco' | 'valle' | 'turn_off_standby' | 'replace' | 'upgrade_class';
  targetApplianceId?: string;
}

export interface HouseSummary {
  byInstance: Record<string, ApplianceCostResult>;
  totalKwhDay: number;
  totalKwhWeek: number;
  totalKwhMonth: number;
  totalCostDayEur: number;
  totalCostWeekEur: number;
  totalCostMonthEur: number;
  totalCostYearEur: number;
  standbyCostMonthEur: number;
  peakSimultaneousKw: number;
  icpWarning: boolean;
  efficiencyScore: number;
  efficiencyLetter: EnergyClass;
  topTips: HouseSavingTip[];
}

export interface LiveDevicePower {
  instanceId: string;
  applianceId: string;
  state: ApplianceState;
  liveWatts: number;
  costPerHourEur: number;
}

export interface LivePowerSummary {
  byInstance: Record<string, LiveDevicePower>;
  activeWatts: number;
  standbyWatts: number;
  totalWatts: number;
  totalKw: number;
  contractedPowerKw: number;
  marginKw: number;
  utilizationPct: number;
  icpStatus: 'ok' | 'near' | 'exceeded';
  icpExceeded: boolean;
  costPerHourEur: number;
  onCount: number;
  standbyCount: number;
  offCount: number;
  topConsumers: LiveDevicePower[];
}

export interface UpgradePaybackResult {
  monthlySavingEur: number;
  months: number;
  years: number;
  saving10YearsEur: number;
}

export type AvatarMood =
  | 'idle'
  | 'walk_to'
  | 'point_explain'
  | 'shock_sweat'
  | 'thumbs_up_celebrate'
  | 'solar_look_up';

export type AvatarCtaAction =
  | { type: 'apply_eco'; instanceId: string }
  | { type: 'move_valle'; instanceId: string }
  | { type: 'turn_off_standby' }
  | { type: 'replace'; instanceId: string; newApplianceId: string }
  | { type: 'open_comparison'; slug: string }
  | { type: 'go_roof' };

export interface AvatarReaction {
  id: string;
  priority: number;
  mood: AvatarMood;
  message: string;
  ctaLabel?: string;
  ctaAction?: AvatarCtaAction;
}

export interface AvatarRecentEvent {
  type:
    | 'eco_enabled'
    | 'moved_valle'
    | 'upgraded_class'
    | 'replaced_efficient'
    | 'turned_off_standby'
    | 'appliance_added'
    | 'room_changed';
  instanceId?: string;
  savedEur?: number;
  label?: string;
  timestamp: number;
}

/** Fase 3: Placas solares y Aerotermia */
export type ClimateZoneCTE = 'A' | 'B' | 'C' | 'D' | 'E';

export interface ProvinceSolarData {
  slug: string;
  name: string;
  community: string;
  lat: number;
  lon: number;
  climateZone: ClimateZoneCTE;
  annualKwhPerKwp: number;
  monthlyKwhPerKwp: number[];
  defaultIbiBonusPct: number;
}

export interface SolarInput {
  provinceSlug: string;
  monthlyBillEur: number;
  roofAreaM2: number;
  panelWatts: number;
  panelCount: number;
  azimuthDeg: number;
  tiltDeg: number;
  storageMode: 'none' | 'virtual_battery' | 'physical_battery';
  batteryKwh: number;
  gridPriceEurPerKwh: number;
  surplusPriceEurPerKwh: number;
  annualIbiEur: number;
  ibiBonusPct: number;
  ibiBonusYears: number;
  irpfDeductionPct: number;
}

export interface SolarResult {
  peakPowerKwp: number;
  annualProductionKwh: number;
  monthlyProductionKwh: number[];
  selfConsumedKwh: number;
  surplusKwh: number;
  annualSavingsEur: number;
  estimatedCostLowEur: number;
  estimatedCostMidEur: number;
  estimatedCostHighEur: number;
  ibiTotalBonusEur: number;
  irpfDeductionEur: number;
  netCostMidEur: number;
  paybackYears: number;
  savings25YearsEur: number;
  co2SavedKgYear: number;
}

export type InsulationLevel = 'antiguo' | 'medio' | 'bueno';
export type EmitterType = 'suelo_radiante' | 'radiadores_baja_temp' | 'fancoils';
export type CurrentHeatingType = 'gas_natural' | 'gasoil' | 'radiadores_electricos';

export interface AerotermiaInput {
  provinceSlug: string;
  areaM2: number;
  insulation: InsulationLevel;
  emitter: EmitterType;
  currentSystem: CurrentHeatingType;
  electricityPriceEurPerKwh: number;
  includeDomesticHotWater: boolean;
  combineWithSolarKwp: number;
}

export interface AerotermiaResult {
  thermalDemandKwhYear: number;
  scop: number;
  electricConsumptionKwhYear: number;
  aerotermiaAnnualCostEur: number;
  currentSystemAnnualCostEur: number;
  annualSavingsEur: number;
  solarOffsetEur: number;
  combinedAnnualSavingsEur: number;
  estimatedCostMidEur: number;
  paybackYears: number;
}
