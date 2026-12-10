import { RefObject, useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';

const lines = (el: Element) => el.querySelectorAll('.ln>span');

/** Vertical slider: wheel, keys, swipe. The incoming slide rises while its content counter-moves (parallax). */
export function useSlider(stage: RefObject<HTMLElement>, onChange: (i: number) => void) {
  const cur = useRef(0);
  const busy = useRef(true);
  const slides = useRef<HTMLElement[]>([]);

  const go = useCallback((n: number) => {
    const s = slides.current;
    if (busy.current || n < 0 || n >= s.length || n === cur.current) return;
    const d = n > cur.current ? 1 : -1, out = s[cur.current], inn = s[n];
    busy.current = true;
    onChange(n);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(out, { autoAlpha: 0 });
      gsap.set(inn, { autoAlpha: 1, yPercent: 0 });
      gsap.set(inn.querySelectorAll('.fade'), { opacity: 1 });
      cur.current = n; busy.current = false;
      window.dispatchEvent(new CustomEvent('slide:enter', { detail: n }));
      return;
    }
    gsap.set(inn, { autoAlpha: 1, zIndex: 2, yPercent: 100 * d });
    gsap.set(out, { zIndex: 1 });
    gsap.set(inn.querySelector('.inner'), { yPercent: -35 * d });
    gsap.set(lines(inn), { yPercent: 115 });
    gsap.set(inn.querySelectorAll('.fade'), { opacity: 0 });
    const tl = gsap.timeline({
      defaults: { duration: 1, ease: 'expo.inOut' },
      onComplete() {
        gsap.set(out, { autoAlpha: 0, yPercent: 0 });
        gsap.set(out.querySelector('.inner'), { yPercent: 0 });
        gsap.set(lines(out), { yPercent: 0 });
        cur.current = n;
        setTimeout(() => (busy.current = false), 250);
      },
    });
    tl.to(out, { yPercent: -15 * d }, 0)
      .to(lines(out), { yPercent: -115 * d, duration: 0.7, ease: 'power3.in', stagger: 0.04 }, 0)
      .to(out.querySelectorAll('[data-s]'), { yPercent: -25 * d }, 0)
      .to(inn, { yPercent: 0 }, 0)
      .to(inn.querySelector('.inner'), { yPercent: 0 }, 0)
      .fromTo(inn.querySelectorAll('[data-s]'), { yPercent: 25 * d }, { yPercent: 0, duration: 1.2, ease: 'expo.out' }, 0.1)
      .to(lines(inn), { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.07 }, 0.4)
      .to(inn.querySelectorAll('.fade'), { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0.8);
    tl.call(() => window.dispatchEvent(new CustomEvent('slide:enter', { detail: n })), undefined, 0.6);
  }, [onChange]);
    

  const next = () => go(cur.current + 1);
  const prev = () => go(cur.current - 1);

  useEffect(() => {
    slides.current = [...stage.current!.querySelectorAll<HTMLElement>('.slide')];
    gsap.set(slides.current, { autoAlpha: 0 });
    gsap.set(slides.current[0], { autoAlpha: 1 });
    gsap.set('.fade', { opacity: 0 });
    let ty = 0, lastWheel = 0, touchEdge = 3;
    const scroller = () => slides.current[cur.current]?.querySelector<HTMLElement>('[data-scroll]') ?? null;
    const atEdge = (sc: HTMLElement, down: boolean) =>
      down ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2 : sc.scrollTop <= 2;

    const wheel = (e: WheelEvent) => {
      const now = performance.now(), gap = now - lastWheel; lastWheel = now;
      if (Math.abs(e.deltaY) <= 18) return;
      const down = e.deltaY > 0, sc = scroller();
      if (sc) {
        if (!atEdge(sc, down)) return;  // the section scrolls natively
        if (gap < 220) return;          // momentum from the same gesture: don't hand off yet
      }
      down ? next() : prev();
    };
    const key = (e: KeyboardEvent) => {
      const dn = ['ArrowDown', 'PageDown', ' '].includes(e.key), up = ['ArrowUp', 'PageUp'].includes(e.key);
      if (!dn && !up) return;
      e.preventDefault();
      const sc = scroller();
      if (sc && !atEdge(sc, dn)) { sc.scrollBy({ top: (dn ? 1 : -1) * sc.clientHeight * 0.8, behavior: 'smooth' }); return; }
      dn ? next() : prev();
    };
    const ts = (e: TouchEvent) => {
      ty = e.touches[0].clientY;
      const sc = scroller();
      touchEdge = sc ? (atEdge(sc, true) ? 1 : 0) | (atEdge(sc, false) ? 2 : 0) : 3;
    };
    const te = (e: TouchEvent) => {
      if ((e.target as Element).closest('.card')) return;
      const dy = ty - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 50) return;
      const down = dy > 0;
      if (!(touchEdge & (down ? 1 : 2))) return; // only hand off if the swipe started at that edge
      down ? next() : prev();
    };
    addEventListener('wheel', wheel, { passive: true });
    addEventListener('keydown', key);
    addEventListener('touchstart', ts, { passive: true });
    addEventListener('touchend', te, { passive: true });
    
    return () => {
      removeEventListener('wheel', wheel); removeEventListener('keydown', key);
      removeEventListener('touchstart', ts); removeEventListener('touchend', te);
    };
  }, [go]);

  return { go, next, prev, unlock: () => { busy.current = false; } };
}
