import { describe, expect, it } from 'vitest';
import { axisRand } from '../MoneyFlowChart';

// The chart is shared by the dashboard and Accounting: each label must state its own unit.
describe('axisRand', () => {
  it('shortens thousands with a visible unit', () => {
    expect(axisRand(80_000)).toBe('R80k');
    expect(axisRand(-20_000)).toBe('R-20k');
  });
  it('keeps small amounts whole', () => {
    expect(axisRand(0)).toBe('R0');
    expect(axisRand(750)).toBe('R750');
  });
});
