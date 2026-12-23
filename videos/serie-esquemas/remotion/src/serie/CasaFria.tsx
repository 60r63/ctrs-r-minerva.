import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {Person, Pose, NEUTRAL, mix, Look} from '../Person';
import {ramp, pop, out, io, FONT, Captions, Hook, EndCard, buildCaptions, loadFont, Vignette} from './common';
import {Say, mixc} from './LaCaja';
import TIMES from './ep06_words.json';

export const CASA_END = 60.6;
export const CASA_DUR = CASA_END + 4.0;
const WORDS = buildCaptions(['Cuando Leo era niño,', 'en su casa no faltaba nada.', 'Había comida, ropa y techo.', 'Pero si lloraba,', 'le decían: «no es para tanto».', 'Si contaba algo,', 'nadie lo volteaba a ver.', 'Y si tenía miedo,', 'lo resolvía solo.',
  'Era como vivir', 'en una casa fría.', 'Y Leo se acostumbró al frío.', 'Leo ya creció,', 'pero todavía siente ese frío.', 'Tiene un mal día,', 'y no se lo cuenta a nadie.', 'Le preguntan: «¿qué tienes?»,', 'y dice: «nada».', 'Por dentro piensa:', '«¿para qué?,', 'no me van a entender».',
  'Está rodeado de gente,', 'y se siente solo.', '¿Te pasa como a Leo?', 'En psicología se llama', 'esquema de privación emocional:', 'sientes que nadie te va a dar', 'el cariño,', 'la comprensión', 'o la protección que necesitas.', 'Pero ahora puedes aprender', 'a reconocer lo que necesitas,', 'a pedirlo', 'y a dejar que alguien se acerque.', 'No pedías demasiado.', 'Te hacía falta calor.'], TIMES as number[][]);

const NAVY = '#124e86', SKY = '#2b8fd8', YEL = '#f9cf62', G = 1170;
const KID: Look = {skin: '#e9b78f', hair: '#7a4a28', shirt: '#6d9fd0', pants: '#3d5577', style: 'tousled', kid: true, shoes: '#e9edf2'};
const LEO: Look = {skin: '#dfa87f', hair: '#6b4024', shirt: '#4f82b8', pants: '#2f4160', style: 'tousled', masc: true};
const MOM: Look = {skin: '#e3b08c', hair: '#5a3a2a', shirt: '#8d9bb0', pants: '#4a566c', style: 'long', fem: true};
const DAD: Look = {skin: '#d29f78', hair: '#3a2a22', shirt: '#74839b', pants: '#3a465c', style: 'neat', masc: true};
const SOFI: Look = {skin: '#c98d66', hair: '#2b1b16', shirt: '#f0a53a', pants: '#51607d', style: 'long', fem: true};
const P1: Look = {skin: '#e6b48f', hair: '#b5622d', shirt: '#e4637a', pants: '#3c4a68', style: 'bob', fem: true};
const P2: Look = {skin: '#b97f58', hair: '#241814', shirt: '#46b08c', pants: '#3a4358', style: 'curly', masc: true};
const P3: Look = {skin: '#f0c4a0', hair: '#d6a24a', shirt: '#8f6fd1', pants: '#3a4358', style: 'tousled', masc: true};

const CALM: Pose = {...NEUTRAL, brow: 0.25, mouth: 0.15};
const HAPPY: Pose = {...NEUTRAL, brow: 0.05, mouth: 0.8};
const FLAT: Pose = {...NEUTRAL, brow: 0.35, mouth: -0.05, eyes: 0.8};
const SAD: Pose = {...NEUTRAL, brow: 0.95, mouth: -0.6, headDrop: 7};
const HUG: Pose = {...NEUTRAL, sh: [20, 20], el: [-62, -62]};
const OPENR: Pose = {...NEUTRAL, sh: [7, 34], el: [-6, 44], open: [false, true]};
const OPENL: Pose = {...NEUTRAL, sh: [34, 7], el: [44, -6], open: [true, false]};

