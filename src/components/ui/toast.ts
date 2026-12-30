// Tiny app-wide toast store. Buttons that would act on a real system (call, email, create)
// call demoToast() so a presenter gets visible feedback instead of a dead click.
// <ToastHost /> (ToastHost.tsx) renders the current message.

let message: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() { for (const l of listeners) l(); }

export function showToast(text: string, ms = 2600): void {
  message = text;
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => { message = null; emit(); }, ms);
}

export const demoToast = (action: string) => showToast(`${action}. Demo only: nothing was sent or changed.`);

export function subscribeToast(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }
export const getToast = () => message;
