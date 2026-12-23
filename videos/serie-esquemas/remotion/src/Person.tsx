import React from 'react';
import {interpolateColors} from 'remotion';

export type Pose = {
  sh: [number, number]; el: [number, number];   // shoulder / elbow angles, [viewer-left, viewer-right], + = outward
  leg: [number, number];                        // hip swing
  headTilt: number; headDrop: number; lean: number;
  brow: number;   // -1 angry .. 0 .. 1 sad
  mouth: number;  // -1 sad .. 0 flat .. 1 smile
  eyes: number;   // 0 closed .. 1 open
  back?: boolean; // seen from behind
  open?: [boolean, boolean]; // open palm with spread fingers
};
export const NEUTRAL: Pose = {sh: [7, 7], el: [-6, -6], leg: [0, 0], headTilt: 0, headDrop: 0, lean: 0, brow: 0.35, mouth: -0.25, eyes: 1};
export const mix = (a: Pose, b: Pose, k: number): Pose => {
  const l = (x: number, y: number) => x + (y - x) * k;
  return {sh: [l(a.sh[0], b.sh[0]), l(a.sh[1], b.sh[1])], el: [l(a.el[0], b.el[0]), l(a.el[1], b.el[1])],
    leg: [l(a.leg[0], b.leg[0]), l(a.leg[1], b.leg[1])], headTilt: l(a.headTilt, b.headTilt), headDrop: l(a.headDrop, b.headDrop),
    lean: l(a.lean, b.lean), brow: l(a.brow, b.brow), mouth: l(a.mouth, b.mouth), eyes: l(a.eyes, b.eyes), back: k < 0.5 ? a.back : b.back, open: k < 0.3 ? a.open : b.open};
};

export type Look = {skin: string; hair: string; shirt: string; pants: string; style: 'short' | 'curly' | 'neat' | 'bob' | 'pigtails' | 'long' | 'tousled' | 'buns' | 'bun'; shoes?: string; skirt?: string; tie?: string; kid?: boolean; fem?: boolean; masc?: boolean};

const shade = (c: string, k = 0.18) => interpolateColors(k, [0, 1], [c, '#000000']);
const WOUND = 'M160 262 L174 280 L164 293 L182 312 L171 328 L184 346';


