import fs from 'node:fs';
import path from 'node:path';

const OUT_PATH = path.join(process.cwd(), 'src', 'data', 'provinces.ts');

const PROVINCE_SEEDS = [
  { slug: 'alava', name: 'Álava', community: 'País Vasco', lat: 42.8467, lon: -2.6716, climateZone: 'D', defaultIbiBonusPct: 40, fallbackAnnual: 1290 },
  { slug: 'albacete', name: 'Albacete', community: 'Castilla-La Mancha', lat: 38.9943, lon: -1.8585, climateZone: 'D', defaultIbiBonusPct: 50, fallbackAnnual: 1680 },
  { slug: 'alicante', name: 'Alicante', community: 'Comunitat Valenciana', lat: 38.3452, lon: -0.4810, climateZone: 'B', defaultIbiBonusPct: 50, fallbackAnnual: 1710 },
  { slug: 'almeria', name: 'Almería', community: 'Andalucía', lat: 36.8340, lon: -2.4637, climateZone: 'A', defaultIbiBonusPct: 50, fallbackAnnual: 1785 },
  { slug: 'asturias', name: 'Asturias', community: 'Principado de Asturias', lat: 43.3619, lon: -5.8494, climateZone: 'D', defaultIbiBonusPct: 30, fallbackAnnual: 1120 },
  { slug: 'avila', name: 'Ávila', community: 'Castilla y León', lat: 40.6567, lon: -4.6812, climateZone: 'E', defaultIbiBonusPct: 40, fallbackAnnual: 1580 },
  { slug: 'badajoz', name: 'Badajoz', community: 'Extremadura', lat: 38.8794, lon: -6.9707, climateZone: 'C', defaultIbiBonusPct: 50, fallbackAnnual: 1720 },
  { slug: 'baleares', name: 'Illes Balears', community: 'Illes Balears', lat: 39.5696, lon: 2.6502, climateZone: 'B', defaultIbiBonusPct: 50, fallbackAnnual: 1615 },
  { slug: 'barcelona', name: 'Barcelona', community: 'Cataluña', lat: 41.3874, lon: 2.1686, climateZone: 'C', defaultIbiBonusPct: 50, fallbackAnnual: 1525 },
  { slug: 'burgos', name: 'Burgos', community: 'Castilla y León', lat: 42.3440, lon: -3.6969, climateZone: 'E', defaultIbiBonusPct: 40, fallbackAnnual: 1410 },
  { slug: 'caceres', name: 'Cáceres', community: 'Extremadura', lat: 39.4753, lon: -6.3724, climateZone: 'C', defaultIbiBonusPct: 50, fallbackAnnual: 1705 },
  { slug: 'cadiz', name: 'Cádiz', community: 'Andalucía', lat: 36.5271, lon: -6.2886, climateZone: 'A', defaultIbiBonusPct: 50, fallbackAnnual: 1790 },
  { slug: 'cantabria', name: 'Cantabria', community: 'Cantabria', lat: 43.4623, lon: -3.8099, climateZone: 'C', defaultIbiBonusPct: 30, fallbackAnnual: 1135 },
  { slug: 'castellon', name: 'Castellón', community: 'Comunitat Valenciana', lat: 39.9864, lon: -0.0513, climateZone: 'B', defaultIbiBonusPct: 50, fallbackAnnual: 1630 },
  { slug: 'ceuta', name: 'Ceuta', community: 'Ceuta', lat: 35.8894, lon: -5.3213, climateZone: 'B', defaultIbiBonusPct: 40, fallbackAnnual: 1730 },
  { slug: 'ciudad-real', name: 'Ciudad Real', community: 'Castilla-La Mancha', lat: 38.9848, lon: -3.9274, climateZone: 'D', defaultIbiBonusPct: 50, fallbackAnnual: 1705 },
  { slug: 'cordoba', name: 'Córdoba', community: 'Andalucía', lat: 37.8882, lon: -4.7794, climateZone: 'B', defaultIbiBonusPct: 50, fallbackAnnual: 1750 },
  { slug: 'a-coruna', name: 'A Coruña', community: 'Galicia', lat: 43.3623, lon: -8.4115, climateZone: 'C', defaultIbiBonusPct: 35, fallbackAnnual: 1215 },
  { slug: 'cuenca', name: 'Cuenca', community: 'Castilla-La Mancha', lat: 40.0704, lon: -2.1374, climateZone: 'D', defaultIbiBonusPct: 40, fallbackAnnual: 1620 },
  { slug: 'girona', name: 'Girona', community: 'Cataluña', lat: 41.9794, lon: 2.8214, climateZone: 'D', defaultIbiBonusPct: 50, fallbackAnnual: 1495 },
  { slug: 'granada', name: 'Granada', community: 'Andalucía', lat: 37.1773, lon: -3.5986, climateZone: 'C', defaultIbiBonusPct: 50, fallbackAnnual: 1745 },
  { slug: 'guadalajara', name: 'Guadalajara', community: 'Castilla-La Mancha', lat: 40.6337, lon: -3.1674, climateZone: 'D', defaultIbiBonusPct: 50, fallbackAnnual: 1605 },
  { slug: 'guipuzcoa', name: 'Gipuzkoa', community: 'País Vasco', lat: 43.3183, lon: -1.9812, climateZone: 'D', defaultIbiBonusPct: 40, fallbackAnnual: 1125 },
  { slug: 'huelva', name: 'Huelva', community: 'Andalucía', lat: 37.2614, lon: -6.9447, climateZone: 'A', defaultIbiBonusPct: 50, fallbackAnnual: 1780 },
  { slug: 'huesca', name: 'Huesca', community: 'Aragón', lat: 42.1401, lon: -0.4089, climateZone: 'D', defaultIbiBonusPct: 45, fallbackAnnual: 1550 },
  { slug: 'jaen', name: 'Jaén', community: 'Andalucía', lat: 37.7796, lon: -3.7849, climateZone: 'C', defaultIbiBonusPct: 50, fallbackAnnual: 1720 },
  { slug: 'leon', name: 'León', community: 'Castilla y León', lat: 42.5987, lon: -5.5671, climateZone: 'E', defaultIbiBonusPct: 40, fallbackAnnual: 1445 },
  { slug: 'lleida', name: 'Lleida', community: 'Cataluña', lat: 41.6176, lon: 0.6200, climateZone: 'D', defaultIbiBonusPct: 50, fallbackAnnual: 1560 },
  { slug: 'lugo', name: 'Lugo', community: 'Galicia', lat: 43.0097, lon: -7.5568, climateZone: 'D', defaultIbiBonusPct: 35, fallbackAnnual: 1190 },
  { slug: 'madrid', name: 'Madrid', community: 'Comunidad de Madrid', lat: 40.4168, lon: -3.7038, climateZone: 'D', defaultIbiBonusPct: 50, fallbackAnnual: 1625 },
  { slug: 'malaga', name: 'Málaga', community: 'Andalucía', lat: 36.7213, lon: -4.4214, climateZone: 'A', defaultIbiBonusPct: 50, fallbackAnnual: 1765 },
  { slug: 'melilla', name: 'Melilla', community: 'Melilla', lat: 35.2923, lon: -2.9381, climateZone: 'B', defaultIbiBonusPct: 40, fallbackAnnual: 1745 },
  { slug: 'murcia', name: 'Murcia', community: 'Región de Murcia', lat: 37.9922, lon: -1.1307, climateZone: 'B', defaultIbiBonusPct: 50, fallbackAnnual: 1740 },
  { slug: 'navarra', name: 'Navarra', community: 'Comunidad Foral de Navarra', lat: 42.8125, lon: -1.6458, climateZone: 'D', defaultIbiBonusPct: 45, fallbackAnnual: 1380 },
  { slug: 'ourense', name: 'Ourense', community: 'Galicia', lat: 42.3358, lon: -7.8639, climateZone: 'D', defaultIbiBonusPct: 35, fallbackAnnual: 1345 },
  { slug: 'palencia', name: 'Palencia', community: 'Castilla y León', lat: 42.0096, lon: -4.5288, climateZone: 'D', defaultIbiBonusPct: 40, fallbackAnnual: 1490 },
  { slug: 'las-palmas', name: 'Las Palmas', community: 'Canarias', lat: 28.1235, lon: -15.4363, climateZone: 'A', defaultIbiBonusPct: 50, fallbackAnnual: 1810 },
  { slug: 'pontevedra', name: 'Pontevedra', community: 'Galicia', lat: 42.4310, lon: -8.6444, climateZone: 'C', defaultIbiBonusPct: 35, fallbackAnnual: 1335 },
  { slug: 'la-rioja', name: 'La Rioja', community: 'La Rioja', lat: 42.4627, lon: -2.4449, climateZone: 'D', defaultIbiBonusPct: 45, fallbackAnnual: 1440 },
  { slug: 'salamanca', name: 'Salamanca', community: 'Castilla y León', lat: 40.9701, lon: -5.6635, climateZone: 'D', defaultIbiBonusPct: 40, fallbackAnnual: 1580 },
  { slug: 'santa-cruz-de-tenerife', name: 'Santa Cruz de Tenerife', community: 'Canarias', lat: 28.4636, lon: -16.2518, climateZone: 'A', defaultIbiBonusPct: 50, fallbackAnnual: 1795 },
  { slug: 'segovia', name: 'Segovia', community: 'Castilla y León', lat: 40.9429, lon: -4.1088, climateZone: 'E', defaultIbiBonusPct: 40, fallbackAnnual: 1545 },
  { slug: 'sevilla', name: 'Sevilla', community: 'Andalucía', lat: 37.3891, lon: -5.9845, climateZone: 'B', defaultIbiBonusPct: 50, fallbackAnnual: 1775 },
  { slug: 'soria', name: 'Soria', community: 'Castilla y León', lat: 41.7666, lon: -2.4790, climateZone: 'E', defaultIbiBonusPct: 40, fallbackAnnual: 1485 },
  { slug: 'tarragona', name: 'Tarragona', community: 'Cataluña', lat: 41.1189, lon: 1.2445, climateZone: 'B', defaultIbiBonusPct: 50, fallbackAnnual: 1595 },
  { slug: 'teruel', name: 'Teruel', community: 'Aragón', lat: 40.3456, lon: -1.1065, climateZone: 'E', defaultIbiBonusPct: 40, fallbackAnnual: 1565 },
  { slug: 'toledo', name: 'Toledo', community: 'Castilla-La Mancha', lat: 39.8628, lon: -4.0273, climateZone: 'C', defaultIbiBonusPct: 50, fallbackAnnual: 1655 },
  { slug: 'valencia', name: 'Valencia', community: 'Comunitat Valenciana', lat: 39.4699, lon: -0.3763, climateZone: 'B', defaultIbiBonusPct: 50, fallbackAnnual: 1660 },
  { slug: 'valladolid', name: 'Valladolid', community: 'Castilla y León', lat: 41.6523, lon: -4.7245, climateZone: 'D', defaultIbiBonusPct: 50, fallbackAnnual: 1530 },
  { slug: 'vizcaya', name: 'Bizkaia (Bilbao)', community: 'País Vasco', lat: 43.2630, lon: -2.9350, climateZone: 'C', defaultIbiBonusPct: 40, fallbackAnnual: 1140 },
  { slug: 'zamora', name: 'Zamora', community: 'Castilla y León', lat: 41.5035, lon: -5.7468, climateZone: 'D', defaultIbiBonusPct: 40, fallbackAnnual: 1550 },
  { slug: 'zaragoza', name: 'Zaragoza', community: 'Aragón', lat: 41.6488, lon: -0.8891, climateZone: 'D', defaultIbiBonusPct: 50, fallbackAnnual: 1585 },
];

