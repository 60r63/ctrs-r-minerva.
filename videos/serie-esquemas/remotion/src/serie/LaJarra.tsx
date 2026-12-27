import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Person, Pose, NEUTRAL, mix, Look} from '../Person';
import {ramp, pop, io, FONT, Captions, Hook, EndCard, buildCaptions, loadFont, Vignette} from './common';
import {Say, mixc} from './LaCaja';
import {rnd, Thought, Tears, Steam} from './CasaFria';
import TIMES from './ep08b_words.json';
import MAP from './ep08_map.json';

// scenes are written on the first take's clock; MAP carries [scene time, time in the current take]
const JARRA_END = 72.7;
const toScene = (x: number) => interpolate(x, MAP.map((m) => m[1]), MAP.map((m) => m[0]));
export const JARRA_DUR = interpolate(JARRA_END, MAP.map((m) => m[0]), MAP.map((m) => m[1])) + 4.0;
const WORDS = buildCaptions(['Lucía siente', 'el dolor de todos,', 'menos el suyo.', 'De niña,', 'veía a su mamá', 'siempre cansada y triste,', 'y sentía esa tristeza', 'como si fuera de ella.', 'Nadie se lo pidió,', 'pero empezó a cuidarla.', 'Le servía agua,', 'la hacía reír,', 'y sus propios problemas', 'se los callaba.', 'Así aprendió', 'a llenar el vaso de los demás,', 'y a dejar el suyo vacío.',
  'Hoy hace lo mismo con todos.', 'Su amiga la llama llorando,', 'y Lucía deja su comida,', 'su descanso', 'y sus planes.', 'Un día su hermano', 'le pide ayuda,', 'pero ella está muy cansada', 'y le dice que no puede.', 'Y siente culpa:', '«qué egoísta soy».', 'Y cuando ella', 'es la que está mal, dice:', '«no te preocupes,', 'estoy bien».', 'Pero por dentro piensa:', '«¿y a mí quién me cuida?».', 'Y le da coraje.', 'De tanto dar,', 'un día se quedó sin fuerzas.',
  '¿Te pasa como a Lucía?', 'En psicología se llama', 'esquema de autosacrificio:', 'te enfocas tanto', 'en cuidar a los demás', 'que dejas de lado', 'lo que tú necesitas,', 'porque te duele verlos sufrir', 'o porque sientes culpa', 'si piensas en ti.', 'Tu empatía', 'no es el problema.', 'Te falta incluirte en ella.', 'Puedes aprender a cuidar', 'sin olvidarte de ti,', 'y a dejar que', 'también te cuiden.', 'Tu vaso también importa.'], TIMES as number[][]);

const NAVY = '#124e86', SKY = '#2b8fd8', YEL = '#f9cf62', G = 1170, INKG = '#1f4a45', WATER = '#4db4ea';
const NINA: Look = {skin: '#d29a70', hair: '#33201a', shirt: '#eeb441', pants: '#d29a70', skirt: '#d9693f', style: 'pigtails', kid: true, shoes: '#f6efe6', tie: '#d9693f'};
const LUCIA: Look = {skin: '#d29a70', hair: '#33201a', shirt: '#eeb441', pants: '#3f5570', style: 'long', fem: true};
const MAMA: Look = {skin: '#cc9469', hair: '#4b3a36', shirt: '#7f9cb0', pants: '#4b5568', style: 'bob', fem: true};
const CARO: Look = {skin: '#ecbd98', hair: '#8a4a2a', shirt: '#c65f7c', pants: '#46506e', style: 'bun', fem: true, tie: '#7fc4b4'};
const BETO: Look = {skin: '#bd8659', hair: '#2a1d1a', shirt: '#4f8f6f', pants: '#3a4358', style: 'tousled', masc: true};

const CALM: Pose = {...NEUTRAL, brow: 0.25, mouth: 0.2};
const HAPPY: Pose = {...NEUTRAL, brow: 0.05, mouth: 0.8};
const SAD: Pose = {...NEUTRAL, brow: 0.95, mouth: -0.55, headDrop: 6};
const TIRED: Pose = {...NEUTRAL, brow: 0.8, mouth: -0.45, headDrop: 9, headTilt: 5, eyes: 0.6};
const JUG: Pose = {...CALM, sh: [7, 24], el: [-6, 52]};                 // jug held out to her side
const OFFER: Pose = {...HAPPY, sh: [7, 26], el: [-6, 44]};
const CUPD: Pose = {...NEUTRAL, sh: [7, 20], el: [-6, -104]};            // glass held at the chest
const CHEST: Pose = {...NEUTRAL, sh: [7, 24], el: [-6, -112]};
const PHONE: Pose = {...NEUTRAL, sh: [27, 27], el: [-62, -62]};

// blown-glass pitcher with a blue rim. origin = handle, spout to the right; the water stays level while it tilts
const Jug: React.FC<{id: string; r?: number; level: number; glow?: number}> = ({id, r = 0, level, glow = 0}) => { const body = 'M22 -50 L84 -50 L98 -58 Q92 -34 88 -26 Q108 4 100 34 Q94 56 80 60 H34 Q18 54 14 32 Q8 4 26 -26 Z'; return <g transform={`rotate(${r})`}>
  <defs><clipPath id={`j${id}`}><path d={body} /></clipPath></defs>
  {glow > 0 && <><radialGradient id={`jg${id}`}><stop offset="20%" stopColor="#fff3c0" stopOpacity={0.9} /><stop offset="100%" stopColor="#fff3c0" stopOpacity={0} /></radialGradient><circle cx={57} cy={4} r={135} fill={`url(#jg${id})`} opacity={glow * 0.8} /></>}
  <path d="M26 -34 Q-6 -32 0 0 Q4 28 20 26" stroke="#2f7fb8" strokeWidth={11} fill="none" strokeLinecap="round" />
  <path d={body} fill="#dff1f7" opacity={0.85} /><g clipPath={`url(#j${id})`}><g transform={`translate(57 4) rotate(${-r})`}>{level > 0.01 && <rect x={-130} y={56 - level * 92} width={260} height={220} fill={WATER} opacity={0.92} />}{level > 0.01 && <rect x={-130} y={56 - level * 92} width={260} height={6} fill="#c8ecfb" />}</g></g>
  <path d={body} fill="none" stroke="#8fc3da" strokeWidth={4} strokeLinejoin="round" /><path d="M22 -50 L84 -50 L98 -58" stroke="#2f7fb8" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M28 -6 Q24 14 30 32" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} /></g>; };
// origin = centre of the base
const Glass: React.FC<{x?: number; y?: number; s?: number; fill: number; glow?: number; id: string}> = ({x = 0, y = 0, s = 1, fill, glow = 0, id}) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  {glow > 0 && <><radialGradient id={`gg${id}`}><stop offset="15%" stopColor="#ffeb9c" stopOpacity={1} /><stop offset="100%" stopColor="#ffeb9c" stopOpacity={0} /></radialGradient><circle cy={-42} r={120} fill={`url(#gg${id})`} opacity={Math.min(1, glow * 1.1)} /></>}
  <clipPath id={`g${id}`}><path d="M-29 -86 L29 -86 L22 0 Q0 5 -22 0 Z" /></clipPath><path d="M-29 -86 L29 -86 L22 0 Q0 5 -22 0 Z" fill="#eef8fb" opacity={0.78} />
  <g clipPath={`url(#g${id})`}>{fill > 0.01 && <g><rect x={-40} y={-4 - fill * 66} width={80} height={90} fill={WATER} /><rect x={-40} y={-4 - fill * 66} width={80} height={5} fill="#c8ecfb" /></g>}</g>
  <path d="M-29 -86 L-22 0 Q0 5 22 0 L29 -86" fill="none" stroke="#8fc3da" strokeWidth={4} strokeLinejoin="round" /><path d="M-30 -86 H30" stroke="#2f7fb8" strokeWidth={6} strokeLinecap="round" /><path d="M-17 -68 L-13 -20" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} /></g>;
