import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Check } from 'lucide-react';
import { getToast, subscribeToast } from './toast';

export function ToastHost() {
  const text = useSyncExternalStore(subscribeToast, getToast);
  const ref = useRef<HTMLDivElement>(null);

  // As a popover the toast sits in the browser's top layer, so it also shows above open dialogs.
  useEffect(() => {
    const el = ref.current;
    if (!text || !el) return;
    el.showPopover();
    return () => el.hidePopover();
  }, [text]);

  return (
    <div ref={ref} popover="manual" role="status" aria-live="polite" className="fixed inset-x-0 top-auto bottom-6 mx-auto w-fit max-w-[calc(100vw-32px)] overflow-visible border-0 bg-transparent p-0 max-md:bottom-20">
      {text && (
        <div key={text} className="flex animate-rise items-center gap-2.5 rounded-xl bg-ink px-4 py-2.5 text-sm text-white shadow-overlay">
          <Check className="size-3.5 shrink-0" />
          {text}
        </div>
      )}
    </div>
  );
}
