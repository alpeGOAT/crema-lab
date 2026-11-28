import { Fragment, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

interface RevealHeadingProps {
  as?: 'h1' | 'h2';
  id?: string;
  className?: string;
  /** Visual lines of the heading (rendered with <br />). Words wrap naturally within a line. */
  lines: string[];
  /** Extra delay before the first word (ms), e.g. for the hero on page load. */
  delay?: number;
}

/**
 * Word-by-word heading reveal (as on the reference site: SplitText words + mask,
 * yPercent 100 → 0, opacity 0 → 1, 1.2 s, stagger 0.05 s, power4.out, start "top 80%").
 * Each word slides up inside its own overflow mask; plays once when the heading
 * scrolls into the lower 80% of the viewport. Pure CSS transitions, no animation library.
 */
export function RevealHeading({ as: Tag = 'h2', id, className = '', lines, delay = 0 }: RevealHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      // Fires once the heading's top passes 80% of the viewport height.
      { rootMargin: '0px 0px -20% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  let index = 0;
  return (
    <Tag
      ref={ref}
      id={id}
      className={`reveal-heading ${revealed ? 'is-revealed' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {lines.map((line, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {line.split(' ').map((word, w) => {
            const i = index++;
            return (
              <Fragment key={w}>
                {w > 0 && ' '}
                <span className="reveal-mask">
                  <span className="reveal-word" style={{ '--i': i } as CSSProperties}>
                    {word}
                  </span>
                </span>
              </Fragment>
            );
          })}
        </Fragment>
      ))}
    </Tag>
  );
}
