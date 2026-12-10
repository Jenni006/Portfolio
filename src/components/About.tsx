import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Skills from './Skills';
import { RESUME } from '../data/contact';

gsap.registerPlugin(ScrollTrigger);


const PHOTO = '/about.jpg';

// d = bold dark, g = gradient highlight (kept as one unit), m = soft grey
const STATEMENT: [string, 'd' | 'g' | 'm'][] = [
  ['I build', 'd'],
  ['software', 'g'],
  ['that brings', 'd'],
  ['ideas to life.', 'g'],
  ['From intuitive interfaces to the systems that power them, I turn complex problems into', 'm'],
  ['practical solutions.', 'g'],
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // static, finished state
    const ctx = gsap.context(() => {
      const num = root.current!.querySelector<HTMLElement>('.ab-num')!;
      const count = { v: 0 };
      gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: '.ab-main', start: 'top 85%', once: true } })
        .from('.ab-line', { scaleX: 0, transformOrigin: 'left center', duration: 1.1, ease: 'power2.inOut' })
        .from('.ab-label', { opacity: 0, y: 8, duration: 0.6 }, 0.5)
        .from('.ab-vert-in', { opacity: 0, y: 90, duration: 1.2 }, 0.2)
        .from('.ab-dots i', { scale: 0, duration: 0.45, stagger: 0.15, ease: 'back.out(3)' }, 1)
        .from('.ab-statement .w', { yPercent: 115, duration: 0.9, stagger: 0.04 }, 0.35)
        .from('.ab-photo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1, ease: 'power3.inOut' }, '-=0.5')
        .from('.ab-stat,.ab-text,.ab-resume', { opacity: 0, y: 22, duration: 0.8, stagger: 0.12 }, '-=0.6')
        .to(count, { v: 9.15, duration: 1.4, ease: 'power2.out', onUpdate: () => { num.textContent = count.v.toFixed(2); } }, '-=1');
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="slide about" ref={root} aria-label="About">
      <div className="inner">
        <div className="ab-top"><i className="ab-line" /><span className="ab-label">/Introduction</span></div>

        <div className="ab-main">
          <h2 className="ab-vert serif" aria-label="About me">
            <span className="ab-vert-in">About me<span className="ab-dots" aria-hidden="true"><i>.</i><i>.</i></span></span>
          </h2>

          <div className="ab-body">
            <p className="ab-statement">
              {STATEMENT.map(([text, kind], i) =>
                (kind === 'g' ? [text] : text.split(' ')).map((w, j) => (
                  <span key={`${i}-${j}`}>
                    <span className="wm"><span className={`w ${kind === 'g' ? 'gt' : kind === 'm' ? 'mute' : ''}`}>{w}</span></span>{' '}
                  </span>
                )),
              )}
            </p>

            <div className="ab-lower">
              <div className="ab-side">
                <div className="ab-photo">
                  {PHOTO ? <img src={PHOTO} alt="Jennifer Stanly" /> : <span className="serif" aria-hidden="true">JS</span>}
                </div>
                <div className="ab-stat">
                  <p className="ab-gpa"><span className="serif ab-num">9.15</span><small> / 10 CGPA</small></p>
                  <p className="ab-sub">B.Tech CSE · 2024–2028</p>
                </div>
              </div>

              <p className="ab-text">
                I’m a third-year Computer Science student at <b>SRMIST</b>, specialising in <b>AI &amp; ML</b>. My work focuses on{' '}
                <b>full-stack development</b>, <b>backend systems</b>, <b>AI-driven solutions</b> and integrating intelligent technologies into practical applications.
              </p>

              <a className="ab-resume" href={RESUME} download>Resume</a>
            </div>
          </div>
        </div>

        <Skills />
      </div>
    </section>
  );
}
