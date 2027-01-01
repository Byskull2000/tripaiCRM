import { describe, expect, it } from 'vitest';
import { inboxState, replyDecisionId } from './inbox';
import { messages } from './mockData';

const untouched = { opened: new Set<string>(), replies: {} };
const pending = messages.filter(m => !m.read);
const [first] = pending;

describe('inbox', () => {
  it('starts with the unread messages of the records, all of them waiting', () => {
    const state = inboxState(untouched, {});
    expect(state.unread).toBe(pending.length);
    expect(state.waiting).toEqual(pending);
  });

  it('keeps a customer waiting after the message is opened', () => {
    const state = inboxState({ ...untouched, opened: new Set([first.id]) }, {});
    expect(state.unread).toBe(pending.length - 1);
    expect(state.waiting).toContain(first);
  });

  it('stops the wait when somebody answers, here or in the daily round', () => {
    const here = inboxState({ ...untouched, replies: { [first.id]: [{ text: 'Hi', channel: 'sms' }] } }, {});
    const round = inboxState(untouched, { [replyDecisionId(first.id)]: 'main' });
    for (const state of [here, round]) {
      expect(state.unread).toBe(pending.length - 1);
      expect(state.waiting).not.toContain(first);
    }
  });

  it('does not count handing the customer over, or leaving it for later, as an answer', () => {
    for (const answer of ['alt', 'later'] as const) {
      expect(inboxState(untouched, { [replyDecisionId(first.id)]: answer }).waiting).toContain(first);
    }
  });

  it('leaves the sample records as they are', () => {
    inboxState({ opened: new Set([first.id]), replies: { [first.id]: [] } }, {});
    expect(first.read).toBe(false);
  });
});
