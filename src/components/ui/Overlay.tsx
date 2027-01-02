import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, useIsPresent } from 'motion/react';
import type { TargetAndTransition } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useBackToClose } from '../../lib/history';
import { IconButton } from './Button';

interface OverlayProps {
  /** Name of the dialog for screen readers. */
  label: string;
  onClose: () => void;
  children: ReactNode;
  /** Position of the panel inside the screen. */
  layout: string;
  panel: string;
  hidden: TargetAndTransition;
}

/**
 * Base of every layer that covers the screen. It uses the native <dialog>, so the browser keeps
 * focus inside, closes on Escape and blocks the page behind. Back closes it too.
 * Render it inside <AnimatePresence> to get the closing animation.
 */
export function Overlay({ label, onClose, children, layout, panel, hidden }: OverlayProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // Not while it plays its exit: it is already closed.
  useBackToClose(useIsPresent(), onClose);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    // The browser focuses the first control (the close button); forms mark their first field instead.
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      dialog.close();
      if (opener?.isConnected && document.activeElement === document.body && !document.querySelector('dialog[open]')) opener.focus();
    };
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClose={() => { if (!ref.current?.open) onClose(); }}
      className={cn('fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-transparent', layout)}
    >
      <motion.div aria-hidden className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]" onClick={onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
      <motion.div className={cn('relative flex flex-col bg-white shadow-overlay', panel)}
        initial={hidden} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} exit={hidden} transition={{ type: 'spring', stiffness: 420, damping: 40 }}>
        {children}
      </motion.div>
    </dialog>,
    document.body,
  );
}

interface PanelProps {
  title: string;
  subtitle?: ReactNode;
  /** Tile or avatar shown before the title. */
  media?: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

function PanelBody({ title, subtitle, media, onClose, footer, children }: PanelProps) {
  return (
    <>
      <header className="flex items-start gap-3 border-b border-line p-5 max-md:p-4">
        {media}
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">{title}</h2>
          {subtitle && <div className="text-xs text-ink-3">{subtitle}</div>}
        </div>
        <IconButton icon={X} label="Close" onClick={onClose} className="-mt-1 -mr-1" />
      </header>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 max-md:p-4">{children}</div>
      {footer && <footer className="flex gap-2 border-t border-line p-4 [&>button]:flex-1">{footer}</footer>}
    </>
  );
}

/** Detail of one record, sliding in from the right. */
export function Drawer(props: PanelProps) {
  return (
    <Overlay label={props.title} onClose={props.onClose} layout="justify-end" hidden={{ x: '100%' }}
      panel="h-full w-full max-w-115 md:my-2 md:mr-2 md:h-[calc(100dvh-16px)] md:rounded-card">
      <PanelBody {...props} />
    </Overlay>
  );
}

/** Short task in the middle of the screen (forms, confirmations). `wide` is for the live demo. */
export function Modal({ wide, ...props }: PanelProps & { wide?: boolean }) {
  return (
    <Overlay label={props.title} onClose={props.onClose} layout="items-center justify-center p-4" hidden={{ opacity: 0, scale: 0.97, y: 12 }}
      panel={cn('max-h-full w-full rounded-card', wide ? 'max-w-190' : 'max-w-110')}>
      <PanelBody {...props} />
    </Overlay>
  );
}
