'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatSouthAfricanNumber } from '@propvault/utils';

export interface UsagePoint {
  label: string;
  value: number | null;
  /** Some readings were missing or a meter was replaced in this period. */
  partial?: boolean;
}

export const UTILITY_COLOR = { water: 'var(--chart-2)', electricity: 'var(--chart-4)' } as const;

/** Consumption per day/week/month for ONE utility (one series, one axis). A missing period stays a gap. */
export function UsageChart({
  utility,
  unit,
  points,
  height = 200,
}: {
  utility: 'water' | 'electricity';
  unit: string;
  points: UsagePoint[];
  height?: number;
}) {
  return (
    <div
      style={{ height }}
      className="w-full"
      role="img"
      aria-label={`${utility === 'water' ? 'Water' : 'Electricity'} use in ${unit}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={points}
          margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
          barCategoryGap={2}
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={false}
            minTickGap={18}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(v: number) => formatSouthAfricanNumber(v)}
          />
          <Tooltip
            cursor={{ fill: 'var(--muted)' }}
            formatter={(v, _n, item) => [
              `${formatSouthAfricanNumber(Number(v ?? 0), { maximumFractionDigits: 2 })} ${unit}${
                (item?.payload as UsagePoint | undefined)?.partial ? ' (partial)' : ''
              }`,
              'Used',
            ]}
            contentStyle={{
              fontSize: 12,
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--card)',
              color: 'var(--foreground)',
            }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false}>
            {points.map((p) => (
              <Cell
                key={p.label}
                fill={UTILITY_COLOR[utility]}
                fillOpacity={p.partial ? 0.45 : 1}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Tiny daily-use strip for a meter card (decorative; the figures are beside it). */
export function UsageSpark({
  utility,
  values,
}: {
  utility: 'water' | 'electricity';
  values: (number | null)[];
}) {
  const max = Math.max(...values.map((v) => v ?? 0), 0);
  if (max === 0) return null;
  return (
    <div className="flex h-9 items-end gap-[2px]" aria-hidden="true">
      {values.map((v, i) => (
        <div
          key={i}
          className="min-w-0 flex-1 rounded-t-[2px]"
          style={{
            height: `${v === null ? 0 : Math.max((v / max) * 100, 4)}%`,
            background: UTILITY_COLOR[utility],
          }}
        />
      ))}
    </div>
  );
}
