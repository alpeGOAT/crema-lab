import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Weighted "inertia" scrolling, similar to GSAP ScrollSmoother `smooth: 1.2`.
 *
 * The browser still scrolls natively (a spacer keeps the document tall), but the page content is
 * pinned with `position: fixed` and eased toward `window.scrollY` every frame, so it trails the
 * wheel and settles softly. Disabled for reduced motion and touch devices, where native scroll is used.
 */

/** Exponential time constant (s). ~1.2 s to visually settle, matching the reference. */
const TAU = 0.22;
const DISABLE_QUERY = '(prefers-reduced-motion: reduce), (pointer: coarse)';

let smoothY = 0;
let smoothing = false;

/**
 * Per-frame scroll subscribers. Fixed UI reads the eased position from here and writes its own
 * transform. (Never broadcast it via a CSS variable on <html>: that invalidates every element's
 * style each frame and was the main source of scroll jank.)
 */
type ScrollListener = (y: number) => void;
const listeners = new Set<ScrollListener>();
let lastY = 0;

export function onSmoothScroll(listener: ScrollListener): () => void {
  listeners.add(listener);
  listener(lastY);
  return () => {
    listeners.delete(listener);
  };
}

function notify(y: number) {
  lastY = y;
  listeners.forEach((l) => l(y));
}

const chromeHeight = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;

/** Document-space top of an element, regardless of the fixed/transformed content layer. */
function docTop(el: Element): number {
  return el.getBoundingClientRect().top + (smoothing ? smoothY : window.scrollY);
}

/** Replacement for scrollIntoView that works with the smoothed layer. */
export function scrollToElement(el: Element, block: 'start' | 'center' = 'start') {
  const top = docTop(el);
  const target =
    block === 'center'
      ? top + el.getBoundingClientRect().height / 2 - window.innerHeight / 2
      : top - chromeHeight() - 16;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: Math.max(0, target), behavior: smoothing || reduce ? 'auto' : 'smooth' });
}

export function useSmoothScroll(
  contentRef: RefObject<HTMLElement | null>,
  spacerRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const content = contentRef.current;
    const spacer = spacerRef.current;
    if (!content || !spacer) return;

    function enableSmooth(el: HTMLElement, sp: HTMLElement) {
      smoothing = true;
      smoothY = window.scrollY;
      Object.assign(el.style, { position: 'fixed', top: '0', left: '0', width: '100%', willChange: 'transform' });
      const syncHeight = () => {
        sp.style.height = `${el.offsetHeight}px`;
      };
      const ro = new ResizeObserver(syncHeight);
      ro.observe(el);
      syncHeight();

      let raf = 0;
      let last = performance.now();
      let painted = Number.NaN;
      const tick = (now: number) => {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        const target = window.scrollY;
        smoothY += (target - smoothY) * (1 - Math.exp(-dt / TAU));
        if (Math.abs(target - smoothY) < 0.1) smoothY = target;
        if (smoothY !== painted) {
          el.style.transform = `translate3d(0, ${-smoothY}px, 0)`;
          notify(smoothY);
          painted = smoothY;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      // Keyboard focus can't scroll a fixed layer, so bring focused elements into view ourselves.
      const onFocus = (e: FocusEvent) => {
        if (!(e.target instanceof Element) || e.target === document.body) return;
        const top = docTop(e.target) - window.scrollY;
        const bottom = top + e.target.getBoundingClientRect().height;
        if (top < chromeHeight() || bottom > window.innerHeight) scrollToElement(e.target, 'center');
      };
      document.addEventListener('focusin', onFocus);

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        document.removeEventListener('focusin', onFocus);
        el.removeAttribute('style');
        sp.style.height = '0px';
        smoothing = false;
      };
    }

    function enableNative() {
      const onScroll = () => notify(window.scrollY);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    // In-page anchor links (#features …) need manual handling in both modes.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const id = link?.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      scrollToElement(target, id === 'machine' ? 'center' : 'start');
      if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);

    const mq = window.matchMedia(DISABLE_QUERY);
    let teardown = mq.matches ? enableNative() : enableSmooth(content, spacer);
    const onChange = () => {
      teardown();
      teardown = mq.matches ? enableNative() : enableSmooth(content, spacer);
    };
    mq.addEventListener('change', onChange);

    return () => {
      mq.removeEventListener('change', onChange);
      document.removeEventListener('click', onClick);
      teardown();
    };
  }, [contentRef, spacerRef]);
}
