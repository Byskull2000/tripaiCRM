import { useSyncExternalStore } from 'react';
import { subscribeToast, getToast } from './toast';

export function ToastHost() {
  const text = useSyncExternalStore(subscribeToast, getToast);
  if (!text) return null;
  return (
    <div role="status" aria-live="polite" style={{
      position: 'fixed', left: '50%', bottom: 84, transform: 'translateX(-50%)', zIndex: 2000,
      background: '#1A1A1A', color: '#fff', padding: '10px 16px', borderRadius: 8, fontSize: 13,
      maxWidth: '90vw', boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
    }}>
      {text}
    </div>
  );
}
