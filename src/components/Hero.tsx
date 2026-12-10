import Badge from './Badge';

const letters = (word: string) =>
  word.split('').map((c, i) => <span key={i} className={i ? 'ch' : 'ch first'} aria-hidden="true">{c}</span>);

const ROLE = 'Software Engineer · Full-Stack Developer';

export default function Hero() {
  return (
    <section className="slide hero" aria-label="Introduction">
      <div className="inner">
        <Badge />
        <div className="hero-id">
          <h1 className="name serif" aria-label="Jennifer Stanly">
            <span className="nw">{letters('Jennifer')}</span>
            <span className="nw">{letters('Stanly')}</span>
          </h1>
          <p className="role">
            <span className="r-final">{ROLE}</span>
            <span className="r-script" aria-hidden="true">
              {ROLE.split('').map((c, i) => <span key={i} className="rc">{c}</span>)}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
