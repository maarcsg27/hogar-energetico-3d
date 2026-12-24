import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const FALLBACK_PATH = path.join(ROOT, 'src', 'data', 'pvpc-fallback.json');
const PUBLIC_DIR = path.join(ROOT, 'public', 'data');
const PUBLIC_PATH = path.join(PUBLIC_DIR, 'pvpc-latest.json');

function getTodayMadridDate() {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

async function fetchPvpc() {
  const today = getTodayMadridDate();
  const url = `https://apidatos.ree.es/es/datos/mercados/precios-mercados-tiempo-real?start_date=${today}T00:00&end_date=${today}T23:59&time_trunc=hour`;

  try {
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
        typeof item?.attributes?.title === 'string' &&
        item.attributes.title.toUpperCase().includes('PVPC')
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
      return Number((mwh / 1000).toFixed(4));
    });

    const output = {
      date: today,
      source: 'Red Eléctrica de España (apidatos.ree.es)',
      unit: 'EUR/kWh',
      hourly,
    };

    fs.mkdirSync(path.dirname(FALLBACK_PATH), { recursive: true });
    fs.writeFileSync(FALLBACK_PATH, JSON.stringify(output, null, 2) + '\n', 'utf-8');

    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    fs.writeFileSync(PUBLIC_PATH, JSON.stringify(output, null, 2) + '\n', 'utf-8');

    const avg = hourly.reduce((acc, n) => acc + n, 0) / hourly.length;
    console.log(`PVPC actualizado correctamente (${today}). Media: ${avg.toFixed(4)} €/kWh`);
  } catch (error) {
    console.warn(`Aviso: no se pudo actualizar PVPC desde REE (${error.message}). Se conserva el último archivo válido.`);
  }
}

fetchPvpc();
