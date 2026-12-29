'use client';

import { Button } from '@/components/ui/Button';
import { isAxiomaW1 } from '@/lib/smartUtility/catalog';
import { MeterVisual } from './MeterVisual';
import { UsageSpark } from './UsageChart';
import {
  Badge,
  fmtDateTime,
  fmtNumber,
  fmtRand,
  HEALTH_LABEL,
  HEALTH_TONE,
  KIND_LABEL,
  type MeterSummary,
  type Overview,
} from './shared';

const ROLE_LABEL: Record<string, string> = {
  main: 'Main meter',
  check: 'Check meter',
  submeter: 'Unit meter',
};

const LEAK_RULES = ['water_continuous_night_flow', 'consumption_spike', 'vacant_unit_consumption'];

export function MeterCard({
  meter: m,
  units,
  alerts,
  canManage,
  onHistory,
  onReading,
  onReplace,
  onRetire,
}: {
  meter: MeterSummary;
  units: Overview['units'];
  alerts: Overview['alerts'];
  canManage: boolean;
  onHistory: () => void;
  onReading: () => void;
  onReplace: () => void;
  onRetire: () => void;
}) {
  const unit = m.unitId ? units.find((u) => u.id === m.unitId)?.unit_label : null;
  const kind =
    m.measurementKind && m.measurementKind !== 'consumption'
      ? (KIND_LABEL[m.measurementKind] ?? m.measurementKind)
      : null;
  const open = alerts.filter((a) => a.meter_id === m.id && a.status === 'open');
  const leak = m.utilityType === 'water' && open.some((a) => LEAK_RULES.includes(a.rule));
  const hardware =
    [m.manufacturer, m.model].filter(Boolean).join(' ') ||
    (m.connectivity === 'manual' ? 'Read by hand' : null);
  return (
    <li
      className={`flex flex-col rounded-card border bg-card p-4 ${leak ? 'border-light-danger/50 dark:border-dark-danger/50' : 'border-border'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-foreground">
            {unit ?? ROLE_LABEL[m.meterRole]}
            {kind ? <span className="font-normal text-muted-foreground"> · {kind}</span> : null}
          </h3>
          <p className="truncate text-xs text-muted-foreground">
            {unit ? `${ROLE_LABEL[m.meterRole]} · ` : ''}
            {m.ownership === 'municipal' ? 'Municipal · ' : ''}
            {m.meterNumber ?? m.serialNumber ?? m.id.slice(0, 8)}
          </p>
        </div>
        <Badge tone={HEALTH_TONE[m.healthStatus] ?? 'neutral'}>
          {HEALTH_LABEL[m.healthStatus] ?? m.healthStatus}
        </Badge>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <MeterVisual meter={m} leak={leak} className="w-28 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="text-xs text-muted-foreground">This period</div>
          <div className="text-xl font-semibold tabular-nums text-foreground">
            {fmtNumber(m.periodToDate.consumption, 2)}{' '}
            <span className="text-sm font-normal text-muted-foreground">{m.displayUnit}</span>
          </div>
          <div className="text-xs text-muted-foreground">
            {m.estimatedCostToDate !== null
              ? `≈ ${fmtRand(m.estimatedCostToDate)}`
              : 'No tariff set'}
            {m.periodToDate.soFar
              ? ' so far'
              : m.periodToDate.quality === 'partial'
                ? ' · partial'
                : ''}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <UsageSpark utility={m.utilityType} values={m.daily.map((d) => d.consumption)} />
        <div className="mt-1 text-[11px] text-muted-foreground">Daily use, last 30 days</div>
      </div>

      {leak ? (
        <p className="mt-3 rounded-md border border-light-danger/40 bg-light-danger/10 px-2.5 py-1.5 text-xs text-light-danger dark:border-dark-danger/40 dark:bg-dark-danger/10 dark:text-dark-danger">
          {open.find((a) => LEAK_RULES.includes(a.rule))!.title}
        </p>
      ) : null}

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-border pt-3 text-xs">
        {(
          [
            ['Reading', `${fmtNumber(m.lastReading, 3)} ${m.displayUnit}`],
            ['Last read', fmtDateTime(m.lastReadingAt)],
            ['Hardware', hardware],
            ['Serial', m.serialNumber],
            ['Location', m.location],
            ['Installed', m.installedDate],
          ] as const
        ).map(([label, value]) =>
          value ? (
            <div key={label} className="min-w-0">
              <dt className="text-[11px] text-muted-foreground">{label}</dt>
              <dd className="break-words text-foreground">{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      {m.connectivity === 'simulator' ? (
        <p className="mt-2 text-[11px] text-muted-foreground">
          Simulated (demo) readings{isAxiomaW1(m) ? ' on a W1 profile' : ''}
        </p>
      ) : null}
      {m.readingsLast24h.missing ? (
        <p className="mt-2 text-[11px] text-light-warning dark:text-dark-warning">
          {m.readingsLast24h.missing} of {m.readingsLast24h.expected} readings missing (24 h)
        </p>
      ) : null}
      {m.latestReadingStatus === 'suspect' ? (
        <p className="mt-2 text-[11px] text-muted-foreground">Latest reading flagged</p>
      ) : null}

      <div className="mt-auto flex flex-wrap gap-1 pt-3">
        <Button size="sm" variant="secondary" onClick={onHistory}>
          History
        </Button>
        {canManage ? (
          <>
            <Button size="sm" variant="secondary" onClick={onReading}>
              Reading
            </Button>
            <Button size="sm" variant="secondary" onClick={onReplace}>
              Replace
            </Button>
            <Button size="sm" variant="secondary" onClick={onRetire}>
              Retire
            </Button>
          </>
        ) : null}
      </div>
    </li>
  );
}