const lighten = (c: string, k = 0.25) => interpolateColors(k, [0, 1], [c, '#ffffff']);
const curl = (cx: number, cy: number, r: number, c: string, key: string | number) => (
  <g key={key}>
    <circle cx={cx} cy={cy} r={r} fill={c} />
    <path d={`M${cx - r * 0.55} ${cy - r * 0.1} A${r * 0.6} ${r * 0.6} 0 0 1 ${cx + r * 0.45} ${cy - r * 0.35}`} stroke={lighten(c, 0.22)} strokeWidth={Math.max(2, r * 0.16)} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
);
// loose curls (not afro): one wavy-edged mass, curl strokes inside, ringlets falling on the forehead, shorter sides
const wavy = (pts: [number, number][], amp: number, cx: number, cy: number) => {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const nx = mx - cx, ny = my - cy, nl = Math.hypot(nx, ny) || 1;
    d += ` Q${mx + (nx / nl) * amp} ${my + (ny / nl) * amp} ${x1} ${y1}`;
  }
  return d;
};
const arcPts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): [number, number][] =>
  new Array(n + 1).fill(0).map((_, i) => { const a = (a0 + (a1 - a0) * (i / n)) * Math.PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const curlStroke = (x: number, y: number, r: number, c: string, k: string | number, flip = 1) => (
  <path key={k} d={`M${x - r * flip} ${y} q${r * flip} ${-r * 1.1} ${r * 1.6 * flip} ${-r * 0.1} q${r * 0.3 * flip} ${r * 0.9} ${-r * 0.6 * flip} ${r * 0.9}`}
    stroke={c} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.5} />
);
export const CurlyHair: React.FC<{c: string; side?: boolean}> = ({c, side}) => {
  const hi = lighten(c, 0.28), dark = interpolateColors(0.3, [0, 1], [c, '#000000']);
  if (!side) {
    const top = arcPts(150, 116, 64, 54, 168, 372, 14);
    const fringe: [number, number][] = [[204, 132], [197, 112], [187, 112], [178, 100], [168, 108], [156, 98], [144, 108], [132, 98], [120, 108], [110, 104], [100, 126], [96, 150]];
    const d = wavy(top, 7, 150, 116) + ' ' + fringe.map(([x, y], i) => (i === 0 ? `L${x} ${y}` : `Q${(x + fringe[i - 1][0]) / 2} ${Math.max(y, fringe[i - 1][1]) + 7} ${x} ${y}`)).join(' ') + ' Z';
    return (
      <g>
        <path d="M95 112 Q91 138 98 162 Q105 146 108 118 Z M205 112 Q209 138 202 162 Q195 146 192 118 Z" fill={c} />
        <path d={d} fill={c} />
      </g>
    );
  }
  // profile, facing right: volume on top, back follows the skull and tapers at the nape, short sideburn before the ear
  const top = arcPts(150, 120, 58, 54, 178, 345, 12);
  const front: [number, number][] = [[208, 106], [202, 118], [194, 108], [186, 116], [176, 104], [166, 111]];
  const d = wavy(top, 7, 150, 120) + ' ' + front.map(([x, y], i) => (i === 0 ? `L${x} ${y}` : `Q${(x + front[i - 1][0]) / 2 + 3} ${(y + front[i - 1][1]) / 2 + 5} ${x} ${y}`)).join(' ')
    + ' Q156 116 154 128 Q153 142 149 152 Q146 140 143 133 Q134 126 127 136 Q123 146 125 162 Q124 178 122 190 Q106 178 100 158 Q95 142 92 122 Z';
  return (
    <g>
      <path d={d} fill={c} />
    </g>
  );
};
const Hair: React.FC<{look: Look; back?: boolean}> = ({look, back}) => {
  const c = look.hair;
  if (back && (look.style === 'buns' || look.style === 'bun')) return <g><Buns look={look} /><path d="M93 140 Q90 74 150 74 Q210 74 207 140 Q206 190 150 200 Q94 190 93 140 Z" fill={c} />{look.style === 'buns' && <path d="M150 76 V196" stroke={lighten(c, 0.22)} strokeWidth={3} opacity={0.6} />}</g>;
  if (back) return <g><ellipse cx={150} cy={138} rx={57} ry={64} fill={c} />{look.style === 'curly' && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={104 + i * 23} cy={88 + Math.abs(i - 2) * 9} r={19} fill={c} />)}</g>;
  switch (look.style) {
    case 'short':
      return <path d="M95 146 Q88 68 150 70 Q212 68 205 146 Q200 108 176 100 Q160 112 140 100 Q118 112 104 104 Q97 120 95 146 Z" fill={c} />;
    case 'curly':
      return <CurlyHair c={c} />;
    case 'neat':
      return <path d="M94 142 Q91 67 150 67 Q209 67 206 142 Q203 106 187 97 Q150 89 114 98 Q99 108 94 142 Z" fill={c} />;
    case 'tousled':
      return look.kid ? <g>
        <path d="M90 156 Q78 104 100 80 Q104 64 122 68 Q134 52 152 62 Q170 50 184 66 Q204 66 208 88 Q220 112 210 156 Q207 134 200 120 Q192 128 182 116 Q172 128 160 117 Q148 129 136 117 Q126 128 116 118 Q108 126 101 120 Q93 134 90 156 Z" fill={c} />
        <path d="M122 82 Q138 72 154 78 M164 74 Q180 74 190 86" stroke={lighten(c, 0.22)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} /></g> : <g>
        <path d="M93 146 Q82 104 98 84 Q102 62 126 66 Q140 48 162 56 Q188 48 198 72 Q216 90 207 146 Q205 126 197 114 Q186 112 178 98 Q162 112 146 100 Q132 114 118 104 Q106 110 103 118 Q96 128 93 146 Z" fill={c} />
        <path d="M118 84 Q136 70 156 76 M150 66 Q174 62 188 82" stroke={lighten(c, 0.22)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} /></g>;
    case 'bun':
      return <g>
        <path d="M96 156 Q84 128 92 104 Q104 62 152 62 Q200 62 210 104 Q216 128 204 156 Q203 116 174 88 Q156 112 118 119 Q100 128 96 156 Z" fill={c} />
        <path d="M95 140 Q91 166 97 188 M205 140 Q209 166 203 188" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M174 88 Q150 99 118 105 M179 84 Q198 98 205 126 M166 78 Q140 76 114 92" stroke={lighten(c, 0.2)} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.55} /></g>;
    case 'buns':
    case 'pigtails':
      if (look.kid) return <g>
        <path d="M91 158 Q80 66 150 66 Q220 66 209 158 Q207 134 199 119 Q186 127 172 119 Q161 127 148 119 Q135 127 124 119 Q112 126 101 119 Q93 134 91 158 Z" fill={c} />
        <path d="M150 68 Q148 84 150 96" stroke={lighten(c, 0.18)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.5} />
      </g>;
    // falls through
    case 'long':
      if (look.fem) return <g>
        <path d="M89 196 Q76 150 86 112 Q98 62 152 62 Q206 62 215 112 Q223 152 211 196 Q203 186 203 160 Q203 116 174 86 Q156 112 118 121 Q99 128 98 162 Q97 184 89 196 Z" fill={c} />
        <path d="M174 86 Q150 98 116 106 M178 82 Q200 96 208 132 M168 78 Q140 76 112 92" stroke={lighten(c, 0.2)} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.55} />
      </g>;
      return <g>
        <path d="M92 156 Q84 64 150 64 Q216 64 208 156 Q204 122 186 96 Q152 108 114 101 Q98 122 92 156 Z" fill={c} />
        <path d="M186 96 Q174 80 152 74" stroke={lighten(c, 0.18)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
      </g>;
    case 'bob':
    default:
      return <path d="M88 186 Q80 66 150 66 Q220 66 212 186 Q206 186 202 180 Q204 122 184 98 Q150 107 116 98 Q96 122 98 180 Q94 186 88 186 Z" fill={c} />;
  }
};

