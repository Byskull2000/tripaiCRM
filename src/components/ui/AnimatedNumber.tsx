import { useEffect, useRef } from 'react';
import { animate, useReducedMotion } from 'motion/react';

interface AnimatedNumberProps { value: number; format?: (n: number) => string }

const plain = (n: number) => Math.round(n).toLocaleString('en-US');

/** Counts up to `value` when it appears or changes. The final number is always in the markup. */
export function AnimatedNumber({ value, format = plain }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || document.hidden) return;
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: v => { el.textContent = format(v); },
    });
    return () => { controls.stop(); el.textContent = format(value); };
  }, [value, format, reduced]);

  return <span ref={ref}>{format(value)}</span>;
}