const HandGlass: React.FC<{fill: number; id: string; glow?: number}> = (p) => <Glass {...p} y={44} s={0.85} />;
// glass at the chest: the hand wraps it from the front
const ChestGlass: React.FC<{fill: number; id: string; glow?: number}> = (p) => <Glass {...p} x={157} y={372} s={0.95} />;
// sorrow as a small grey cloud
const Cloud: React.FC<{x: number; y: number; s?: number; op?: number; t: number; dark?: number; rain?: number; warm?: number}> = ({x, y, s = 1, op = 1, t, dark = 0, rain = 1, warm = 0}) => op <= 0.01 ? null : <svg width={1080} height={1920} style={{position: 'absolute', opacity: op}}><g transform={`translate(${x} ${y + Math.sin(t * 2.4 + x) * 5}) scale(${s})`}>
  {rain > 0 && [-24, 0, 24].map((d, i) => { const c = (t * 1.3 + i * 0.37) % 1; return <path key={i} d={`M${d} ${24 + c * 26} l-3 12`} stroke="#7fb4dc" strokeWidth={5} strokeLinecap="round" opacity={(1 - c) * rain} />; })}
  <path d="M-46 22 Q-68 20 -64 -2 Q-60 -20 -40 -18 Q-32 -44 -4 -40 Q18 -46 28 -24 Q56 -28 60 -2 Q62 22 40 22 Z" fill={warm > 0 ? mixc(warm, '#8d97a8', '#fffaf0') : mixc(dark, '#98a2b3', '#4f5668')} /><path d="M-38 -4 Q-30 -20 -14 -14 M6 -26 Q22 -24 24 -10" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.4} /></g></svg>;
const S: React.FC<{children: React.ReactNode; op?: number}> = ({children, op = 1}) => <svg width={1080} height={1920} style={{position: 'absolute', opacity: op}}>{children}</svg>;
// where the right hand / the spout ends up on screen
const hand = (x: number, y: number, s: number, p: Pose) => { const r = Math.PI / 180, a = p.sh[1] * r, b = (p.sh[1] + p.el[1]) * r; return [x + (64 + 88 * Math.sin(a) + 85 * Math.sin(b)) * s, y + (-362 + 88 * Math.cos(a) + 85 * Math.cos(b)) * s]; };
const spout = (x: number, y: number, s: number, p: Pose, r: number) => { const [hx, hy] = hand(x, y, s, p), c = Math.cos(r * Math.PI / 180), n = Math.sin(r * Math.PI / 180); return [hx + (96 * c + 56 * n) * s, hy + (96 * n - 56 * c) * s]; };
const Stream: React.FC<{x: number; y: number; y2: number; k: number; t: number}> = ({x, y, y2, k, t}) => k <= 0.01 ? null : <g opacity={k}><path d={`M${x - 3} ${y} Q${x + 7} ${y + 12} ${x + 7} ${y + 34} V${y2}`} stroke={WATER} strokeWidth={12} fill="none" strokeLinecap="round" /><path d={`M${x + 5} ${y + 30} V${y2}`} stroke="#d5f1fc" strokeWidth={3} strokeDasharray="22 16" strokeDashoffset={-t * 260} /></g>;

const Pot: React.FC<{x: number; y: number; s?: number; kind: 0 | 1 | 2; t: number; n: number}> = ({x, y, s = 1, kind, t, n}) => { const c = (a: string, b: string) => mixc(n, a, b), w = Math.sin(t * 1.3 + x) * 1.6; return <g transform={`translate(${x} ${y}) scale(${s})`}>
  <g transform={`rotate(${w} 0 -90)`}>{kind === 0 ? <g fill={c('#4f9a63', '#28504a')}><ellipse cx={0} cy={-150} rx={36} ry={62} /><ellipse cx={-42} cy={-214} rx={27} ry={42} transform="rotate(-24 -42 -214)" /><ellipse cx={40} cy={-222} rx={27} ry={44} transform="rotate(22 40 -222)" /><circle cx={-58} cy={-256} r={9} fill={c('#e5527a', '#7a3a5c')} /><circle cx={56} cy={-266} r={9} fill={c('#e5527a', '#7a3a5c')} />{[[-10, -170], [12, -140], [-8, -120], [-44, -220], [42, -226]].map(([a, b], i) => <path key={i} d={`M${a - 5} ${b} h10 M${a} ${b - 5} v10`} stroke="#dff0c8" strokeWidth={2.5} opacity={0.7} />)}</g>
    : kind === 1 ? <g stroke={c('#3f8a58', '#23473f')} strokeWidth={15} fill="none" strokeLinecap="round">{[-62, -38, -14, 12, 36, 60].map((a, i) => <path key={i} d={`M0 -88 Q${a * 0.5} -190 ${a * 1.5} ${-190 - (3 - Math.abs(i - 2.5)) * 22}`} />)}</g>
    : <g>{[[-34, -140], [0, -168], [34, -142], [-14, -122], [18, -116]].map(([a, b], i) => <g key={i}><path d={`M0 -84 L${a} ${b}`} stroke={c('#4f9a63', '#28504a')} strokeWidth={7} />{[0, 72, 144, 216, 288].map((q) => <ellipse key={q} cx={a} cy={b - 13} rx={9} ry={13} transform={`rotate(${q} ${a} ${b})`} fill={c(['#e5527a', '#f3a03c', '#f6efe6'][i % 3], '#6d4766')} />)}<circle cx={a} cy={b} r={7} fill={c('#f9cf62', '#9a8a5a')} /></g>)}</g>}</g>
  <path d="M-52 -92 H52 L38 0 H-38 Z" fill={c('#c96a43', '#4f3444')} /><rect x={-58} y={-104} width={116} height={22} rx={7} fill={c('#dd8157', '#5f4050')} /><path d="M-45 -52 l15 -12 15 12 15 -12 15 12 15 -12 15 12" stroke={c('#fbe3c0', '#7d5c68')} strokeWidth={5} fill="none" /></g>; };
