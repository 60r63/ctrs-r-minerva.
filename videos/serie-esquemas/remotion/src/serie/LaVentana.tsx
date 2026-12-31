import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Person, Pose, NEUTRAL, mix, Look} from '../Person';
import {ramp, pop, out, io, FONT, Captions, Hook, EndCard, buildCaptions, loadFont, Vignette} from './common';
import {Say, mixc} from './LaCaja';
import {rnd, Snow, Thought, Tears, Steam} from './CasaFria';
import TIMES from './ep07_words.json';

export const VENTANA_END = 67.3;
export const VENTANA_DUR = VENTANA_END + 4.0;
const WORDS = buildCaptions(['Cuando Vale era niña,', 'esperaba en la ventana', 'a que su papá regresara del trabajo.', 'A veces llegaba,', 'y la abrazaba muy fuerte.', 'A veces no llegaba.', 'Y nadie le explicaba por qué.', 'Y un día,', 'ya no regresó.', 'A Vale le dolió muchísimo.', 'Y siguió esperándolo.', 'Entonces aprendió', 'a no quitar los ojos de la puerta.',
  'Vale ya creció,', 'pero una parte de ella', 'sigue en esa ventana.', 'Su pareja tarda en contestar,', 'y ella piensa:', '«ya se cansó de mí».', 'Lo nota serio,', 'y pregunta:', '«¿todavía me quieres?».', 'Él le dice que sí,', 'y la calma le dura poquito.', 'Y a veces,', 'por miedo a que la dejen,', 'se va ella primero.',
  '¿Te pasa como a Vale?', 'En psicología se llama', 'esquema de abandono:', 'sientes que las personas que quieres,', 'tarde o temprano,', 'se van a ir', 'o te van a cambiar por alguien más.', 'Pero ahora puedes aprender', 'a calmar ese miedo,', 'a decir lo que sientes', 'sin salir corriendo,', 'y a reconocer', 'a quien sí se queda.', 'Que alguien tarde', 'no siempre significa que se va.'], TIMES as number[][]);

const NAVY = '#124e86', SKY = '#2b8fd8', YEL = '#f9cf62', G = 1170, PLUM = '#8a5fb0';
const NINA: Look = {skin: '#d9a077', hair: '#2b1a1c', shirt: '#9a6cc4', pants: '#d9a077', skirt: '#9a6cc4', style: 'buns', kid: true, shoes: '#f3eef8', tie: '#ffd166'};
const VALE: Look = {skin: '#d39a72', hair: '#2b1a1c', shirt: '#8a5fb0', pants: '#3a3f63', style: 'bun', fem: true, tie: '#ffd166'};
const PAPA: Look = {skin: '#c58a62', hair: '#2a1d1a', shirt: '#3f7f86', pants: '#3b4256', style: 'neat', masc: true};
const MAMA: Look = {skin: '#dba67f', hair: '#4a2c22', shirt: '#b9786a', pants: '#54506b', style: 'long', fem: true};
const DANI: Look = {skin: '#c08a63', hair: '#33221c', shirt: '#4e9c81', pants: '#39435c', style: 'curly', masc: true};
const AMIGA: Look = {skin: '#eec09c', hair: '#a8562f', shirt: '#e58a5a', pants: '#4a5677', style: 'bob', fem: true};

const CALM: Pose = {...NEUTRAL, brow: 0.25, mouth: 0.2};
const HAPPY: Pose = {...NEUTRAL, brow: 0.05, mouth: 0.8};
const FLAT: Pose = {...NEUTRAL, brow: 0.35, mouth: -0.1};
const SAD: Pose = {...NEUTRAL, brow: 0.95, mouth: -0.6, headDrop: 7};
const HOLD: Pose = {...NEUTRAL, sh: [38, 38], el: [-62, -62]};
const PAPER: Pose = {...HOLD, el: [-62, -62], sh: [27, 27]};
const OPENR: Pose = {...NEUTRAL, sh: [7, 34], el: [-6, 44], open: [false, true]};
const OPENL: Pose = {...NEUTRAL, sh: [34, 7], el: [44, -6], open: [true, false]};

