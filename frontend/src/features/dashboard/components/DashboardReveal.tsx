import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  revealed: boolean;
  shouldAnimate: boolean;
  delayMs?: number;
  className?: string;
};

export default function DashboardReveal({
  children,
  revealed,
  shouldAnimate,
  delayMs = 0,
  className = '',
}: Props) {
  const motion = shouldAnimate
    ? 'transition-[opacity,transform] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0'
    : '';
  const state = revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10';

  return (
    <div
      className={`${motion} ${state} ${className}`.trim()}
      style={shouldAnimate ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
