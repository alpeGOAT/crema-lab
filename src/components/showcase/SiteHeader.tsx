import { useEffect, useRef, useState } from 'react';
import { onSmoothScroll } from '../../hooks/useSmoothScroll';
import { Container } from './ui';

export function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5" aria-label="Crema Lab home">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-9">
        <path d="M4 6 L28 2 L28 26 L4 30 Z" fill="#0b4fff" />
        <ellipse cx="16" cy="16" rx="5.6" ry="8.4" fill="none" stroke="#f0efe3" strokeWidth="2.2" transform="rotate(28 16 16)" />
        <path d="M12.6 9.4c3.6 2.6.6 9 6.8 13.2" fill="none" stroke="#f0efe3" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className="text-[27px] leading-none font-medium tracking-[-0.045em]">crema lab</span>
    </a>
  );
}

export function AnnouncementBar() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="relative bg-brand px-12 py-2.5 text-center text-[15px] font-semibold tracking-[-0.01em] text-oat">
      <a href="#machine" className="hover:underline">
        The Magnifica Plus simulator is live — brew your first virtual espresso <span aria-hidden="true">→</span>
      </a>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Dismiss announcement"
        className="absolute top-1/2 right-4 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-white/15"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3">
          <path d="M1 1l10 10M11 1 1 11" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
    </div>
  );
}

const LINKS = [
  { href: '#machine', label: 'Simulator' },
  { href: '#report', label: 'Brew report' },
  { href: '#features', label: 'Features' },
  { href: '#recipes', label: 'Recipes' },
];

export function SiteHeader({ onBrew }: { onBrew: () => void }) {
  return (
    <header className="bg-oat">
      <Container className="flex h-[76px] items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Primary" className="flex items-center gap-8">
          <ul className="hidden items-center gap-8 md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-[16px] text-ink-soft transition-colors hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onBrew}
            className="rounded-[6px] bg-brand px-5 py-2.5 text-[16px] leading-none text-oat transition-colors hover:bg-brand-hover"
          >
            Brew a cup
          </button>
        </nav>
      </Container>
    </header>
  );
}

/**
 * Fixed top chrome (announcement + header). It lives outside the smooth-scroll layer; the
 * announcement slides up with the eased scroll position. The transform is written directly on
 * this element (compositor-only) and only while the bar is still moving.
 */
export function TopChrome({ onBrew }: { onBrew: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    let barH = 0;
    let scrollY = 0;
    let applied = Number.NaN;

    const apply = () => {
      const offset = Math.min(scrollY, barH);
      if (offset === applied) return;
      applied = offset;
      el.style.transform = `translate3d(0, ${-offset}px, 0)`;
    };
    // Runs only on resize (e.g. announcement dismissed), never per frame.
    const measure = () => {
      const header = el.querySelector('header')?.offsetHeight ?? 0;
      barH = el.offsetHeight - header;
      root.style.setProperty('--chrome-h', `${el.offsetHeight}px`);
      root.style.setProperty('--header-h', `${header}px`);
      apply();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    const unsubscribe = onSmoothScroll((y) => {
      scrollY = y;
      apply();
    });
    return () => {
      ro.disconnect();
      unsubscribe();
    };
  }, []);

  return (
    <div ref={ref} className="fixed inset-x-0 top-0 z-30 will-change-transform">
      <AnnouncementBar />
      <SiteHeader onBrew={onBrew} />
    </div>
  );
}
