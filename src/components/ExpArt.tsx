export function Icon({ kind }: { kind: 'robot' | 'spark' }) {
  return (
    <svg className="ic" viewBox="0 0 72 72" aria-hidden="true">
      <circle className="btn-fill" cx="36" cy="36" r="33" />
      <circle className="d" pathLength={1} cx="36" cy="36" r="33" />
      <g className="mk">
        <circle className="d" pathLength={1} cx="36" cy="36" r="26" />
        {kind === 'robot' ? (
          <>
            <circle className="solid" cx="36" cy="36" r="4.5" />
            <path className="d" pathLength={1} d="M27 28a12 12 0 0 0 0 16" />
            <path className="d" pathLength={1} d="M45 28a12 12 0 0 1 0 16" />
            <path className="d" pathLength={1} d="M22 22a19 19 0 0 0 0 28" />
            <path className="d" pathLength={1} d="M50 22a19 19 0 0 1 0 28" />
          </>
        ) : (
          <>
            <path className="solid" d="M36 17L40.5 31.5L55 36L40.5 40.5L36 55L31.5 40.5L17 36L31.5 31.5Z" />
            <path className="d" pathLength={1} d="M23 23l5 5" />
            <path className="d" pathLength={1} d="M49 23l-5 5" />
            <path className="d" pathLength={1} d="M23 49l5-5" />
            <path className="d" pathLength={1} d="M49 49l-5-5" />
          </>
        )}
      </g>
    </svg>
  );
}

const RAYS = Array.from({ length: 28 }, (_, i) => {
  const a = (i * 2 * Math.PI) / 28 + 0.1;
  const r1 = 50 + ((i * 13) % 5) * 6;
  const r2 = r1 + 40 + ((i * 37) % 9) * 14;
  return { x1: Math.cos(a) * r1, y1: Math.sin(a) * r1, x2: Math.cos(a) * r2, y2: Math.sin(a) * r2, dot: i % 3 === 0, dx: Math.cos(a) * (r2 + 12), dy: Math.sin(a) * (r2 + 12) };
});

export function Pattern({ kind }: { kind: 'robot' | 'spark' }) {
  return (
    <div className={`pat ${kind}`} aria-hidden="true">
      <svg viewBox="-200 -200 400 400">
        {kind === 'robot' ? (
          <>
            {[40, 80, 120, 160, 195].map((r) => <circle key={r} r={r} />)}
            <path d="M-200 0H200M0-200V200" />
            <circle className="wave" r="40" />
            <circle className="wave" r="40" style={{ animationDelay: '-2.5s' }} />
            <path className="wedge" d="M0 0L190-51A197 197 0 0 0 146-122Z" />
            {[[95, -40], [-60, 105], [40, -140]].map(([x, y], i) => (
              <circle key={i} className="blip" r="4" cx={x} cy={y} style={{ animationDelay: `${-i * 1.1}s` }} />
            ))}
          </>
        ) : (
          <g className="rays">
            {RAYS.map((r, i) => <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} />)}
            {RAYS.filter((r) => r.dot).map((r, i) => (
              <circle key={i} className="blip" r="2.5" cx={r.dx} cy={r.dy} style={{ animationDelay: `${-i * 0.7}s` }} />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}