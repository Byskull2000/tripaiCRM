// What the manager already decided today. It is kept in this browser, so the round can be left
// halfway and continued later, and it starts again the next day.
import { useSyncExternalStore } from 'react';
import { localDate } from './mockData';
import { decisions } from './round';

export type Answer = 'main' | 'alt' | 'later';
type Answers = Readonly<Record<string, Answer>>;

const STORE = 'tripai-demo-round';
const isAnswer = (a: unknown): a is Answer => a === 'main' || a === 'alt' || a === 'later';

/** Saved answers of today, or none if storage is empty, blocked, corrupt or from another day. */
function load(): Answers {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? 'null') as { day?: unknown; answers?: Record<string, unknown> } | null;
    if (saved?.day !== localDate() || !saved.answers) return {};
    return Object.fromEntries(decisions.flatMap(({ id }) => {
      const answer = saved.answers?.[id];
      return isAnswer(answer) ? [[id, answer]] : [];
    }));
  } catch {
    return {};
  }
}

let answers = load();
const listeners = new Set<() => void>();

function save(next: Answers) {
  answers = next;
  try { localStorage.setItem(STORE, JSON.stringify({ day: localDate(), answers })); } catch { /* storage is blocked: it lasts until the page is closed */ }
  for (const l of listeners) l();
}

const without = (drop: (id: string, answer: Answer) => boolean) =>
  save(Object.fromEntries(Object.entries(answers).filter(([id, answer]) => !drop(id, answer))));

export const answerDecision = (id: string, answer: Answer) => save({ ...answers, [id]: answer });
export const undoDecision = (id: string) => without(other => other === id);
/** Puts the decisions left for later back in the round. */
export const resumeLater = () => without((_, answer) => answer === 'later');
export const restartRound = () => save({});

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useRound() {
  const current = useSyncExternalStore(subscribe, () => answers);
  const isDone = (id: string) => current[id] === 'main' || current[id] === 'alt';
  return {
    answers: current,
    pending: decisions.filter(d => !current[d.id]),
    later: decisions.filter(d => current[d.id] === 'later'),
    done: decisions.filter(d => isDone(d.id)),
    /** Not decided yet, counting the ones left for later. */
    open: decisions.filter(d => !isDone(d.id)),
  };
}
