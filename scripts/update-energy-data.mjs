import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'scripts', 'regulated-tariff-config.json');
const FALLBACK_PVPC_PATH = path.join(ROOT, 'src', 'data', 'pvpc-fallback.json');
const PUBLIC_DIR = path.join(ROOT, 'public', 'data');
const PUBLIC_PVPC_PATH = path.join(PUBLIC_DIR, 'pvpc-latest.json');
const SRC_REF_PATH = path.join(ROOT, 'src', 'data', 'energy-reference.json');
const PUBLIC_REF_PATH = path.join(PUBLIC_DIR, 'energy-reference.json');

const PVPC_HOURS = {
  punta: [10, 11, 12, 13, 18, 19, 20, 21],
  llano: [8, 9, 14, 15, 16, 17, 22, 23],
  valle: [0, 1, 2, 3, 4, 5, 6, 7],
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value, decimals = 4) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function avg(values) {
  if (!values.length) return 0;
  return values.reduce((acc, n) => acc + n, 0) / values.length;
}

function getMadridParts(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const map = {};
  for (const part of formatter.formatToParts(date)) {
    map[part.type] = part.value;
  }
  return {
    date: `${map.year}-${map.month}-${map.day}`,
    dateTime: `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute}`,
  };
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return null;
  }
}

function isValidNumber(n) {
  return typeof n === 'number' && Number.isFinite(n) && n >= 0;
}

function mergeRegulatedConfig(baseConfig, remoteOverride) {
  if (!remoteOverride || typeof remoteOverride !== 'object') {
    return baseConfig;
  }

  const merged = {
    ...baseConfig,
    power: { ...baseConfig.power },
    taxes: { ...baseConfig.taxes },
    schedule: { ...baseConfig.schedule },
  };

  if (remoteOverride.power && typeof remoteOverride.power === 'object') {
    const p = remoteOverride.power;
    for (const key of [
      'p1PeajeCargoEurKwYear',
      'p2PeajeCargoEurKwYear',
      'marginPvpcEurKwYear',
      'p1TotalEurKwYear',
      'p2TotalEurKwYear',
      'totalEurKwYear',
    ]) {
      if (isValidNumber(p[key])) merged.power[key] = p[key];
    }
    if (
      Array.isArray(p.contractedOptionsKw) &&
      p.contractedOptionsKw.length > 0 &&
      p.contractedOptionsKw.every((v) => isValidNumber(v) && v > 0)
    ) {
      merged.power.contractedOptionsKw = p.contractedOptionsKw;
    }
    if (typeof p.source === 'string' && p.source.trim()) {
      merged.power.source = p.source.trim();
    }
  }

  if (remoteOverride.taxes && typeof remoteOverride.taxes === 'object') {
    const t = remoteOverride.taxes;
    for (const key of ['ieeRate', 'ivaRate', 'ieeMultiplier', 'ivaMultiplier', 'combinedMultiplier']) {
      if (isValidNumber(t[key])) merged.taxes[key] = t[key];
    }
    for (const key of ['ieePctLabel', 'ivaPctLabel', 'source']) {
      if (typeof t[key] === 'string' && t[key].trim()) {
        merged.taxes[key] = t[key].trim();
      }
    }
  }

  return merged;
}

async function fetchRegulatedConfig(baseConfig) {
  const overrideUrl = process.env.REGULATED_TARIFF_CONFIG_URL;
  if (!overrideUrl) return baseConfig;

  try {
    const response = await fetch(overrideUrl, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'hogar-energetico-3d/1.0',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const remoteJson = await response.json();
    console.log(`Configuración regulada remota aplicada desde ${overrideUrl}.`);
    return mergeRegulatedConfig(baseConfig, remoteJson);
  } catch (error) {
    console.warn(
      `Aviso: no se pudo cargar REGULATED_TARIFF_CONFIG_URL (${error.message}). Se usa scripts/regulated-tariff-config.json.`
    );
    return baseConfig;
  }
}

async function fetchFromRee(today) {
  const url = `https://apidatos.ree.es/es/datos/mercados/precios-mercados-tiempo-real?start_date=${today}T00:00&end_date=${today}T23:59&time_trunc=hour`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'hogar-energetico-3d/1.0 (+https://github.com/maarcsg27/hogar-energetico-3d)',
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} al consultar REE APIDatos`);
  }

  const payload = await response.json();
  const included = Array.isArray(payload?.included) ? payload.included : [];

  const pvpcSeries = included.find(
    (item) =>
      String(item?.id) === '1001' ||
      (typeof item?.attributes?.title === 'string' &&
        item.attributes.title.toUpperCase().includes('PVPC'))
  );

  const values = Array.isArray(pvpcSeries?.attributes?.values)
    ? pvpcSeries.attributes.values
    : [];

  if (values.length < 24) {
    throw new Error(`Serie PVPC incompleta: recibidas ${values.length} horas`);
  }

  const hourly = values.slice(0, 24).map((entry) => {
    const mwh = Number(entry?.value);
    if (!Number.isFinite(mwh) || mwh < 0) {
      throw new Error(`Valor PVPC inválido: ${entry?.value}`);
    }
    return round(mwh / 1000, 4);
  });

  const spotSeries = included.find(
    (item) =>
      String(item?.id) === '600' ||
      (typeof item?.attributes?.title === 'string' &&
        item.attributes.title.toLowerCase().includes('spot'))
  );

  const spotValues = Array.isArray(spotSeries?.attributes?.values)
    ? spotSeries.attributes.values
        .map((entry) => Number(entry?.value))
        .filter((v) => Number.isFinite(v))
    : [];

  const spotAvgEurMwh = spotValues.length > 0 ? round(avg(spotValues), 2) : null;

  return {
    date: today,
    source: 'Red Eléctrica de España (apidatos.ree.es)',
    unit: 'EUR/kWh',
    hourly,
    spotAvgEurMwh,
  };
}

async function fetchFromPrecioDeLaLuz(today) {
  const url = 'https://api.preciodelaluz.org/v1/prices/all?zone=PCB';
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'hogar-energetico-3d/1.0',
    },
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} al consultar api.preciodelaluz.org`);
  }

  const payload = await response.json();
  const keys = Object.keys(payload || {})
    .filter((k) => /^\d{2}-\d{2}$/.test(k))
    .sort();

  if (keys.length < 24) {
    throw new Error(`Serie secundaria incompleta: ${keys.length} horas`);
  }

  const hourly = keys.slice(0, 24).map((k) => {
    const mwh = Number(payload[k]?.price);
    if (!Number.isFinite(mwh) || mwh < 0) {
      throw new Error(`Valor secundario inválido en ${k}: ${payload[k]?.price}`);
    }
    return round(mwh / 1000, 4);
  });

  return {
    date: today,
    source: 'API secundaria PVPC (api.preciodelaluz.org)',
    unit: 'EUR/kWh',
    hourly,
    spotAvgEurMwh: null,
  };
}

