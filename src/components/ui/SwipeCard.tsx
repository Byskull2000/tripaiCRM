import type { ReactNode, Ref } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import type { Variants } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

/** 1 leaves through the right, -1 through the left. Pass it as `custom` to <AnimatePresence>. */
export type SwipeDirection = 1 | -1;

interface SwipeSide { label: string; icon: LucideIcon; onSwipe: () => void }

interface SwipeCardProps {
  children: ReactNode;
  left: SwipeSide;
  right: SwipeSide;
  /** Turn it off with a mouse, so the text can be selected. The card still leaves to one side. */
  enabled: boolean;
  ref?: Ref<HTMLDivElement>;
}

/** A swipe decides after DISTANCE px, or after FLICK px when it is a fast one (px/s). Less than that is just a touch. */
const DISTANCE = 110;
const FLICK = 75;
const SPEED = 700;

const motions: Variants = {
  waiting: { opacity: 0, scale: 0.96, y: 14 },
  shown: { opacity: 1, scale: 1, y: 0 },
  gone: (direction: SwipeDirection) => ({ x: direction * 480, opacity: 0, transition: { duration: 0.28, ease: 'easeIn' } }),
};

const pill = 'pointer-events-none absolute top-4 z-20 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow-raised';

/**
 * One card of a deck, for deciding one thing at a time. Whatever a swipe does also needs a button.
 * Render it inside <AnimatePresence mode="popLayout" custom={direction}> with a `key` per card.
 */
export function SwipeCard({ children, left, right, enabled, ref }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-400, 400], [-6, 6]);
  const rightOpacity = useTransform(x, [24, DISTANCE], [0, 1]);
  const leftOpacity = useTransform(x, [-DISTANCE, -24], [1, 0]);

  return (
    <motion.div
      ref={ref}
      variants={motions} initial="waiting" animate="shown" exit="gone"
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      style={{ x, rotate }}
      drag={enabled ? 'x' : false} dragDirectionLock dragConstraints={{ left: 0, right: 0 }} dragElastic={0.85}
      onDragEnd={(_, { offset, velocity }) => {
        if (offset.x > DISTANCE || (offset.x > FLICK && velocity.x > SPEED)) right.onSwipe();
        else if (offset.x < -DISTANCE || (offset.x < -FLICK && velocity.x < -SPEED)) left.onSwipe();
      }}
      className="relative w-full rounded-card border border-line bg-white shadow-raised"
    >
      {enabled && (
        <>
          <motion.span aria-hidden style={{ opacity: rightOpacity }} className={cn(pill, 'left-4 bg-ink text-white')}><right.icon className="size-3.5" />{right.label}</motion.span>
          <motion.span aria-hidden style={{ opacity: leftOpacity }} className={cn(pill, 'right-4 bg-white ring-1 ring-line-strong')}><left.icon className="size-3.5" />{left.label}</motion.span>
        </>
      )}
      {children}
    </motion.div>
  );
}
