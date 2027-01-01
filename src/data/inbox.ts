// What the manager did with the messages: which ones were opened and what was answered.
// The sample records stay as they are, so a reload starts over.
import { useMemo, useSyncExternalStore } from 'react';
import { messages } from './mockData';
import type { Message } from './mockData';
import { decisions } from './round';
import { answerDecision, useRound } from './roundProgress';
import type { Answer } from './roundProgress';

export interface Reply { text: string; channel: Message['channel'] }

export interface InboxLog {
  opened: ReadonlySet<string>;
  /** By message id. */
  replies: Readonly<Record<string, readonly Reply[]>>;
}

/** The daily round's decision to answer a message, when it has one. */
export const replyDecisionId = (messageId: string) => `reply-${messageId}`;

/**
 * Opened and answered are not the same: an opened message has no dot, but the customer
 * keeps waiting until somebody answers, in the inbox or in the daily round.
 */
export function inboxState({ opened, replies }: InboxLog, round: Readonly<Record<string, Answer>>) {
  const isAnswered = (m: Message) => m.read || !!replies[m.id] || round[replyDecisionId(m.id)] === 'main';
  const isRead = (m: Message) => opened.has(m.id) || isAnswered(m);
  return {
    isRead,
    unread: messages.filter(m => !isRead(m)).length,
    waiting: messages.filter(m => !isAnswered(m)),
    replies,
  };
}

let log: InboxLog = { opened: new Set(), replies: {} };
const listeners = new Set<() => void>();

function save(next: InboxLog) {
  log = next;
  for (const l of listeners) l();
}

export function openMessage(id: string) {
  if (!log.opened.has(id)) save({ ...log, opened: new Set(log.opened).add(id) });
}

export function sendReply(id: string, reply: Reply) {
  save({ ...log, replies: { ...log.replies, [id]: [...(log.replies[id] ?? []), reply] } });
  // The round stops asking for an answer that was already sent.
  const decision = replyDecisionId(id);
  if (decisions.some(d => d.id === decision)) answerDecision(decision, 'main');
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useInbox() {
  const current = useSyncExternalStore(subscribe, () => log);
  const { answers } = useRound();
  return useMemo(() => inboxState(current, answers), [current, answers]);
}
