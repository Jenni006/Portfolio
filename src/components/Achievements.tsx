import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ACHIEVEMENTS, Achievement } from '../data/achievements';

gsap.registerPlugin(ScrollTrigger);

const STR = [84, 170, 120, 200]; // string lengths, so the tags hang at different heights

const ICON: Record<Achievement['category'], string> = {
  competition: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3',
  recognition: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  leadership: 'M5 21V4M5 4h12l-2 4 2 4H5',
};

export default function Achievements() {
  const row = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const r = row.current!, sv = svg.current!, p = path.current!;
    const slots = [...r.querySelectorAll<HTMLElement>('.slot')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // A sagging thread across the row; each tag hangs from the point of the curve above its slot.
    const layout = () => {
      const W = r.clientWidth, sag = Math.min(80, W * 0.05), y0 = 8, n = slots.length;
      sv.setAttribute('viewBox', `0 0 ${W} ${y0 + sag + 8}`);
      sv.style.height = `${y0 + sag + 8}px`;
      p.setAttribute('d', `M0 ${y0}Q${W / 2} ${y0 + 2 * sag} ${W} ${y0}`);
      slots.forEach((s, i) => {
        const t = (i + 0.5) / n;
        s.style.setProperty('--cy', `${y0 + 4 * sag * t * (1 - t)}px`);
      });
      if (!reduce) p.style.strokeDasharray = String(p.getTotalLength());
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(r);
    if (reduce) return () => ro.disconnect();

    const len = p.getTotalLength();
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 78%', once: true } })
        .fromTo(p, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' })
        .fromTo('.str', { scaleY: 0, transformOrigin: 'top' }, { scaleY: 1, duration: 0.6, ease: 'power2.out', stagger: 0.2 }, 0.5)
        .fromTo('.clip,.sring', { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(3)', stagger: 0.1 }, 0.6)
        .fromTo('.atag', { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.2 }, 0.8)
        // swing in, then settle
        .fromTo('.hang', { rotation: 9 }, { rotation: 0, duration: 2.4, ease: 'elastic.out(1,0.28)', stagger: 0.2, transformOrigin: '50% 0' }, 0.8);
    }, r);
    return () => { ctx.revert(); ro.disconnect(); };
  }, []);

  return (
    <section className="slide ach" aria-label="Beyond the code">
      <div className="inner">
        <h2 className="ach-h serif"><span className="ln"><span>Beyond the <em className="alt">Code</em></span></span></h2>
        <p className="ach-sub fade">Competitions, recognition &amp; leadership</p>

        <div className="ach-scroll" tabIndex={0} role="region" aria-label="Achievements. Scroll sideways for more.">
        <div className="ach-row" ref={row}>
          <svg className="ach-thread" ref={svg} aria-hidden="true"><path ref={path} /></svg>
          {ACHIEVEMENTS.map((a, i) => (
            <div className="slot" key={a.title} style={{ '--str': `${STR[i % STR.length]}px` } as React.CSSProperties}>
              <div className="hang">
                <i className="clip" />
                <span className="str" />
                <i className="sring" />
                <a className="atag" href={a.link} target="_blank" rel="noopener noreferrer"
                  aria-label={`${a.title}, ${a.result}. Opens the LinkedIn post.`}>
                  <div className="ph">
                    {a.photos.map((ph) => <span key={ph.src}><img src={ph.src} alt={ph.alt} loading="lazy" draggable={false} /></span>)}
                  </div>
                  <div className="ab">
                    <p className="ab-top">
                      <span className="achip">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[a.category]} /></svg>
                        {a.category[0].toUpperCase() + a.category.slice(1)}
                      </span>
                      <span className="dim">{a.year}</span>
                    </p>
                    <h3 className="serif">{a.title}</h3>
                    <p className="ares">{a.result}</p>
                    <p className="ameta">{a.orgFull ? `${a.org} · ${a.orgFull}` : a.org}</p>
                    <p className="aline">{a.line}</p>
                    <p className="afoot"><span>{a.role}</span><span>View post ↗</span></p>
                  </div>
                </a>
              </div>
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}