// adult woman: soft oval face, bigger almond eyes with lashes, thin arched brows, small nose, fuller lips
const FemFace: React.FC<{look: Look; p: Pose; eyeOpen: number; lookX: number}> = ({look, p, eyeOpen, lookX}) => {
  const ey = 149, m = p.mouth, d = shade(look.skin, 0.24), sad = Math.max(0, p.brow), mad = Math.max(0, -p.brow), my = 181, o = Math.min(1, eyeOpen), lx = lookX * 0.55;
  const L = 14 + Math.max(0, m) * 3, c = m * 6;      // half width and corner lift of the mouth
  return <g>
    <ellipse cx={115} cy={168} rx={11} ry={7.5} fill="#ee7f78" opacity={0.3} /><ellipse cx={185} cy={168} rx={11} ry={7.5} fill="#ee7f78" opacity={0.3} />
    {[-1, 1].map((k) => { const x = 150 + k * 23; return <g key={k}>
      {o > 0.3 ? <g>
        <path d={`M${x - k * 11} ${ey + 2} Q${x} ${ey - 13 * o} ${x + k * 12} ${ey - 1} Q${x + k * 2} ${ey + 11 * o} ${x - k * 11} ${ey + 2} Z`} fill="#fffaf5" />
        <ellipse cx={x + lx} cy={ey - 0.5} rx={7.2} ry={8 * o} fill="#5a3420" /><ellipse cx={x + lx} cy={ey - 0.5} rx={4} ry={4.8 * o} fill="#1f1512" />
        <circle cx={x + lx + 2.4} cy={ey - 3.4 * o} r={2.2} fill="#fff" />
        <path d={`M${x - k * 12} ${ey + 2} Q${x} ${ey - 14 * o} ${x + k * 13} ${ey - 2} L${x + k * 14.5} ${ey - 4}`} stroke="#2a1a14" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g> : <path d={`M${x - k * 11} ${ey} Q${x} ${ey + 7} ${x + k * 13} ${ey - 1} L${x + k * 16} ${ey + 1}`} stroke="#2a1a14" strokeWidth={3} fill="none" strokeLinecap="round" />}
      <path d={`M${x - k * 10} ${132 - sad * 5 + mad * 6} Q${x + k * 3} ${125 - sad * 1 + mad * 1} ${x + k * 15} ${131 + sad * 3 - mad * 4}`} stroke={shade(look.hair, 0.05)} strokeWidth={3.8} fill="none" strokeLinecap="round" />
    </g>; })}
    <path d="M145.5 166 Q150 169.5 154.5 166" stroke={d} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <path d={`M${150 - L} ${my - c} Q${150 - L * 0.45} ${my - 4.5 + c * 0.2} 150 ${my - 2.5 + c * 0.45} Q${150 + L * 0.45} ${my - 4.5 + c * 0.2} ${150 + L} ${my - c} Q150 ${my + 9 + c * 1.1} ${150 - L} ${my - c} Z`} fill="#c9565c" />
    {m > 0.55 && <path d={`M${150 - L * 0.72} ${my - c * 0.45} Q150 ${my + c * 0.75 + 1} ${150 + L * 0.72} ${my - c * 0.45} Q150 ${my + c * 1.25 + 3} ${150 - L * 0.72} ${my - c * 0.45} Z`} fill="#fff" />}
    {m <= 0.55 && <path d={`M${150 - L} ${my - c} Q150 ${my + 1.5 + c * 0.9} ${150 + L} ${my - c}`} stroke="#8c3138" strokeWidth={2} fill="none" strokeLinecap="round" />}
  </g>;
};

// adult man: same eye language as FemFace, thicker brows, no lashes, defined nose and jaw
const MascFace: React.FC<{look: Look; p: Pose; eyeOpen: number; lookX: number}> = ({look, p, eyeOpen, lookX}) => {
  const ey = 149, m = p.mouth, d = shade(look.skin, 0.26), sad = Math.max(0, p.brow), mad = Math.max(0, -p.brow), my = 183, o = Math.min(1, eyeOpen), lx = lookX * 0.5, c = m * 6;
  return <g>
    <ellipse cx={115} cy={169} rx={10} ry={6.5} fill="#e8806f" opacity={0.2} /><ellipse cx={185} cy={169} rx={10} ry={6.5} fill="#e8806f" opacity={0.2} />
    {[-1, 1].map((k) => { const x = 150 + k * 23; return <g key={k}>
      {o > 0.3 ? <g>
        <path d={`M${x - k * 10.5} ${ey + 1} Q${x} ${ey - 11 * o} ${x + k * 11} ${ey} Q${x} ${ey + 9 * o} ${x - k * 10.5} ${ey + 1} Z`} fill="#fffaf5" />
        <ellipse cx={x + lx} cy={ey - 0.5} rx={6} ry={6.6 * o} fill="#4a2f1f" /><ellipse cx={x + lx} cy={ey - 0.5} rx={3.2} ry={3.8 * o} fill="#1c1310" /><circle cx={x + lx + 2} cy={ey - 3 * o} r={1.9} fill="#fff" />
        <path d={`M${x - k * 11} ${ey + 1} Q${x} ${ey - 12 * o} ${x + k * 11.5} ${ey}`} stroke="#2a1a14" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </g> : <path d={`M${x - 10} ${ey} Q${x} ${ey + 5} ${x + 10} ${ey}`} stroke="#2a1a14" strokeWidth={2.6} fill="none" strokeLinecap="round" />}
      <path d={`M${x - k * 10} ${131 - sad * 5 + mad * 6} Q${x + k * 3} ${126 - sad + mad * 1.5} ${x + k * 14} ${131 + sad * 3 - mad * 4}`} stroke={shade(look.hair, 0.1)} strokeWidth={5.6} fill="none" strokeLinecap="round" />
    </g>; })}
    <path d="M147.5 150 Q145 160 144.5 164 Q147 168.5 154 166.5" stroke={d} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {m > 0.55 ? <path d={`M136 ${my - c * 0.7} Q150 ${my + 2} 164 ${my - c * 0.7} Q150 ${my + 7 + c * 1.2} 136 ${my - c * 0.7} Z`} fill="#fff" stroke="#8a4038" strokeWidth={2.4} strokeLinejoin="round" />
      : <path d={`M137 ${my - c} Q150 ${my + 1.5 + c * 1.1} 163 ${my - c}`} stroke="#8a4038" strokeWidth={3.2} fill="none" strokeLinecap="round" />}
    <path d={`M144 ${my + 9 + Math.max(0, c)} Q150 ${my + 11 + Math.max(0, c)} 156 ${my + 9 + Math.max(0, c)}`} stroke={d} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.4} />
  </g>;
};

