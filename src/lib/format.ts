const eurFormatter2 = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const eurFormatter0 = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const kwhPriceFormatter = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

const kwhFormatter2 = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const kwhFormatter1 = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatEur(amount: number, decimals: 0 | 2 = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${decimals === 0 ? eurFormatter0.format(safe) : eurFormatter2.format(safe)} €`;
}

export function formatEurPerKwh(price: number): string {
  const safe = Number.isFinite(price) ? price : 0;
  return `${kwhPriceFormatter.format(safe)} €/kWh`;
}

export function formatKwh(kwh: number, decimals: 1 | 2 = 2): string {
  const safe = Number.isFinite(kwh) ? kwh : 0;
  return `${decimals === 1 ? kwhFormatter1.format(safe) : kwhFormatter2.format(safe)} kWh`;
}

export function formatWatts(watts: number): string {
  const safe = Number.isFinite(watts) ? Math.round(watts) : 0;
  return `${new Intl.NumberFormat('es-ES').format(safe)} W`;
}

export function formatKw(kw: number): string {
  const safe = Number.isFinite(kw) ? kw : 0;
  return `${kwhFormatter2.format(safe)} kW`;
}

export function formatPercent(ratio: number): string {
  const safe = Number.isFinite(ratio) ? Math.round(ratio * 100) : 0;
  return `${safe} %`;
}

export function formatHours(hours: number): string {
  const safe = Number.isFinite(hours) ? hours : 0;
  if (safe < 1) {
    return `${Math.round(safe * 60)} min`;
  }
  return `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 }).format(safe)} h`;
}

export function formatMonthsToYears(months: number): string {
  if (!Number.isFinite(months) || months <= 0) return '—';
  if (months < 12) {
    return `${Math.ceil(months)} ${Math.ceil(months) === 1 ? 'mes' : 'meses'}`;
  }
  const years = months / 12;
  return `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(years)} años`;
}
