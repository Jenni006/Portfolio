import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPERIENCE } from '../data/experience';
import { Icon, Pattern } from './ExpArt';

gsap.registerPlugin(ScrollTrigger);

const wob = (y: number) => Math.sin(y / 70) * 2.5 + Math.sin(y / 31) * 1.5; // slight imperfection
const clamp = (v: number) => Math.min(1, Math.max(0, v));

const KEY = /(role-based dashboards|robotics APIs|admin (?:feedback )?moderation workflows|Communications Hub)/;
const mark = (text: string) => text.split(KEY).map((part, i) => (i % 2 ? <span key={i} className="hl">{part}</span> : part));

export default function Experience() {
  const inn = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const content = inn.current!, sv = svg.current!;
    const q = <T extends Element>(s: string) => sv.querySelector<T>(s)!;
    const main = q<SVGPathElement>('.t-main'), stitch = q<SVGPathElement>('.t-stitch');
    const ghost = q<SVGPathElement>('.t-ghost'), tail = q<SVGPathElement>('.t-tail');
    const head = q<SVGCircleElement>('.t-head'), ring = q<SVGCircleElement>('.t-ring');
    const clipRect = q<SVGRectElement>('#t-clip-rect');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prog = { v: 0 };
    let mainLen = 1, tailLen = 1, H = 1, y0 = 0, yEnd = 0;
    // Points along each path are measured once (here), then looked up cheaply while scrolling.
    const STEP = 6;
    let mainTab = new Float32Array(4), tailTab = new Float32Array(4);
    const sample = (path: SVGPathElement, len: number) => {
      const n = Math.max(1, Math.ceil(len / STEP)), t = new Float32Array((n + 1) * 2);
      for (let i = 0; i <= n; i++) { const p = path.getPointAtLength(Math.min(len, i * STEP)); t[i * 2] = p.x; t[i * 2 + 1] = p.y; }
      return t;
    };
    const at = (t: Float32Array, len: number, l: number) => {
      const f = Math.min(Math.max(l, 0), len) / STEP, i = Math.min(Math.floor(f), t.length / 2 - 2), k = Math.min(1, f - i);
      return { x: t[i * 2] + (t[i * 2 + 2] - t[i * 2]) * k, y: t[i * 2 + 1] + (t[i * 2 + 3] - t[i * 2 + 1]) * k };
    };

    const curve = (p: [number, number][]) => {
      let d = `M${p[0][0]} ${p[0][1]}`;
      for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0]} ${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`;
      const l = p[p.length - 1];
      return d + `L${l[0]} ${l[1]}`;
    };

    // Ribbon + stitch are revealed down to the needle-head; past the last button it turns into fading dots.
    const apply = () => {
      const drawn = prog.v * (mainLen + tailLen);
      const p = at(mainTab, mainLen, Math.min(drawn, mainLen));
      clipRect.setAttribute('height', String(Math.max(0, p.y - y0 + 1)));
      tail.style.opacity = String(clamp((drawn - mainLen) / (tailLen * 0.35 || 1)));
      const hp = drawn <= mainLen ? p : at(tailTab, tailLen, drawn - mainLen);
      const vis = drawn > 0.5 ? String(1 - clamp((drawn - mainLen) / (tailLen || 1) - 0.15)) : '0';
      [head, ring].forEach((n) => { n.setAttribute('cx', String(hp.x)); n.setAttribute('cy', String(hp.y)); n.style.opacity = vis; });
    };

    const build = () => {
      const cr = content.getBoundingClientRect();
      const nodes = [...content.querySelectorAll<HTMLElement>('.node')].map((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.left - cr.left + r.width / 2, y: r.top - cr.top + r.height / 2 };
      });
      const x0 = nodes[0].x;
      y0 = nodes[0].y; yEnd = nodes[nodes.length - 1].y; H = content.offsetHeight;
      const yTail = Math.min(yEnd + 280, H - 24); // the thread ends shortly after the last role
      sv.setAttribute('width', String(cr.width)); sv.setAttribute('height', String(H));
      sv.setAttribute('viewBox', `0 0 ${cr.width} ${H}`);
      const seg = (a: number, b: number) => {
        const p: [number, number][] = [[x0 + wob(a), a]];
        for (let y = a + 44; y < b; y += 44) p.push([x0 + wob(y), y]);
        p.push([x0 + wob(b), b]);
        return p;
      };
      const dMain = curve(seg(y0, yEnd));
      [ghost, main, stitch].forEach((p) => p.setAttribute('d', dMain));
      tail.setAttribute('d', curve(seg(yEnd, yTail)));
      mainLen = main.getTotalLength(); tailLen = tail.getTotalLength();
      mainTab = sample(main, mainLen); tailTab = sample(tail, tailLen);
      clipRect.setAttribute('x', '0'); clipRect.setAttribute('y', String(y0)); clipRect.setAttribute('width', String(cr.width));
      const mr = q('#t-mask-rect');
      mr.setAttribute('x', '0'); mr.setAttribute('y', String(yEnd)); mr.setAttribute('width', String(cr.width)); mr.setAttribute('height', String(Math.max(1, yTail - yEnd)));
      const g = q('#t-grad'); g.setAttribute('y1', String(yEnd)); g.setAttribute('y2', String(yTail));
      // colour gradient along the ribbon: spans the real thread height, so it re-fits on every layout change
      const lg = q('#t-line'); lg.setAttribute('y1', String(y0)); lg.setAttribute('y2', String(yEnd));
      apply();
    };

    // The needle-head sits at a fixed height on screen, so scrolling back up un-draws the thread.
    // Scroll only flags "dirty"; the layout read and the drawing happen once per frame.
    let tgt = 0, dirty = true, running = false;
    const tick = (_t: number, dt: number) => {
      if (dirty) {
        dirty = false;
        const vh = innerHeight, y = vh * 0.72 - content.getBoundingClientRect().top, end = H - vh * 0.28;
        const d = y <= y0 ? 0
          : y <= yEnd ? ((y - y0) / Math.max(1, yEnd - y0)) * mainLen
          : mainLen + clamp((y - yEnd) / Math.max(1, end - yEnd)) * tailLen;
        tgt = d / (mainLen + tailLen);
      }
      const diff = tgt - prog.v;
      if (Math.abs(diff) < 0.0004) { prog.v = tgt; apply(); gsap.ticker.remove(tick); running = false; return; }
      prog.v += diff * (1 - Math.exp(-dt / 70));
      apply();
    };
    const onScroll = () => { dirty = true; if (!running) { running = true; gsap.ticker.add(tick); } };

    build();
    if (reduce) { prog.v = 1; apply(); return; } // everything stays visible and drawn

    const ctx = gsap.context(() => {
      content.querySelectorAll<HTMLElement>('.role').forEach((role) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: role, start: 'top 90%', end: 'top 60%', scrub: 0.5 } });
        tl.fromTo(role.querySelectorAll('.d'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.5, stagger: 0.04 }, 0)
          .fromTo(role.querySelector('.btn-fill'), { scale: 0.4, svgOrigin: '36 36' }, { scale: 1, svgOrigin: '36 36', duration: 0.3 }, 0)
          .fromTo(role.querySelectorAll('.solid'), { scale: 0, svgOrigin: '36 36' }, { scale: 1, svgOrigin: '36 36', duration: 0.35, ease: 'back.out(2)' }, 0.3)
          .fromTo(role.querySelector('.co .mask>span'), { yPercent: 105 }, { yPercent: 0, duration: 0.45, ease: 'power2.out' }, 0.1)
          .fromTo(role.querySelector('.rcard'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0.15)
          .fromTo(role.querySelector('.co'), { '--f': 0 }, { '--f': 1, duration: 0.3, ease: 'none' }, 0.35)
          .fromTo(role.querySelectorAll('.rise'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.08 }, 0.35)
          .fromTo(role.querySelectorAll('.hl'), { '--w': '0%' }, { '--w': '100%', duration: 0.4, ease: 'none', stagger: 0.18 }, 0.7); // marker sweeps under each contribution
          tl.fromTo(role.querySelectorAll('.tags li'), { opacity: 0, y: 10, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, stagger: 0.09, ease: 'back.out(2)' }, 1)
          .fromTo(role.querySelectorAll('.tags li'), { '--o': '100%' }, { '--o': '0%', duration: 0.4, stagger: 0.09 }, 1.3);
        gsap.fromTo(role.querySelector('.pat'), { yPercent: -10 }, { yPercent: 10, ease: 'none',
          scrollTrigger: { trigger: role, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }, content);

    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle('off', !e.isIntersecting)),
      { rootMargin: '120px' },
    );
    content.querySelectorAll('.pat').forEach((p) => io.observe(p));

    const ro = new ResizeObserver(() => { build(); ScrollTrigger.refresh(); onScroll(); });
    ro.observe(content);
    document.fonts?.ready.then(() => { build(); ScrollTrigger.refresh(); });
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      ctx.revert(); ro.disconnect(); io.disconnect(); gsap.ticker.remove(tick);
      removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section className="slide exp" aria-label="Experience">
      <div className="inner">
        <div className="exp-in" ref={inn}>
          <svg className="thread" ref={svg} aria-hidden="true">
            <defs>
              <linearGradient id="t-grad" gradientUnits="userSpaceOnUse" x1="0" x2="0">
                <stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" />
              </linearGradient>
              {/* colour of the ribbon: coral -> purple -> blue, follows the theme via --g1/2/3 */}
              <linearGradient id="t-line" gradientUnits="userSpaceOnUse" x1="0" x2="0">
                <stop offset="0" style={{ stopColor: 'var(--g1)' }} />
                <stop offset="0.5" style={{ stopColor: 'var(--g2)' }} />
                <stop offset="1" style={{ stopColor: 'var(--g3)' }} />
              </linearGradient>
              <mask id="t-mask" maskUnits="userSpaceOnUse"><rect id="t-mask-rect" fill="url(#t-grad)" /></mask>
              <clipPath id="t-clip"><rect id="t-clip-rect" height="0" /></clipPath>
            </defs>
            <path className="t-ghost" />
            <g clipPath="url(#t-clip)"><path className="t-main" /><path className="t-stitch" /></g>
            <g mask="url(#t-mask)"><path className="t-tail" /></g>
            <circle className="t-ring" r="15" />
            <circle className="t-head" r="8" />
          </svg>

          <h2 className="exp-head serif"><span className="ln"><span>Experience</span></span></h2>
          <div className="exp-gap" />

          {EXPERIENCE.map((r) => (
            <article key={r.company} className={`role${r.current ? ' now' : ''}`}>
              <div className="node"><Icon kind={r.kind} /></div>
              <Pattern kind={r.kind} />
              <div className="role-body rcard">
                <p className="rc-top rise">
                  <span className="chip">{r.role}</span>
                  <span className="dim">{r.dates}</span>
                  {r.current && <span className="now-tag"><i />Now</span>}
                </p>
                <h3 className="co serif"><span className="mask"><span>{r.company}</span></span></h3>
                <p className="line rise">{r.line.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</p>
                <ul className="tags rise">{r.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </article>
          ))}
          <div className="exp-end" />
        </div>
      </div>
    </section>
  );
}