async function resolvePvpcData(today) {
  try {
    return await fetchFromRee(today);
  } catch (reeError) {
    console.warn(`Aviso REE: ${reeError.message}. Intentando respaldo secundario...`);
  }

  try {
    return await fetchFromPrecioDeLaLuz(today);
  } catch (secError) {
    console.warn(`Aviso respaldo secundario: ${secError.message}. Usando último JSON válido.`);
  }

  const existing = readJsonSafe(FALLBACK_PVPC_PATH);
  if (
    existing &&
    Array.isArray(existing.hourly) &&
    existing.hourly.length === 24 &&
    existing.hourly.every((n) => isValidNumber(Number(n)))
  ) {
    return {
      date: existing.date || today,
      source: existing.source || 'Respaldo local PVPC',
      unit: existing.unit || 'EUR/kWh',
      hourly: existing.hourly.map((n) => round(Number(n), 4)),
      spotAvgEurMwh: null,
    };
  }

  throw new Error('No se encontró ningún origen PVPC válido ni respaldo local.');
}

async function main() {
  const now = new Date();
  const { date: today, dateTime: updatedAtMadrid } = getMadridParts(now);
  const updatedAtIso = now.toISOString();

  const baseConfig = readJsonSafe(CONFIG_PATH);
  if (!baseConfig) {
    throw new Error(`No se pudo leer ${CONFIG_PATH}`);
  }

  const regulatedConfig = await fetchRegulatedConfig(baseConfig);
  const pvpcData = await resolvePvpcData(today);

  const hourly = pvpcData.hourly;
  const pvpcAvg = round(avg(hourly), 4);
  const valleAvg = round(avg(PVPC_HOURS.valle.map((h) => hourly[h])), 4);
  const llanoAvg = round(avg(PVPC_HOURS.llano.map((h) => hourly[h])), 4);
  const puntaAvg = round(avg(PVPC_HOURS.punta.map((h) => hourly[h])), 4);
  const pvpcMin = round(Math.min(...hourly), 4);
  const pvpcMax = round(Math.max(...hourly), 4);

  const tariff20tdDefaults = {
    fixedPrice: round(clamp(pvpcAvg, 0.09, 0.38), 2),
    puntaPrice: round(clamp(puntaAvg, 0.12, 0.48), 2),
    llanoPrice: round(clamp(llanoAvg, 0.08, 0.4), 2),
    vallePrice: round(clamp(valleAvg, 0.06, 0.35), 2),
  };

  const pvpcPayload = {
    date: pvpcData.date,
    source: pvpcData.source,
    unit: pvpcData.unit,
    hourly,
  };

  const energyReference = {
    date: pvpcData.date,
    updatedAtIso,
    updatedAtMadrid,
    schedule: regulatedConfig.schedule,
    pvpc: {
      source: pvpcData.source,
      unit: pvpcData.unit,
      hourly,
      avg: pvpcAvg,
      valleAvg,
      llanoAvg,
      puntaAvg,
      min: pvpcMin,
      max: pvpcMax,
      spotAvgEurMwh: pvpcData.spotAvgEurMwh,
    },
    tariff20tdDefaults,
    power: {
      ...regulatedConfig.power,
      verifiedDate: today,
    },
    taxes: {
      ...regulatedConfig.taxes,
      verifiedDate: today,
    },
  };

  writeJsonAtomic(FALLBACK_PVPC_PATH, pvpcPayload);
  writeJsonAtomic(PUBLIC_PVPC_PATH, pvpcPayload);
  writeJsonAtomic(SRC_REF_PATH, energyReference);
  writeJsonAtomic(PUBLIC_REF_PATH, energyReference);

  console.log(
    `Actualización energética completada (${pvpcData.date} · ${updatedAtMadrid} Europe/Madrid). ` +
      `Fuente: ${pvpcData.source}. Media PVPC: ${pvpcAvg.toFixed(4)} €/kWh ` +
      `(Valle ${valleAvg.toFixed(4)} · Llano ${llanoAvg.toFixed(4)} · Punta ${puntaAvg.toFixed(4)}). ` +
      `Potencia 2.0TD: ${energyReference.power.totalEurKwYear} €/kW·año · ` +
      `IEE ${energyReference.taxes.ieePctLabel} · IVA ${energyReference.taxes.ivaPctLabel}.`
  );
}

main().catch((error) => {
  console.warn(`Aviso: fallo inesperado en update-energy-data (${error.message}). Conservando archivos existentes.`);
  process.exit(0);
});
