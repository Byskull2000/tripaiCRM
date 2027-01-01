import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import type { UIEvent } from 'react';

/*
 * The browser history says where the user is. The screen lives in the address
 * (#/leads, #/inventory/profit), so Back and Forward work and a reload stays put.
 * It uses the hash because the app is hosted as static files, with no server rewrites.
 *
 * Filters, searches and pages go after a "?" and replace the entry, so Back leaves the screen
 * and finds it as it was, instead of undoing one filter at a time.
 *
 * Anything open on top of the screen (panel, dialog, phone menu) adds one extra entry,
 * so Back closes it before leaving the screen.
 */

const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());

const onLayerEntry = () => history.state?.layer === true;

/** Close functions of what is open, the newest last. */
const layers: (() => void)[] = [];
let scheduled = false;
/** A history.back() of our own is on its way: its popstate is not the user's. */
let unwinding = false;
/** The address the app shows. Kept here too, because a browser may refuse very frequent changes. */
let address = location.hash;
/** Filters changed with a layer open: the entry underneath takes them when the layer goes. */
let carried: string | null = null;
/** The screen was reached with Back or Forward, so it goes back to where it was scrolled. */
let returning = false;

const screenOf = (hash: string) => hash.split('?')[0];

/**
 * Keeps one extra entry in the history while something is open. It waits for the end of the
 * current task, so closing one layer and opening another does not touch the history.
 */
function sync() {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => {
    scheduled = false;
    if (unwinding) return;
    if (layers.length && !onLayerEntry()) history.pushState({ layer: true }, '');
    else if (!layers.length && onLayerEntry()) {
      unwinding = true;
      history.back();
    }
  });
}

window.addEventListener('popstate', () => {
  if (carried && !onLayerEntry()) {
    if (screenOf(carried) === screenOf(location.hash)) history.replaceState(history.state, '', carried);
    carried = null;
  }
  address = location.hash;
  returning = true;
  if (unwinding) {
    unwinding = false;
    sync();
  } else if (layers.length && !onLayerEntry()) {
    layers[layers.length - 1]();
  } else {
    sync();
  }
  notify();
});

// A reload with a panel open leaves its entry behind.
sync();

/** Opens `path` (without the "#/") as a new step in the history. `home` is what an empty address shows. */
export function pushPath(path: string, home: string) {
  const hash = `#/${path}`;
  // Already there: if a layer is open, it removes its own entry when it closes.
  if ((address || `#/${home}`) === hash) return;
  // Leaving from inside a layer (menu, search) takes the place of the layer's entry.
  if (onLayerEntry()) history.replaceState(null, '', hash);
  else history.pushState(null, '', hash);
  address = hash;
  carried = null;
  returning = false;
  notify();
}

/** Changes the address of the screen on show without adding a step. */
function replacePath(path: string) {
  const hash = `#/${path}`;
  if (hash === address) return;
  address = hash;
  if (onLayerEntry()) carried = hash;
  try {
    history.replaceState(history.state, '', hash);
  } catch { /* Too many changes in a short time: the next one writes it. */ }
  notify();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const currentPath = () => address.replace(/^#\/?/, '');

/** The address after "#/". */
export const useHashPath = () => useSyncExternalStore(subscribe, currentPath);

const pathWith = (key: string, value: string, initial: string) => {
  const [screen, query] = currentPath().split('?');
  const params = new URLSearchParams(query);
  if (value === initial) params.delete(key);
  else params.set(key, value);
  const text = params.toString();
  return text ? `${screen}?${text}` : screen;
};

/**
 * Like useState, for what the user chose on a screen (filter, search, view): it lives in the
 * address. A value outside `valid`, from a hand-typed address, counts as `initial`.
 */
export function useUrlState<T extends string>(key: string, initial: NoInfer<T>, valid?: readonly T[]): [T, (value: T) => void] {
  const raw = new URLSearchParams(useHashPath().split('?')[1]).get(key) as T | null;
  const value = raw === null || (valid && !valid.includes(raw)) ? initial : raw;
  const set = useCallback((next: T) => replacePath(pathWith(key, next, initial)), [key, initial]);
  return [value, set];
}

/** The page of a list, in the address. */
export function useUrlPage(): [number, (page: number) => void] {
  const [text, setText] = useUrlState('page', '1');
  return [Math.max(1, Math.floor(Number(text)) || 1), useCallback((page: number) => setText(String(page)), [setText])];
}

const scrollTops = new Map<string, number>();

/** Props for the scrolling box of a screen: Back and Forward find it where it was left. */
export function useScrollMemory(screen: string) {
  const ref = useCallback((box: HTMLElement | null) => {
    if (box && returning) box.scrollTop = scrollTops.get(screen) ?? 0;
  }, [screen]);
  const onScroll = (e: UIEvent<HTMLElement>) => { scrollTops.set(screen, e.currentTarget.scrollTop); };
  return { ref, onScroll };
}

/** While `open` is true, the Back button calls `close` instead of leaving the screen. */
export function useBackToClose(open: boolean, close: () => void) {
  const latest = useRef(close);
  useEffect(() => { latest.current = close; });

  useEffect(() => {
    if (!open) return;
    const layer = () => latest.current();
    layers.push(layer);
    sync();
    return () => {
      layers.splice(layers.indexOf(layer), 1);
      sync();
    };
  }, [open]);
}
