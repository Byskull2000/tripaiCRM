import { describe, expect, it } from 'vitest';
import { daysSince } from '../lib/format';
import { appointments, leads, messages, salespeople } from './mockData';
import { duration, median, REPLY_GOAL, replyRanges, responseRows, responseSummary, waitingCustomers } from './response';

describe('reply times', () => {
  it('takes the middle value, and nothing from an empty list', () => {
    expect(median([])).toBeNull();
    expect(median([9])).toBe(9);
    expect(median([300, 2, 10])).toBe(10);
    expect(median([2, 4, 6, 100])).toBe(5);
  });

  it('does not change the list it receives', () => {
    const list = [3, 1, 2];
    median(list);
    expect(list).toEqual([3, 1, 2]);
  });

  it.each([[1, '1 min'], [59.4, '59 min'], [59.6, '1h'], [60, '1h'], [125, '2h 5m'], [92.5, '1h 33m']])('writes %d minutes as %s', (minutes, text) => {
    expect(duration(minutes)).toBe(text);
  });

  it('puts every answer in exactly one range', () => {
    const answered = leads.filter(l => l.firstReplyMinutes !== null);
    expect(replyRanges.reduce((s, r) => s + r.count, 0)).toBe(answered.length);
    const inGoal = answered.filter(l => l.firstReplyMinutes! <= REPLY_GOAL).length;
    expect(replyRanges[0].count).toBe(inGoal);
    expect(responseSummary.inGoal).toBeCloseTo((inGoal / answered.length) * 100);
  });

  it('gives every customer to one salesperson', () => {
    const rows = responseRows([]);
    expect(rows).toHaveLength(salespeople.length);
    expect(rows.reduce((s, r) => s + r.answered, 0)).toBe(leads.filter(l => l.firstReplyMinutes !== null).length);
  });
});

describe('customers waiting', () => {
  const unread = messages.filter(m => !m.read);
  const waiting = waitingCustomers(unread);

  it('gives every message without an answer to one salesperson', () => {
    expect(waiting.map(w => w.message.id)).toEqual(unread.map(m => m.id));
    expect(responseRows(waiting).reduce((s, r) => s + r.waiting, 0)).toBe(unread.length);
  });

  it('never shows a first reply for a new customer who is still waiting', () => {
    for (const { lead } of waiting.filter(w => w.lead.status === 'new')) expect(lead.firstReplyMinutes).toBeNull();
  });
});

describe('missed appointments', () => {
  it('never has more missed appointments than appointments, nor more sales than visits', () => {
    for (const p of salespeople) expect(p.appointmentsMTD - p.noShowsMTD).toBeGreaterThanOrEqual(p.salesMTD);
  });

  it('adds up in the summary', () => {
    expect(responseSummary.missedRate).toBeCloseTo((responseSummary.missed / responseSummary.appointments) * 100);
  });

  it('only closes appointments whose day has come', () => {
    for (const a of appointments) {
      const ago = daysSince(a.date);
      if (ago < 0) expect(['confirmed', 'pending']).toContain(a.status);
      if (ago > 0) expect(['completed', 'no-show']).toContain(a.status);
    }
  });
});