// the patio: green wall, terracotta base, arch to the kitchen, flower pots, talavera skirting
const Patio: React.FC<{t: number; night?: number; pots?: boolean; arch?: boolean; warm?: number}> = ({t, night = 0, pots = true, arch = true, warm = 0}) => { const c = (a: string, b: string) => mixc(night, a, b); return <AbsoluteFill style={{background: `linear-gradient(${c(mixc(warm, '#a9d3bd', '#f7d79a'), '#24344a')}, ${c(mixc(warm, '#d8ebd2', '#fdeecb'), '#3e5a68')} 62%)`}}><S>
  {new Array(16).fill(0).map((_, i) => <path key={i} d={`M${rnd(i) * 1000} ${rnd(i, 2) * 900} q30 -8 ${50 + rnd(i, 3) * 40} 0`} stroke={c('#ffffff', '#4e6a7c')} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.28} />)}
  {arch && <g><path d="M742 1170 V690 Q742 540 880 540 Q1018 540 1018 690 V1170 Z" fill={c('#d9794f', '#5b3f52')} /><path d="M772 1170 V696 Q772 572 880 572 Q988 572 988 696 V1170 Z" fill={c('#7a4a3a', '#1d2436')} /><path d="M772 1000 H988" stroke={c('#8d5946', '#2a3247')} strokeWidth={6} /><circle cx={880} cy={690} r={62} fill={c('#ffdf9a', '#ffd98a')} opacity={0.25 + night * 0.35} /><path d="M880 572 V650 M858 650 h44 l12 32 h-68 Z" stroke={c('#4a2c22', '#0f1522')} strokeWidth={5} fill={c('#f9cf62', '#f9cf62')} /></g>}
  <rect y={G - 86} width={1080} height={86} fill={c('#d9794f', '#4a3548')} opacity={arch ? 0 : 1} />{arch && <g><rect y={G - 86} width={742} height={86} fill={c('#d9794f', '#4a3548')} /><rect x={1018} y={G - 86} width={62} height={86} fill={c('#d9794f', '#4a3548')} /></g>}
  {new Array(18).fill(0).map((_, i) => { const x = 30 + i * 60; return arch && x > 730 && x < 1030 ? null : <g key={i} transform={`translate(${x} ${G - 98})`}><rect x={-29} y={-14} width={58} height={28} fill={c('#f8f1e2', '#6a7488')} /><path d="M0 -10 L12 0 L0 10 L-12 0 Z" fill={c(i % 2 ? '#2f7fb8' : '#e2a13a', '#3c5474')} /></g>; })}
  <rect y={G} width={1080} height={750} fill={c('#c98058', '#2a2438')} />{[62, 150, 268, 420].map((y, i) => <path key={y} d={`M0 ${G + y} H1080`} stroke={c('#b56d48', '#1f1a2c')} strokeWidth={5} />)}{[-3, -2, -1, 0, 1, 2, 3].map((k) => <path key={k} d={`M${540 + k * 150} ${G} L${540 + k * 330} 1920`} stroke={c('#b56d48', '#1f1a2c')} strokeWidth={5} />)}
  {pots && <g><Pot x={88} y={G + 6} s={1.05} kind={0} t={t} n={night} /><Pot x={690} y={G + 2} s={0.72} kind={2} t={t} n={night} /></g>}
  <g><path d="M-20 60 Q280 170 560 92 Q820 30 1100 120" stroke={c('#8a5a3c', '#1b2333')} strokeWidth={4} fill="none" />{[70, 210, 350, 490, 630, 770, 910, 1040].map((x, i) => { const y = [96, 117, 121, 107, 78, 61, 66, 96][i]; return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 1.6 + i) * 3})`}><path d="M-46 0 H46 V56 l-11 12 -12 -12 -12 12 -11 -12 -11 12 -12 -12 -12 12 -11 -12 Z" fill={c(['#e5527a', '#f3a03c', '#2f9c8f', '#f9cf62'][i % 4], ['#6b3a5e', '#6f5448', '#2b5560', '#6f6a52'][i % 4])} /><circle cy={28} r={9} fill={c('#d2e8d4', '#2c4156')} /><path d="M-28 18 v20 M28 18 v20" stroke={c('#d2e8d4', '#2c4156')} strokeWidth={6} strokeLinecap="round" /></g>; })}</g>
</S></AbsoluteFill>; };
// table with an embroidered cloth, seen from the front
const Table: React.FC<{x: number; w: number; y?: number; night?: number}> = ({x, w, y = 960, night = 0}) => { const c = (a: string, b: string) => mixc(night, a, b); return <g><rect x={x} y={y} width={w} height={26} rx={11} fill={c('#fffaf0', '#8f96ad')} /><path d={`M${x + 16} ${y + 24} H${x + w - 16} V${G + 62} Q${x + w / 2} ${G + 74} ${x + 16} ${G + 62} Z`} fill={c('#fbf1df', '#7d849c')} /><path d={`M${x + 16} ${G + 24} H${x + w - 16}`} stroke={c('#d9693f', '#5f4a60')} strokeWidth={9} />{new Array(Math.floor((w - 60) / 84)).fill(0).map((_, i) => <g key={i} transform={`translate(${x + 62 + i * 84} ${G - 32})`}>{[0, 72, 144, 216, 288].map((q) => <ellipse key={q} cy={-12} rx={7} ry={12} transform={`rotate(${q})`} fill={c(['#e5527a', '#2f7fb8', '#f3a03c'][i % 3], '#5d6480')} />)}<circle r={6} fill={c('#f9cf62', '#8f8a6a')} /><path d="M24 4 q10 -12 20 0 q-10 10 -20 0" fill={c('#4f9a63', '#4d6470')} /></g>)}</g>; };
const Soup: React.FC<{x: number; y: number}> = ({x, y}) => <g transform={`translate(${x} ${y})`}><path d="M-62 -34 H62 Q56 4 22 6 H-22 Q-56 4 -62 -34 Z" fill="#3b7fb0" /><ellipse cy={-34} rx={62} ry={13} fill="#f8f1e2" /><ellipse cy={-34} rx={51} ry={9} fill="#e0713c" /><circle cx={-16} cy={-36} r={6} fill="#f9cf62" /><circle cx={14} cy={-33} r={6} fill="#6fae5a" /><path d="M-40 -14 l12 -8 12 8 12 -8 12 8 12 -8 12 8" stroke="#f8f1e2" strokeWidth={4} fill="none" /></g>;
const PhoneInHands = <g transform="translate(150 378)"><rect x={-20} y={-36} width={40} height={68} rx={8} fill="#1d2536" /><rect x={-15} y={-30} width={30} height={54} rx={3} fill="#cdeaf7" /></g>;
const Heart: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 60}) => k <= 0.01 ? null : <div style={{position: 'absolute', left: x - s / 2, top: y, fontSize: s, fontFamily: 'Noto Color Emoji', transform: `scale(${k})`}}>💛</div>;

export const LaJarra: React.FC = () => {
  loadFont();
  const rf = useCurrentFrame(); const {fps} = useVideoConfig(); const rt = rf / fps, t = toScene(rt), f = t * fps;
  const blink = (() => { const m = (t + 0.7) % 3.3; return m < 0.13 ? Math.sin((m / 0.13) * Math.PI) : 0; })();
  const base = {blink, breath: Math.sin(t * 2.2), op: 1}, kid = {...base, headScale: 1.5, look: NINA}, lu = {...base, look: LUCIA};
  const lin = (x: number) => x, fade = (a: number) => ramp(t, a, a + 0.22), P = (a: number, c?: any) => pop(f, a, fps, c);
  const bouncy = {damping: 11, stiffness: 170, mass: 0.7};
  let scene: React.ReactNode;

  if (t < 3.7) {
    // everyone's clouds drift to her; her own, the biggest, hangs behind her unseen
    const go = ramp(t, 0.9, 2.1, io), own = ramp(t, 2.35, 2.9);
    scene = <AbsoluteFill><AbsoluteFill style={{transform: `scale(${1 + ramp(t, 0, 3.7, lin) * 0.05})`, transformOrigin: '540px 900px'}}><Patio t={t} arch={false} pots={false} night={0.12 + own * 0.35} />
      <Cloud x={540} y={640} s={0.6 + own * 2.9} op={own} t={t} dark={1} rain={0} />
      <Person {...base} x={205} y={G - 6} scale={1.02} look={CARO} pose={mix({...SAD}, {...CALM, mouth: 0.5}, go)} lookX={4} /><Person {...base} x={875} y={G - 6} scale={1.04} look={BETO} pose={mix({...SAD}, {...CALM, mouth: 0.5}, go)} lookX={-4} />
      <Person {...lu} x={540} y={G} scale={1.16} pose={{...CHEST, brow: 0.6 + go * 0.3, mouth: 0.15 - go * 0.45, headTilt: -3 + go * 4}} lookX={Math.sin(t * 2) * 5} />
      <Cloud x={205 + go * 290} y={870 - Math.sin(go * Math.PI) * 60} s={0.95} op={1} t={t} /><Cloud x={875 - go * 290} y={870 - Math.sin(go * Math.PI) * 60} s={0.95} op={1} t={t} /></AbsoluteFill>
      <Hook f={f} fps={fps} plain={['¿Cuidas a todos']} hot={['menos a ti?']} hide={0} top={230} /></AbsoluteFill>;
  } else if (t < 10.55) {
    // she feels her mother's sadness as her own
    const see = ramp(t, 5.0, 5.5), pass = ramp(t, 7.9, 9.0, io), z = ramp(t, 7.5, 9.2, io);
    scene = <AbsoluteFill style={{opacity: fade(3.7)}}><AbsoluteFill style={{transform: `scale(${1 + z * 0.22})`, transformOrigin: '400px 960px'}}><Patio t={t} night={0.3 + ramp(t, 6.6, 7.4) * 0.15} />
      <Person {...base} x={690} y={G + 30} scale={1.12} look={MAMA} pose={{...TIRED, sh: [26, 26], el: [-62, -62]}} />
      <S><Table x={470} w={480} night={0.3} /><Glass id="m0" x={860} y={966} s={0.95} fill={0} /></S>
      <Cloud x={690} y={700 + 160} s={1.05} op={see} t={t} />
      <Person {...kid} x={290} y={G} scale={0.88} pose={mix(mix({...CALM, mouth: 0.4}, {...CALM, brow: 0.7, mouth: -0.15}, see), {...SAD, ...{sh: [7, 24], el: [-6, -112]}, headDrop: 2}, pass)} lookX={6} />
      <Cloud x={690 - pass * 400} y={860 + pass * 50 - Math.sin(pass * Math.PI) * 90} s={1.05 - pass * 0.2} op={pass > 0.01 ? 1 : 0} t={t} /></AbsoluteFill><Vignette k={0.3} /></AbsoluteFill>;
  } else if (t < 14.6) {
    // nobody asks: she takes the jug and pours
    const w = ramp(t, 11.4, 12.9, io), st = Math.sin(t * Math.PI * 4) * 11 * Math.sin(w * Math.PI), pr = ramp(t, 13.35, 13.65) * (1 - ramp(t, 14.4, 14.6)), fl = ramp(t, 13.7, 14.45, lin), x = 200 + w * 130, y = G - Math.abs(st) * 0.5, p = {...JUG, sh: [7, 50 + pr * 8] as [number, number], el: [-6, 62] as [number, number], mouth: 0.35 + pr * 0.35, leg: [st, -st] as [number, number]}, r = pr * 58, [sx, sy] = spout(x, y, 0.9, p, r);
    scene = <AbsoluteFill style={{opacity: fade(10.55)}}><Patio t={t} night={0.25 - fl * 0.12} />
      <Person {...base} x={760} y={G + 30} scale={1.12} look={MAMA} pose={mix({...TIRED, sh: [26, 26], el: [-62, -62]}, {...CALM, sh: [26, 26], el: [-62, -62], brow: 0.5, headTilt: -3}, ramp(t, 13.4, 13.9))} lookX={-4} />
      <S><Table x={530} w={480} night={0.15} /></S><Cloud x={760} y={860} s={1.05 - fl * 0.3} op={1 - fl * 0.55} t={t} />
      <S><Stream x={sx} y={sy} y2={952 - fl * 40} k={fl > 0 && fl < 1 ? 1 : 0} t={t} /><Glass id="m1" x={616} y={966} s={0.95} fill={fl * 0.9} /></S>
      <Person {...kid} x={x} y={y} scale={0.9} pose={p} lookX={6} holdR={<Jug id="a" r={r} level={0.92 - fl * 0.18} glow={0.5} />} /></AbsoluteFill>;
  } else if (t < 15.8) {
    const j = Math.abs(Math.sin((t - 14.6) * 7)) * 34;
    scene = <AbsoluteFill><Patio t={t} night={0.05} /><Person {...base} x={760} y={G + 30} scale={1.12} look={MAMA} pose={{...HAPPY, mouth: 0.95, eyes: 0.05, sh: [26, 26], el: [-62, -62], headTilt: Math.sin(t * 14) * 3}} /><S><Table x={530} w={480} /><Glass id="m2" x={616} y={966} s={0.95} fill={0.9} /></S>
      <Person {...kid} x={300} y={G - j} scale={0.9} pose={{...HAPPY, mouth: 1, sh: [100, 100], el: [58, 58], open: [true, true], headTilt: Math.sin(t * 10) * 9}} lookX={4} /><Say x={790} y={515} k={P(14.85)} text="¡Ja, ja, ja!" side={-1} size={50} /></AbsoluteFill>;
  } else if (t < 18.3) {
    // her own troubles go inside, unspoken
    const go = ramp(t, 17.1, 17.7, io), z = ramp(t, 15.8, 18.3, lin);
    scene = <AbsoluteFill style={{opacity: fade(15.8)}}><AbsoluteFill style={{background: 'radial-gradient(circle at 50% 48%, #5d8a8c, #1f3345 82%)'}} />
      <Person {...kid} x={540} y={G + 200} scale={1.32 + z * 0.05} headScale={1.42} pose={mix({...SAD, headDrop: 4, mouth: -0.4}, {...CHEST, brow: 0.85, mouth: 0.35}, ramp(t, 17.3, 17.8))} lookX={0} />
      <Cloud x={540} y={985} s={0.3 + go * 1.1} op={go} t={t} dark={0.7} />
      {[{x: 275, y: 400, s: 'Me fue mal\nen la escuela', a: 15.95, d: 1}, {x: 810, y: 520, s: 'Tengo\nmiedo', a: 16.35, d: -1}].map((q, i) => { const k = P(q.a) * (1 - go * 0.92); return go < 0.99 && <div key={i} style={{position: 'absolute', left: q.x + (540 - q.x) * go, top: q.y + (985 - q.y) * go, transform: `translate(-50%,-50%) scale(${k})`, background: '#fff', color: NAVY, fontFamily: FONT, fontWeight: 800, fontSize: 48, lineHeight: 1.15, textAlign: 'center', whiteSpace: 'pre', padding: '24px 36px', borderRadius: 40, opacity: 1 - Math.max(0, go - 0.7) * 3, boxShadow: '0 10px 24px rgba(5,15,35,0.28)'}}>{q.s}</div>; })}</AbsoluteFill>;
  } else if (t < 24.95) {
    // the row of glasses: all full but hers. she grows up behind the same table
    const gr = ramp(t, 22.7, 23.3, io), X = [440, 600, 760], at = [19.2, 19.75, 20.3];
    const px = 115 + ramp(t, 19.6, 19.78, io) * 160 + ramp(t, 20.15, 20.33, io) * 160, s = 0.98, pr = t < 20.8 ? ramp(t, 18.85, 19.15) * (1 - ramp(t, 20.75, 21.0)) : 0, r = pr * 58, p = {...JUG, sh: [7, 50] as [number, number], el: [-6, 62] as [number, number], mouth: 0.4 - ramp(t, 21.1, 21.7) * 0.6, brow: 0.35 + ramp(t, 21.1, 21.7) * 0.4};
    const [sx0, sy0] = spout(0, G + 20, s, {...p, sh: [7, 50]}, 58), F = at.map((a) => ramp(t, a, a + 0.38, lin)), pour = F.findIndex((v) => v > 0 && v < 1), lx = px + (X[0] - 115 - sx0 - 7) , left = 930, hl = ramp(t, 21.35, 21.8), lv = 0.8 - (F[0] + F[1] + F[2]) * 0.18;
    const people = ramp(t, 23.1, 23.6);
    scene = <AbsoluteFill style={{opacity: fade(18.3)}}><Patio t={t} arch={false} pots={false} night={0.08 + hl * 0.22 * (1 - gr)} />
      {people > 0 && <><Person {...base} x={175} y={G + 10} scale={1.08} op={people} look={MAMA} pose={{...HAPPY, mouth: 0.6}} lookX={4} /><Person {...base} x={905} y={G + 10} scale={1.1} op={people} look={BETO} pose={HAPPY} lookX={-4} /></>}
      {gr < 1 && <Person {...kid} x={lx} y={G + 20} scale={s} op={1 - gr} pose={p} lookX={t > 21.2 ? 7 : 4} holdR={<Jug id="b" r={r} level={lv} glow={0.4} />} />}
      {gr > 0 && <Person {...lu} x={470} y={G + 10} scale={1.12} op={gr} pose={{...JUG, sh: [7, 40], el: [-6, 60], mouth: 0.45, brow: 0.5}} lookX={Math.sin(t * 3) * 6} holdR={<Jug id="b2" r={0} level={0.3} glow={0.3} />} />}
      <S><Table x={60} w={960} y={985} />{X.map((x, i) => <Glass key={i} id={`r${i}`} x={x} y={993} s={1.15} fill={F[i] * 0.92} />)}<Glass id="r3" x={left} y={993} s={1.15} fill={0} glow={hl * (0.7 + 0.3 * Math.sin(t * 5))} />
        {pour >= 0 && <Stream x={lx + sx0} y={sy0} y2={970 - F[pour] * 50} k={1} t={t} />}</S>
      <div style={{position: 'absolute', left: left - 110, top: 1016, width: 220, textAlign: 'center', transform: `scale(${P(21.4)})`}}><span style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#fff', background: '#d9693f', borderRadius: 24, padding: '6px 20px'}}>Lucía</span></div></AbsoluteFill>;
  } else if (t < 30.25) {
    // the call: food, rest and plans are left behind
    const call = P(25.2), up = ramp(t, 26.9, 27.5), C = [{e: '🍲', n: 'Comida', a: 27.5}, {e: '🛏️', n: 'Descanso', a: 28.3}, {e: '📅', n: 'Planes', a: 29.4}];
    scene = <AbsoluteFill style={{opacity: fade(24.95)}}><Patio t={t} arch={false} pots={false} night={0.18} />
      <Person {...lu} x={300} y={G + 20} scale={1.14} pose={{...PHONE, brow: 0.5 + up * 0.45, mouth: 0.05 - up * 0.45, headTilt: 3, headDrop: 5}} lookX={5} holdFront={PhoneInHands} />
      <S><Table x={70} w={470} y={1010} /><Soup x={200} y={1012} /></S><Steam x={200} y={965} t={t} op={1 - ramp(t, 27.4, 28.4)} />
      <div style={{position: 'absolute', left: 560, top: 260, width: 440, height: 440, borderRadius: 440, overflow: 'hidden', border: '14px solid #fff', boxSizing: 'border-box', background: 'linear-gradient(#9fb4d6, #63749c)', transform: `scale(${call}) rotate(${t < 26 ? Math.sin(t * 40) * 1.6 : 0}deg)`, boxShadow: '0 14px 34px rgba(10,30,40,0.35)'}}><div style={{position: 'absolute', left: -574, top: -274, width: 1080, height: 1920}}><Person {...base} x={780} y={1110} scale={1.35} look={CARO} pose={{...SAD, headDrop: 5, headTilt: Math.sin(t * 6) * 2}} /><Tears x={780} y={517} dx={32} t={t} k={1} sz={1.4} /></div></div>
      <div style={{position: 'absolute', left: 560, top: 712, width: 440, textAlign: 'center', transform: `scale(${call})`}}><span style={{background: '#2fa06f', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 40, padding: '10px 30px', borderRadius: 40}}>📞 Caro</span></div>
      <Cloud x={780 - up * 480} y={640 + up * 210 - Math.sin(up * Math.PI) * 60} s={0.95} op={ramp(t, 26.6, 26.9)} t={t} />
      {C.map((q, i) => { const k = P(26.95 + i * 0.12), off = ramp(t, q.a, q.a + 0.35); return <div key={i} style={{position: 'absolute', left: 560 + i * 152, top: 850, width: 138, height: 180, borderRadius: 26, background: '#fffaf0', transform: `translateY(${off * 34}px) rotate(${off * [-7, 5, 8][i]}deg) scale(${k * (1 - off * 0.1)})`, opacity: Math.min(1, k) * (1 - off * 0.45), filter: `grayscale(${off})`, textAlign: 'center', fontFamily: FONT, boxShadow: '0 8px 20px rgba(10,30,40,0.25)'}}><div style={{fontSize: 74, fontFamily: 'Noto Color Emoji', marginTop: 14, lineHeight: 1.2}}>{q.e}</div><div style={{fontSize: 25, fontWeight: 800, color: INKG, marginTop: 8}}>{q.n}</div>{off > 0 && <svg width={138} height={180} style={{position: 'absolute', left: 0, top: 0}}><path d="M22 150 L116 30" stroke="#d9503f" strokeWidth={10} strokeLinecap="round" strokeDasharray={160} strokeDashoffset={160 * (1 - off)} /></svg>}</div>; })}</AbsoluteFill>;
  } else if (t < 34.15) {
    // she is worn out, tells her brother she can't, and guilt sits on her
    const g = ramp(t, 31.6, 32.4, io);
    scene = <AbsoluteFill style={{opacity: fade(30.25)}}><Patio t={t} night={0.05 + g * 0.5} arch={false} pots={false} /><S><Pot x={150} y={G + 6} s={1.15} kind={0} t={t} n={0.05 + g * 0.5} /><Pot x={920} y={G + 6} s={1.05} kind={1} t={t} n={0.05 + g * 0.5} /><path d="M360 700 Q360 640 430 640 H650 Q720 640 720 700 V1080 H360 Z" fill={mixc(g, '#3f8f86', '#2c5a62')} /><rect x={320} y={900} width={76} height={210} rx={34} fill={mixc(g, '#357d75', '#264e56')} /><rect x={684} y={900} width={76} height={210} rx={34} fill={mixc(g, '#357d75', '#264e56')} /><rect x={372} y={985} width={336} height={110} rx={26} fill={mixc(g, '#4da79c', '#33666e')} /><path d="M362 1108 v56 M718 1108 v56" stroke="#5f3b2a" strokeWidth={20} strokeLinecap="round" /></S>
      <Person {...lu} x={540} y={G + 44} scale={1.12} sit={1} pose={mix({...PHONE, brow: 0.7, mouth: -0.2, eyes: 0.6, headDrop: 8, headTilt: 5}, {...PHONE, brow: 1, mouth: -0.55, headDrop: 11, headTilt: -3, eyes: 0.85}, g)} lookX={0} holdFront={PhoneInHands} />
      {(() => { const R = (a: number) => pop(rf, a, fps), off = ramp(t, 31.5, 31.9), B = (bg: string, extra: React.CSSProperties): React.CSSProperties => ({position: 'absolute', background: bg, color: NAVY, fontWeight: 800, fontSize: 46, lineHeight: 1.2, padding: '22px 34px', borderRadius: 38, boxShadow: '0 10px 24px rgba(5,15,35,0.25)', ...extra}); return off < 1 && <div style={{position: 'absolute', inset: 0, fontFamily: FONT, opacity: 1 - off, transform: `translateY(${-off * 50}px)`}}>
        <div style={{position: 'absolute', left: 90, top: 215, width: 180, height: 180, borderRadius: 180, overflow: 'hidden', border: '9px solid #fff', boxSizing: 'border-box', background: 'linear-gradient(#cfe3d6, #7fae97)', transform: `scale(${R(30.5)})`}}><div style={{position: 'absolute', left: -459, top: -224, width: 1080, height: 1920}}><Person {...base} x={540} y={776} scale={1.0} look={BETO} pose={{...CALM, brow: 0.6, mouth: 0.1}} lookX={3} /></div></div>
        <div style={B('#fff', {left: 296, top: 250, borderBottomLeftRadius: 8, transform: `scale(${R(31.1)})`, transformOrigin: '0% 100%'})}>¿Me ayudas hoy?</div>
        <div style={B(YEL, {right: 90, top: 420, borderBottomRightRadius: 8, transform: `scale(${R(33.75)})`, transformOrigin: '100% 100%'})}>Hoy no puedo, estoy cansada</div></div>; })()}
      <Cloud x={540} y={250 + g * 235} s={1 + g * 1.9} op={g} t={t} dark={1} rain={0} />{g > 0 && <div style={{position: 'absolute', left: 0, top: 440 + (g - 1) * 235 + Math.sin(t * 2.4 + 540) * 5, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 66, color: '#fff', opacity: ramp(t, 31.95, 32.25)}}>CULPA</div>}
      <Thought x={540} y={270} k={P(32.75)} size={54}>Qué egoísta soy</Thought></AbsoluteFill>;
  } else if (t < 38.7) {
    // "I'm fine": the smile goes on, her cloud hides behind her
    const ask = ramp(t, 34.7, 35.0), ok = ramp(t, 36.6, 36.9), hide = ramp(t, 36.3, 36.8, io);
    scene = <AbsoluteFill style={{opacity: fade(34.15)}}><Patio t={t} night={0.2} pots={false} />
      <Cloud x={330 - hide * 175} y={820 - hide * 40} s={1.2 + hide * 0.75} op={hide > 0.02 ? 1 : 0} t={t} dark={0.8} />
      <Person {...base} x={770} y={G} scale={1.1} look={CARO} pose={mix({...CALM, brow: 0.6}, {...HAPPY, mouth: 0.45}, ramp(t, 38.1, 38.5))} lookX={-5} />
      <Person {...lu} x={330} y={G} scale={1.12} pose={mix({...SAD, sh: [7, 24], el: [-6, -112]}, {...CALM, brow: 0.9, mouth: 0.75, sh: [7, 34], el: [-6, 46], open: [false, true]}, ok)} lookX={ok * 5} />
      <Cloud x={330} y={830} s={1.2} op={hide > 0.02 ? 0 : 1} t={t} dark={0.8} />
      <Say x={775} y={475} k={P(34.75) * (1 - ramp(t, 36.45, 36.65))} text="¿Cómo estás?" side={-1} size={50} /><Say x={400} y={475} k={P(36.85)} text="No te preocupes, estoy bien" side={1} size={44} bg={YEL} />{ask < 0 && null}</AbsoluteFill>;
  } else if (t < 43.15) {
    // who takes care of me? ... and it makes her angry
    const an = ramp(t, 41.95, 42.35), z = ramp(t, 38.7, 43, lin), sh = an * (1 - ramp(t, 42.8, 43.1)) * Math.sin(t * 70) * 4;
    scene = <AbsoluteFill style={{opacity: fade(38.7), background: `radial-gradient(circle at 50% 48%, ${mixc(an, '#50788a', '#b65a48')}, ${mixc(an, '#18283b', '#3b1a2a')} 82%)`}}>
      <Cloud x={540} y={640} s={3.6 + an * 0.5} op={0.9} t={t} dark={1} rain={0} />{an > 0 && <S op={an * (Math.sin(t * 26) > -0.2 ? 1 : 0.25)}><path d="M250 730 l-44 78 h40 l-34 84 88 -112 h-44 l34 -50 Z M822 730 l-44 78 h40 l-34 84 88 -112 h-44 l34 -50 Z" fill={YEL} /></S>}
      <AbsoluteFill style={{transform: `translateX(${sh}px)`}}><Person {...lu} x={540} y={G + 320} scale={1.56 + z * 0.06} pose={mix({...NEUTRAL, brow: 0.95, mouth: -0.4, headTilt: 4, headDrop: 4}, {...NEUTRAL, brow: -0.8, mouth: -0.5, headDrop: 2, sh: [14, 14], el: [-16, -16]}, an)} lookX={an < 0.5 ? -4 : 0} /></AbsoluteFill>
      <Thought x={540} y={330} k={P(40.15) * (1 - ramp(t, 41.8, 42.0))} size={58}>¿Y a mí quién me cuida?</Thought></AbsoluteFill>;
  } else if (t < 46.35) {
    // one last drop
    const r = 74 + ramp(t, 43.6, 44.3) * 24, d = ramp(t, 44.75, 45.15, (x) => x * x), low = ramp(t, 45.0, 45.7), p = {...TIRED, sh: [7, 46] as [number, number], el: [-6, 66] as [number, number], eyes: 0.75 - low * 0.35, headDrop: 7 + low * 7, mouth: -0.4 - low * 0.2}, [sx, sy] = spout(420, G + 60, 1.12, p, r);
    scene = <AbsoluteFill style={{opacity: fade(43.15)}}><Patio t={t} arch={false} pots={false} night={0.55 + low * 0.15} /><Person {...lu} x={420} y={G + 60} scale={1.12} pose={p} lookX={4} holdR={<Jug id="e" r={r} level={0} />} />
      <S><Table x={60} w={960} y={1010} night={0.45} /><Glass id="e0" x={120} y={1018} s={1} fill={0.92} /><Glass id="e1" x={210} y={1022} s={1} fill={0.92} /><Glass id="e2" x={930} y={1018} s={1} fill={0.92} /><Glass id="e3" x={sx} y={1022} s={1.15} fill={d >= 1 ? 0.03 : 0} glow={0.35} />{t > 44.35 && d < 1 && <path transform={`translate(${sx} ${sy + 12 + d * (1005 - sy)}) scale(${ramp(t, 44.35, 44.7) * 1.3})`} d="M0 -14 Q11 2 0 10 Q-11 2 0 -14 Z" fill={WATER} />}</S><Vignette k={0.55} /></AbsoluteFill>;
  } else if (t < 47.85) {
    const z = ramp(t, 46.35, 47.85, lin);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #a9d3bd, #2d5f62 82%)', opacity: fade(46.35)}}><Person {...lu} x={540} y={G + 330} scale={1.6 + z * 0.08} pose={{...NEUTRAL, brow: 0.7, mouth: 0.05, headTilt: -4 + z * 6}} /></AbsoluteFill>;
  } else if (t < 51.2) {
    const a = P(49.35), k = P(49.95, bouncy);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #3f8580, #14303a 82%)', opacity: fade(47.85)}}><S>{[270, 450, 630].map((x, i) => <g key={i} transform={`translate(${x} 740) scale(${P(48.0 + i * 0.14)})`}><Glass id={`t${i}`} s={1.75} fill={ramp(t, 48.2 + i * 0.14, 48.8 + i * 0.14) * 0.92} /></g>)}<g transform={`translate(810 740) scale(${P(48.42)})`}><Glass id="t3" s={1.75} fill={0} glow={0.35 + 0.25 * Math.sin(t * 5)} /></g></S>
      <div style={{position: 'absolute', top: 840, width: '100%', textAlign: 'center', fontFamily: FONT}}><div style={{fontSize: 56, fontWeight: 700, color: '#cfe9df', opacity: Math.min(1, a)}}>esquema de</div><div style={{fontSize: 100, lineHeight: 1.15, fontWeight: 900, color: YEL, transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k)}}>AUTOSACRIFICIO</div></div></AbsoluteFill>;
  } else if (t < 55.75) {
    // she looks after them; what she needs falls behind
    const drop = ramp(t, 53.6, 55.0, io), X = [{x: 170, l: MAMA, a: 51.9}, {x: 745, l: CARO, a: 52.4}, {x: 945, l: BETO, a: 52.9}];
    scene = <AbsoluteFill style={{opacity: fade(51.2)}}><Patio t={t} arch={false} pots={false} night={0.05 + drop * 0.2} />
      <div style={{position: 'absolute', left: 290, top: 235 + drop * 330, width: 440, transform: `scale(${P(53.3) * (1 - drop * 0.35)}) rotate(${-2 - drop * 16}deg) translateX(${-drop * 330}px)`, opacity: 1 - ramp(t, 54.7, 55.5) * 0.85, background: '#fffaf0', borderRadius: 18, padding: '20px 30px', boxSizing: 'border-box', fontFamily: FONT, color: INKG, boxShadow: '0 12px 26px rgba(10,30,40,0.28)'}}><div style={{fontSize: 38, fontWeight: 900, color: '#d9693f'}}>Lo que necesito</div>{['Descansar', 'Que me escuchen', 'Pedir ayuda'].map((s) => <div key={s} style={{fontSize: 35, fontWeight: 700, marginTop: 6}}>○ {s}</div>)}</div>
      {X.map((q, i) => { const k = ramp(t, q.a, q.a + 0.35); return <React.Fragment key={i}><Person {...base} x={q.x} y={G - 8} scale={1.0} look={q.l} pose={{...mix({...SAD, sh: [7, 20], el: [-6, -104], headDrop: 3}, {...CUPD, brow: 0.05, mouth: 0.8}, k)}} lookX={q.x > 440 ? -4 : 4} holdFront={<ChestGlass id={`c${i}`} fill={k * 0.9} />} /><Heart x={q.x} y={455} k={P(q.a + 0.1)} /></React.Fragment>; })}
      <Person {...lu} x={400} y={G} scale={1.1} pose={{...JUG, sh: [7, 16], el: [-6, 34], brow: 0.5 + drop * 0.4, mouth: 0.5 - drop * 0.75}} lookX={5 - drop * 9} holdR={<Jug id="f" level={0.55 - ramp(t, 51.9, 53.3, lin) * 0.45} />} />
      </AbsoluteFill>;
  } else if (t < 57.5) {
    const k = ramp(t, 56.0, 56.9, io);
    scene = <AbsoluteFill style={{opacity: fade(55.75)}}><Patio t={t} arch={false} pots={false} night={0.42} /><Person {...base} x={760} y={G} scale={1.14} look={CARO} pose={{...SAD, sh: [7, 7], headTilt: 4}} lookX={-3} /><Tears x={760} y={G - 432 * 1.14 + 8} dx={27} t={t} k={1} />
      <Person {...lu} x={330} y={G} scale={1.14} pose={mix({...CALM, brow: 0.7, mouth: -0.1}, {...SAD, ...{sh: [7, 24], el: [-6, -112]}}, k)} lookX={5} />
      <S><path d="M740 850 Q540 700 350 850" stroke="#dfe8f2" strokeWidth={6} strokeDasharray="4 20" strokeLinecap="round" fill="none" opacity={0.7} strokeDashoffset={t * 60} /></S><Cloud x={760} y={860} s={1.1} op={1} t={t} /><Cloud x={760 - k * 430} y={860 - Math.sin(k * Math.PI) * 110} s={1.1} op={k > 0.01 ? 1 : 0} t={t} /></AbsoluteFill>;
  } else if (t < 59.95) {
    // reaches for her glass, pulls the hand back
    const re = ramp(t, 57.75, 58.25) * (1 - ramp(t, 58.55, 58.95)), g = ramp(t, 58.4, 58.9);
    scene = <AbsoluteFill style={{opacity: fade(57.5)}}><Patio t={t} arch={false} pots={false} night={0.25 + g * 0.2} /><Person {...lu} x={400} y={G + 50} scale={1.16} pose={mix(mix({...CALM, brow: 0.5}, {...CALM, brow: 0.6, sh: [7, 40], el: [-6, 26], open: [false, true]}, re), {...CHEST, brow: 1, mouth: -0.4, headDrop: 6, headTilt: -4}, g)} lookX={6 - g * 9} />
      <S><Table x={60} w={960} y={1010} night={0.2} /><Glass id="q" x={740} y={1020} s={1.35} fill={0.85} glow={0.3 + re * 0.5} /></S><Thought x={560} y={330} k={P(58.7)} size={52}>¿Y si alguien me necesita?</Thought></AbsoluteFill>;
  } else if (t < 64.2) {
    // the circle of care opens to let her in
    const c1 = ramp(t, 60.1, 60.9), inn = ramp(t, 62.6, 63.4, io), L = 390 - inn * 330;
    scene = <AbsoluteFill style={{opacity: fade(59.95)}}><Patio t={t} arch={false} pots={false} night={0.32 * (1 - inn)} warm={inn} />
      <S op={c1}><rect x={L} y={520} width={1030 - L} height={690} rx={180} fill="#fff1b8" opacity={0.42} /><rect x={L} y={520} width={1030 - L} height={690} rx={180} fill="none" stroke={YEL} strokeWidth={12} strokeDasharray="34 22" strokeDashoffset={-t * 40} /></S>
      {[{x: 520, l: MAMA}, {x: 705, l: CARO}, {x: 890, l: BETO}].map((q, i) => <Person key={i} {...base} x={q.x} y={G - 6} scale={0.98} look={q.l} pose={{...HAPPY, mouth: 0.55 + inn * 0.2}} lookX={-4 * inn} />)}
      <Person {...lu} x={215 + inn * 55} y={G} scale={1.1} pose={mix({...CALM, brow: 0.75, mouth: -0.15}, {...CHEST, brow: 0.1, mouth: 0.75, headTilt: 4}, inn)} lookX={5} glow={inn * 0.5} />
      <Heart x={705} y={420} k={P(60.3)} s={70} /><Heart x={270} y={400} k={P(63.1, bouncy)} s={84} /></AbsoluteFill>;
  } else if (t < 67.05) {
    // a glass for her friend, and one for herself
    const f1 = ramp(t, 64.75, 65.35, lin), f2 = ramp(t, 66.05, 66.75, lin), mv = ramp(t, 65.45, 65.95, io), pr = ramp(t, 64.45, 64.7) * (1 - ramp(t, 65.35, 65.5) * 0.6) + ramp(t, 65.8, 66.0) * 0.6 - ramp(t, 66.75, 66.95), r = pr * 58, p = {...JUG, sh: [7, 50] as [number, number], el: [-6, 62] as [number, number], mouth: 0.5 + f2 * 0.3, brow: 0.2}, x = 400 - mv * 190, [sx, sy] = spout(x, G + 40, 1.1, p, 58), [ax] = spout(400, G + 40, 1.1, p, 58), bx = ax - 190;
    scene = <AbsoluteFill style={{opacity: fade(64.2)}}><Patio t={t} arch={false} pots={false} warm={0.7} /><Person {...base} x={870} y={G + 40} scale={1.1} look={CARO} pose={{...HAPPY, mouth: 0.6}} lookX={-5} /><Person {...lu} x={x} y={G + 40} scale={1.1} pose={p} lookX={5} holdR={<Jug id="h" r={r} level={0.85 - (f1 + f2) * 0.15} glow={0.4} />} />
      <S><Table x={60} w={960} y={1000} /><Glass id="h0" x={ax + 7} y={1010} s={1.2} fill={f1 * 0.9} /><Glass id="h1" x={bx + 7} y={1010} s={1.2} fill={f2 * 0.9} glow={f2 * 0.8} /><Stream x={sx} y={sy} y2={985 - (mv > 0.5 ? f2 : f1) * 50} k={(f1 > 0 && f1 < 1) || (f2 > 0 && f2 < 1) ? 1 : 0} t={t} /></S>
      <div style={{position: 'absolute', left: bx + 7 - 110, top: 1032, width: 220, textAlign: 'center', transform: `scale(${P(66.0)})`}}><span style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#fff', background: '#d9693f', borderRadius: 24, padding: '6px 20px'}}>Lucía</span></div></AbsoluteFill>;
  } else if (t < 69.05) {
    // now she is the one being served
    const g = ramp(t, 67.85, 68.2, io), up = ramp(t, 67.6, 67.95), ok = ramp(t, 68.1, 68.5), op = {...OFFER, sh: [7, 40] as [number, number], el: [-6, 50] as [number, number]}, [hx, hy] = hand(335, G, 1.12, op), tx = 720 + 7 * 1.12, ty = G - 228 * 1.12;
    scene = <AbsoluteFill style={{opacity: fade(67.05)}}><Patio t={t} warm={0.7} pots={false} arch={false} /><Person {...base} x={335} y={G} scale={1.12} look={CARO} pose={mix(op, HAPPY, ramp(t, 68.2, 68.5))} lookX={5} holdR={g <= 0 ? <HandGlass id="k0" fill={0.9} glow={0.5} /> : undefined} />
      <Person {...lu} x={720} y={G} scale={1.12} pose={mix({...CALM, brow: 0.8, mouth: 0}, {...CUPD, brow: 0.8 - ok * 0.5, mouth: ok * 0.8, headTilt: -5 * ok}, up)} lookX={-5} glow={ok * 0.4} holdFront={g >= 1 ? <ChestGlass id="k1" fill={0.9} glow={0.5} /> : undefined} />
      {g > 0 && g < 1 && <S><Glass id="k2" x={hx + (tx - hx) * g} y={hy + 49 + (ty - hy - 49) * g} s={1.0} fill={0.9} glow={0.5} /></S>}
      <Say x={380} y={490} k={P(67.4)} text="Hoy te toca a ti" side={1} size={50} bg="#d5f0e2" /></AbsoluteFill>;
  } else {
    // she shares a full glass with the girl she was
    const ok = ramp(t, 69.3, 70.1);
    scene = <AbsoluteFill style={{opacity: fade(69.05)}}><AbsoluteFill style={{transform: `scale(${1 + ramp(t, 69, 72.7, lin) * 0.05})`, transformOrigin: '500px 900px'}}><Patio t={t} warm={0.45} pots={false} />
      <Person {...lu} x={610} y={G} scale={1.12} pose={{...CUPD, sh: [50, 20], el: [0, -104], brow: 0.1, mouth: 0.8, headTilt: -6}} lookX={-5} glow={ok * 0.4} holdFront={<ChestGlass id="z0" fill={0.9} glow={ok * 0.6} />} />
      <Person {...kid} x={340} y={G} scale={0.86} pose={mix({...CUPD, brow: 0.7, mouth: 0}, {...CUPD, brow: 0.05, mouth: 0.95, headTilt: 5}, ok)} lookX={4} holdFront={<ChestGlass id="z1" fill={ok * 0.9} glow={ok * 0.8} />} />
      <Cloud x={830} y={390} s={1.1} op={0.95} t={t} rain={0} warm={1} /><Heart x={470} y={440} k={P(69.95, bouncy)} s={78} /></AbsoluteFill></AbsoluteFill>;
  }
  return <AbsoluteFill style={{background: '#2d5f62', fontFamily: FONT}}>{scene}
    <Captions t={rt} words={WORDS} end={75.8} top={1225} left={70} width={860} />
    <EndCard t={t} f={f} fps={fps} end={JARRA_END} /><Audio src={staticFile('ep08b_jarra.mp3')} /></AbsoluteFill>;
};

export const JarraPortada: React.FC = () => { loadFont(); const p = {...CUPD, brow: 0.85, mouth: -0.25, headDrop: 5, headTilt: 4}; return (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffffff 0%, #e4f0fb 55%, #c9e0f5 100%)', fontFamily: FONT}}>
    <div style={{position: 'absolute', top: 70, width: '100%', display: 'flex', justifyContent: 'center'}}><Img src={staticFile('logo_hd.png')} style={{width: 200}} /></div>
    <div style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', lineHeight: 1.05}}><div style={{fontSize: 94, fontWeight: 900, color: NAVY}}>¿Cuidas a todos</div><div style={{fontSize: 104, fontWeight: 900, color: SKY, fontStyle: 'italic', marginTop: 10}}>menos a ti?</div></div>
    <S><ellipse cx={540} cy={1530} rx={440} ry={56} fill="#bcd4ea" /></S>
    <Person x={540} y={1530} scale={1.42} look={LUCIA} op={1} pose={p} lookX={0} holdFront={<ChestGlass id="p" fill={0} />} />
    <S><Glass id="p1" x={190} y={1540} s={1.7} fill={0.92} /><Glass id="p2" x={310} y={1562} s={1.7} fill={0.92} /><Glass id="p3" x={770} y={1562} s={1.7} fill={0.92} /><Glass id="p4" x={890} y={1540} s={1.7} fill={0.92} /></S>
    <div style={{position: 'absolute', bottom: 170, width: '100%', display: 'flex', justifyContent: 'center'}}><div style={{padding: '18px 44px', borderRadius: 50, background: NAVY, color: '#fff', fontSize: 46, fontWeight: 800}}>Autosacrificio</div></div>
  </AbsoluteFill>); };
