import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** One pattern behind every section: nothing gets cut at section edges, and it drifts as you scroll. */
export default function Backdrop() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-depth]').forEach((el) => {
        gsap.to(el, {
          yPercent: -parseFloat(el.dataset.depth!) * 100, ease: 'none',
          scrollTrigger: { trigger: '#page', start: 'top top', end: 'bottom bottom', scrub: 0.8 },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div className="backdrop" ref={root} aria-hidden="true">
      <div className="bd soft" data-depth="0.6"><i /></div>
      <div className="bd ring" data-depth="0.9">
        <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" /></svg>
      </div>
      <div className="bd acc" data-depth="1.4"><i /></div>
      <div className="bd s2" data-depth="0.35"><i /></div>
    </div>
  );
}