const DEFAULT_MONTHLY_WEIGHTS = [0.052, 0.062, 0.083, 0.092, 0.106, 0.114, 0.122, 0.116, 0.094, 0.072, 0.047, 0.040];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPvgisProvince(seed) {
  const url = `https://re.jrc.ec.europa.eu/api/v5_3/PVcalc?lat=${seed.lat}&lon=${seed.lon}&peakpower=1&loss=14&angle=30&aspect=0&outputformat=json`;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const ey = json?.outputs?.totals?.fixed?.E_y;
      const monthly = json?.outputs?.monthly?.fixed;
      if (typeof ey === 'number' && Array.isArray(monthly) && monthly.length === 12) {
        return {
          annualKwhPerKwp: Math.round(ey),
          monthlyKwhPerKwp: monthly.map((m) => Math.round(Number(m.E_m))),
          live: true,
        };
      }
      throw new Error('Estructura PVGIS inesperada');
    } catch (err) {
      if (attempt === 2) {
        console.warn(`Fallback en ${seed.name} (${err.message})`);
      } else {
        await sleep(300);
      }
    }
  }
  return {
    annualKwhPerKwp: seed.fallbackAnnual,
    monthlyKwhPerKwp: DEFAULT_MONTHLY_WEIGHTS.map((w) => Math.round(seed.fallbackAnnual * w)),
    live: false,
  };
}

