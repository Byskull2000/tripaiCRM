import { describe, expect, it } from 'vitest';
import { fullDate, shortDate } from './format';

describe('date formatting', () => {
  it('shows the complete local date while keeping the short format unchanged', () => {
    expect(fullDate('2026-12-18')).toBe('Dec 18, 2026');
    expect(fullDate('2027-01-01')).toBe('Jan 1, 2027');
    expect(shortDate('2026-12-18')).toBe('Dec 18');
  });
});
