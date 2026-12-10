import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Hero from './components/Hero';
import About from './components/About';
import Work from './components/Work';
import Experience from './components/Experience';
import ThemePicker from './components/ThemePicker';
import { ThemeId, THEMES } from './themes';
import Backdrop from './components/Backdrop';
import Achievements from './components/Achievements';
import Contact from './components/Contact';

gsap.registerPlugin(ScrollTrigger);

// Skills now lives inside About
const SECTIONS = [Hero, About, Work, Experience, Achievements, Contact];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEFAULT_THEME: ThemeId = 'aurora';

// The theme picker is only for you while building. Visitors always get the default theme.
function loadTheme(): ThemeId {
  if (!import.meta.env.DEV) return DEFAULT_THEME;
  try { const t = localStorage.getItem('theme'); if (THEMES.some((x) => x.id === t)) return t as ThemeId; } catch { /* storage blocked */ }
  return DEFAULT_THEME;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeId>(loadTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'blush' ? '' : theme;
    if (import.meta.env.DEV) { try { localStorage.setItem('theme', theme); } catch { /* storage blocked */ } }
  }, [theme]);

  // Opening: initials, then the full name, then the handwritten role, all centred.
  // Both glide to their place on the left and the badge drops in. Tap to skip.
  useEffect(() => {
    const html = document.documentElement, loader = document.getElementById('loader')!;
    const ready = () => dispatchEvent(new Event('hero-in')); // lets the badge start swinging
    const finish = () => { loader.style.display = 'none'; html.classList.remove('loading'); html.style.overflow = ''; ScrollTrigger.refresh(); };
    let seen = false;
    // while you are building (npm run dev) it replays on every reload
    try { seen = !import.meta.env.DEV && sessionStorage.getItem('intro') === '1'; } catch { /* storage blocked */ }
    if (reduce() || seen) { finish(); ready(); return; }

    html.classList.add('loading');
    html.style.overflow = 'hidden';
    scrollTo(0, 0);
    let cancelled = false, tl: gsap.core.Timeline | undefined;
    const skip = () => tl?.progress(1);
    const ctx = gsap.context(() => {
      gsap.set('.hero .ch', { opacity: 0 });
      gsap.set('.hero .role', { opacity: 0 });
      gsap.set('.rope-box', { opacity: 0, y: () => -innerHeight });
    });

    // measure only after the fonts load, so the centring is exact
    const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]);
    fonts.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        const hero = document.querySelector('.hero')!.getBoundingClientRect();
        const name = document.querySelector('.hero .name')!.getBoundingClientRect();
        const role = document.querySelector('.hero .role')!.getBoundingClientRect();
        const midX = hero.left + hero.width / 2, midY = hero.top + hero.height / 2;
        const top = midY - (role.bottom - name.top) / 2;
        gsap.set('.hero .name', { x: midX - (name.left + name.width / 2), y: top - name.top });
        gsap.set('.hero .role', { x: midX - (role.left + role.width / 2), y: top - name.top + 18, opacity: 1 });
        gsap.set('.hero .r-final', { opacity: 0 });
        gsap.set('.hero .r-script', { opacity: 1 });
        gsap.set('.hero .rc', { opacity: 0 });
        document.querySelectorAll<HTMLElement>('.hero .rc').forEach((c, k, all) => {
          const p = (k / (all.length - 1)) * 200;
          c.style.color = p <= 100
            ? `color-mix(in srgb, var(--g2) ${p}%, var(--g1))`
            : `color-mix(in srgb, var(--g3) ${p - 100}%, var(--g2))`;
        });

        // one smooth gradient across each word
        document.querySelectorAll('.hero .nw').forEach((word) => {
          const chars = word.querySelectorAll<HTMLElement>('.ch');
          chars.forEach((c, k) => {
            const p = (k / (chars.length - 1)) * 200;
            c.style.setProperty('--tint', p <= 100
              ? `color-mix(in srgb, var(--g2) ${p}%, var(--g1))`
              : `color-mix(in srgb, var(--g3) ${p - 100}%, var(--g2))`);
          });
        });

        const from = { opacity: 0, yPercent: 45, rotationX: -90, transformPerspective: 700, transformOrigin: '50% 100%', filter: 'blur(14px)', '--t': 0, '--glow': 1 };
        const to = { opacity: 1, yPercent: 0, rotationX: 0, filter: 'blur(0px)', ease: 'power3.out' };
        tl = gsap.timeline()
          .fromTo('.hero .ch.first', { ...from, scale: 1.6 }, { ...to, scale: 1, duration: 1, stagger: 0.18 }, 0.1)
          .fromTo('.hero .ch:not(.first)', from, { ...to, duration: 0.8, stagger: 0.06 }, 0.85)
          .to('.hero .rc', { opacity: 1, duration: 0.12, ease: 'none', stagger: 0.037 }, 1.8) // written letter by letter
          .to('.hero .ch', { '--t': 1, '--glow': 0, duration: 0.7, stagger: 0.04 }, 3.5)
          .to(['.hero .name', '.hero .role'], { x: 0, y: 0, duration: 1.1, ease: 'expo.inOut', stagger: 0.07 }, 3.5)
          .to('.hero .r-script', { opacity: 0, scale: 0.5, duration: 0.8, ease: 'power2.inOut' }, 3.6)
          .to('.hero .r-final', { opacity: 1, duration: 0.7, ease: 'power2.out' }, 3.95)
          .call(ready, undefined, 4.1)
          .to('.rope-box', { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, 4.1)
          .call(() => { try { sessionStorage.setItem('intro', '1'); } catch { /* storage blocked */ } finish(); }, undefined, 5.1);
        addEventListener('pointerdown', skip, { once: true });
      });
    });
    return () => { cancelled = true; removeEventListener('pointerdown', skip); html.style.overflow = ''; ctx.revert(); };
  }, []);

  // Every other section reveals its headings as it scrolls into view
  useEffect(() => {
    if (reduce()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.slide:not(.hero)').forEach((s) => {
        const lines = s.querySelectorAll('.ln>span'), fades = s.querySelectorAll('.fade');
        gsap.set(lines, { yPercent: 115 });
        gsap.set(fades, { opacity: 0 });
        ScrollTrigger.create({
          trigger: s, start: 'top 65%', once: true,
          onEnter: () => {
            gsap.to(lines, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 });
            gsap.to(fades, { opacity: 1, duration: 0.8, delay: 0.35 });
          },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* invisible: Badge.tsx checks it to know it should wait for the drop */}
      <div id="loader" aria-hidden="true" style={{ position: 'fixed', zIndex: -1, background: 'none', maskImage: 'none', WebkitMaskImage: 'none', animation: 'none', pointerEvents: 'none' }} />
      <Backdrop />
      {import.meta.env.DEV && <header className="nav top"><ThemePicker theme={theme} onPick={setTheme} /></header>}
      <main id="page">{SECTIONS.map((S, i) => <S key={i} />)}</main>
    </>
  );
}
