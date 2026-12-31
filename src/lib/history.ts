import { useEffect, useRef, useSyncExternalStore } from 'react';

/*
 * The browser history says where the user is. The screen lives in the address
 * (#/leads, #/inventory/profit), so Back and Forward work and a reload stays put.
 * It uses the hash because the app is hosted as static files, with no server rewrites.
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
  if ((location.hash || `#/${home}`) === hash) return;
  // Leaving from inside a layer (menu, search) takes the place of the layer's entry.
  if (onLayerEntry()) history.replaceState(null, '', hash);
  else history.pushState(null, '', hash);
  notify();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const currentPath = () => location.hash.replace(/^#\/?/, '');

/** The address after "#/". */
export const useHashPath = () => useSyncExternalStore(subscribe, currentPath);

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
