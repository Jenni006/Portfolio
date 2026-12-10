import { ReactNode } from 'react';

type Props = { label: string; title: string[]; note: string; shapes?: ReactNode; children?: ReactNode };

/** Shared layout for a content slide: big serif title bottom-left, shapes behind. */
export default function Section({ label, title, note, shapes, children }: Props) {
  return (
    <section className="slide" aria-label={label}>
      <div className="inner">
        {shapes}
        <div className="mid">
          <h2 className="serif">{title.map((t) => <span className="ln" key={t}><span>{t}</span></span>)}</h2>
          <p className="fade">{note}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
