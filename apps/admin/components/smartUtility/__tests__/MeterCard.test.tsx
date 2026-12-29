// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isAxiomaW1 } from '@/lib/smartUtility/catalog';
import { MeterCard } from '../MeterCard';
import { lcdWater } from '../MeterVisual';
import type { MeterSummary, Overview } from '../shared';

afterEach(cleanup);

const meter = (over: Partial<MeterSummary> = {}) =>
  ({
    id: 'm1',
    unitId: 'u1',
    utilityType: 'water',
    meterNumber: 'W1-MC-3',
    meterRole: 'submeter',
    manufacturer: 'Axioma',
    model: 'Qalcosonic W1 (DN15)',
    serialNumber: 'DEMO-QW1-1',
    location: 'Riser cupboard',
    installedDate: '2025-11-20',
    connectivity: 'simulator',
    lastReadingAt: '2026-12-28T22:00:00Z',
    lastReading: 123.456,
    healthStatus: 'online',
    measurementKind: 'consumption',
    displayUnit: 'kL',
    periodToDate: { consumption: 9.5, quality: 'complete', soFar: false },
    estimatedCostToDate: 460.75,
    daily: [
      { date: '2026-12-27', consumption: 0.3 },
      { date: '2026-12-28', consumption: 0.4 },
    ],
    readingsLast24h: { expected: 1, received: 1, missing: 0 },
    latestReadingStatus: 'valid',
    ...over,
  }) as unknown as MeterSummary;

const alert = (over: object) =>
  [
    {
      id: 'a',
      meter_id: 'm1',
      status: 'open',
      rule: 'consumption_spike',
      title: 'Possible leak',
      ...over,
    },
  ] as unknown as Overview['alerts'];

function show(m: MeterSummary, alerts: Overview['alerts'] = [], canManage = true) {
  const noop = vi.fn();
  return render(
    <ul>
      <MeterCard
        meter={m}
        units={[{ id: 'u1', unit_label: 'Apt 3' }] as unknown as Overview['units']}
        alerts={alerts}
        canManage={canManage}
        onHistory={noop}
        onReading={noop}
        onReplace={noop}
        onRetire={noop}
      />
    </ul>,
  );
}

describe('Axioma W1 display', () => {
  it('shows kilolitres as whole cubic metres plus litres, like the real register', () => {
    expect(lcdWater(123.456)).toEqual({ whole: '000123', decimals: '456' });
    expect(lcdWater(0)).toEqual({ whole: '000000', decimals: '000' });
    expect(lcdWater(1.9996)).toEqual({ whole: '000002', decimals: '000' });
    expect(lcdWater(null)).toEqual({ whole: '------', decimals: '---' });
  });

  it('recognises only Axioma W1 meters', () => {
    expect(isAxiomaW1({ manufacturer: 'Axioma', model: 'Qalcosonic W1 (DN20)' })).toBe(true);
    expect(isAxiomaW1({ manufacturer: 'Axioma', model: 'Qalcosonic E3' })).toBe(false);
    expect(isAxiomaW1({ manufacturer: 'Kamstrup', model: 'W1' })).toBe(false);
    expect(isAxiomaW1({ manufacturer: null, model: null })).toBe(false);
  });
});

describe('MeterCard', () => {
  it('draws the W1 and always labels simulated readings', () => {
    const { container } = show(meter());
    expect(container.querySelector('svg')?.textContent).toContain('QALCOSONIC W1');
    expect(screen.getByText(/Simulated \(demo\) readings/)).toBeTruthy();
  });

  it('does not present another water meter as a W1, or a real feed as simulated', () => {
    const { container } = show(meter({ manufacturer: 'Kamstrup', connectivity: 'lorawan' }));
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.queryByText(/Simulated/)).toBeNull();
  });

  it('says "so far" only when the period is merely still running, and "partial" when data is missing', () => {
    const { unmount } = show(
      meter({ periodToDate: { consumption: 9.5, quality: 'partial', soFar: true } }),
    );
    expect(screen.getByText(/so far/)).toBeTruthy();
    expect(screen.queryByText(/partial/)).toBeNull();
    unmount();
    show(meter({ periodToDate: { consumption: 9.5, quality: 'partial', soFar: false } }));
    expect(screen.getByText(/partial/)).toBeTruthy();
    expect(screen.queryByText(/so far/)).toBeNull();
  });

  it('flags an open leak alert for this meter only', () => {
    show(meter(), alert({}));
    expect(screen.getByText('Possible leak')).toBeTruthy();
    cleanup();
    show(meter(), alert({ meter_id: 'other' }));
    expect(screen.queryByText('Possible leak')).toBeNull();
    cleanup();
    show(meter(), alert({ status: 'resolved' }));
    expect(screen.queryByText('Possible leak')).toBeNull();
  });

  it('hides the write actions from read-only users', () => {
    show(meter(), [], false);
    expect(screen.getByRole('button', { name: 'History' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Replace' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retire' })).toBeNull();
  });
});