// child features: big low-set eyes, thin short brows, button nose, small mouth, round cheeks
const KidFace: React.FC<{look: Look; p: Pose; eyeOpen: number; lookX: number}> = ({look, p, eyeOpen, lookX}) => {
  const ey = 155, m = p.mouth, d = shade(look.skin, 0.22), sad = Math.max(0, p.brow), mad = Math.max(0, -p.brow), my = 184;
  return <g>
    <ellipse cx={114} cy={172} rx={10} ry={8} fill="#f0857a" opacity={0.36} /><ellipse cx={186} cy={172} rx={10} ry={8} fill="#f0857a" opacity={0.36} />
    {[126, 174].map((ex, i) => <g key={ex}>{eyeOpen > 0.3 ? <g>
      <ellipse cx={ex + lookX * 0.8} cy={ey} rx={9.5} ry={11.5 * Math.min(1, eyeOpen + 0.1)} fill="#2a2320" />
      <circle cx={ex + lookX * 0.8 + 3} cy={ey - 4.5 * eyeOpen} r={3.4} fill="#fff" /><circle cx={ex + lookX * 0.8 - 3} cy={ey + 4 * eyeOpen} r={1.6} fill="#fff" opacity={0.8} />
    </g> : <path d={`M${ex - 9} ${ey} Q${ex} ${ey + 6} ${ex + 9} ${ey}`} stroke="#2a2320" strokeWidth={3} fill="none" strokeLinecap="round" />}
      <path d={`M${ex + (i ? 10 : -10)} ${134 + sad * 3 - mad * 3} Q${ex} ${129 - sad} ${ex + (i ? -9 : 9)} ${133 - sad * 5 + mad * 6}`} stroke={look.hair} strokeWidth={3.6} fill="none" strokeLinecap="round" opacity={0.9} /></g>)}
    <path d="M146 169 Q150 172.5 154 169" stroke={d} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    {m > 0.55 ? <g><path d={`M139 ${my - 3} Q150 ${my - 1} 161 ${my - 3} Q159 ${my + 4 + m * 6} 150 ${my + 4 + m * 6} Q141 ${my + 4 + m * 6} 139 ${my - 3} Z`} fill="#8c3a34" /><ellipse cx={150} cy={my + 2 + m * 5} rx={5.5} ry={2.6} fill="#e98a80" /></g>
      : <path d={`M${141} ${my - m * 3} Q150 ${my + m * 9} 159 ${my - m * 3}`} stroke="#8c3a34" strokeWidth={3} fill="none" strokeLinecap="round" />}
  </g>;
};

// hair that hangs behind the head (drawn before neck and torso)
const Buns: React.FC<{look: Look}> = ({look}) => {
  const c = look.hair, B = (x: number, y: number, r: number, k: number) => <g key={k}><circle cx={x} cy={y} r={r} fill={c} />
    <path d={`M${x - r * 0.5} ${y + r * 0.2} A${r * 0.55} ${r * 0.55} 0 1 1 ${x + r * 0.4} ${y + r * 0.35}`} stroke={lighten(c, 0.24)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} /></g>;
  return look.style === 'buns' ? <g>{B(98, 70, 25, 0)}{B(202, 70, 25, 1)}<ellipse cx={109} cy={86} rx={14} ry={6} transform="rotate(-42 109 86)" fill={look.tie ?? '#f4c55a'} /><ellipse cx={191} cy={86} rx={14} ry={6} transform="rotate(42 191 86)" fill={look.tie ?? '#f4c55a'} /></g>
    : <g>{B(156, 48, 27, 0)}<ellipse cx={155} cy={68} rx={18} ry={6} fill={look.tie ?? '#f4c55a'} /></g>;
};
const HairBack: React.FC<{look: Look}> = ({look}) => {
  const c = look.hair;
  if (look.style === 'buns' || look.style === 'bun') return <Buns look={look} />;
  if (look.style === 'pigtails') return <g>{[-1, 1].map((k) => (
    <g key={k} transform={`translate(${150 + k * 56} 150)`}>
      <path d={`M0 -14 Q${k * 34} -20 ${k * 36} 18 Q${k * 34} 56 ${k * 16} 70 Q${k * 2} 50 ${k * 2} 20 Z`} fill={c} />
      <circle cx={k * 5} cy={-6} r={8} fill={look.tie ?? '#f4c55a'} />
    </g>))}</g>;
  if (look.style === 'long' && look.fem) return <g>
    <path d="M88 112 Q66 168 78 206 Q66 236 82 262 Q78 284 100 292 Q124 296 130 262 L170 262 Q176 296 200 292 Q222 284 218 262 Q234 236 222 206 Q234 168 212 112 Z" fill={c} />
    <path d="M84 178 Q78 206 88 230 Q82 252 94 276 M216 178 Q222 206 212 230 Q218 252 206 276" stroke={lighten(c, 0.2)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.5} /></g>;
  if (look.style === 'long') return <path d="M90 130 Q74 214 88 262 Q104 288 126 270 L174 270 Q196 288 212 262 Q226 214 210 130 Z" fill={c} />;
  return null;
};

