
import { useEffect, useRef } from 'react';
import { EMAIL, LINKS } from '../data/contact';

const ICONS: Record<string, string> = {
  LinkedIn: 'M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.95v5.66H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z',
  GitHub: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  Email: 'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.2-8 5-8-5V6l8 5 8-5v2.2z',
};

type P = {
  x: number;
  y: number;
  px: number;
  py: number;
  w: number;
};

const N = 14;
const ITER = 12;
const DAMP = 0.982;
const GRAVITY = 0.7;
const AY = -24;

export default function Badge() {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const rope = useRef<SVGPathElement>(null);
  const stitch = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = box.current!;
    const c = card.current!;

    const reduce = matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // While the opening animation is playing, hold the badge still; it starts swinging when the hero appears.
    const ld = document.getElementById('loader');
    let hold = !reduce && !!ld && getComputedStyle(ld).display !== 'none';

    const pts: P[] = [];

    let ax = 0;
    let len = 200;
    let seg = 0;
    let drag = false;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let calm = 0;

    const step = () => {
      for (let i = 1; i < N; i++) {
        const p = pts[i];

        if (drag && i === N - 1) {
          p.px = p.x;
          p.py = p.y;
          p.x = tx;
          p.y = ty;
          continue;
        }

        let vx = (p.x - p.px) * DAMP;
        let vy = (p.y - p.py) * DAMP;

        const v = Math.hypot(vx, vy);

        if (v > 30) {
          vx *= 30 / v;
          vy *= 30 / v;
        }

        p.px = p.x;
        p.py = p.y;

        p.x += vx;
        p.y += vy + GRAVITY;
      }

      for (let k = 0; k < ITER; k++) {
        pts[0].x = ax;
        pts[0].y = AY;

        if (drag) {
          pts[N - 1].x = tx;
          pts[N - 1].y = ty;
        }

        for (let i = 0; i < N - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1e-4;
          const f = (d - seg) / d;

          const wa = i === 0 ? 0 : a.w;
          const wb =
            drag && i + 1 === N - 1 ? 0 : b.w;

          const s = wa + wb;
          if (!s) continue;

          a.x += (dx * f * wa) / s;
          a.y += (dy * f * wa) / s;

          b.x -= (dx * f * wb) / s;
          b.y -= (dy * f * wb) / s;
        }
      }
    };

    const draw = () => {
      let d = `M${pts[0].x} ${pts[0].y}`;

      for (let i = 1; i < N - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];

        d += `Q${a.x} ${a.y} ${
          (a.x + b.x) / 2
        } ${(a.y + b.y) / 2}`;
      }

      const e = pts[N - 1];
      const q = pts[N - 4];

      d += `L${e.x} ${e.y}`;

      rope.current?.setAttribute('d', d);
      stitch.current?.setAttribute('d', d);

      const angle = Math.atan2(
        -(e.x - q.x),
        e.y - q.y
      );

      // Whole pixels, and no tiny leftover tilt at rest, so the small print stays sharp.
      const rot = Math.abs(angle) < 0.003 ? 0 : angle;
      c.style.transform =
        `translate(${Math.round(e.x)}px,${Math.round(e.y)}px) rotate(${rot}rad)`;
    };

    const loop = (t: number) => {
      acc = Math.min(
        acc + (t - last) / 1000,
        0.05
      );

      last = t;

      while (acc >= 1 / 60) {
        step();
        acc -= 1 / 60;
      }

      draw();

      let v = 0;

      for (const p of pts) {
        v = Math.max(
          v,
          Math.abs(p.x - p.px) +
          Math.abs(p.y - p.py)
        );
      }

      calm = !drag && v < 0.02 ? calm + 1 : 0;

      raf = calm > 40
        ? 0
        : requestAnimationFrame(loop);
    };

    const wake = () => {
      if (reduce || raf || hold) return;

      last = performance.now();
      calm = 0;
      raf = requestAnimationFrame(loop);
    };

    const layout = () => {
      const r = el.getBoundingClientRect();

      const nax = Math.min(
        r.width * 0.7,
        r.width - 120
      );

      len = Math.min(
        Math.max(r.height * 0.26, 150),
        240
      );

      seg = len / (N - 1);

      if (!pts.length) {
        const a = reduce ? 0 : hold ? 0.45 : 0.22;

        for (let i = 0; i < N; i++) {
          const x =
            nax + Math.sin(a) * seg * i;

          const y =
            AY + Math.cos(a) * seg * i;

          pts.push({
            x,
            y,
            px: x,
            py: y,
            w: i === N - 1 ? 0.22 : 1,
          });
        }
      } else {
        const dx = nax - ax;

        for (const p of pts) {
          p.x += dx;
          p.px += dx;
        }
      }

      ax = nax;

      if (reduce || hold) {
        draw();
      } else {
        wake();
      }
    };

    const aim = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();

      let x = e.clientX - r.left;
      let y = e.clientY - r.top - 70;

      const dx = x - ax;
      const dy = y - AY;
      const d = Math.hypot(dx, dy);
      const max = len * 0.98;

      if (d > max) {
        x = ax + (dx * max) / d;
        y = AY + (dy * max) / d;
      }

      tx = x;
      ty = y;
    };

    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest('a')) return;
      
      if (reduce) return;

      drag = true;
      c.setPointerCapture(e.pointerId);
      aim(e);
      wake();
    };

    const move = (e: PointerEvent) => {
      if (drag) aim(e);
    };

    const up = () => {
      drag = false;
      wake();
    };

    layout();

    const release = () => { if (!hold) return; hold = false; wake(); };
    addEventListener('hero-in', release);
    const failsafe = window.setTimeout(release, 5500);

    const ro = new ResizeObserver(layout);
    ro.observe(el);

    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);

    return () => {
      if (raf) cancelAnimationFrame(raf);

      ro.disconnect();
      removeEventListener('hero-in', release);
      clearTimeout(failsafe);

      c.removeEventListener('pointerdown', down);
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up);
      c.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <div className="rope-box" ref={box}>
      <svg className="rope" aria-hidden="true">
        <defs>
          <linearGradient id="lany" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="260">
            <stop offset="0" style={{ stopColor: 'var(--g1)' }} />
            <stop offset="0.55" style={{ stopColor: 'var(--g2)' }} />
            <stop offset="1" style={{ stopColor: 'var(--g3)' }} />
          </linearGradient>
        </defs>
        <path ref={rope} className="lanyard-base" />
        <path ref={stitch} className="lanyard-stitch" />
      </svg>

      <div className="card" ref={card}>

        {/* Metal attachment */}
        <div className="badge-hook">
          <div className="hook-ring" />
          <div className="hook-neck" />
          <div className="hook-swivel">
            <div />
          </div>
        </div>

        {/* Transparent plastic holder */}
        <div className="badge-holder">

          <div className="holder-gloss" />

          {/* Printed ID */}
          <div className="badge-print">

            <div className="print-top">
              <span>J / S</span>
              <span>PERSONAL IDENTITY</span>
            </div>

            <div className="print-monogram">
              <span className="print-j">J</span>
              <span className="print-s">S</span>
              <span className="print-index">001</span>
            </div>

            <div className="print-identity">
              <span className="print-label">
                SOFTWARE / ENGINEERING
              </span>

              <h2 className="serif">
                Jennifer<br />Stanly
              </h2>

              <p>
                Software Engineer<br />
                Full-Stack Developer
              </p>
            </div>

            <div className="print-footer">
              <a className="pf-mail" href={`mailto:${EMAIL}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS.Email} /></svg>
                <span>{EMAIL}</span>
              </a>
              <div className="pf-icons">
                {LINKS.map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[l.label]} /></svg>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