export const rnd = (i: number, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const Snow: React.FC<{t: number; n?: number; x?: number; y?: number; w?: number; h?: number; op?: number; size?: number}> = ({t, n = 60, x = 0, y = 0, w = 1080, h = 1920, op = 0.85, size = 1}) => op <= 0.01 ? null : (
  <svg width={1080} height={1920} style={{position: 'absolute', opacity: op}}>{new Array(n).fill(0).map((_, i) => {
    const sp = 70 + rnd(i, 3) * 110, yy = (rnd(i, 2) * h + t * sp) % h, edge = Math.min(1, yy / 60, (h - yy) / 60);
    return <circle key={i} cx={x + ((rnd(i) * w + Math.sin(t * 0.9 + i) * 18 + w) % w)} cy={y + yy} r={(2.5 + rnd(i, 4) * 4.5) * size} fill="#fff" opacity={edge * (0.5 + rnd(i, 5) * 0.5)} />; })}</svg>
);
// visible breath in the cold
const Breath: React.FC<{x: number; y: number; t: number; dir?: 1 | -1; k?: number}> = ({x, y, t, dir = 1, k = 1}) => {
  const c = (t % 2.4) / 1.5; if (c > 1 || k <= 0) return null;
  return <svg width={1080} height={1920} style={{position: 'absolute', opacity: (1 - c) * 0.6 * k * Math.min(1, c * 6)}}>{[0, 1, 2].map((i) => <ellipse key={i} cx={x + dir * (14 + c * 70 + i * 17)} cy={y - c * 26 - (i % 2) * 11} rx={12 + c * 18} ry={9 + c * 13} fill="#f4faff" />)}</svg>;
};
// ice crystals growing from the corners of the screen
const Frost: React.FC<{k: number}> = ({k}) => k <= 0.01 ? null : (
  <svg width={1080} height={1920} style={{position: 'absolute', opacity: Math.min(1, k * 1.4) * 0.8}}>
    {[[0, 0, 45], [1080, 0, 135], [0, 1920, -45], [1080, 1920, -135]].map(([cx, cy, a], q) => <g key={q} transform={`translate(${cx} ${cy}) rotate(${a})`}>
      {[-52, -34, -17, 0, 17, 34, 52].map((b, i) => { const L = (280 + rnd(i + q * 9) * 170) * k; return <g key={i} transform={`rotate(${b})`} stroke="#eaf6ff" strokeLinecap="round" fill="none"><path d={`M0 0 H${L}`} strokeWidth={6} opacity={0.75} />
        {[0.35, 0.52, 0.68, 0.83].map((m, j) => <path key={j} d={`M${L * m} 0 l${34 * (1 - m * 0.5)} ${-26 * (1 - m * 0.5)} M${L * m} 0 l${34 * (1 - m * 0.5)} ${26 * (1 - m * 0.5)}`} strokeWidth={4} opacity={0.65} />)}</g>; })}</g>)}</svg>
);

// tidy, correct, cold home. warm 0..1 brings it to life
const Room: React.FC<{warm?: number; dark?: number; t: number; win?: number; pan?: number; frame?: boolean}> = ({warm = 0, dark = 0, t, win = 700, frame = true}) => {
  const c = (a: string, b: string, n = '#1c2c48') => mixc(dark, mixc(warm, a, b), n);
  return <AbsoluteFill style={{background: `linear-gradient(${c('#a9c4da', '#f6cf95')}, ${c('#c3d7e6', '#fbe3bb', '#2a3f63')} 60%)`}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {new Array(14).fill(0).map((_, i) => <rect key={i} x={i * 80 + 12} y={0} width={34} height={G - 40} fill={c('#9dbad3', '#f2c283', '#223656')} opacity={0.35} />)}
      <defs><clipPath id="cw"><rect x={win} y={330} width={270} height={330} rx={10} /></clipPath></defs>
      <rect x={win - 16} y={314} width={302} height={362} rx={14} fill={c('#eef5fa', '#fff6e2', '#5c7398')} />
      <g clipPath="url(#cw)"><rect x={win} y={330} width={270} height={330} fill={c('#5f86ad', '#8fc8ea', '#0f1c36')} /><path d={`M${win} 600 Q${win + 90} 560 ${win + 170} 600 T${win + 280} 590 V670 H${win} Z`} fill={c('#dbe9f4', '#a9d58c', '#5a708f')} />
        {new Array(16).fill(0).map((_, i) => <circle key={i} cx={win + rnd(i) * 270} cy={330 + ((rnd(i, 2) * 330 + t * (50 + rnd(i, 3) * 60)) % 330)} r={3 + rnd(i, 4) * 3} fill="#fff" opacity={0.9 * (1 - warm)} />)}
        <path d={`M${win} 330 h110 q-50 14 -66 50 q-34 20 -44 70 Z M${win + 270} 660 h-120 q56 -14 74 -52 q36 -22 46 -66 Z`} fill="#f2faff" opacity={0.75 * (1 - warm)} /></g>
      <path d={`M${win + 135} 330 V660 M${win} 495 H${win + 270}`} stroke={c('#eef5fa', '#fff6e2', '#5c7398')} strokeWidth={12} /><rect x={win - 28} y={672} width={326} height={18} rx={6} fill={c('#dfeaf2', '#fbe9c8', '#4d6488')} />
      {frame && <g transform={`translate(${win > 500 ? 150 : 720} 380)`}><rect width={200} height={150} rx={8} fill={c('#7892ab', '#b9783f', '#3d5272')} /><rect x={14} y={14} width={172} height={122} fill={c('#d5e3ee', '#fff3d8', '#51688c')} /><path d="M24 126 L74 66 L108 104 L134 76 L176 126 Z" fill={c('#a7bfd3', '#8fc49a', '#3f567a')} /></g>}
      <rect x={0} y={G - 44} width={1080} height={44} fill={c('#eaf2f8', '#fff3da', '#4a6186')} /><rect x={0} y={G} width={1080} height={750} fill={c('#6d8ba8', '#c98a55', '#17253f')} />
      {[60, 150, 270, 420].map((yy, i) => <path key={i} d={`M0 ${G + yy} H1080`} stroke={c('#5f7c99', '#b47542', '#111d33')} strokeWidth={4} opacity={0.7} />)}
      <ellipse cx={540} cy={G + 26} rx={450} ry={44} fill={c('#86a3be', '#e3b27a', '#243859')} opacity={0.8} />
    </svg></AbsoluteFill>;
};

// the house from outside; open = dollhouse cut-away, ice = frozen over
const House: React.FC<{t: number; open?: number; ice?: number; warm?: number; items?: number[]; kid?: boolean}> = ({t, open = 0, ice = 0, warm = 0, items = [0, 0, 0], kid = true}) => {
  const wall = mixc(ice, mixc(warm, '#e8dccb', '#ffe6bd'), '#b9d3e8'), roof = mixc(ice, '#a5594a', '#8fb1cf'), glow = mixc(ice, '#ffd98a', '#7fa9cd');
  const win = (x: number, y: number) => <g key={`${x}${y}`}><rect x={x} y={y} width={110} height={130} rx={8} fill="#fffdf6" /><rect x={x + 9} y={y + 9} width={92} height={112} fill={glow} /><path d={`M${x + 55} ${y + 9} v112 M${x + 9} ${y + 65} h92`} stroke="#fffdf6" strokeWidth={8} /></g>;
  const it = (x: number, y: number, k: number, e: string, l: string) => k > 0.01 && <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={74} fill="#fff" opacity={0.95} /><text textAnchor="middle" dominantBaseline="central" y={4} fontSize={82} style={{fontFamily: 'Noto Color Emoji'}}>{e}</text></g>;
  return <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <rect x={720} y={470} width={70} height={150} fill={mixc(ice, '#8d5145', '#86a6c4')} /><rect x={708} y={456} width={94} height={22} rx={8} fill="#fff" />
    <rect x={210} y={690} width={660} height={480} fill={wall} />
    <path d="M150 706 L540 410 L930 706 Z" fill={roof} />
    <path d="M150 706 L540 410 L930 706 Q900 718 880 690 Q830 706 806 664 Q750 670 726 610 Q660 604 640 552 Q590 552 540 500 Q490 552 440 552 Q420 604 354 610 Q330 670 274 664 Q250 706 200 690 Q180 718 150 706 Z" fill="#fff" opacity={0.96} />
    {[250, 330, 430, 520, 610, 700, 790].map((x, i) => <path key={i} d={`M${x} 700 h26 l-13 ${(46 + (i % 3) * 26) * ice} Z`} fill="#eaf6ff" />)}
    <g opacity={1 - open}>{win(290, 770)}{win(680, 770)}<rect x={475} y={890} width={130} height={280} rx={10} fill={mixc(ice, '#6d4a3a', '#6f93b5')} /><circle cx={580} cy={1036} r={8} fill="#ffe7a8" />{kid && null}</g>
    {open > 0 && <g opacity={open}>
      <rect x={232} y={712} width={300} height={440} fill="#f4e3c5" /><rect x={548} y={712} width={300} height={440} fill="#dce8f0" /><rect x={532} y={700} width={16} height={470} fill={wall} />
      <rect x={270} y={1040} width={224} height={18} rx={6} fill="#a56d3e" /><path d="M290 1058 V1152 M474 1058 V1152" stroke="#a56d3e" strokeWidth={14} />
      <rect x={590} y={890} width={216} height={262} rx={8} fill="#8f6a4a" /><path d="M698 890 V1152" stroke="#765538" strokeWidth={6} /><circle cx={684} cy={1022} r={6} fill="#ffe7a8" /><circle cx={712} cy={1022} r={6} fill="#ffe7a8" />
      {it(382, 960, items[0], '🍲', '')}{it(698, 810, items[1], '👕', '')}{it(540, 610, items[2], '🏠', '')}</g>}
    {ice > 0 && <path d="M210 1170 V1096 Q300 1070 380 1120 Q470 1150 540 1110 Q640 1070 720 1120 Q800 1150 870 1090 V1170 Z" fill="#fff" opacity={ice * 0.95} />}
  </svg>;
};
const Night: React.FC<{t: number; k?: number}> = ({t, k = 0}) => <AbsoluteFill style={{background: `linear-gradient(${mixc(k, '#33527f', '#1b3052')}, ${mixc(k, '#86a9cc', '#56799f')} 62%)`}}>
  <svg width={1080} height={1920} style={{position: 'absolute'}}><path d="M0 960 Q200 800 420 930 T860 880 T1080 900 V1300 H0 Z" fill={mixc(k, '#a9c5de', '#7c9cbe')} opacity={0.6} />
    {[[70, 1120, 1], [985, 1130, 1.1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><rect x={-12} y={0} width={24} height={60} fill="#5b4334" />{[0, 1, 2].map((j) => <path key={j} d={`M${-90 + j * 18} ${10 - j * 78} L0 ${-130 - j * 70} L${90 - j * 18} ${10 - j * 78} Z`} fill={j % 2 ? '#4f7c86' : '#446f7a'} />)}</g>)}
    <path d={`M0 ${G - 20} Q270 ${G - 50} 540 ${G - 10} T1080 ${G - 20} V1920 H0 Z`} fill="#eef6fc" /><path d="M0 1330 Q300 1290 620 1330 T1080 1320 V1920 H0 Z" fill="#d6e6f2" /></svg></AbsoluteFill>;
export const Thought: React.FC<{x: number; y: number; k: number; children: React.ReactNode; size?: number}> = ({x, y, k, children, size = 54}) => k <= 0.01 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: '#fff', color: NAVY, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.25, textAlign: 'center', padding: '30px 48px', borderRadius: 80, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(5,15,35,0.22)'}}>{children}
  <div style={{position: 'absolute', bottom: -30, left: '55%', width: 34, height: 34, borderRadius: 20, background: '#fff'}} /><div style={{position: 'absolute', bottom: -62, left: '53%', width: 20, height: 20, borderRadius: 20, background: '#fff'}} /></div>;
export const Tears: React.FC<{x: number; y: number; t: number; dx: number; k: number; sz?: number}> = ({x, y, t, dx, k, sz = 1}) => k <= 0 ? null : <svg width={1080} height={1920} style={{position: 'absolute'}}>{[-1, 1].map((s, i) => { const c = (t * 1.1 + i * 0.5) % 1; return <path key={i} transform={`translate(${x + s * dx} ${y + c * 24 * sz}) scale(${0.95 * sz})`} d="M0 -13 Q10 2 0 9 Q-10 2 0 -13 Z" fill="#5fc0f5" opacity={k * (1 - c * c)} />; })}</svg>;
const Teddy = <g transform="translate(150 352)"><circle cx={-22} cy={-44} r={13} fill="#a8713f" /><circle cx={22} cy={-44} r={13} fill="#a8713f" /><ellipse cx={0} cy={22} rx={34} ry={36} fill="#b97f4a" /><circle cy={-24} r={30} fill="#b97f4a" /><ellipse cy={-15} rx={14} ry={11} fill="#e8c79c" /><circle cx={-10} cy={-30} r={3.6} fill="#2a1a14" /><circle cx={10} cy={-30} r={3.6} fill="#2a1a14" /><ellipse cy={-19} rx={5} ry={3.6} fill="#2a1a14" /></g>;
const Blanket: React.FC<{k: number}> = ({k}) => <g opacity={Math.min(1, k * 2)} transform={`translate(0 ${(1 - k) * -70})`}><path d="M94 206 Q150 238 206 206 Q234 224 236 270 L246 432 Q200 446 156 436 L150 262 L144 436 Q100 446 54 432 L64 270 Q66 224 94 206 Z" fill="#f2b04a" />{[[84, 262], [122, 292], [82, 322], [120, 356], [78, 388], [118, 414], [216, 262], [178, 292], [218, 322], [180, 356], [222, 388], [182, 414]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={7} fill="#fff0cf" />)}<path d="M56 420 Q100 434 144 424 M156 424 Q200 434 244 420" stroke="#e4637a" strokeWidth={10} fill="none" /><path d="M150 262 L144 436 M150 262 L156 436" stroke="#d8912f" strokeWidth={3} fill="none" /></g>;
export const Cup = <g><path d="M22 -16 q22 0 20 18 q-2 14 -22 12" stroke="#fff" strokeWidth={8} fill="none" /><path d="M-26 -26 H26 L21 26 Q0 34 -21 26 Z" fill="#fff" /><path d="M-26 -26 H26 L25 -12 H-25 Z" fill="#e4637a" /><ellipse cy={-26} rx={26} ry={6} fill="#7a4426" /></g>;
export const Steam: React.FC<{x: number; y: number; t: number; op?: number}> = ({x, y, t, op = 1}) => <svg width={1080} height={1920} style={{position: 'absolute', opacity: op * 0.8}}>{[-12, 4, 18].map((d, i) => <path key={i} d={`M${x + d} ${y} q${10 * Math.sin(t * 3 + i)} -18 0 -34 q${-10 * Math.sin(t * 3 + i)} -18 0 -34`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />)}</svg>;
const Fire: React.FC<{x: number; k: number; t: number}> = ({x, k, t}) => <svg width={1080} height={1920} style={{position: 'absolute'}}>
  <defs><radialGradient id="fg"><stop offset="0%" stopColor="#ffd27a" stopOpacity={0.9} /><stop offset="100%" stopColor="#ffb14a" stopOpacity={0} /></radialGradient></defs>
  <g transform={`translate(${x} ${G})`}><circle cy={-120} r={430} fill="url(#fg)" opacity={k * (0.75 + 0.08 * Math.sin(t * 11))} />
    <rect x={-150} y={-360} width={300} height={360} fill={mixc(k, '#7e95ab', '#b46a4c')} />{[0, 1, 2, 3, 4, 5].map((r) => <path key={r} d={`M-150 ${-60 * r} H150 M${r % 2 ? -75 : -20} ${-60 * r} v-60 M${r % 2 ? 60 : 90} ${-60 * r} v-60`} stroke={mixc(k, '#90a6ba', '#c98062')} strokeWidth={4} />)}
    <rect x={-176} y={-384} width={352} height={34} rx={8} fill={mixc(k, '#5f7790', '#7d4a35')} /><path d="M-100 0 V-170 Q-100 -240 0 -240 Q100 -240 100 -170 V0 Z" fill="#23202b" />
    <rect x={-70} y={-26} width={140} height={20} rx={10} fill="#6b4326" /><rect x={-56} y={-42} width={112} height={18} rx={9} fill="#80522f" />
    {[['#f0672f', 1, 0], ['#f99a3c', 0.72, 1.6], ['#ffd968', 0.42, 3]].map(([c, s, p], i) => { const w = Math.sin(t * 9 + Number(p)) * 7; return <path key={i} transform={`translate(0 -38) scale(${Number(s) * k} ${Number(s) * k * (1 + Math.sin(t * 13 + i) * 0.07)})`} d={`M-58 0 Q-66 -60 ${-26 + w} -92 Q-20 -66 -6 -74 Q${4 + w} -122 ${10 + w} -160 Q50 -104 38 -74 Q54 -78 56 -96 Q76 -40 54 0 Z`} fill={String(c)} />; })}</g></svg>;

export const CasaFria: React.FC = () => {
  loadFont();
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const blink = (() => { const m = (t + 0.9) % 3.3; return m < 0.13 ? Math.sin((m / 0.13) * Math.PI) : 0; })();
  const base = {blink, breath: Math.sin(t * 2.2), op: 1};
  const fade = (a: number) => ramp(t, a, a + 0.22);
  const kid = {...base, headScale: 1.5, look: KID};
  let scene: React.ReactNode;

  if (t < 6.6) {
    // a house where nothing was missing: outside, then the dollhouse view
    const o = ramp(t, 3.55, 3.95, io), z = 0.82 + ramp(t, 0, 3.7, (x) => x) * 0.03 + o * 0.17;
    scene = <AbsoluteFill><AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 1170px'}}><div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(1.3)', transformOrigin: '540px 1170px'}}><Night t={t} /></div><House t={t} open={o} items={[pop(f, 4.2, fps), pop(f, 5.12, fps), pop(f, 5.8, fps)]} />
      {t < 3.9 && <Person {...kid} x={890} y={G + 26} scale={0.52} pose={{...HAPPY, mouth: 0.45}} lookX={-4} op={1 - o} />}<Snow t={t} /></AbsoluteFill>
      <Hook f={f} fps={fps} plain={['¿Te sientes solo']} hot={['aunque estés acompañado?']} hide={ramp(t, 3.3, 3.6)} top={190} /></AbsoluteFill>;
  } else if (t < 10.1) {
    const cry = ramp(t, 6.9, 7.3), wave = t > 8.7 ? Math.sin((t - 8.7) * 11) * 9 * (1 - ramp(t, 9.5, 9.9)) : 0;
    scene = <AbsoluteFill style={{opacity: fade(6.6)}}><Room t={t} win={420} frame={false} />
      <Person {...base} x={760} y={G} scale={1.18} look={MOM} pose={mix({...NEUTRAL, brow: 0, mouth: -0.1}, {...OPENL, el: [44 + wave, -6], brow: -0.15, mouth: -0.15}, ramp(t, 8.5, 8.8))} lookX={-5} />
      <Person {...kid} x={290} y={G} scale={0.88} pose={mix({...SAD, headDrop: 3}, {...SAD, headDrop: 11, mouth: -0.8}, ramp(t, 8.9, 9.5))} lookX={4} />
      <Tears x={293} y={779} dx={33} t={t} k={cry} /><Say x={730} y={440} k={pop(f, 8.7, fps)} text="No es para tanto" side={1} size={50} /><Breath x={360} y={850} t={t} k={0.8} /></AbsoluteFill>;
  } else if (t < 13.1) {
    // tells something; nobody turns around, and the words freeze and fall
    const ice = ramp(t, 11.5, 12.1), fall = ramp(t, 12.2, 12.75, (x) => x * x);
    scene = <AbsoluteFill><Room t={t} win={60} />
      <Person {...base} x={640} y={G - 20} scale={1.14} look={DAD} pose={{...NEUTRAL, back: true}} /><Person {...base} x={895} y={G - 20} scale={1.08} look={MOM} pose={{...NEUTRAL, back: true}} />
      <Person {...kid} x={270} y={G} scale={0.88} pose={mix({...HAPPY, sh: [7, 58], el: [-6, 86], open: [false, true]}, {...SAD, headDrop: 5, mouth: -0.35}, ramp(t, 11.9, 12.4))} lookX={5} />
      <div style={{position: 'absolute', left: 290, top: 560, transform: `translate(-50%,-50%) translateY(${fall * 560}px) rotate(${fall * 24}deg) scale(${pop(f, 10.4, fps)})`, opacity: 1 - ramp(t, 12.6, 12.8), background: mixc(ice, '#ffffff', '#bfe0f5'), border: `6px solid ${mixc(ice, '#ffffff', '#eaf7ff')}`, color: mixc(ice, NAVY, '#6f9cc0'), fontFamily: FONT, fontWeight: 800, fontSize: 42, padding: '20px 30px', borderRadius: 34, whiteSpace: 'nowrap'}}>¡Hoy metí un gol! <span style={{fontFamily: 'Noto Color Emoji'}}>⚽</span></div></AbsoluteFill>;
  } else if (t < 15.9) {
    const flash = [13.55, 13.72].some((a) => t > a && t < a + 0.07) ? 0.4 : 0, sway = Math.sin(t * 1.6) * 14, alone = ramp(t, 14.5, 15.2);
    scene = <AbsoluteFill style={{opacity: fade(13.1)}}><Room t={t} dark={1} win={90} frame={false} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><path transform={`translate(${sway} 0)`} d="M700 1130 Q690 900 720 700 Q640 640 610 520 Q700 600 740 610 Q720 480 760 380 Q780 500 800 590 Q880 540 930 440 Q920 600 830 690 Q850 900 860 1130 Z" fill="#0d1830" opacity={0.75} /><circle cx={762 + sway} cy={660} r={13} fill="#9fc3e8" opacity={0.7} /><circle cx={812 + sway} cy={656} r={13} fill="#9fc3e8" opacity={0.7} /></svg>
      <Person {...kid} x={400 + Math.sin(t * 36) * 2.5 * (1 - alone)} y={G} scale={0.92} pose={{...HUG, brow: 1, mouth: -0.5 + alone * 0.4, headDrop: 5}} lookX={5 - alone * 5} holdFront={Teddy} />
      <Breath x={470} y={835} t={t} /><AbsoluteFill style={{background: '#dcebff', opacity: flash}} /><Vignette k={0.55} /></AbsoluteFill>;
  } else if (t < 18.6) {
    const ice = ramp(t, 16.5, 17.9, io);
    scene = <AbsoluteFill style={{opacity: fade(15.9)}}><AbsoluteFill style={{transform: `scale(${1.04 + ramp(t, 15.9, 18.6, (x) => x) * 0.05})`, transformOrigin: '540px 900px'}}><Night t={t} k={ice} /><House t={t} ice={ice} /><Snow t={t} n={110} /></AbsoluteFill><Frost k={ice * 0.85} /></AbsoluteFill>;
  } else if (t < 21.05) {
    const sc = ramp(t, 19.3, 19.8, out);
    scene = <AbsoluteFill style={{opacity: fade(18.6)}}><Room t={t} win={700} />
      <Person {...kid} x={540} y={G + 230} scale={1.34} headScale={1.4} scarf={sc} pose={mix({...SAD, mouth: -0.4}, {...FLAT, brow: 0.45}, ramp(t, 19.6, 20.3))} /><Breath x={620} y={760} t={t - 0.4} /><Frost k={0.45} /></AbsoluteFill>;
  } else if (t < 24.6) {
    // grown up: sunny for everyone else, still snowing on him
    const g = ramp(t, 21.4, 21.95, out), s = Math.sin(t * Math.PI * 2.6), sc = 0.86 + 0.24 * g, bob = -Math.abs(s) * 7, w: Pose = {...FLAT, brow: 0.5, leg: [s * 11, -s * 11], sh: [7 + s * 7, 7 - s * 7]}, x2 = (a: number, v: number) => ((a + (t - 21) * v) % 1500 + 1500) % 1500 - 200;
    const s2 = Math.sin(t * Math.PI * 2.9 + 1);
    scene = <AbsoluteFill style={{opacity: fade(21.05)}}><AbsoluteFill style={{background: `linear-gradient(${mixc(g, '#86a9cc', '#7cc4ee')}, ${mixc(g, '#c9dceb', '#fbe6b8')} 60%)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><circle cx={890} cy={330} r={80} fill="#ffd45e" opacity={g} />
        <g transform={`translate(${-(t - 21) * 60} 0)`}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i}><rect x={i * 230 - 40} y={600 + (i % 3) * 90} width={200} height={700} fill={mixc(g, '#9db7ce', ['#f3a87a', '#8ec7b4', '#f2cc7c'][i % 3])} />{[0, 1, 2, 3].map((j) => <rect key={j} x={i * 230 - 10 + (j % 2) * 80} y={650 + (i % 3) * 90 + Math.floor(j / 2) * 110} width={50} height={66} fill="#fff" opacity={0.55} />)}</g>)}</g>
        <rect x={0} y={G - 50} width={1080} height={50} fill={mixc(g, '#dce7f0', '#f3e4c4')} /><rect x={0} y={G} width={1080} height={750} fill={mixc(g, '#6d8ba8', '#8a93a3')} /></svg>
      <Person {...base} x={x2(1140, -25)} y={G - 20} scale={0.92} look={P1} op={g} pose={{...HAPPY, leg: [s2 * 11, -s2 * 11]}} /><Person {...base} x={x2(300, 22)} y={G - 20} scale={0.96} look={P2} op={g} pose={{...HAPPY, leg: [-s2 * 11, s2 * 11]}} />
      <div style={{position: 'absolute', left: 340, top: 440, width: 400, height: 770, borderRadius: '200px 200px 90px 90px', background: 'radial-gradient(ellipse at 50% 60%, rgba(150,195,232,0.75), rgba(150,195,232,0) 72%)', opacity: g}} />
      {g < 1 && <Person {...kid} x={540} y={G + bob} scale={sc} headScale={1.5 - 0.5 * g} scarf={1} pose={w} op={1 - g} />}<Person {...base} x={540} y={G + bob} scale={sc} headScale={1.5 - 0.5 * g} look={LEO} scarf={1} pose={w} op={g} />
      <Snow t={t} n={34} x={360} y={430} w={360} h={740} op={0.4 + g * 0.6} /><Breath x={600} y={690} t={t} k={g} /></AbsoluteFill>;
  } else if (t < 27.55) {
    // bad day: writes it, erases it
    const msg = 'Hoy fue un día muy difícil', n = Math.round(msg.length * (ramp(t, 24.75, 25.7, (x) => x) - ramp(t, 26.1, 26.95, (x) => x))), down = ramp(t, 26.9, 27.3);
    scene = <AbsoluteFill><Room t={t} dark={0.72} win={90} frame={false} />
      <Person {...base} x={330} y={G} scale={1.12} look={LEO} scarf={1} pose={{...HUG, brow: 0.9, mouth: -0.35 - down * 0.1, headDrop: 8 + down * 5, headTilt: 3}} lookX={3} holdFront={<g transform="translate(150 372)"><rect x={-20} y={-36} width={40} height={68} rx={8} fill="#1d2536" /><rect x={-15} y={-30} width={30} height={54} rx={3} fill="#a9dcff" opacity={1 - down * 0.8} /></g>} />
      <div style={{position: 'absolute', left: 590, top: 400, width: 410, height: 640, borderRadius: 52, background: '#1d2536', padding: 20, boxSizing: 'border-box', opacity: 1 - down * 0.45, transform: `scale(${pop(f, 24.6, fps)})`, fontFamily: FONT}}><div style={{width: '100%', height: '100%', borderRadius: 36, background: '#eaf2f9', position: 'relative', overflow: 'hidden'}}>
        <div style={{background: NAVY, color: '#fff', fontWeight: 700, fontSize: 32, padding: '22px 26px'}}>Sofi</div>
        <div style={{margin: '26px 22px', background: '#fff', borderRadius: 24, padding: '16px 22px', fontSize: 30, fontWeight: 600, color: '#33415c', width: 220}}>¿Cómo estás?</div>
        <div style={{position: 'absolute', left: 18, right: 18, bottom: 22, minHeight: 128, background: '#fff', borderRadius: 26, padding: '16px 20px', boxSizing: 'border-box', fontSize: 34, fontWeight: 700, color: NAVY, lineHeight: 1.25}}>{msg.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: SKY}}>|</span></div></div></div>
      <Snow t={t} n={24} x={170} y={420} w={330} h={740} op={0.6} /></AbsoluteFill>;
  } else if (t < 31.5) {
    const no = ramp(t, 30.5, 30.7);
    scene = <AbsoluteFill><Room t={t} warm={0.35} win={420} frame={false} />
      <Person {...base} x={260} y={G} scale={1.08} look={SOFI} pose={mix({...OPENR, brow: 0.6, mouth: 0.1, headTilt: 4}, {...CALM, brow: 0.7, mouth: -0.1}, no)} lookX={5} />
      <Person {...base} x={790} y={G} scale={1.12} look={LEO} scarf={1} pose={mix({...FLAT, brow: 0.7, headDrop: 6}, {...FLAT, brow: 0.6, mouth: 0.25, headTilt: 3}, no)} lookX={-5 + ramp(t, 30.0, 30.3) * 10} />
      <Say x={300} y={470} k={pop(f, 28.6, fps)} text="¿Qué tienes?" side={1} size={52} /><Say x={800} y={430} k={pop(f, 30.6, fps)} text="Nada" side={-1} size={60} bg="#cfe3f3" />
      <Snow t={t} n={22} x={630} y={430} w={320} h={740} op={0.75} /><Breath x={730} y={690} t={t - 0.6} dir={-1} /></AbsoluteFill>;
  } else if (t < 35.1) {
    const z = ramp(t, 31.5, 35.1, (x) => x);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #7fa8cd, #2b466f 80%)', opacity: fade(31.5)}}>
      <Person {...base} x={540} y={G + 330} scale={1.6 + z * 0.08} look={LEO} scarf={1} pose={{...FLAT, brow: 0.85, mouth: -0.25, eyes: 0.75, headDrop: 5, headTilt: 3}} lookX={2} />
      <Thought x={540} y={360} k={pop(f, 32.75, fps)} size={56}>¿Para qué?<div style={{height: ramp(t, 33.6, 33.8) * 70, overflow: 'hidden', opacity: ramp(t, 33.7, 33.9)}}>No me van a entender</div></Thought>
      <Snow t={t} n={46} op={0.7} /><Frost k={0.35 + z * 0.2} /></AbsoluteFill>;
  } else if (t < 38.45) {
    // surrounded, alone
    const cold = ramp(t, 36.8, 37.6), d = (p: number) => Math.sin(t * 7 + p), j = (p: number) => -Math.abs(d(p)) * 14;
    const up: Pose = {...HAPPY, sh: [7, 7], el: [-6, -6]};
    scene = <AbsoluteFill><AbsoluteFill style={{background: 'linear-gradient(#5b3a78, #c25d72 62%)'}} /><svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d="M0 330 Q270 450 540 340 T1080 330" stroke="#ffe7b0" strokeWidth={5} fill="none" />{new Array(11).fill(0).map((_, i) => <circle key={i} cx={50 + i * 98} cy={362 + Math.sin(i * 1.2) * 38} r={17} fill={[YEL, '#ff8fa3', '#7fe0c0'][i % 3]} opacity={0.65 + 0.35 * Math.sin(t * 6 + i)} />)}
        <rect x={0} y={G} width={1080} height={750} fill="#7a3b52" /></svg>
      <Person {...base} x={330} y={G - 60 + j(2)} scale={0.92} look={P3} pose={{...up, headTilt: d(2) * 5}} /><Person {...base} x={760} y={G - 60 + j(3)} scale={0.9} look={SOFI} pose={{...up, headTilt: d(3) * 5}} />
      <Person {...base} x={150} y={G + j(0)} scale={1.04} look={P1} pose={{...HAPPY, sh: [58, 7], el: [100, -6], open: [true, false], headTilt: d(0) * 6}} lookX={3} /><Person {...base} x={935} y={G + j(1)} scale={1.04} look={P2} pose={{...HAPPY, sh: [7, 58], el: [-6, 100], open: [false, true], headTilt: d(1) * 6}} lookX={-3} />
      <AbsoluteFill style={{background: '#1b3052', opacity: cold * 0.5}} /><div style={{position: 'absolute', left: 300, top: 420, width: 480, height: 800, background: 'radial-gradient(ellipse at 50% 58%, rgba(160,205,240,0.85), rgba(160,205,240,0) 70%)', opacity: 0.35 + cold * 0.65}} />
      <Person {...base} x={540} y={G + 30} scale={1.12} look={LEO} scarf={1} pose={{...FLAT, brow: 0.6 + cold * 0.35, mouth: 0.1 - cold * 0.5, headDrop: cold * 7}} />
      <Snow t={t} n={36} x={360} y={440} w={360} h={740} op={0.35 + cold * 0.65} /><Breath x={600} y={715} t={t} k={cold} /></AbsoluteFill>;
  } else if (t < 40.05) {
    const z = ramp(t, 38.45, 40.05, (x) => x);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #8db4d6, #2b466f 80%)'}}><Person {...base} x={540} y={G + 330} scale={1.6 + z * 0.08} look={LEO} scarf={1} pose={{...FLAT, brow: 0.7, mouth: 0.05, headTilt: -4 + z * 6, eyes: 1}} /><Snow t={t} n={40} op={0.6} /></AbsoluteFill>;
  } else if (t < 43.6) {
    const a = pop(f, 41.4, fps), k = pop(f, 42.1, fps, {damping: 11, stiffness: 170, mass: 0.7}), k2 = pop(f, 42.65, fps, {damping: 11, stiffness: 170, mass: 0.7});
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #3a6aa3, #16294a 80%)', opacity: fade(40.05)}}>
      <div style={{position: 'absolute', left: 0, top: -185, width: 1080, height: 1920, transform: `scale(${0.52 * pop(f, 40.15, fps)})`, transformOrigin: '540px 790px'}}><House t={t} ice={1} /></div>
      <div style={{position: 'absolute', top: 868, width: '100%', textAlign: 'center', fontFamily: FONT, lineHeight: 1.08}}><div style={{fontSize: 54, fontWeight: 700, color: '#bcd6f5', opacity: Math.min(1, a)}}>esquema de</div>
        <div style={{fontSize: 112, fontWeight: 900, color: YEL, transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k)}}>PRIVACIÓN</div><div style={{fontSize: 112, fontWeight: 900, color: YEL, transform: `scale(${0.6 + 0.4 * k2})`, opacity: Math.min(1, k2)}}>EMOCIONAL</div></div><Snow t={t} n={50} op={0.7} /></AbsoluteFill>;
  } else if (t < 49.1) {
    // the three things, frozen out of reach
    const at = [45.35, 46.2, 47.35], lab = [['❤️', 'Cariño'], ['💬', 'Comprensión'], ['☂️', 'Protección']], reach = ramp(t, 44.2, 44.8) - ramp(t, 48.2, 48.7);
    scene = <AbsoluteFill><Room t={t} win={-600} frame={false} />
      {lab.map(([e, l], i) => { const k = pop(f, at[i], fps, {damping: 13, stiffness: 160, mass: 0.7}); return k > 0.01 && <div key={i} style={{position: 'absolute', left: 50 + i * 330, top: 260 + Math.sin(t * 2 + i) * 6, width: 320, height: 330, transform: `scale(${k})`, fontFamily: FONT, textAlign: 'center'}}>
        <svg width={320} height={330} style={{position: 'absolute', left: 0, top: 0}}><path d="M34 40 L70 14 H262 L290 44 L296 292 L264 318 H58 L26 288 Z" fill="#cfe9fa" opacity={0.92} stroke="#ffffff" strokeWidth={6} strokeLinejoin="round" /><path d="M58 60 L96 34 M56 100 L140 38 M268 230 L214 292" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.85} /></svg>
        <div style={{position: 'absolute', top: 62, width: '100%', fontSize: 118, lineHeight: 1.2, fontFamily: 'Noto Color Emoji', opacity: 0.8}}>{e}</div><div style={{position: 'absolute', top: 232, width: '100%', fontSize: 36, fontWeight: 800, color: NAVY}}>{l}</div></div>; })}
      <Person {...base} x={540} y={G} scale={0.98} look={LEO} scarf={1} pose={mix({...FLAT, brow: 0.8, mouth: -0.3, headDrop: 5}, {...FLAT, brow: 0.9, mouth: -0.1, sh: [7, 58], el: [-6, 100], open: [false, true]}, reach)} lookX={reach * 3} />
      <Snow t={t} n={50} op={0.7} /><Breath x={600} y={760} t={t} /></AbsoluteFill>;
  } else if (t < 52.6) {
    // notices what he needs: a small warmth in the chest
    const w = ramp(t, 50.9, 52.2);
    scene = <AbsoluteFill><Room t={t} warm={w * 0.4} win={700} />
      <Person {...base} x={470} y={G + 130} scale={1.3} look={LEO} scarf={1} glow={w * 0.75} pose={mix({...FLAT, brow: 0.7, mouth: -0.1}, {...CALM, sh: [7, 24], el: [-6, -112], brow: 0.55, mouth: 0.25, headTilt: 4, headDrop: 5}, ramp(t, 50.3, 50.9))} />
      <Thought x={560} y={350} k={pop(f, 51.0, fps)} size={56}>Necesito que me escuchen</Thought><Snow t={t} n={40} op={0.7 * (1 - w * 0.6)} /><Frost k={0.4 * (1 - w)} /></AbsoluteFill>;
  } else if (t < 55.45) {
    // asks, and lets someone come closer
    const near = ramp(t, 53.9, 54.7, io), st = Math.sin(t * Math.PI * 4) * 9 * Math.sin(near * Math.PI), w = 0.4 + near * 0.4, cupY = 846;
    const sx = 210 + near * 130;
    scene = <AbsoluteFill><Room t={t} warm={w} win={420} frame={false} />
      <Steam x={sx + 212} y={cupY - 40} t={t} /><svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${sx + 212} ${cupY}) scale(1.25)`}>{Cup}</g></svg>
      <Person {...base} x={800} y={G} scale={1.12} look={LEO} scarf={1} glow={near * 0.5} pose={mix({...OPENL, brow: 0.7, mouth: 0.2}, {...OPENL, sh: [38, 7], el: [46, -6], open: [near < 0.9, false], brow: 0.35, mouth: 0.65, headTilt: -4}, near)} lookX={-5} />
      <Person {...base} x={sx} y={G} scale={1.08} look={SOFI} pose={{...HAPPY, sh: [7, 38], el: [-6, 50], mouth: 0.4 + near * 0.4, leg: [st, -st], headTilt: 4}} lookX={5} />
      <Say x={690} y={440} k={pop(f, 52.75, fps)} text="¿Te puedo contar algo?" side={-1} size={48} bg={YEL} /><Say x={250} y={540} k={pop(f, 54.6, fps)} text="Claro, dime" side={1} size={44} />
      <Snow t={t} n={20} x={640} y={430} w={320} h={740} op={0.6 * (1 - near)} /></AbsoluteFill>;
  } else {
    // back in the cold house with the boy: the fire is finally lit
    const w = ramp(t, 56.7, 58.4, io), bl = ramp(t, 56.0, 56.7, out), hug = ramp(t, 56.8, 57.5);
    scene = <AbsoluteFill style={{opacity: fade(55.45)}}><Room t={t} warm={w} win={60} frame={false} /><Fire x={850} k={0.02 + w * 0.98} t={t} />
      <Person {...base} x={500} y={G} scale={1.1} look={LEO} pose={mix({...CALM, brow: 0.6, sh: [50, 7], el: [6, -6]}, {...HAPPY, sh: [54, 7], el: [-4, -6], headTilt: -5, mouth: 0.7}, hug)} lookX={-5} glow={w * 0.35} />
      <Person {...kid} x={235} y={G} scale={0.8} pose={mix({...SAD, mouth: -0.3, headDrop: 4}, {...HAPPY, mouth: 0.9}, ramp(t, 56.9, 57.8))} lookX={5 * (1 - w)} holdFront={<Blanket k={bl} />} />
      <Snow t={t} n={40} op={0.5 * (1 - w)} /><Frost k={0.5 * (1 - w)} />
      {w > 0 && new Array(16).fill(0).map((_, i) => { const c = (t * 0.35 + rnd(i)) % 1; return <div key={i} style={{position: 'absolute', left: 760 + rnd(i, 2) * 190 + Math.sin(t * 2 + i) * 22 - c * 160 * rnd(i, 3), top: G - 170 - c * 620, width: 9, height: 9, borderRadius: 9, background: i % 2 ? '#ffd968' : '#ff9d4a', opacity: w * (1 - c)}} />; })}</AbsoluteFill>;
  }
  return <AbsoluteFill style={{background: '#2b466f', fontFamily: FONT}}>{scene}
    <Captions t={t} words={WORDS} end={59.4} top={1225} left={70} width={860} />
    <EndCard t={t} f={f} fps={fps} end={CASA_END} /><Audio src={staticFile('ep06_casa.mp3')} /></AbsoluteFill>;
};

export const CasaPortada: React.FC = () => { loadFont(); return (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffffff 0%, #e4f0fb 55%, #c9e0f5 100%)', fontFamily: FONT}}>
    <div style={{position: 'absolute', top: 70, width: '100%', display: 'flex', justifyContent: 'center'}}><Img src={staticFile('logo_hd.png')} style={{width: 200}} /></div>
    <div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', lineHeight: 1.05}}><div style={{fontSize: 94, fontWeight: 900, color: NAVY}}>¿Te sientes solo</div><div style={{fontSize: 84, fontWeight: 900, color: SKY, fontStyle: 'italic', marginTop: 10}}>aunque estés<br />acompañado?</div></div>
    <svg width={1080} height={1920} style={{position: 'absolute'}}><ellipse cx={540} cy={1530} rx={420} ry={56} fill="#fff" /></svg>
    <Snow t={3} n={60} op={1} y={680} h={1000} size={1.4} />
    <Person x={540} y={1530} scale={1.36} look={LEO} op={1} scarf={1} pose={{...NEUTRAL, brow: 0.8, mouth: -0.2, headTilt: 4}} />
    <div style={{position: 'absolute', bottom: 170, width: '100%', display: 'flex', justifyContent: 'center'}}><div style={{padding: '18px 44px', borderRadius: 50, background: NAVY, color: '#fff', fontSize: 46, fontWeight: 800}}>Privación emocional</div></div>
  </AbsoluteFill>); };
