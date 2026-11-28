import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { RevealHeading } from './RevealHeading';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-16 ${className}`}>{children}</div>;
}

function Bolt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 16" aria-hidden="true" className={`h-[0.95em] w-[0.7em] shrink-0 ${className}`}>
      <path d="M7.4 0 0 9.2h4.8L3.9 16 12 6.2H7l.4-6.2z" fill="currentColor" />
    </svg>
  );
}

/** Monospace tag pill with a lightning glyph — the reference's signature label. */
export function Pill({
  children,
  active = false,
  className = '',
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-[7px] font-mono text-[12px] leading-none tracking-[0.04em] whitespace-nowrap uppercase transition-colors duration-300 ${
        active ? 'bg-brand text-oat shadow-[0_6px_18px_-6px_rgb(11_79_255/0.6)]' : 'bg-brand-mist text-ink'
      } ${className}`}
    >
      <Bolt className={active ? 'text-oat' : 'text-brand'} />
      {children}
    </span>
  );
}

type ButtonVariant = 'primary' | 'ghost' | 'outline';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-oat hover:bg-brand-hover px-6 py-3.5',
  outline: 'border border-ink/80 text-ink hover:bg-ink hover:text-oat px-5 py-3',
  ghost: 'text-ink hover:text-brand px-1 py-3.5',
};

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-[6px] text-[17px] leading-none transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function SectionHeading({
  tag,
  title,
  titleId,
  intro,
}: {
  tag: string;
  title: string;
  titleId: string;
  intro?: ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-end">
      <div>
        <Pill>{tag}</Pill>
        <RevealHeading
          id={titleId}
          lines={[title]}
          className="mt-6 text-[clamp(2.4rem,4.8vw,4.5rem)] leading-[0.95] font-medium tracking-[-0.04em]"
        />
      </div>
      {intro && <p className="text-[1.125rem] leading-[1.4] text-ink-soft">{intro}</p>}
    </div>
  );
}
