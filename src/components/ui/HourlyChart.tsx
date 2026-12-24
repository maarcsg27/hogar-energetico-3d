import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TariffConfig } from '../../lib/types';
import { getHourPeriod } from '../../lib/energy-engine';
import { formatEurPerKwh } from '../../lib/format';

interface HourlyChartProps {
  tariff: TariffConfig;
}

const PERIOD_COLORS = {
  valle: '#38BDF8',
  llano: '#F59E0B',
  punta: '#F43F5E',
};

export const HourlyChart: React.FC<HourlyChartProps> = ({ tariff }) => {
  const data = useMemo(() => {
    return Array.from({ length: 24 }, (_, hour) => {
      const period = getHourPeriod(hour);
      let price = 0;
      if (tariff.mode === 'fija') {
        price = tariff.fixedPrice;
      } else if (tariff.mode === '20td') {
        price =
          period === 'valle'
            ? tariff.vallePrice
            : period === 'llano'
            ? tariff.llanoPrice
            : tariff.puntaPrice;
      } else {
        price = tariff.pvpcHourly[hour] ?? 0;
      }
      return {
        hour: `${String(hour).padStart(2, '0')}h`,
        price: Number(price.toFixed(4)),
        period: tariff.mode === 'fija' ? 'llano' : period,
      };
    });
  }, [tariff]);

  const stats = useMemo(() => {
    let min = data[0];
    let max = data[0];
    let sum = 0;
    for (const row of data) {
      sum += row.price;
      if (row.price < min.price) min = row;
      if (row.price > max.price) max = row;
    }
    return {
      min,
      max,
      avg: sum / data.length,
    };
  }, [data]);

  return (
    <div className="card-warm p-4 sm:p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#1F2937]">
            Precio de la luz 24 h ({tariff.mode === 'pvpc' ? `PVPC ${tariff.pvpcDate}` : tariff.mode === '20td' ? 'Tarifa 2.0TD' : 'Tarifa fija'})
          </h3>
          <p className="text-xs text-[#6B7280]">
            Precios de energía antes de impuestos (€/kWh) distribuidos en Valle, Llano y Punta.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
          <span className="px-2 py-1 rounded-lg bg-[#DBEAFE] text-[#0369A1]">
            Mín: {stats.min.hour} ({formatEurPerKwh(stats.min.price)})
          </span>
          <span className="px-2 py-1 rounded-lg bg-[#FEF3C7] text-[#92400E]">
            Media: {formatEurPerKwh(stats.avg)}
          </span>
          <span className="px-2 py-1 rounded-lg bg-[#FFE4E6] text-[#9F1239]">
            Máx: {stats.max.hour} ({formatEurPerKwh(stats.max.price)})
          </span>
        </div>
      </div>

      <div className="w-full h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 10, fill: '#6B7280' }}
              interval={2}
              axisLine={{ stroke: '#E7E1D8' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#6B7280' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${Number(v).toFixed(2).replace('.', ',')}`}
            />
            <Tooltip
              formatter={(value: number) => [formatEurPerKwh(value), 'Precio']}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E7E1D8',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="price" radius={[4, 4, 0, 0]}>
              {data.map((entry, idx) => (
                <Cell
                  key={`cell-${idx}`}
                  fill={PERIOD_COLORS[entry.period as 'valle' | 'llano' | 'punta']}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#6B7280]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#38BDF8]" /> Valle (00–08 h y fines de semana)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" /> Llano (08–10, 14–18, 22–00 h)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#F43F5E]" /> Punta (10–14 y 18–22 h)
        </span>
      </div>
    </div>
  );
};
