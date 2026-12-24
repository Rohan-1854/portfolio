import type { ReactNode } from 'react';

// Small animated illustration for each project cover, drawn in theme colors.
// Motion lives in index.css (.art-*) so reduced-motion users get a still.
const c = (name: string, a = 1) => `rgb(var(--${name}) / ${a})`;
const main = c('sand-300'), hot = c('clay-400'), line = c('sand-200', 0.35), panel = c('ink-900', 0.75);
const d = (s: number) => ({ animationDelay: `${s}s` });

/** Faint track with a pulse of light running along it. */
const Flow = ({ path, delay = 0, color = main }: { path: string; delay?: number; color?: string }) => (
  <>
    <path d={path} fill="none" stroke={line} strokeWidth="1.2" />
    <path d={path} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" pathLength={100} className="art-flow" style={d(delay)} />
  </>
);

const NODES: [number, number][] = [[50, 105], [115, 72], [115, 136], [180, 105], [245, 72], [245, 136], [310, 105]];
const EDGES = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];

const ART: Record<string, ReactNode> = {
  // shield around a locked vault
  Aegis: (
    <>
      {[[30, 78], [30, 104], [30, 130]].map(([x, y], i) => <Flow key={y} path={`M${x} ${y} H140`} delay={i * 0.7} color={hot} />)}
      {[78, 104, 130].map((y, i) => <Flow key={y} path={`M220 ${y} H330`} delay={i * 0.7 + 1} />)}
      <path d="M180 46 L224 60 V96 C224 124 204 142 180 150 C156 142 136 124 136 96 V60 Z" fill={panel} stroke={main} strokeWidth="2" strokeLinejoin="round" />
      <path d="M169 92 V82 a11 11 0 0 1 22 0 V92" fill="none" stroke={main} strokeWidth="3" />
      <rect x="162" y="92" width="36" height="28" rx="6" fill={main} />
      <circle cx="180" cy="106" r="4" fill={hot} className="art-pulse" />
    </>
  ),
  // 7-node agent pipeline
  'Ledger: AI Investment Research Agent': (
    <>
      {EDGES.map(([a, b]) => <Flow key={`${a}${b}`} path={`M${NODES[a]} L${NODES[b]}`} delay={NODES[a][0] / 130} />)}
      {NODES.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="11" fill={panel} stroke={i === 3 ? hot : main} strokeWidth="1.6" />
          <circle cx={x} cy={y} r="4" fill={i === 3 ? hot : main} className="art-pulse" style={d(x / 130)} />
        </g>
      ))}
    </>
  ),
  // hash-chained custody records
  'Campus Lost & Found': (
    <>
      {[0, 1, 2].map((i) => <Flow key={i} path={`M${84 + i * 84} 108 H${108 + i * 84}`} delay={i * 0.6} color={hot} />)}
      {['9f3a', 'c71e', '04bd', 'e852'].map((hash, i) => (
        <g key={hash}>
          <rect x={24 + i * 84} y="78" width="60" height="60" rx="9" fill={panel} stroke={main} strokeWidth="1.5" />
          <path d={`M${46 + i * 84} 98 l6 6 l11 -12`} fill="none" stroke={hot} strokeWidth="2.5" strokeLinecap="round" className="art-pulse" style={d(i * 0.6)} />
          <text x={54 + i * 84} y="126" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fill={c('sand-100')}>{hash}</text>
        </g>
      ))}
    </>
  ),
  // radar sweep
  'OSINT Toolkit': (
    <>
      {[18, 35, 52].map((r) => <circle key={r} cx="248" cy="102" r={r} fill="none" stroke={line} strokeWidth="1.2" />)}
      <path d="M196 102 H300 M248 50 V154" stroke={line} strokeWidth="1" />
      <g className="art-spin">
        <path d="M248 102 L248 50 A52 52 0 0 1 293 76 Z" fill={c('sand-300', 0.28)} />
        <path d="M248 102 L293 76" stroke={main} strokeWidth="2" />
      </g>
      {[[267, 79], [228, 121], [277, 115], [234, 82]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill={hot} className="art-pulse" style={d(i * 0.7)} />
      ))}
      <path d="M40 92 H140 M40 110 H112 M40 128 H126" stroke={line} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  // two ledgers meeting at a reconciliation gate
  PolicyFlow: (
    <>
      <Flow path="M20 78 H120 C150 78 150 106 180 106" />
      <Flow path="M20 134 H120 C150 134 150 106 180 106" delay={0.8} color={hot} />
      <Flow path="M180 106 H340" delay={1.4} />
      <rect x="156" y="82" width="48" height="48" rx="10" transform="rotate(45 180 106)" fill={panel} stroke={main} strokeWidth="1.6" />
      <path d="M169 106 l8 8 l15 -16" fill="none" stroke={hot} strokeWidth="3" strokeLinecap="round" className="art-pulse" style={d(1.4)} />
      {[250, 285, 320].map((x) => <rect key={x} x={x - 11} y="92" width="22" height="28" rx="4" fill={panel} stroke={main} strokeWidth="1.3" />)}
    </>
  ),
  // conversation
  'The Daily Challenge Bot': (
    <>
      <rect x="48" y="62" width="150" height="34" rx="17" fill={panel} stroke={main} strokeWidth="1.5" />
      <path d="M68 79 H158" stroke={line} strokeWidth="5" strokeLinecap="round" />
      <rect x="212" y="106" width="100" height="36" rx="18" fill={c('sand-300', 0.25)} stroke={main} strokeWidth="1.5" />
      {[242, 262, 282].map((x, i) => <circle key={x} cx={x} cy="124" r="4.5" fill={hot} className="art-bob" style={d(i * 0.18)} />)}
    </>
  ),
  // live CPU trace
  'Real-Time Process Monitor': (
    <>
      {[72, 98, 124, 150].map((y) => <path key={y} d={`M24 ${y} H336`} stroke={c('sand-200', 0.15)} />)}
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={28 + i * 24} y="90" width="12" height="60" rx="2" fill={c('sand-300', 0.28)} className="art-bar" style={d(-((i * 7) % 13) * 0.23)} />
      ))}
      <path d="M24 122 L64 112 L92 126 L124 84 L152 108 L188 98 L216 130 L250 76 L284 104 L336 90" fill="none" stroke={hot} strokeWidth="2.4" strokeLinejoin="round" pathLength={100} className="art-trace" />
    </>
  ),
};

export default function ProjectArt({ title }: { title: string }) {
  const art = ART[title];
  if (!art) return null;
  return (
    <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid meet" aria-hidden className="absolute inset-0 h-full w-full transition-transform duration-1000 ease-out group-hover:scale-110">
      {art}
    </svg>
  );
}