// a hand with palm, thumb and a hint of fingers, pointing down its local +y axis; thumb on the +x side
export const Hand: React.FC<{skin: string; r?: number}> = ({skin, r = 1}) => {
  const d = shade(skin, 0.2);
  return (
    <g transform={`scale(${r})`}>
      <ellipse cx={11} cy={2} rx={7} ry={12} fill={skin} transform="rotate(-28 11 2)" />
      <path d="M-15 -6 Q-17 18 -6 24 Q4 28 12 22 Q17 12 15 -6 Q0 -12 -15 -6 Z" fill={skin} />
      <path d="M-8 14 L-8 22 M-2 16 L-2 25 M4 15 L4 23" stroke={d} strokeWidth={2} strokeLinecap="round" opacity={0.45} />
      <path d="M6 -2 Q10 6 6 10" stroke={d} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.4} />
    </g>
  );
};

// open palm, fingers long and apart, pointing down its local +y axis; thumb on the -x side
export const OpenHand: React.FC<{skin: string; k?: number}> = ({skin, k = 1}) => {
  const d = shade(skin, 0.22);
  // base x, base y, angle (deg, + leans to -x), length, width
  const F = [[-9.5, 19, 15, 23, 7.2], [-3.2, 21.5, 4, 27, 7.4], [3.4, 21, -7, 25, 7.2], [9.6, 17.5, -20, 19, 6.4]];
  const tip = (x: number, y: number, a: number, l: number) => `M${x} ${y - 5} L${x - Math.sin(a * Math.PI / 180) * l} ${y + Math.cos(a * Math.PI / 180) * l}`;
  const thumb = 'M-8 4 Q-17 8 -20 14 Q-23 20 -25 25';
  return <g transform={`scale(${k})`}>
    <path d={thumb} stroke={d} strokeWidth={9} fill="none" strokeLinecap="round" />
    {F.map(([x, y, a, l, w], i) => <path key={i} d={tip(x, y, a, l)} stroke={d} strokeWidth={w + 1.4} strokeLinecap="round" />)}
    {F.map(([x, y, a, l, w], i) => <path key={i} d={tip(x, y, a, l)} stroke={skin} strokeWidth={w} strokeLinecap="round" />)}
    <path d={thumb} stroke={skin} strokeWidth={7.6} fill="none" strokeLinecap="round" />
    <path d="M-10.5 -6 Q-14 6 -13.5 19 Q-8 25 0 25 Q9 24.5 13 17 Q13 5 10.5 -6 Q0 -11 -10.5 -6 Z" fill={skin} />
    <path d="M-10 6 Q-3 9 -4 20 M12 13 Q5 16 -1 13" stroke={d} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.55} />
  </g>;
};

// thumb only: drawn over a held object while the rest of the hand stays behind it
export const Thumb: React.FC<{skin: string}> = ({skin}) => (
  <g>
    <path d="M9 3 Q13 12 9 25" stroke={shade(skin, 0.28)} strokeWidth={15} fill="none" strokeLinecap="round" />
    <path d="M9 1 Q13 12 9 25" stroke={skin} strokeWidth={12} fill="none" strokeLinecap="round" />
  </g>
);

