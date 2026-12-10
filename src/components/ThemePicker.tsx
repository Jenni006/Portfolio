import { useRef } from 'react';
import gsap from 'gsap';
import { THEMES, ThemeId } from '../themes';

type Props = { theme: ThemeId; onPick: (t: ThemeId) => void };

/** Five colour dots. Picking one spreads a circle of that colour from the dot, then swaps the theme underneath. */
export default function ThemePicker({ theme, onPick }: Props) {
  const wipe = useRef<HTMLDivElement>(null);

  const pick = (e: React.MouseEvent<HTMLButtonElement>, id: ThemeId, color: string) => {
    if (id === theme) return;
    const r = e.currentTarget.getBoundingClientRect();
    const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    const w = wipe.current!;
    gsap.killTweensOf(w);
    gsap.set(w, { background: color, visibility: 'visible', opacity: 1 });
    gsap.fromTo(w, { clipPath: `circle(0px at ${at})` }, {
      clipPath: `circle(150vmax at ${at})`, duration: 0.85, ease: 'power3.inOut',
      onComplete() {
        onPick(id);
        gsap.to(w, { opacity: 0, duration: 0.5, onComplete: () => { gsap.set(w, { visibility: 'hidden' }); } });
      },
    });
  };

  return (
    <>
      <div className="themes" role="group" aria-label="Colour theme">
        <span>Theme</span>
        {THEMES.map((t) => (
          <button key={t.id} className="dot" style={{ background: t.color }} aria-label={`${t.id} theme`}
            aria-pressed={t.id === theme} onClick={(e) => pick(e, t.id, t.color)} />
        ))}
      </div>
      <div id="wipe" ref={wipe} />
    </>
  );
}
