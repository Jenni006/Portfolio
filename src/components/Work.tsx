import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/projects';
import ProjectArt from './ProjectArt';

const N = PROJECTS.length;
const STEP = (38 * Math.PI) / 180; // angle between neighbouring cards
const wrap = (o: number) => ((((o + N / 2) % N) + N) % N) - N / 2; // shortest signed distance on the ring
// Where each card sits when 01 is in front: 02 left, 03 right, 04 back left, 05 back right
const SLOT = [0, 4, 1, 3, 2]; // card -> place on the ring
const ORDER = [0, 2, 4, 3, 1]; // place on the ring -> card
const pad = (k: number) => String(k + 1).padStart(2, '0');

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const s = useRef({ pos: 0, target: 0, drag: false, moved: 0, x: 0, raf: 0, front: 0 });
  const [front, setFront] = useState(0);

  // Fan layout: the front card is biggest and lowest; cards further away are smaller, higher and darker.
  const render = () => {
    const st = stage.current;
    if (!st) return;
    const h = st.clientHeight;
    const w = cards.current[0]?.offsetWidth ?? 300, W = st.clientWidth;
    // Spread: up to 0.9 card widths, but shrink on narrow screens so the outermost cards stay on screen.
    const R = Math.max(w * 0.3, Math.min(w * 0.9, (W / 2 - 12 - w * 0.36) / Math.sin(2 * STEP)));
    cards.current.forEach((el, k) => {
      if (!el) return;
      const o = wrap(SLOT[k] - s.current.pos), a = Math.abs(o), sin = Math.sin(o * STEP);
      el.style.transform = `translate3d(${sin * R}px,${-a * h * 0.1}px,0) rotateY(${-sin * 30}deg) scale(${Math.max(0.6, 1 - 0.14 * a)})`;
      el.style.zIndex = String(Math.round(100 - a * 20));
      el.style.opacity = String(a > 2 ? Math.max(0, 1 - (a - 2) * 2) : 1); // only fades while wrapping round the back
      el.style.setProperty('--dim', String(Math.min(a * 0.12, 0.35)));
    });
  };

  // Animates only while moving; the loop stops once the fan has settled.
  const tick = () => {
    const c = s.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    c.pos += (c.target - c.pos) * (reduce ? 1 : 0.12);
    render();
    if (c.drag || Math.abs(c.target - c.pos) > 0.002) c.raf = requestAnimationFrame(tick);
    else { c.pos = c.target; render(); c.raf = 0; }
  };
  const kick = () => { if (!s.current.raf) s.current.raf = requestAnimationFrame(tick); };

  const focus = (k: number) => {
    const c = s.current, base = Math.round(c.pos);
    c.target = base + wrap(SLOT[k] - base);
    c.front = k;
    setFront(k);
    kick();
  };

  useEffect(() => {
    render();
    const ro = new ResizeObserver(render);
    ro.observe(stage.current!);

    const move = (e: PointerEvent) => {
      const c = s.current;
      if (!c.drag) return;
      const w = cards.current[0]?.offsetWidth ?? 300;
      const dx = e.clientX - c.x; c.x = e.clientX; c.moved += Math.abs(dx);
      c.pos -= dx / (w * 0.6); c.target = c.pos;
      kick();
    };
    const up = () => {
      const c = s.current;
      if (!c.drag) return;
      c.drag = false;
      c.target = Math.round(c.pos); // snap to the nearest card
      c.front = ORDER[((c.target % N) + N) % N];
      setFront(c.front);
      kick();
    };
    const key = (e: KeyboardEvent) => {
      const r = root.current!.getBoundingClientRect();
      if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return; // only while this section is on screen
      if (e.key === 'ArrowRight') focus(ORDER[(SLOT[s.current.front] + 1) % N]);
      if (e.key === 'ArrowLeft') focus(ORDER[(SLOT[s.current.front] - 1 + N) % N]);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    addEventListener('keydown', key);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.current.raf); s.current.raf = 0;
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      removeEventListener('keydown', key);
    };
  }, []);

  return (
    <section className="slide work" ref={root} aria-label="Selected work">
      <div className="inner">
        <h2 className="work-title serif"><span className="ln"><span>Selected <em className="alt">builds</em></span></span></h2>

        <div
          className="stage3d fade"
          ref={stage}
          onPointerDown={(e) => { s.current.drag = true; s.current.moved = 0; s.current.x = e.clientX; }}
          onClickCapture={(e) => { if (s.current.moved > 5) { e.preventDefault(); e.stopPropagation(); } }}
        >
          {PROJECTS.map((pr, k) => (
            <a
              key={pr.title}
              ref={(el) => { cards.current[k] = el; }}
              className={`sq v${k % 5}${k === front ? ' on' : ''}`}
              href={pr.link}
              target="_blank" rel="noopener noreferrer"
              aria-label={`View ${pr.title}`}
              draggable={false}
              onClick={(e) => {
                // Click a back card to bring it forward; click the front card to open its link.
                if (k !== s.current.front) { e.preventDefault(); focus(k); }
              }}
            >
              <div className="sq-in">
                <p className="pj-cat">{pad(k)} / {pr.category}</p>
                <h3 className="pj-title serif">{pr.title}</h3>
                <p className="pj-desc">{pr.desc}</p>
                <ProjectArt k={k} />
                <ul className="pj-tags">{pr.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                <span className="pj-arrow" aria-hidden="true">↗</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