// her crayon drawing: dad and her, holding hands. tear 0..1 splits it between them; tape sticks it back
const ZIG: [number, number][] = [[4, -72], [-7, -50], [8, -30], [-6, -8], [7, 14], [-8, 36], [5, 54], [-2, 72]];
const Drawing: React.FC<{id: string; tear?: number; gap?: number; tape?: number; half?: 0 | 1 | 2}> = ({id, tear = 0, gap = 1, tape = 0, half = 2}) => {
  const n = Math.max(1, Math.round(tear * (ZIG.length - 1))), z = ZIG.map(([x, y]) => `${x} ${y}`), open = Math.max(0, tear - 0.35) / 0.65 * gap;
  const art = <g><rect x={-96} y={-70} width={192} height={140} rx={4} fill="#fffaf0" /><path d="M-90 52 Q-40 44 0 52 T90 50 V66 H-90 Z" fill="#a8d58f" /><circle cx={-74} cy={-48} r={13} fill="#ffc94a" /><path d="M-74 -28 v10 M-56 -48 h10 M-60 -34 l8 8" stroke="#ffc94a" strokeWidth={4} strokeLinecap="round" />
    <g stroke="#3f7f86" strokeWidth={6} strokeLinecap="round" fill="none"><circle cx={-44} cy={-22} r={14} fill="#f1c9a5" stroke="#2a1d1a" strokeWidth={4} /><path d="M-44 -6 V28 M-44 28 L-55 52 M-44 28 L-33 52 M-44 6 L-64 20 M-44 6 L-4 24" /></g>
    <g stroke="#9a6cc4" strokeWidth={6} strokeLinecap="round" fill="none"><circle cx={38} cy={2} r={12} fill="#f1c9a5" stroke="#2b1a1c" strokeWidth={4} /><circle cx={27} cy={-9} r={5} fill="#2b1a1c" stroke="none" /><circle cx={49} cy={-9} r={5} fill="#2b1a1c" stroke="none" /><path d="M38 16 V34 M38 34 L30 52 M38 34 L46 52 M38 21 L4 24 M38 21 L54 32" /></g>
    <path d="M0 -26 C-10 -46 -32 -32 0 -8 C32 -32 10 -46 0 -26 Z" transform="translate(0 -14)" fill="#e8566a" /></g>;
  if (tear === 0) return art;
  return <g><defs><clipPath id={`${id}l`}><path d={`M-110 -90 L4 -90 L${z.join(' L')} L-2 90 L-110 90 Z`} /></clipPath><clipPath id={`${id}r`}><path d={`M110 -90 L4 -90 L${z.join(' L')} L-2 90 L110 90 Z`} /></clipPath></defs>
    {half !== 1 && <g transform={`translate(${-open * 17} ${open * 3}) rotate(${-open * 7})`} clipPath={`url(#${id}l)`}>{art}</g>}{half !== 0 && <g transform={`translate(${open * 17} ${open * 3}) rotate(${open * 7})`} clipPath={`url(#${id}r)`}>{art}</g>}
    {tear > 0 && tear < 0.5 && <path d={`M${z.slice(0, n + 1).join(' L')}`} stroke="#8a7a70" strokeWidth={3} fill="none" />}{gap === 0 && <path d={`M${z.join(' L')}`} stroke="#cbbdae" strokeWidth={2.5} fill="none" />}
    {[-60, 4, 50].map((y, i) => { const k = Math.max(0, Math.min(1, tape * 3 - i)); return k > 0 && <rect key={i} x={-30} y={y - 9} width={60 * k} height={18} fill="#f7e3a1" stroke="#e9cd76" strokeWidth={1.5} opacity={0.92} transform={`rotate(${[-8, 6, -5][i]} 0 ${y})`} />; })}</g>;
};
const Jacket: React.FC<{x: number; y: number; op?: number; ghost?: number}> = ({x, y, op = 1, ghost = 0}) => { const d = 'M-10 -4 Q0 6 10 -4 L34 12 L46 104 L28 108 L24 60 L26 168 H-26 L-24 60 L-28 108 L-46 104 L-34 12 Z'; return <g transform={`translate(${x} ${y})`}>{op > 0 && <g opacity={op}><path d={d} fill="#7a4f35" /><path d="M0 4 V166" stroke="#5e3b27" strokeWidth={4} /><path d="M-10 -4 L0 26 L10 -4" stroke="#5e3b27" strokeWidth={5} fill="none" /><rect x={-20} y={104} width={14} height={20} rx={3} fill="#65402b" /><rect x={6} y={104} width={14} height={20} rx={3} fill="#65402b" /></g>}
  {ghost > 0 && <path d={d} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="10 10" opacity={ghost} />}</g>; };
const Plate: React.FC<{x: number; y: number}> = ({x, y}) => <g transform={`translate(${x} ${y})`}><ellipse rx={50} ry={13} fill="#fff" /><ellipse cy={-3} rx={34} ry={8} fill="#e8e3ee" /><path d="M-28 -5 Q-16 -26 0 -22 Q18 -28 28 -5 Z" fill="#e8a34a" /><circle cx={-8} cy={-13} r={5} fill="#d9593f" /><circle cx={10} cy={-14} r={5} fill="#6fae5a" /></g>;

// home: table for two, clock, coat hook and the door. night 0..1; adult = the flat where she lives now
const Home: React.FC<{t: number; night?: number; adult?: boolean; door?: number; jacket?: number; ghost?: number; hour?: number; table?: boolean; hook?: boolean; beam?: number; clock?: boolean}> = ({t, night = 0, adult = false, door = 0, jacket = 0, ghost = 0, hour = 7, table = true, hook = true, beam = 0, clock = true}) => {
  const c = (a: string, b: string, n: string) => mixc(night, adult ? b : a, n), dx = 770, dy = 560, lw = 220 * (1 - door * 0.74);
  return <AbsoluteFill style={{background: `linear-gradient(${c('#f6b978', '#c7a9d6', '#2c2748')}, ${c('#fbdca8', '#ead7ee', '#4a4170')} 62%)`}}><svg width={1080} height={1920} style={{position: 'absolute'}}>
    {new Array(9).fill(0).map((_, i) => new Array(6).fill(0).map((__, j) => <circle key={`${i}${j}`} cx={60 + i * 120 + (j % 2) * 60} cy={90 + j * 190} r={9} fill={c('#eda55f', '#b795c9', '#3a3360')} opacity={0.45} />))}
    <rect x={0} y={G - 40} width={1080} height={40} fill={c('#fff3dc', '#fbf3fc', '#5b5285')} /><rect x={0} y={G} width={1080} height={750} fill={c('#b9704a', '#8d6a92', '#1f1a36')} />{[70, 170, 300, 460].map((y) => <path key={y} d={`M0 ${G + y} H1080`} stroke={c('#a3603d', '#7d5b83', '#18142b')} strokeWidth={4} opacity={0.7} />)}
    <ellipse cx={500} cy={G + 28} rx={410} ry={42} fill={c('#d98f5f', '#b08ab6', '#2f2850')} opacity={0.85} />
    {clock && <g transform="translate(205 440)"><circle r={76} fill={c('#fff8ea', '#fffafd', '#8f86b8')} stroke={c('#8a5237', '#5d4470', '#241f3d')} strokeWidth={12} />{new Array(12).fill(0).map((_, i) => <path key={i} d="M0 -58 V-50" transform={`rotate(${i * 30})`} stroke={NAVY} strokeWidth={5} />)}<path d="M0 6 V-34" transform={`rotate(${hour * 30})`} stroke={NAVY} strokeWidth={9} strokeLinecap="round" /><path d="M0 8 V-52" transform={`rotate(${(hour % 1) * 360})`} stroke="#e8566a" strokeWidth={6} strokeLinecap="round" /><circle r={7} fill={NAVY} /></g>}
    {hook && <g><rect x={590} y={628} width={110} height={18} rx={8} fill={c('#8a5237', '#5d4470', '#241f3d')} /><path d="M645 640 v22 q0 12 13 10" stroke={c('#5f3826', '#43305a', '#8f86b8')} strokeWidth={8} fill="none" strokeLinecap="round" /><Jacket x={645} y={672} op={jacket} ghost={ghost} /></g>}
    <defs><radialGradient id="bm"><stop offset="35%" stopColor="#ffe9a8" stopOpacity={0.9} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient></defs>{beam > 0 && <ellipse cx={dx + 110} cy={dy + 300} rx={330} ry={500} fill="url(#bm)" opacity={beam * 0.8} />}
    <rect x={dx - 18} y={dy - 18} width={256} height={G - dy + 18} rx={8} fill={c('#fff3dc', '#fbf3fc', '#6b6296')} /><rect x={dx} y={dy} width={220} height={G - dy} fill="#1d2747" />{door > 0 && <g opacity={Math.min(1, door * 2)}><circle cx={dx + 170} cy={dy + 80} r={22} fill="#fdf0c0" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={dx + 90 + rnd(i) * 110} cy={dy + 50 + rnd(i, 2) * 220} r={3} fill="#fff" />)}<rect x={dx + 60} y={dy + 380} width={160} height={G - dy - 380} fill="#2e3a63" /></g>}
    <g><rect x={dx} y={dy} width={lw} height={G - dy} fill={c('#3f8d86', '#6c7fb8', '#2a5560')} />{[60, 330].map((y) => <rect key={y} x={dx + lw * 0.16} y={dy + y} width={lw * 0.68} height={210} rx={6} fill="none" stroke={c('#347870', '#5b6da3', '#214650')} strokeWidth={8} />)}<circle cx={dx + lw * 0.88} cy={dy + 320} r={11} fill="#ffd166" /></g>
    {table && <g><rect x={60} y={972} width={290} height={24} rx={10} fill={c('#9a5c39', '#7a5a86', '#33294d')} /><path d="M92 996 V1168 M318 996 V1168" stroke={c('#84492b', '#684a74', '#2a2140')} strokeWidth={18} /><Plate x={138} y={966} /><Plate x={272} y={966} /></g>}
  </svg></AbsoluteFill>;
};

