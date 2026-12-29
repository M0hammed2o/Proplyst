// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MetersSection } from '../MetersSection';
import type { Overview } from '../shared';

afterEach(cleanup);

const data = (connectivity: string) =>
  ({
    units: [{ id: 'u1', unit_label: 'Apt 3' }],
    alerts: [],
    meters: [
      {
        id: 'm1',
        active: true,
        unitId: 'u1',
        utilityType: 'water',
        meterNumber: 'W1-MC-3',
        meterRole: 'submeter',
        manufacturer: 'Axioma',
        model: 'Qalcosonic W1 (DN15)',
        connectivity,
        ownership: 'private',
        lastReadingAt: '2026-12-28T22:00:00Z',
        lastReading: 123.456,
        healthStatus: 'online',
        measurementKind: 'consumption',
        displayUnit: 'kL',
        periodToDate: { consumption: 9.5, quality: 'complete', soFar: false },
        estimatedCostToDate: null,
        daily: [],
        readingsLast24h: { expected: 1, received: 1, missing: 0 },
        latestReadingStatus: 'valid',
      },
    ],
  }) as unknown as Overview;

describe('MetersSection simulated labelling', () => {
  it('says so above the cards and in the table when readings are simulated', () => {
    render(<MetersSection data={data('simulator')} canManage onChanged={vi.fn()} />);
    expect(screen.getByText(/no physical meter is connected/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Table' }));
    expect(screen.getByText(/· Simulated \(demo\)/)).toBeTruthy();
  });

  it('never says so for a real connected meter', () => {
    render(<MetersSection data={data('lorawan')} canManage onChanged={vi.fn()} />);
    expect(screen.queryByText(/simulated/i)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Table' }));
    expect(screen.queryByText(/simulated/i)).toBeNull();
  });
});
