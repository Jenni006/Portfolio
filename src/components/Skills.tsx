import { useEffect, useState } from 'react';
import { STACK } from '../data/stack';

function Row({ items, hot, rev }: { items: string[]; hot: number; rev?: boolean }) {
  const all = [...items, ...items, ...items, ...items]; // two identical halves = seamless loop
  return (
    <div className={`mq${rev ? ' rev' : ''}`}>
      <div className="mq-track">
        {all.map((t, i) => (
          <span key={i} className={`mq-item${i % items.length === hot ? ' on' : ''}`}><span>{t}</span></span>
        ))}
      </div>
    </div>
  );
}

export default function Skills() {
  const [hot, setHot] = useState<[number, number]>([0, 2]);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(
      () => setHot(([a, b]) => [(a + 1) % STACK[0].length, (b + 2) % STACK[1].length]),
      1500,
    );
    return () => clearInterval(id);
  }, []);

  return (
    <section className="slide band" aria-label="Tech stack">
      <div className="inner">
        <h2 className="band-title serif"><span className="ln"><span>Tech stack</span></span></h2>
        <Row items={STACK[0]} hot={hot[0]} />
        <Row items={STACK[1]} hot={hot[1]} rev />
      </div>
    </section>
  );
}