// the window seen from the street. children are clipped inside it
const Street: React.FC<{t: number; night?: number; adult?: number; rain?: number; leaves?: number; snow?: number; children?: React.ReactNode; bare?: boolean}> = ({t, night = 0, adult = 0, rain = 0, leaves = 0, snow = 0, children, bare}) => {
  const c = (a: string, n: string) => mixc(night, a, n), wall = c(mixc(adult, '#dd7f63', '#6f9fb0'), mixc(adult, '#6a3f5c', '#33466b'));
  const X = 230, Y = 555, W = 620, H = 520;
  return <AbsoluteFill>
    {!bare && <svg width={1080} height={1920} style={{position: 'absolute'}}><rect width={1080} height={G} fill={wall} />{new Array(26).fill(0).map((_, i) => <path key={i} d={`M${rnd(i) * 1000} ${rnd(i, 2) * 1100} h${40 + rnd(i, 3) * 50}`} stroke={c('#c96f55', '#543250')} strokeWidth={6} strokeLinecap="round" opacity={0.35 * (1 - adult)} />)}
      <rect y={G - 90} width={1080} height={90} fill={c(mixc(adult, '#a8503f', '#4f7c8c'), '#3a2a4a')} /><rect y={G} width={1080} height={750} fill={c('#b9a79a', '#3a3a55')} /><path d={`M0 ${G + 60} H1080 M270 ${G} l-60 60 M540 ${G} v60 M810 ${G} l60 60`} stroke={c('#a08e82', '#2d2d46')} strokeWidth={5} /></svg>}
    <svg width={1080} height={1920} style={{position: 'absolute'}}><rect x={X - 34} y={Y - 34} width={W + 68} height={H + 68} rx={14} fill={c('#fff6e6', '#b7aed6')} /></svg>
    <div style={{position: 'absolute', left: X, top: Y, width: W, height: H, overflow: 'hidden', background: `radial-gradient(circle at 50% 35%, ${mixc(night, '#ffe3a3', '#ffce7a')}, ${mixc(night, '#f3b26a', '#a8668a')})`}}><div style={{position: 'absolute', left: -X, top: -Y, width: 1080, height: 1920}}>{children}</div></div>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <path d={`M${X} ${Y} H${X + 170} Q${X + 120} ${Y + 230} ${X + 34} ${Y + 330} Q${X + 40} ${Y + 460} ${X + 58} ${Y + H} H${X} Z M${X + W} ${Y} H${X + W - 170} Q${X + W - 120} ${Y + 230} ${X + W - 34} ${Y + 330} Q${X + W - 40} ${Y + 460} ${X + W - 58} ${Y + H} H${X + W} Z`} fill={mixc(adult, '#fff1dc', '#d9d0ee')} opacity={0.94} /><path d={`M${X + 60} ${Y} Q${X + 58} ${Y + 180} ${X + 16} ${Y + 310} M${X + W - 60} ${Y} Q${X + W - 58} ${Y + 180} ${X + W - 16} ${Y + 310}`} stroke={mixc(adult, '#e8cfae', '#b9add6')} strokeWidth={5} fill="none" />
      <rect x={X - 60} y={Y + H + 4} width={W + 120} height={34} rx={8} fill={c('#fff6e6', '#b7aed6')} />
      {!bare && [0, 1, 5, 6].map((i) => <g key={i} transform={`translate(${X + 30 + i * 94} ${Y + H})`} opacity={1 - snow * 0.8}><path d="M0 4 q-8 -20 -2 -34" stroke="#5c9a57" strokeWidth={6} fill="none" /><circle cx={-3} cy={-36} r={13} fill={['#e8566a', '#ffd166', '#f28fb0'][i % 3]} /><circle cx={-3} cy={-36} r={5} fill="#fff3c9" /></g>)}
      {!bare && <g><path d="M1080 40 Q1000 200 960 420 M1080 260 Q1020 380 1010 620" stroke="#5d7d4a" strokeWidth={7} fill="none" />{new Array(46).fill(0).map((_, i) => { const y = rnd(i, 2) * 640, x = 1085 - rnd(i) * (150 - y * 0.12), r = 13 + rnd(i, 3) * 9; return <g key={i} transform={`translate(${x} ${y}) rotate(${i * 47})`}>{i % 4 === 3 ? <path d={`M0 ${-r * 1.4} Q${r} 0 0 ${r * 1.4} Q${-r} 0 0 ${-r * 1.4} Z`} fill="#5c9a57" /> : [0, 120, 240].map((a) => <path key={a} d={`M0 0 Q${r} ${-r * 0.7} 0 ${-r * 1.5} Q${-r} ${-r * 0.7} 0 0 Z`} transform={`rotate(${a})`} fill={['#d9467f', '#e8669a', '#c23a73'][i % 3]} />)}{i % 4 !== 3 && <circle r={3.5} fill="#fff3c9" />}</g>; })}</g>}
    </svg>
    <AbsoluteFill style={{background: '#20224a', opacity: night * 0.18}} />
    {rain > 0 && <svg width={1080} height={1920} style={{position: 'absolute', opacity: rain}}>{new Array(90).fill(0).map((_, i) => { const y = (rnd(i, 2) * 1920 + t * 1500) % 1920, x = rnd(i) * 1150; return <path key={i} d={`M${x} ${y} l-10 46`} stroke="#d5e8ff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />; })}</svg>}
    {leaves > 0 && <svg width={1080} height={1920} style={{position: 'absolute', opacity: leaves}}>{new Array(34).fill(0).map((_, i) => { const y = (rnd(i, 2) * 1300 + t * (260 + rnd(i, 3) * 200)) % 1300, x = (rnd(i) * 1200 + t * 220 + Math.sin(t * 3 + i) * 40) % 1200 - 60; return <path key={i} transform={`translate(${x} ${y}) rotate(${t * 160 + i * 50})`} d="M0 -20 Q16 0 0 20 Q-16 0 0 -20 Z" fill={['#e08a3a', '#c9582f', '#e8b545'][i % 3]} />; })}</svg>}
    <Snow t={t} n={90} op={snow} size={1.3} /></AbsoluteFill>;
};
const Suitcase = <g transform="translate(0 8)"><path d="M-16 0 V-14 Q-16 -20 -10 -20 H10 Q16 -20 16 -14 V0" stroke="#5a3a63" strokeWidth={7} fill="none" /><rect x={-46} y={0} width={92} height={96} rx={12} fill="#e8a34a" /><path d="M-22 0 V96 M22 0 V96" stroke="#c27f2d" strokeWidth={8} /></g>;
const PhoneInHands = <g transform="translate(150 378)"><rect x={-20} y={-36} width={40} height={68} rx={8} fill="#1d2536" /><rect x={-15} y={-30} width={30} height={54} rx={3} fill="#ffe3a3" /></g>;

export const LaVentana: React.FC = () => {
  loadFont();
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const blink = (() => { const m = (t + 0.7) % 3.3; return m < 0.13 ? Math.sin((m / 0.13) * Math.PI) : 0; })();
  const base = {blink, breath: Math.sin(t * 2.2), op: 1}, kid = {...base, headScale: 1.5, look: NINA};
  const fade = (a: number) => ramp(t, a, a + 0.22), lin = (x: number) => x;
  const bouncy = {damping: 11, stiffness: 170, mass: 0.7};
  let scene: React.ReactNode;

  if (t < 5.05) {
    scene = <AbsoluteFill><AbsoluteFill style={{transform: `scale(${1 + ramp(t, 0, 5, lin) * 0.09})`, transformOrigin: '540px 800px'}}><Street t={t} night={ramp(t, 1, 5, lin) * 0.75}>
      <Person {...kid} x={540} y={1318} scale={1.18} pose={{...HOLD, brow: 0.45, mouth: 0.35 - ramp(t, 3, 4.6) * 0.35, headTilt: Math.sin(t * 1.2) * 3}} lookX={Math.sin(t * 1.1) * 7} holdFront={<g transform="translate(150 352)"><Drawing id="a" /></g>} /></Street></AbsoluteFill>
      <Hook f={f} fps={fps} plain={['¿Te angustia']} hot={['que tarden', 'en contestarte?']} hide={ramp(t, 4.1, 4.4)} top={175} /></AbsoluteFill>;
  } else if (t < 8.55) {
    const arr = ramp(t, 5.55, 6.35, io), hug = ramp(t, 6.4, 6.85, out), st = Math.sin(t * Math.PI * 4) * 11 * Math.sin(arr * Math.PI), run = Math.sin(t * Math.PI * 5) * 13 * Math.sin(ramp(t, 5.9, 6.6, lin) * Math.PI);
    scene = <AbsoluteFill style={{opacity: fade(5.05)}}><Home t={t} door={ramp(t, 5.3, 5.6) * (1 - ramp(t, 6.5, 6.9))} hour={7} jacket={0} />
      {t > 5.35 && <Person {...base} x={870 - arr * 235} y={G} scale={1.14} look={PAPA} op={ramp(t, 5.35, 5.6)} pose={{...mix({...HAPPY, sh: [30, 7], el: [40, -6], open: [true, false]}, {...HAPPY, sh: [22, 20], el: [12, -92], headTilt: -5, headDrop: 4, mouth: 0.9}, hug), leg: [st, -st]}} lookX={-5} />}
      <Person {...kid} x={400 + ramp(t, 5.9, 6.6, io) * 58} y={G - Math.abs(run) * 0.8} scale={0.84} pose={{...mix({...HAPPY, sh: [7, 50], el: [-6, 70], open: [false, true]}, {...HAPPY, sh: [16, 42], el: [-20, 34], headTilt: 5, mouth: 0.95, eyes: 1 - hug * 0.95}, hug), leg: [run, -run]}} lookX={5} />
      {[0, 1, 2].map((i) => { const k = ramp(t, 6.8 + i * 0.28, 8.5 + i * 0.1, lin); return k > 0 && k < 1 && <div key={i} style={{position: 'absolute', left: 500 + i * 60 - 40 + Math.sin(t * 3 + i) * 14, top: 455 - k * 170, fontSize: 62 + i * 8, fontFamily: 'Noto Color Emoji', opacity: Math.sin(k * Math.PI)}}>💛</div>; })}</AbsoluteFill>;
  } else if (t < 12.8) {
    const n = ramp(t, 8.6, 9.9), ask = ramp(t, 10.7, 11.0);
    scene = <AbsoluteFill style={{opacity: fade(8.55)}}><Home t={t} night={n * 0.85} hour={7 + ramp(t, 8.6, 10.3, io) * 4} />
      {t > 10.5 && <Person {...base} x={690} y={G - 10} scale={1.08} look={MAMA} op={ramp(t, 10.5, 10.75)} pose={{...NEUTRAL, back: true, headDrop: 3}} />}
      <Person {...kid} x={450} y={G} scale={0.88} pose={mix({...CALM, mouth: 0.1 - n * 0.4, brow: 0.4 + n * 0.4}, {...SAD, headDrop: 0, mouth: -0.35, sh: [7, 40], el: [-6, 60], open: [false, true]}, ask * (1 - ramp(t, 12.1, 12.5)))} lookX={6} />
      <Say x={400} y={606} k={pop(f, 10.8, fps)} text="¿Y mi papá?" side={1} size={46} /><Say x={735} y={520} k={pop(f, 11.75, fps)} text="…" side={-1} size={60} bg="#cfc6e6" /></AbsoluteFill>;
  } else if (t < 15.25) {
    // the hook stays empty
    const go = ramp(t, 13.85, 14.35), z = 1.25 + ramp(t, 12.8, 15.25, lin) * 0.12;
    scene = <AbsoluteFill style={{opacity: fade(12.8)}}><AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '660px 900px'}}><Home t={t} night={0.12 + go * 0.88} jacket={1 - go} ghost={ramp(t, 14.1, 14.5) * 0.75} hour={8} />
      <Person {...kid} x={480} y={G} scale={0.88} pose={{...NEUTRAL, back: true, headTilt: ramp(t, 14.3, 14.9) * 5, headDrop: ramp(t, 14.3, 14.9) * 8}} /></AbsoluteFill><Vignette k={0.2 + go * 0.5} /></AbsoluteFill>;
  } else if (t < 17.5) {
    const tr = ramp(t, 16.15, 16.75, lin), z = ramp(t, 15.25, 17.5, lin);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #6b5a96, #241d40 80%)', opacity: fade(15.25)}}><AbsoluteFill style={{transform: `translateX(${tr > 0 && tr < 1 ? Math.sin(t * 90) * 5 : 0}px)`}}>
      <Person {...kid} x={540} y={G + 215 + z * 8} scale={1.36 + z * 0.05} headScale={1.4} pose={{...HOLD, brow: 1, mouth: -0.75, headDrop: 5 + tr * 5, sh: [38 + tr * 7, 38 + tr * 7]}} lookX={0} holdFront={<g transform="translate(150 356)"><Drawing id="b" tear={tr} /></g>} />
      <Tears x={540} y={803} dx={52} t={t} k={ramp(t, 15.5, 15.9)} sz={1.6} /></AbsoluteFill><Vignette k={0.6} /></AbsoluteFill>;
  } else if (t < 19.1) {
    scene = <AbsoluteFill><Street t={t} night={0.35} rain={1 - ramp(t, 18.0, 18.15)} leaves={ramp(t, 18.0, 18.12) * (1 - ramp(t, 18.5, 18.65))} snow={ramp(t, 18.5, 18.62)}>
      <Person {...kid} x={540} y={1318} scale={1.18} pose={{...PAPER, brow: 0.9, mouth: -0.4, headTilt: 5}} lookX={5} holdFront={<g transform="translate(150 356) scale(0.95)"><g transform="translate(-44 0)"><Drawing id="c" tear={0.36} half={1} /></g></g>} /></Street></AbsoluteFill>;
  } else if (t < 22.75) {
    // eyes fixed on the door while days go by
    const d = 0.45 + 0.4 * Math.sin((t - 19.1) * 4.2), b = ramp(t, 20.4, 21.2);
    scene = <AbsoluteFill style={{opacity: fade(19.1)}}><Home t={t} night={d} hour={7 + (t - 19.1) * 9} beam={b} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={545 + ((i * 38 + t * 70) % 228)} cy={820 + ((i * 38 + t * 70) % 228) * 0.14} r={7} fill="#ffe08a" opacity={b * 0.95} />)}</svg>
      <Person {...kid} x={455} y={G} scale={0.92} pose={{...HOLD, sh: [7, 7], el: [-6, -6], brow: 0.75, mouth: -0.25, eyes: 1.12, headTilt: 3}} lookX={8} blink={0} /></AbsoluteFill>;
  } else if (t < 27.25) {
    const g = ramp(t, 23.3, 24.0, io);
    scene = <AbsoluteFill style={{opacity: fade(22.75)}}><AbsoluteFill style={{transform: `scale(${1 + ramp(t, 22.75, 27.25, lin) * 0.08})`, transformOrigin: '540px 800px'}}><Street t={t} night={0.45 + g * 0.35} adult={g}>
      {g < 1 && <Person {...kid} x={540} y={1318} scale={1.18} op={1 - g} pose={{...NEUTRAL, brow: 0.7, mouth: -0.2}} lookX={6} />}
      {g > 0 && <Person {...base} x={540} y={1322} scale={1.28} look={VALE} op={g} pose={{...PAPER, brow: 0.75, mouth: -0.25, headTilt: 4}} lookX={Math.sin(t * 1.3) * 7} holdFront={PhoneInHands} />}
      {t > 25.4 && <AbsoluteFill style={{opacity: ramp(t, 25.4, 26.1) * 0.62}}><Person {...kid} x={345} y={1375} scale={0.86} pose={{...NEUTRAL, brow: 0.8, mouth: -0.3}} lookX={6} /></AbsoluteFill>}</Street></AbsoluteFill></AbsoluteFill>;
  } else if (t < 32.2) {
    const typing = t > 28.1 && t < 29.1, mins = t < 28.2 ? '1 min' : t < 29.2 ? '8 min' : t < 30.2 ? '20 min' : '35 min', w = ramp(t, 29.2, 30.4);
    scene = <AbsoluteFill style={{opacity: fade(27.25)}}><Home t={t} adult night={0.62 + w * 0.25} table={false} hook={false} hour={8 + ramp(t, 27.3, 30.4, lin) * 0.6} />
      <Person {...base} x={320} y={G} scale={1.12} look={VALE} pose={{...PAPER, brow: 0.6 + w * 0.35, mouth: -0.15 - w * 0.35, headDrop: 7, headTilt: 3}} lookX={3} holdFront={PhoneInHands} />
      <div style={{position: 'absolute', left: 590, top: 480, width: 420, height: 640, borderRadius: 52, background: '#1d2536', padding: 20, boxSizing: 'border-box', transform: `scale(${pop(f, 27.35, fps)})`, fontFamily: FONT}}><div style={{width: '100%', height: '100%', borderRadius: 36, background: '#f3eef8', position: 'relative', overflow: 'hidden'}}>
        <div style={{background: PLUM, color: '#fff', fontWeight: 700, fontSize: 34, padding: '20px 26px'}}>Dani</div>
        <div style={{margin: '26px 20px 0 70px', background: '#dcc8ee', borderRadius: 24, padding: '16px 22px', fontSize: 31, fontWeight: 600, color: '#33284a'}}>¿Ya vienes para la casa?</div>
        <div style={{textAlign: 'right', margin: '10px 24px', fontSize: 26, fontWeight: 700, color: '#7c6a93'}}>Visto hace {mins}</div>
        {typing && <div style={{margin: '20px 22px', background: '#fff', borderRadius: 24, padding: '20px 26px', width: 88, display: 'flex', gap: 10}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 16, height: 16, borderRadius: 16, background: '#a898bd', transform: `translateY(${-Math.max(0, Math.sin(t * 10 - i)) * 8}px)`}} />)}</div>}</div></div>
      <Thought x={370} y={345} k={pop(f, 30.6, fps)} size={52}>Ya se cansó de mí</Thought></AbsoluteFill>;
  } else if (t < 39.35) {
    // asks for reassurance; the calm drains away
    const ask = ramp(t, 34.2, 34.5), yes = ramp(t, 36.7, 36.95), fill = ramp(t, 36.9, 37.45, out) * (1 - 0.92 * ramp(t, 37.8, 39.0, lin)), low = ramp(t, 38.1, 39.0);
    scene = <AbsoluteFill style={{opacity: fade(32.2)}}><Home t={t} adult night={0.2} table={false} hook={false} clock={false} />
      <Person {...base} x={320} y={G} scale={1.1} look={VALE} pose={mix(mix({...FLAT, brow: 0.7}, {...OPENR, brow: 0.95, mouth: -0.2, headTilt: 4}, ask), mix({...HAPPY, mouth: 0.55}, {...FLAT, brow: 0.85, mouth: -0.35, sh: [7, 26], el: [-6, -104]}, low), yes)} lookX={5} />
      <Person {...base} x={760} y={G} scale={1.12} look={DANI} pose={mix({...NEUTRAL, brow: 0.05, mouth: -0.25, eyes: 0.72, headDrop: 5}, {...CALM, brow: 0.2, mouth: 0.55, headTilt: -4}, yes)} lookX={-5 * ramp(t, 34.6, 34.9)} />
      <Say x={375} y={530} k={pop(f, 34.4, fps) * (1 - ramp(t, 36.5, 36.7))} text="¿Todavía me quieres?" side={-1} size={48} /><Say x={740} y={520} k={pop(f, 36.8, fps)} text="Sí, claro" side={1} size={52} bg="#d5f0e2" />
      {t > 36.7 && <div style={{position: 'absolute', left: 190, top: 215, width: 700, transform: `scale(${pop(f, 36.8, fps)})`, fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 24}}><div style={{fontSize: 46, fontWeight: 800, color: '#4b2f63'}}>Calma</div><div style={{flex: 1, height: 58, borderRadius: 30, background: '#fff', border: '7px solid #4b2f63', padding: 6, boxSizing: 'border-box'}}><div style={{width: `${Math.max(6, fill * 100)}%`, height: '100%', borderRadius: 20, background: mixc(low, '#4fbf8a', '#e8566a')}} /></div></div>}</AbsoluteFill>;
  } else if (t < 43.3) {
    const go = ramp(t, 40.5, 42.5, io), s = Math.sin(t * Math.PI * 3.2) * 12 * Math.min(1, Math.sin(go * Math.PI) * 2);
    scene = <AbsoluteFill style={{opacity: fade(39.35)}}><Home t={t} adult night={0.45} door={ramp(t, 41.0, 41.5)} table={false} hook={false} clock={false} />
      <Person {...base} x={235} y={G} scale={1.1} look={DANI} pose={mix({...FLAT, brow: 0.5}, {...OPENR, brow: 0.9, mouth: -0.35}, ramp(t, 41.0, 41.4))} lookX={5} />
      <Person {...base} x={520 + go * 310} y={G - Math.abs(s) * 0.5} scale={1.08} look={VALE} pose={{...NEUTRAL, brow: 0.9, mouth: -0.45, headDrop: 6, leg: [s, -s], headTilt: -3 * ramp(t, 42.3, 42.7)}} lookX={5 - ramp(t, 42.3, 42.6) * 10} holdR={Suitcase} />
      <Tears x={520 + go * 310} y={G - 443 * 1.08 + 8} dx={27} t={t} k={ramp(t, 41.8, 42.2)} sz={0.9} /><Say x={270} y={520} k={pop(f, 41.35, fps)} text="Vale, espera…" side={1} size={46} /></AbsoluteFill>;
  } else if (t < 44.95) {
    const z = ramp(t, 43.3, 44.95, lin);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #b79ad0, #3b2d5e 80%)', opacity: fade(43.3)}}><Person {...base} x={540} y={G + 330} scale={1.6 + z * 0.08} look={VALE} pose={{...FLAT, brow: 0.7, mouth: 0.05, headTilt: -4 + z * 6}} /></AbsoluteFill>;
  } else if (t < 48.15) {
    const a = pop(f, 46.4, fps), k = pop(f, 47.1, fps, bouncy);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #6d4f9a, #231a40 80%)', opacity: fade(44.95)}}><div style={{position: 'absolute', left: 0, top: -190, width: 1080, height: 1920, transform: `scale(${0.72 * pop(f, 45.1, fps)})`, transformOrigin: '540px 780px'}}><Street t={t} night={0.6} bare><Person {...kid} x={540} y={1318} scale={1.18} pose={{...NEUTRAL, brow: 0.8, mouth: -0.25}} lookX={Math.sin(t * 1.5) * 7} /></Street></div>
      <div style={{position: 'absolute', top: 880, width: '100%', textAlign: 'center', fontFamily: FONT}}><div style={{fontSize: 56, fontWeight: 700, color: '#d9c8f0', opacity: Math.min(1, a)}}>esquema de</div><div style={{fontSize: 134, lineHeight: 1.1, fontWeight: 900, color: YEL, transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k)}}>ABANDONO</div></div></AbsoluteFill>;
  } else if (t < 52.0) {
    // the people she loves leave, one by one
    const P = [{x: 175, l: MAMA, a: 50.25}, {x: 965, l: AMIGA, a: 50.7}, {x: 735, l: DANI, a: 51.25}], all = ramp(t, 50.3, 51.8);
    scene = <AbsoluteFill style={{opacity: fade(48.15)}}><AbsoluteFill style={{background: `linear-gradient(${mixc(all, '#e9b7c0', '#4a4170')}, ${mixc(all, '#fbe2c4', '#6f629c')} 62%)`}} /><svg width={1080} height={1920} style={{position: 'absolute'}}><rect y={G} width={1080} height={750} fill={mixc(all, '#c98a86', '#2f2850')} /><ellipse cx={430} cy={G + 26} rx={330} ry={40} fill="#fff" opacity={0.18} /></svg>
      {P.map((q, i) => { const go = ramp(t, q.a, q.a + 0.75, lin), st = go > 0 && go < 1 ? Math.sin(t * 20) * 9 : 0; return go < 1 && <Person key={i} {...base} x={q.x + (q.x > 540 ? 1 : -1) * go * 60} y={G - 14 - go * 130} scale={1.02 * (1 - go * 0.42)} op={1 - ramp(t, q.a + 0.4, q.a + 0.75)} look={q.l} pose={go > 0.02 ? {...NEUTRAL, back: true, leg: [st, -st]} : HAPPY} lookX={q.x > 540 ? -4 : 4} />; })}
      <Person {...base} x={460} y={G} scale={1.1} look={VALE} pose={mix({...HAPPY, mouth: 0.6}, {...SAD, headDrop: 4, sh: [7, 34], el: [-6, 46], open: [false, true]}, all)} lookX={all * 5} />
      {[175, 965, 735].map((x, i) => <div key={i} style={{position: 'absolute', left: x - 34, top: 470 + Math.sin(t * 3 + i) * 8, fontSize: 60, fontFamily: 'Noto Color Emoji', transform: `scale(${pop(f, 48.9 + i * 0.15, fps) * (1 - ramp(t, P[i].a - 0.1, P[i].a + 0.15))})`}}>💛</div>)}</AbsoluteFill>;
  } else if (t < 54.15) {
    // replaced in the photo
    const sw = ramp(t, 52.95, 53.4, io);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #8a75b5, #2f2850 80%)'}}><div style={{position: 'absolute', left: 190, top: 340, width: 700, height: 760, transform: `rotate(-2deg) scale(${pop(f, 52.0, fps)})`, background: '#fffdf8', borderRadius: 14, boxShadow: '0 20px 50px rgba(0,0,0,0.35)'}}>
      <div style={{position: 'absolute', left: 36, top: 36, width: 628, height: 600, overflow: 'hidden', background: 'linear-gradient(#ffd9a8, #f3a6a0)'}}>
        <Person {...base} x={430} y={810} scale={1.15} look={DANI} pose={{...HAPPY, headTilt: -4}} />
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${-sw * 460}px)`}}><Person {...base} x={205} y={815} scale={1.12} look={VALE} pose={{...mix(HAPPY, SAD, ramp(t, 52.7, 53.0)), headTilt: 4}} /></div>
        {sw > 0 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${-(1 - sw) * 460}px)`, filter: 'brightness(0) opacity(0.62)'}}><Person {...base} x={205} y={815} scale={1.12} look={{...AMIGA}} pose={{...NEUTRAL, headTilt: 4}} /></div>}
        {sw > 0 && <div style={{position: 'absolute', left: 135, top: 160, width: 140, textAlign: 'center', fontFamily: FONT, fontSize: 130, fontWeight: 900, color: '#fff', transform: `scale(${pop(f, 53.3, fps, bouncy)})`}}>?</div>}</div>
      <div style={{position: 'absolute', bottom: 34, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 48, color: PLUM}}>Nosotros</div></div></AbsoluteFill>;
  } else if (t < 57.15) {
    // breathe: the ring grows and settles
    const br = 0.5 - 0.5 * Math.cos(((t - 54.4) / 2.7) * Math.PI * 2), k = ramp(t, 54.3, 54.8), calm = ramp(t, 55.6, 57.0), inh = t < 55.75;
    scene = <AbsoluteFill style={{opacity: fade(54.15), background: `radial-gradient(circle at 50% 45%, ${mixc(calm, '#a48cc9', '#ffdca6')}, ${mixc(calm, '#4b3b78', '#d58f86')} 85%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>{[3, 2, 1].map((i) => <circle key={i} cx={540} cy={800} r={(210 + i * 62) * (0.82 + br * 0.3)} fill="#fff" opacity={0.11 * k} />)}</svg>
      <Person {...base} breath={br * 3 - 1} x={540} y={G + 150} scale={1.3} look={VALE} glow={calm * 0.6} pose={{...CALM, sh: [7, 24], el: [-6, -112], brow: 0.7 - calm * 0.5, mouth: -0.2 + calm * 0.65, eyes: 1 - ramp(t, 54.7, 55.0) + ramp(t, 56.7, 56.95), headDrop: 3 - br * 5}} blink={0} />
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 72, fontWeight: 800, color: '#fff', opacity: k, textShadow: '0 4px 18px rgba(60,30,80,0.4)'}}>{inh ? 'Inhala…' : 'Exhala…'}</div></AbsoluteFill>;
  } else if (t < 59.95) {
    const arr = ramp(t, 57.2, 57.95, io), st = Math.sin(t * Math.PI * 4) * 10 * Math.sin(arr * Math.PI);
    scene = <AbsoluteFill style={{opacity: fade(57.15)}}><Home t={t} adult night={0.12} door={1 - ramp(t, 57.9, 58.3)} table={false} hook={false} clock={false} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(110 ${G - 112}) scale(1.05)`}>{Suitcase}</g></svg>
      <Person {...base} x={880 - arr * 130} y={G} scale={1.12} look={DANI} pose={{...mix({...CALM, brow: 0.6, mouth: 0.1}, {...OPENL, brow: 0.55, mouth: 0.35, headTilt: -4}, ramp(t, 58.7, 59.0)), leg: [st, -st]}} lookX={-5} />
      <Person {...base} x={345} y={G} scale={1.1} look={VALE} pose={{...CALM, sh: [7, 24], el: [-6, -112], brow: 0.75, mouth: -0.05 + ramp(t, 58.9, 59.5) * 0.4, headTilt: 3}} lookX={5} />
      <Say x={350} y={520} k={pop(f, 57.8, fps)} text="Me dio miedo" side={1} size={54} bg={YEL} /><Say x={735} y={400} k={pop(f, 58.85, fps)} text="Perdón, ya llegué" side={-1} size={44} /></AbsoluteFill>;
  } else if (t < 62.45) {
    scene = <AbsoluteFill style={{opacity: fade(59.95)}}><Home t={t} adult night={0} table={false} hook={false} hour={8.9} />
      <Person {...base} x={345} y={G + 40} scale={1.12} look={VALE} pose={{...HAPPY, mouth: 0.65, headTilt: 5}} lookX={5} glow={0.35} /><Person {...base} x={690} y={G + 40} scale={1.14} look={DANI} pose={{...HAPPY, mouth: 0.7, headTilt: -5}} lookX={-5} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><rect x={150} y={984} width={740} height={30} rx={12} fill="#8d5a4a" /><path d="M176 1014 H864 V1150 Q520 1176 176 1150 Z" fill="#f7e9f4" /><path d="M176 1112 Q520 1138 864 1112" stroke="#d9a7c7" strokeWidth={10} fill="none" /><Plate x={345} y={978} /><Plate x={690} y={978} /><g transform="translate(520 978)"><path d="M-14 0 h28 l-5 -34 h-18 Z" fill="#fff" /><circle cy={-44} r={16} fill="#e8566a" /><circle cx={-13} cy={-36} r={10} fill="#ffd166" /><circle cx={13} cy={-36} r={10} fill="#f28fb0" /></g></svg>
      <Steam x={345} y={940} t={t} /><Steam x={690} y={940} t={t} /><Say x={715} y={510} k={pop(f, 61.3, fps)} text="Aquí estoy" side={1} size={54} bg="#d5f0e2" /></AbsoluteFill>;
  } else {
    // with the girl, mending the drawing: the tear still shows
    const j = ramp(t, 62.75, 63.7, io), tp = ramp(t, 63.8, 64.9, lin), ok = ramp(t, 64.6, 65.3);
    scene = <AbsoluteFill style={{opacity: fade(62.45)}}><Home t={t} night={0.35 * (1 - ok)} table={false} hook={false} clock={false} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(500 385) scale(${1.75 + ok * 0.08})`}><Drawing id="d" tear={0.999} gap={1 - j} tape={tp} /></g></svg>
      <Person {...base} x={600} y={G} scale={1.1} look={VALE} pose={mix({...CALM, brow: 0.5, sh: [50, 7], el: [0, -6]}, {...HAPPY, sh: [50, 7], el: [0, -6], headTilt: -6, mouth: 0.75}, ok)} lookX={-5} glow={ok * 0.4} />
      <Person {...kid} x={345} y={G} scale={0.84} pose={mix({...SAD, mouth: -0.25, headDrop: 2}, {...HAPPY, mouth: 0.9, headTilt: 5}, ok)} lookX={4} /></AbsoluteFill>;
  }
  return <AbsoluteFill style={{background: '#3b2d5e', fontFamily: FONT}}>{scene}
    <Captions t={t} words={WORDS} end={66.4} top={1225} left={70} width={860} />
    <EndCard t={t} f={f} fps={fps} end={VENTANA_END} /><Audio src={staticFile('ep07_ventana.mp3')} /></AbsoluteFill>;
};

// cover: phone held in one hand (origin = palm)
const PhoneCover = <g transform="translate(-17 -16) rotate(-8)"><rect x={-27} y={-48} width={54} height={94} rx={10} fill="#1d2536" /><rect x={-21} y={-40} width={42} height={78} rx={4} fill="#ffe3a3" /><rect x={-15} y={-30} width={24} height={11} rx={5} fill="#fff" /><rect x={-8} y={-13} width={24} height={11} rx={5} fill="#8a5fb0" /></g>;
export const VentanaPortada: React.FC = () => { loadFont(); return (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffffff 0%, #e4f0fb 55%, #c9e0f5 100%)', fontFamily: FONT}}>
    <div style={{position: 'absolute', top: 70, width: '100%', display: 'flex', justifyContent: 'center'}}><Img src={staticFile('logo_hd.png')} style={{width: 200}} /></div>
    <div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', lineHeight: 1.05}}><div style={{fontSize: 94, fontWeight: 900, color: NAVY}}>¿Te angustia</div><div style={{fontSize: 84, fontWeight: 900, color: SKY, fontStyle: 'italic', marginTop: 10}}>que tarden en<br />contestarte?</div></div>
    <svg width={1080} height={1920} style={{position: 'absolute'}}><ellipse cx={540} cy={1530} rx={420} ry={56} fill="#bcd4ea" /></svg>
    <Person x={540} y={1530} scale={1.36} look={VALE} op={1} pose={{...PAPER, sh: [7, 30], el: [-6, -112], brow: 0.85, mouth: -0.3, headDrop: 6, headTilt: 5}} lookX={3} holdR={PhoneCover} />
    <div style={{position: 'absolute', bottom: 170, width: '100%', display: 'flex', justifyContent: 'center'}}><div style={{padding: '18px 44px', borderRadius: 50, background: NAVY, color: '#fff', fontSize: 46, fontWeight: 800}}>Abandono</div></div>
  </AbsoluteFill>); };