// upper arm + forearm with a softly rounded elbow; short sleeve ends above the elbow
const Arm: React.FC<{x: number; flip: boolean; sh: number; el: number; look: Look; open?: boolean}> = ({x, flip, sh, el, look, open}) => {
  const r = Math.PI / 180, L = 88, bend = Math.min(1, Math.abs(el) / 90);
  const W = [-74 * Math.sin(el * r), L + 74 * Math.cos(el * r)];
  const a = 0.5 + bend * 0.22, b = 0.5 - bend * 0.22;                 // the tighter the bend, the more defined the elbow
  const A = [0, L * a], B = [W[0] * b, L + (W[1] - L) * b], sl = L * 0.62;
  return (
    <g transform={`translate(${x} 238) scale(${flip ? -1 : 1} 1) rotate(${sh})`}>
      <path d={`M0 -2 L${A[0]} ${A[1]} Q0 ${L + 3} ${B[0]} ${B[1]} L${W[0]} ${W[1]}`} stroke={look.skin} strokeWidth={25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M0 -2 L0 ${sl}`} stroke={look.shirt} strokeWidth={35} strokeLinecap="round" />
      <path d={`M-15 ${sl + 4} Q0 ${sl + 9} 15 ${sl + 4}`} stroke={shade(look.shirt, 0.12)} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
      <g transform={`translate(${W[0]} ${W[1]}) rotate(${el})`}>{open ? <OpenHand skin={look.skin} k={el > 100 ? 1.12 : 1.02} /> : <Hand skin={look.skin} />}</g>
    </g>
  );
};

type Props = {
  x: number; y: number; scale: number; op: number; gray?: number; pose: Pose; look: Look; blink?: number; breath?: number;
  wound?: {heal: number; pulse: number; strength: number}; armor?: number; glow?: number; spikes?: number; rage?: number; t?: number; headScale?: number; lookX?: number; sit?: number; holdR?: React.ReactNode; holdFront?: React.ReactNode; scarf?: number;
};

export const Person: React.FC<Props> = ({x, y, scale, op, gray = 0, pose, look, blink = 0, breath = 0, wound, armor = 0, glow = 0, spikes = 0, rage = 0, t = 0, headScale = 1, lookX = 0, sit = 0, holdR, holdFront, scarf = 0}) => {
  const W = 300, H = 620;
  const p = pose;
  const up = (i: number) => !!p.open?.[i] && p.el[i] > 60;
  const front = [p.sh[0] < -5 || p.el[0] < -60 || up(0), p.sh[1] < -5 || p.el[1] < -60 || up(1)];
  const armL = <Arm x={86} flip={false} sh={p.sh[0]} el={p.el[0]} look={look} open={p.open?.[0]} />;
  const armR = <Arm x={214} flip sh={p.sh[1]} el={p.el[1]} look={look} open={p.open?.[1]} />;
  const eyeOpen = Math.max(0.06, p.eyes * (1 - blink));
  const skinD = shade(look.skin, 0.22);
  const browY = (side: number) => ({inner: 116 - p.brow * 7 + Math.max(0, -p.brow) * 12, outer: 118 + p.brow * 4 - Math.max(0, -p.brow) * 4});

  // thorns: sharp spikes radiating from the silhouette (attack-first / "if you come close, you get hurt")
  const thorns = spikes > 0 ? (
    <g>
      {new Array(17).fill(0).map((_, i) => {
        const a = Math.PI * (1.08 + i * (0.84 / 16));          // from left side, over the top, to the right side
        const ring = (r: number) => [150 + Math.cos(a) * r * 1.0, 300 + Math.sin(a) * r * 1.32];
        const grow = Math.max(0, Math.min(1, spikes * 1.25 - (Math.abs(i - 8) / 8) * 0.25));
        const len = (60 + (i % 3) * 22) * grow * (1 + 0.04 * Math.sin(t * 9 + i));
        const [bx, by] = ring(118); const [tx, ty] = ring(118 + len);
        const nx = -Math.sin(a) * 15, ny = Math.cos(a) * 15 * 1.32;
        return <polygon key={i} points={`${bx + nx},${by + ny} ${tx},${ty} ${bx - nx},${by - ny}`} fill={i % 2 ? '#b23a2c' : '#8f2a20'} stroke="#ff7a5c" strokeWidth={2} strokeLinejoin="round" opacity={grow} />;
      })}
    </g>
  ) : null;
  const body = (
    <g>
      {thorns}
      {/* legs (sit: 0 standing .. 1 seated, front view: short foreshortened thighs + shins down to the floor) */}
      {[-1, 1].map((s, i) => {
        const hx = 150 + s * 24, fx = 150 + s * (28 + sit * 6);
        const thighH = 196 - sit * 156, footUp = sit * 46;
        return (
          <g key={s} transform={`rotate(${p.leg[i] * (1 - sit)} ${hx} 392)`}>
            {sit < 0.98 && <rect x={hx - 21} y={384} width={42} height={196 * (1 - sit)} rx={19} fill={look.pants} opacity={1 - sit} />}
            {sit > 0.02 && <g opacity={sit}>
              <rect x={hx - 26 + s * 4} y={384} width={52} height={thighH + 14} rx={24} fill={look.pants} />
              <ellipse cx={hx + s * 4} cy={384 + thighH + 4} rx={25} ry={17} fill={shade(look.pants, 0.12)} />
              <rect x={fx - 20} y={384 + thighH} width={40} height={580 - footUp - 384 - thighH} rx={18} fill={look.pants} />
            </g>}
            <g transform={`translate(${fx} ${-footUp})`}>
              <path d="M-31 594 Q-32 566 -6 562 L6 562 Q32 566 31 594 Z" fill={look.shoes ?? '#2d333b'} />
              <path d="M-24 576 Q0 568 24 576" stroke="#ffffff" strokeWidth={2.5} fill="none" opacity={0.18} />
              <path d="M-9 568 L9 572 M-9 574 L9 578 M9 568 L-9 572" stroke="#f3f1ea" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
              <rect x={-34} y={589} width={68} height={10} rx={5} fill="#e9e5dc" />
              <rect x={-34} y={596} width={68} height={3} rx={1.5} fill="#bdb8ad" />
            </g>
          </g>
        );
      })}
      {!p.back && <g transform={`translate(0 ${p.headDrop}) rotate(${p.headTilt} 150 205) translate(150 200) scale(${headScale}) translate(-150 -200)`}><HairBack look={look} /></g>}
      {look.skirt && <path d="M92 396 L208 396 L226 486 Q150 500 74 486 Z" fill={look.skirt} />}
      {!front[0] && armL}{!front[1] && armR}
      {/* neck + torso */}
      <path d="M130 182 C132 204 131 212 118 226 L182 226 C169 212 168 204 170 182 Z" fill={look.skin} />
      <path d="M131 198 Q150 212 169 198 L169 206 Q150 219 131 206 Z" fill={skinD} opacity={0.4} />
      <g transform={`translate(150 400) scale(1 ${1 + breath * 0.012}) translate(-150 -400)`}>
        <path d={look.fem ? "M90 236 Q96 221 150 218 Q204 221 210 236 Q206 290 197 326 Q198 366 205 404 Q150 414 95 404 Q102 366 103 326 Q94 290 90 236 Z" : "M86 236 Q92 220 150 218 Q208 220 214 236 L206 404 Q150 414 94 404 Z"} fill={look.shirt} stroke={look.shirt} strokeWidth={18} strokeLinejoin="round" />
        {!p.back && <path d="M129 205 Q134 226 150 234 Q166 226 171 205 Z" fill={look.skin} />}
        <path d="M100 396 Q150 404 200 396" stroke={shade(look.shirt, 0.15)} strokeWidth={5} fill="none" />
      </g>

      {scarf > 0 && <g opacity={Math.min(1, scarf * 1.5)} transform={`translate(0 ${(1 - scarf) * -26})`}>
        <path d="M168 222 Q190 224 192 236 L198 322 Q184 328 168 324 L164 236 Z" fill="#c23f37" /><path d="M168 300 L197 298 M168 284 L196 282" stroke="#f3d9b0" strokeWidth={5} />
        <path d="M171 324 V334 M178 325 V336 M185 325 V336 M192 324 V334" stroke="#c23f37" strokeWidth={4} strokeLinecap="round" />
        <path d="M110 200 Q104 232 124 240 Q150 250 176 240 Q196 232 190 200 Q150 222 110 200 Z" fill="#dd5046" /><path d="M112 216 Q150 238 188 216" stroke="#f3d9b0" strokeWidth={5} fill="none" /><path d="M166 238 Q180 228 190 236 Q188 250 176 250 Q166 248 166 238 Z" fill="#c23f37" />
      </g>}
      {/* head */}
      <g transform={`translate(0 ${p.headDrop}) rotate(${p.headTilt} 150 205) translate(150 200) scale(${headScale}) translate(-150 -200)`}>
        {!(look.fem && look.style === 'long') && <g><ellipse cx={95} cy={150} rx={9} ry={14} fill={look.skin} /><ellipse cx={205} cy={150} rx={9} ry={14} fill={look.skin} /></g>}
        {look.kid ? <path d="M94 142 Q94 84 150 84 Q206 84 206 142 Q208 174 184 190 Q168 200 150 200 Q132 200 116 190 Q92 174 94 142 Z" fill={look.skin} /> : look.masc ? <path d="M96 134 Q96 80 150 80 Q204 80 204 134 Q204 166 188 187 Q171 204 150 204 Q129 204 112 187 Q96 166 96 134 Z" fill={look.skin} /> : look.fem ? <path d="M97 136 Q97 80 150 80 Q203 80 203 136 Q203 166 183 186 Q166 202 150 202 Q134 202 117 186 Q97 166 97 136 Z" fill={look.skin} /> : <ellipse cx={150} cy={140} rx={55} ry={63} fill={look.skin} />}
        {!p.back && look.fem && <FemFace look={look} p={p} eyeOpen={eyeOpen} lookX={lookX} />}
        {!p.back && look.masc && <MascFace look={look} p={p} eyeOpen={eyeOpen} lookX={lookX} />}
        {!p.back && look.kid && <KidFace look={look} p={p} eyeOpen={eyeOpen} lookX={lookX} />}
        {!p.back && !look.kid && !look.fem && !look.masc && (
          <g>
            <circle cx={120} cy={160} r={9} fill="#e88a7a" opacity={0.28} />
            <circle cx={180} cy={160} r={9} fill="#e88a7a" opacity={0.28} />
            {[130, 170].map((ex, i) => {
              const ey = 142 + p.headDrop * 0.1, ry = 7.5 * eyeOpen;
              return (
                <g key={ex}>
                  <ellipse cx={ex + lookX} cy={ey} rx={6} ry={ry} fill="#2a2320" />
                  {eyeOpen > 0.35 && <circle cx={ex + lookX + 2} cy={ey - ry * 0.4} r={1.9} fill="#ffffff" opacity={0.95} />}
                  {['bob', 'pigtails', 'long'].includes(look.style) && eyeOpen > 0.2 && <path d={`M${ex + lookX + (i ? 5 : -5)} ${ey - ry + 1} l${i ? 5 : -5} -4`} stroke="#2a2320" strokeWidth={2.4} strokeLinecap="round" />}
                  {eyeOpen < 0.35 && <path d={`M${ex - 7} ${ey} Q${ex} ${ey + 4} ${ex + 7} ${ey}`} stroke="#2a2320" strokeWidth={2.6} fill="none" strokeLinecap="round" />}
                </g>
              );
            })}
            {[-1, 1].map((s) => {
              const b = browY(s);
              return <path key={s} d={`M${150 + s * 35} ${b.outer + 1} Q${150 + s * 24} ${(b.outer + b.inner) / 2 - 3} ${150 + s * 12} ${b.inner}`}
                stroke={shade(look.hair, 0.1)} strokeWidth={6} fill="none" strokeLinecap="round" />;
            })}
            <path d="M147 144 Q144 154 145 159" stroke={skinD} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} />
            <path d="M141 162 Q144 166 150 166 Q156 166 159 162" stroke={skinD} strokeWidth={3} fill="none" strokeLinecap="round" />
            <circle cx={152} cy={158} r={3} fill="#ffffff" opacity={0.18} />
            {(() => {
              const m = p.mouth, y = 180;
              return <g>
                <path d={`M137 ${y - m * 2} Q150 ${y + m * 9 + 5} 163 ${y - m * 2} Q150 ${y + m * 9 - 1} 137 ${y - m * 2} Z`} fill="#c9746a" opacity={0.85} />
                <path d={`M136 ${y - m * 2} Q143 ${y - 2 + m * 4} 150 ${y + m * 4} Q157 ${y - 2 + m * 4} 164 ${y - m * 2}`} stroke="#7a3a2e" strokeWidth={3.6} fill="none" strokeLinecap="round" />
              </g>;
            })()}
          </g>
        )}
        <Hair look={look} back={p.back} />
        {p.back && look.style === 'long' && <g><path d="M150 72 Q90 72 88 140 Q84 210 96 268 Q122 284 150 280 Q178 284 204 268 Q216 210 212 140 Q210 72 150 72 Z" fill={look.hair} /><path d="M150 84 Q146 170 150 262 M118 110 Q108 180 116 254 M182 110 Q192 180 184 254" stroke={lighten(look.hair, 0.16)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} /></g>}
      </g>
    </g>
  );

  const topLayer = (
    <g>
      {holdFront}
      {front[1] && armR}{front[0] && armL}
      {holdR && (() => {
        const r = Math.PI / 180, a = p.sh[1] * r, b = (p.sh[1] + p.el[1]) * r;
        const hx = 214 + 88 * Math.sin(a) + 74 * Math.sin(b), hy = 238 + 88 * Math.cos(a) + 74 * Math.cos(b);
        return <g>
          <g transform={`translate(${hx + 11 * Math.sin(b)} ${hy + 11 * Math.cos(b)})`}>{holdR}</g>
          <g transform={`translate(${hx} ${hy}) scale(-1 1) rotate(${p.sh[1] + p.el[1]})`}><Thumb skin={look.skin} /></g>
        </g>;
      })()}
      {armor > 0 && (
        <g opacity={armor} transform={`translate(150 320) scale(${0.8 + 0.32 * armor}) translate(-150 -320)`}>
          <polygon points="58,236 108,200 192,200 242,236 238,420 62,420" fill="#76818a" stroke="#aab4bc" strokeWidth={8} strokeLinejoin="round" opacity={0.93} />
          <polygon points="58,236 108,200 150,214 120,300 62,300" fill="#ffffff" opacity={0.09} />
          <path d="M70 300 L150 276 L230 300 M66 364 L150 344 L234 364 M150 276 L150 420 M108 200 L120 260 M192 200 L182 262" stroke="#aab4bc" strokeWidth={5} fill="none" opacity={0.85} />
          <polygon points="92,92 150,56 208,92 218,152 202,200 98,200 82,152" fill="#76818a" stroke="#aab4bc" strokeWidth={7} strokeLinejoin="round" opacity={0.55} />
          <path d="M138 286 L156 306 L144 326 L160 346" stroke="#ff4f45" strokeWidth={5} fill="none" filter="url(#wg2)" opacity={0.55 + 0.4 * (wound?.pulse ?? 0.5)} />
        </g>
      )}
    </g>
  );
  const w = wound;
  const wc = w ? interpolateColors(w.heal, [0, 1], ['#ff4f45', '#f6c85c']) : '';
  return (
    <div style={{position: 'absolute', left: x - (W / 2) * scale, top: y - 600 * scale, width: W * scale, height: H * scale, opacity: op,
      transformOrigin: '50% 96%', transform: `rotate(${p.lean}deg)`}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W * scale} height={H * scale} style={{position: 'absolute', overflow: 'visible'}}>
        <defs>
          <radialGradient id="rageglow"><stop offset="0%" stopColor="#ff4f45" stopOpacity={0.5} /><stop offset="100%" stopColor="#ff4f45" stopOpacity={0} /></radialGradient>
          <radialGradient id="warmglow"><stop offset="0%" stopColor="#f6c85c" stopOpacity={0.7} /><stop offset="100%" stopColor="#f6c85c" stopOpacity={0} /></radialGradient>
        </defs>
        {glow > 0 && <circle cx={172} cy={300} r={80 + glow * 230} fill="url(#warmglow)" opacity={glow} />}
        {rage > 0 && <circle cx={150} cy={300} r={170 + rage * 60 + Math.sin(t * 6) * 10} fill="url(#rageglow)" opacity={rage} />}
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} width={W * scale} height={H * scale} style={{position: 'absolute', overflow: 'visible',
        filter: `grayscale(${gray}) brightness(${1 - gray * 0.25})`}}>{body}</svg>
      {w && !p.back && (
        <svg viewBox={`0 0 ${W} ${H}`} width={W * scale} height={H * scale} style={{position: 'absolute', overflow: 'visible'}}>
          <defs><filter id="wg" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          <g transform="translate(172 304) scale(1.2) translate(-172 -304)">
          <path d={WOUND} stroke={wc} strokeWidth={6 + w.heal * 3} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#wg)"
            opacity={w.strength * (0.55 + 0.45 * w.pulse)} />
          {w.heal > 0 && <path d={WOUND} stroke="#fff5d6" strokeWidth={2} fill="none" opacity={w.heal * w.strength} />}
          </g>
        </svg>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} width={W * scale} height={H * scale} style={{position: 'absolute', overflow: 'visible',
        filter: `grayscale(${gray}) brightness(${1 - gray * 0.25})`}}>
        <defs><filter id="wg2" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        {topLayer}
      </svg>
    </div>
  );
};