async function main() {
  const offline = process.argv.includes('--offline');
  const results = [];
  let liveCount = 0;

  console.log(
    offline
      ? `Generando ${PROVINCE_SEEDS.length} provincias españolas con perfil de referencia calibrado PVGIS v5.3 (--offline)...`
      : `Consultando PVGIS v5.3 para ${PROVINCE_SEEDS.length} provincias españolas...`
  );
  for (const seed of PROVINCE_SEEDS) {
    const data = offline
      ? {
          annualKwhPerKwp: seed.fallbackAnnual,
          monthlyKwhPerKwp: DEFAULT_MONTHLY_WEIGHTS.map((w) => Math.round(seed.fallbackAnnual * w)),
          live: false,
        }
      : await fetchPvgisProvince(seed);
    if (data.live) liveCount += 1;
    results.push({
      slug: seed.slug,
      name: seed.name,
      community: seed.community,
      lat: seed.lat,
      lon: seed.lon,
      climateZone: seed.climateZone,
      annualKwhPerKwp: data.annualKwhPerKwp,
      monthlyKwhPerKwp: data.monthlyKwhPerKwp,
      defaultIbiBonusPct: seed.defaultIbiBonusPct,
    });
    if (!offline) await sleep(220);
  }

  const today = new Date().toISOString().slice(0, 10);
  const content = `import type { ProvinceSolarData } from '../lib/types';

export const PVGIS_METADATA = {
  source: '${liveCount > 0 ? 'PVGIS v5.3 (Comisión Europea)' : 'Estimación de referencia PVGIS v5.3'}',
  generatedAt: '${today}',
  liveProvinces: ${liveCount},
  totalProvinces: ${results.length},
} as const;

export const PROVINCES: ProvinceSolarData[] = ${JSON.stringify(results, null, 2)};

export const PROVINCE_MAP: Record<string, ProvinceSolarData> = Object.fromEntries(
  PROVINCES.map((p) => [p.slug, p])
);

export function getProvinceBySlug(slug: string): ProvinceSolarData | undefined {
  return PROVINCE_MAP[slug];
}
`;

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, content, 'utf-8');
  console.log(`Generado ${OUT_PATH} (${results.length} provincias, ${liveCount} desde PVGIS v5.3 en vivo).`);
  const sev = results.find((p) => p.slug === 'sevilla');
  const mad = results.find((p) => p.slug === 'madrid');
  const bil = results.find((p) => p.slug === 'vizcaya');
  console.log(`Sanity check -> Sevilla: ${sev?.annualKwhPerKwp} | Madrid: ${mad?.annualKwhPerKwp} | Bilbao: ${bil?.annualKwhPerKwp} kWh/kWp·año`);
}

main();
