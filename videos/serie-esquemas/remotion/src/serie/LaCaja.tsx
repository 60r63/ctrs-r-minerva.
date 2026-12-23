import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, interpolateColors} from 'remotion';
import {Person, Pose, NEUTRAL, mix, Look} from '../Person';
import {C, ramp, pop, out, io, FONT, Captions, Hook, EndCard, buildCaptions, loadFont, Vignette} from './common';
import TIMES from './ep05_words.json';

export const CAJA_END = 53.2;
const DEF = [36.1, 37.7, 41.1, 42.75, 44.42, 47.92], INS = [22.6, 26.45], GAP = 3.84, LAST = 54.36, SHIFT = 5.06;   // definition block, in voice time; scenes after it run SHIFT seconds later
export const CAJA_DUR = CAJA_END + SHIFT + GAP + 4.0;
const WORDS = buildCaptions(['Cuando Ana era niña', 'y decía «no quiero»,', 'en su casa se enojaban con ella.', 'Entonces pensó:', '«mejor me callo».', 'Y empezó a guardar en una caja', 'todo lo que quería decir.',
  'Ana ya creció,', 'pero sigue llenando esa caja.', 'Está muy cansada,', 'pero dice que sí,', 'para que no se molesten.', 'Quiere tacos,', 'pero dice: «lo que tú quieras».', 'No está de acuerdo,', 'pero dice: «sí, tienes razón».', 'Su pareja decide todo,', 'y ella no opina.',
  'Algo le duele,', 'y dice: «no pasa nada».', 'Hasta que un día', 'ya no cabe nada más…', '¡y explota!', 'Y le da miedo:', '«¿y si ahora me dejan?».', '¿Te pasa como a Ana?', 'En psicología se llama', 'esquema de subyugación:', 'cedes el control a los demás', 'porque te sientes obligado,', 'para evitar', 'que se molesten,', 'te castiguen', 'o te dejen.', 'Pero ahora puedes aprender', 'a decir «no»', 'y a expresar lo que necesitas,', 'aunque a alguien no le guste.', 'Lo que tú quieres', 'también importa.'], TIMES as number[][]);

const NAVY = '#124e86', SKY = '#2b8fd8', YEL = '#f9cf62', RED = '#e2483d', CREAM = '#fff6e0';
const G = 1170;
const CORAL = '#e8735f';
const GIRL: Look = {skin: '#eab890', hair: '#4a2418', shirt: CORAL, pants: '#eab890', skirt: CORAL, style: 'pigtails', kid: true, shoes: '#f1f1f1'};
const WOMAN: Look = {skin: '#e4ae86', hair: '#4a2418', shirt: CORAL, pants: '#2c4468', style: 'long', fem: true};
const PARENT: Look = {skin: '#c99a78', hair: '#2b2b33', shirt: '#33415c', pants: '#222c40', style: 'neat'};
const FRIEND: Look = {skin: '#d6a47c', hair: '#2a211d', shirt: '#3f9c8f', pants: '#2b3a52', style: 'short'};
const COLLEAGUE: Look = {skin: '#f0c7a3', hair: '#c98a3c', shirt: '#7a6bb8', pants: '#2b3a52', style: 'bob', fem: true};

const CALM: Pose = {...NEUTRAL, brow: 0.2, mouth: 0.2};
const HAPPY: Pose = {...NEUTRAL, brow: 0.05, mouth: 0.8};
const HB: Pose = {...NEUTRAL, sh: [20, 20], el: [-62, -62], brow: 0.5, mouth: -0.15};   // both hands hugging something in front
const AKIMBO: Pose = {...NEUTRAL, sh: [48, 48], el: [-78, -78], brow: -1, mouth: -0.9, headDrop: 6};
const SHRINK: Pose = {...NEUTRAL, sh: [4, 4], el: [-20, -20], brow: 1, mouth: -0.8, headDrop: 14, headTilt: -6, eyes: 0.7};

// ---------- the box (origin = bottom centre) ----------
const Box: React.FC<{open?: number; glow?: number; tint?: string; k?: number; rot?: number; lock?: number; fill?: number}> = ({fill = 0, open: open0 = 0, glow = 0, tint = YEL, k = 1, rot = 0, lock = 1}) => { const open = Math.max(open0, fill * 0.24); return (
  <g transform={`scale(${k * (1 + fill * 0.1)} ${k}) rotate(${rot})`}>
    {glow > 0 && <g>
      <defs><radialGradient id={'bx' + tint.slice(1)}><stop offset="0%" stopColor={tint} stopOpacity={0.85} /><stop offset="100%" stopColor={tint} stopOpacity={0} /></radialGradient>
        <linearGradient id={'bm' + tint.slice(1)} x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor={tint} stopOpacity={0.8} /><stop offset="100%" stopColor={tint} stopOpacity={0} /></linearGradient></defs>
      <ellipse cx={0} cy={-70} rx={150 * (0.6 + glow * 0.5)} ry={110 * (0.6 + glow * 0.5)} fill={`url(#bx${tint.slice(1)})`} opacity={glow * 0.8} />
      {open > 0.05 && <path d="M-58 -78 L-130 -330 L130 -330 L58 -78 Z" fill={`url(#bm${tint.slice(1)})`} opacity={glow * open} />}
    </g>}
    {open > 0.05 && <rect x={-60} y={-84} width={120} height={14} fill="#3a2212" />}
    {open > 0.05 && glow > 0 && <rect x={-56} y={-82} width={112} height={10} rx={4} fill={tint} opacity={glow} />}
    {[0, 1, 2, 3, 4, 5].map((i) => { const q = Math.max(0, Math.min(1, fill * 6 - i)); return q > 0 && <g key={i} opacity={q} transform={`translate(${[-34, 30, 0, 48, -14, 20][i]} ${-80 - [6, 14, 12, 20, 24, 30][i] * q}) rotate(${[-14, 12, 4, 24, -8, 14][i]})`}>
      <rect x={-25} y={-15} width={50} height={32} rx={11} fill={i % 2 ? '#fff3cd' : YEL} stroke="#d9a441" strokeWidth={2} /><path d="M-14 -2 H14 M-14 7 H5" stroke={NAVY} strokeWidth={3} strokeLinecap="round" opacity={0.6} /></g>; })}
    <rect x={-66} y={-74} width={132} height={74} rx={8} fill="#a9673a" />
    <rect x={-66} y={-74} width={132} height={14} rx={6} fill="#8a4f29" />
    <path d="M-66 -36 H66" stroke="#8a4f29" strokeWidth={3} opacity={0.6} />
    <rect x={-52} y={-74} width={12} height={74} fill="#d9a441" /><rect x={40} y={-74} width={12} height={74} fill="#d9a441" />
    {glow > 0 && open < 0.05 && <rect x={-60} y={-77} width={120} height={5} rx={2} fill={tint} opacity={glow} />}
    <g transform={`translate(-68 -74) rotate(${-open * 105}) translate(68 74)`}>
      <path d="M-70 -76 V-88 Q-70 -104 -52 -104 H52 Q70 -104 70 -88 V-76 Z" fill="#bb7644" />
      <rect x={-52} y={-104} width={12} height={28} fill="#e7b955" /><rect x={40} y={-104} width={12} height={28} fill="#e7b955" />
    </g>
    {lock > 0 && <g opacity={lock} transform={`translate(0 ${(1 - lock) * 60})`}>
      <path d="M-9 -66 V-76 Q-9 -86 0 -86 Q9 -86 9 -76 V-66" stroke="#dfe6ee" strokeWidth={5} fill="none" /><rect x={-14} y={-68} width={28} height={24} rx={5} fill="#f0c04c" />
      <circle cx={0} cy={-58} r={3.5} fill="#6b4312" /><rect x={-1.6} y={-58} width={3.2} height={8} fill="#6b4312" /></g>}
  </g>
); };
const StageBox: React.FC<{x: number; y: number} & React.ComponentProps<typeof Box>> = ({x, y, ...r}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}><g transform={`translate(${x} ${y})`}><Box {...r} /></g></svg>
);

// ---------- her voice: a glowing speech bubble with moving sound bars (origin = centre) ----------
const Voice: React.FC<{x: number; y: number; k: number; t: number; op?: number; glow?: number}> = ({x, y, k, t, op = 1, glow = 1}) => k <= 0.01 ? null : (
  <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible', opacity: op}}>
    <defs><radialGradient id="vg"><stop offset="0%" stopColor="#ffe9a8" stopOpacity={0.9} /><stop offset="100%" stopColor="#ffd45e" stopOpacity={0} /></radialGradient></defs>
    <g transform={`translate(${x} ${y + Math.sin(t * 3) * 6}) scale(${k})`}>
      <circle r={170} fill="url(#vg)" opacity={0.75 * glow} />
      <path d="M-78 -58 H78 Q100 -58 100 -36 V30 Q100 52 78 52 H-24 L-58 84 L-54 52 H-78 Q-100 52 -100 30 V-36 Q-100 -58 -78 -58 Z" fill={YEL} stroke="#fff3cd" strokeWidth={6} strokeLinejoin="round" />
      {[-52, -26, 0, 26, 52].map((bx, i) => { const h = 16 + 26 * Math.abs(Math.sin(t * 6 + i * 1.1)); return <rect key={i} x={bx - 6} y={-3 - h / 2} width={12} height={h} rx={6} fill={NAVY} />; })}
    </g>
  </svg>
);
export const Say: React.FC<{x: number; y: number; k: number; text: string; side?: 1 | -1; bg?: string; fg?: string; size?: number}> = ({x, y, k, text, side = 1, bg = '#ffffff', fg = NAVY, size = 44}) => k <= 0.01 ? null : (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: `${50 - side * 30}% 120%`, background: bg, color: fg, fontFamily: FONT, fontWeight: 800,
    fontSize: size, padding: '18px 32px', borderRadius: 34, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(5,15,35,0.28)'}}>{text}
    <svg width={44} height={34} style={{position: 'absolute', bottom: -28, left: `calc(${50 - side * 28}% - 22px)`}}><path d={side > 0 ? 'M6 0 L0 34 L40 0 Z' : 'M38 0 L44 34 L4 0 Z'} fill={bg} /></svg>
  </div>
);
const Burst: React.FC<{x: number; y: number; k: number; text: string; t: number}> = ({x, y, k, text, t}) => k <= 0.01 ? null : (
  <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}><g transform={`translate(${x} ${y}) scale(${k}) rotate(${Math.sin(t * 30) * 2})`}>
    <polygon points={new Array(24).fill(0).map((_, i) => { const a = i / 24 * Math.PI * 2, r = i % 2 ? 92 : 128 + (i % 4) * 8; return `${Math.cos(a) * r * 1.25},${Math.sin(a) * r}`; }).join(' ')} fill={RED} stroke="#ffd9d2" strokeWidth={6} strokeLinejoin="round" />
    <text textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={900} fontSize={text.length > 2 ? 72 : 110} fill="#fff">{text}</text></g></svg>
);

// ---------- layered "paper theatre" room; day 0 = blue night, 1 = warm morning ----------
export const mixc = (k: number, a: string, b: string, m?: string) => m ? interpolateColors(k, [0, 0.5, 1], [a, m, b]) : interpolateColors(k, [0, 1], [a, b]);
const Room: React.FC<{day?: number; red?: number; pan?: number; win?: number}> = ({day = 0, red = 0, pan = 0, win = 760}) => {
  const w1 = mixc(red, mixc(day, '#27426d', '#fde3b0', '#b5d6f0'), '#5b2b3c'), w2 = mixc(red, mixc(day, '#1d3458', '#fbd08a', '#8dbbe2'), '#451f30');
  return (
    <AbsoluteFill style={{background: `linear-gradient(${w2}, ${w1} 60%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d={`M0 0 H1080 V260 Q900 330 740 270 Q560 200 380 280 Q190 350 0 250 Z`} fill={mixc(day, '#16294a', '#f6bd6d', '#6ea3d2')} opacity={0.55} />
        <g transform={`translate(${-pan} 0)`}>
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${win + i * 620} 330)`}>
            <rect x={-8} y={-8} width={246} height={306} rx={123} fill={mixc(day, '#4a6796', '#fff7e3', '#f2f8fd')} />
            <rect x={8} y={8} width={214} height={274} rx={107} fill={mixc(day, '#0f2142', '#9fd6f5', '#d5ebfb')} />
            <circle cx={150} cy={90 + (1 - day) * 0} r={34} fill={mixc(day, '#e9eefc', '#ffd45e')} />
            {day < 0.45 && [[60, 80], [80, 170], [180, 190], [110, 230]].map(([a, b], j) => <circle key={j} cx={a} cy={b} r={3.5} fill="#fff" opacity={0.8 - day * 1.7} />)}
            <path d="M115 8 V282 M8 150 H222" stroke={mixc(day, '#4a6796', '#fff7e3', '#f2f8fd')} strokeWidth={9} /></g>)}
        </g>
        <rect x={0} y={G - 34} width={1080} height={34} fill={mixc(day, '#345686', '#fff2d6', '#e6f1fa')} opacity={0.8} />
        <rect x={0} y={G} width={1080} height={750} fill={mixc(red, mixc(day, '#14264a', '#e8a95f', '#3a6ea5'), '#321625')} />
        <ellipse cx={540} cy={G + 30} rx={470} ry={46} fill={mixc(day, '#25457a', '#f7c983', '#5f93c8')} opacity={0.7} />
      </svg>
    </AbsoluteFill>
  );
};
const Stool: React.FC<{x: number; day?: number}> = ({x, day = 0}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${x} ${G})`}>
    <path d="M-70 -160 L-86 6 M70 -160 L86 6" stroke={mixc(day, '#6f8fbd', '#b9783f')} strokeWidth={14} strokeLinecap="round" /><path d="M-78 -70 H78" stroke={mixc(day, '#5a7aa8', '#a9673a')} strokeWidth={10} />
    <rect x={-105} y={-178} width={210} height={24} rx={12} fill={mixc(day, '#86a5d0', '#d49355')} /></g></svg>
);
const PILE = [['#ffffff', 124, 0], ['#8fc3ee', 112, 5], ['#f3d27a', 126, -4], ['#ffffff', 108, 6], ['#d98f86', 118, -5]] as const;
const Wipe: React.FC<{t: number; at: number}> = ({t, at}) => {
  const a = ramp(t, at - 0.28, at, io), b = ramp(t, at, at + 0.28, io);
  return a <= 0 || b >= 1 ? null : <AbsoluteFill style={{background: YEL, clipPath: `inset(0 ${(1 - a) * 100}% 0 ${b * 100}%)`}} />;
};
const Drop: React.FC<{x: number; y: number; op: number}> = ({x, y, op}) => <div style={{position: 'absolute', left: x, top: y, fontSize: 38, opacity: op}}>💧</div>;

// something she does not say: a yellow note that can fly into the box
const Note: React.FC<{x: number; y: number; k: number; text: string; rot?: number; op?: number; size?: number}> = ({x, y, k, text, rot = 0, op = 1, size = 44}) => k <= 0.01 ? null : (
  <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `translate(-50%,-50%) scale(${k}) rotate(${rot}deg)`, background: YEL, border: '5px solid #fff3cd', color: NAVY, fontFamily: FONT, fontWeight: 800, fontSize: size,
    padding: '14px 26px', borderRadius: 30, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(5,15,35,0.3)'}}>{text}</div>
);
const BX = 905, BY = G + 24, BK = 1.35;
const Swallow: React.FC<{t: number; f: number; fps: number; at: number; go: number; x: number; y: number; text: string; size?: number}> = ({t, f, fps, at, go, x, y, text, size}) => {
  const g = ramp(t, go, go + 0.6, io);
  return g >= 1 ? null : <Note x={interpolate(g, [0, 1], [x, BX])} y={interpolate(g, [0, 1], [y, BY - 130]) - Math.sin(g * Math.PI) * 130} k={pop(f, at, fps) * (1 - g * 0.65)} rot={g * 25} text={text} size={size} />;
};
export const PARTNER: Look = {skin: '#dba67e', hair: '#3b2a20', shirt: '#e0a83c', pants: '#2b3a52', style: 'curly'};
const WORRY: Pose = {...NEUTRAL, brow: 0.9, mouth: -0.3};
const TIREDP: Pose = {...NEUTRAL, sh: [4, 4], el: [-6, -6], brow: 0.9, mouth: -0.4, headDrop: 12, headTilt: 5, eyes: 0.5};
const SMILE: Pose = {...NEUTRAL, brow: 0.8, mouth: 0.5};       // smiles, but the brows give her away
const ASK: Pose = {...HAPPY, sh: [7, 34], el: [-6, 42], open: [false, true]};
const STOP: Pose = {...NEUTRAL, sh: [7, 58], el: [-6, 120], open: [false, true]};          // raised palm: "no"

export const LaCaja: React.FC = () => {
  loadFont();
  const F = useCurrentFrame(); const {fps} = useVideoConfig(); const R = F / fps, ins = R >= INS[0] && R < INS[1], T = R < INS[1] ? R : R - GAP, late = T >= LAST, t = late ? T - SHIFT : T, f = t * fps;
  const blink = (() => { const m = (t + 0.6) % 3.1; return m < 0.13 ? Math.sin((m / 0.13) * Math.PI) : 0; })();
  const breath = Math.sin(t * 2.2);
  const B = [0, 3.2, 5.4, 8.05, 11.95, 15.25, 19.4, 22.6, 25.9, 28.95, 33.2, 36.1, 38.8, 42.15, 45.4, 49.3];
  const fade = (a: number) => (a > 11 && a < 33) || a > 45 ? 1 : ramp(t, a, a + 0.2);   // clean cuts between bright rooms
  const base = {blink, breath, op: 1};
  // the box stays in the same corner in every example, a little fuller each time
  const corner = (from: number, land: number, step: number) => {
    const gulp = Math.max(0, Math.sin(ramp(t, land - 0.1, land + 0.3, (x) => x) * Math.PI)), fill = (from + ramp(t, land, land + 0.2) * step) / 6;
    return <StageBox x={BX} y={BY} k={BK * (1 + gulp * 0.12)} open={ramp(t, land - 0.6, land - 0.35) * (1 - ramp(t, land + 0.1, land + 0.35)) * 0.85} glow={0.25 + gulp * 0.5} fill={fill} lock={0} />;
  };
  let scene: React.ReactNode;

  if (T >= DEF[0] && !late) {
    const wheel = (k: number) => <g transform={`scale(${k})`}><circle r={46} fill="none" stroke="#2b3a52" strokeWidth={15} /><path d="M-42 0 H42 M0 -42 V42" stroke="#2b3a52" strokeWidth={11} /><circle r={14} fill={YEL} /></g>;
    const boxes = (n: number) => <g>{PILE.slice(0, 4).map(([c, w, r], i) => { const k = Math.max(0, Math.min(1, n - i)); return <g key={i} opacity={k} transform={`translate(${150 + r} ${392 - i * 31 - (1 - k) * 120}) rotate(${r * 0.5})`}><rect x={-w / 2} y={-29} width={w} height={28} rx={5} fill={c} stroke="#23395d" strokeWidth={2.5} /><path d={`M${-w / 2 + 12} -15 H${w / 2 - 30}`} stroke="#23395d" strokeWidth={3} opacity={0.35} /></g>; })}</g>;
    if (T < DEF[1]) {
      const z = ramp(T, DEF[0], DEF[1], (x) => x);
      scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%, #6fa3d8, #1d3458 78%)'}}>
        <Person {...base} x={540} y={G + 330} scale={1.6 + z * 0.08} look={WOMAN} pose={{...HB, brow: 0.7, mouth: 0.05, headTilt: -4 + z * 6}} holdFront={<g transform="translate(150 392)"><Box glow={0.4} /></g>} /></AbsoluteFill>;
    } else if (T < DEF[2]) {
      const a = pop(f, 39.1, fps), k = pop(f, 39.8, fps, {damping: 11, stiffness: 170, mass: 0.7});
      scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #2f5b96, #16294a 80%)'}}>
        <StageBox x={540} y={620} k={2.1 * pop(f, 37.8, fps)} glow={0.6} lock={1} />
        <div style={{position: 'absolute', top: 750, width: '100%', textAlign: 'center', fontFamily: FONT}}>
          <div style={{fontSize: 58, fontWeight: 700, color: '#bcd6f5', opacity: Math.min(1, a)}}>esquema de</div>
          <div style={{fontSize: 108, fontWeight: 900, color: YEL, transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k)}}>SUBYUGACIÓN</div>
          <div style={{margin: '18px auto 0', height: 8, borderRadius: 8, background: SKY, width: 760 * ramp(T, 40.1, 40.7, out)}} /></div></AbsoluteFill>;
    } else if (T < DEF[3]) {
      // gives up control: hands over the steering wheel
      const g = ramp(T, 41.35, 42.05, io);
      scene = <AbsoluteFill><Room day={0.5} win={425} />
        <Person {...base} x={250} y={G} scale={1.08} look={PARTNER} pose={{...HAPPY, sh: [7, 34], el: [-6, 50], open: [false, true]}} lookX={5} />
        <Person {...base} x={800} y={G} scale={1.08} look={WOMAN} pose={mix({...SMILE, sh: [34, 7], el: [50, -6], open: [true, false]}, {...SMILE, mouth: 0.2, headDrop: 6}, ramp(T, 41.9, 42.3))} lookX={-5} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${interpolate(g, [0, 1], [592, 455])} ${G - 368 - Math.sin(g * Math.PI) * 70}) rotate(${-g * 180})`}>{wheel(1.35)}</g></svg></AbsoluteFill>;
    } else if (T < DEF[4]) {
      // feels forced: everyone asks, the pile grows
      const n = ramp(T, 42.8, 43.9, (x) => x) * 4, press = ramp(T, 43.2, 44.2);
      scene = <AbsoluteFill><Room day={0.5 - press * 0.25} win={-60} />
        <Person {...base} x={200 + press * 35} y={G} scale={1.04 + press * 0.08} look={PARTNER} pose={{...ASK, brow: -0.3 * press, mouth: 0.6 - press * 0.7}} lookX={5} /><Person {...base} x={890 - press * 35} y={G} scale={1.06 + press * 0.08} look={FRIEND} pose={{...HAPPY, brow: -0.3 * press, mouth: 0.6 - press * 0.7, sh: [34, 7], el: [42, -6], open: [true, false]}} lookX={-5} />
        <Person {...base} x={545} y={G + n * 3} scale={1.04 - press * 0.08} look={WOMAN} pose={{...HB, brow: 0.7 + press * 0.3, mouth: 0.1 - press * 0.45, headDrop: press * 9, lean: Math.sin(T * 7) * 1.5}} holdFront={boxes(n)} /></AbsoluteFill>;
    } else if (T >= DEF[5] && T < 50.75) {
      // says no, kindly
      const no = pop(f, 49.55, fps, {damping: 11, stiffness: 170, mass: 0.7});
      scene = <AbsoluteFill><Room day={0.5} win={425} /><StageBox x={BX} y={BY} k={BK} open={1} glow={0.35} lock={0} />
        <Person {...base} x={210} y={G} scale={0.98} look={COLLEAGUE} pose={mix(ASK, {...CALM, sh: [7, 14]}, ramp(T, 50.0, 50.4))} lookX={5} />
        <Person {...base} x={560} y={G} scale={1.08} look={WOMAN} pose={mix(CALM, {...HAPPY, mouth: 0.35, sh: STOP.sh, el: STOP.el, open: STOP.open, headTilt: -3}, Math.min(1, no))} lookX={-4} />
        <Say x={250} y={500} k={pop(f, 48.15, fps) * (1 - ramp(T, 49.4, 49.55))} text="¿Me ayudas?" side={1} />
        <Say x={600} y={450} k={Math.min(1.1, no)} text="Hoy no puedo" side={-1} bg={YEL} size={60} /></AbsoluteFill>;
    } else if (T >= DEF[5]) {
      // says what she wants; someone dislikes it and she stays calm
      const say = pop(f, 51.25, fps, {damping: 11, stiffness: 170, mass: 0.7}), ugh = ramp(T, 52.65, 53.0);
      scene = <AbsoluteFill><Room day={0.5} win={160} /><StageBox x={BX} y={BY} k={BK} open={1} glow={0.35} lock={0} />
        <Person {...base} x={210} y={G} scale={1.04} look={PARTNER} pose={mix({...ASK}, {...NEUTRAL, sh: [30, 30], el: [-95, -95], brow: -0.4, mouth: -0.45}, ugh)} lookX={5} />
        <Person {...base} x={560} y={G} scale={1.08} look={WOMAN} pose={mix(CALM, {...HAPPY, mouth: 0.75 - ugh * 0.35, sh: [30, 7], el: [-104, -6], headTilt: -3}, Math.min(1, say))} lookX={-4 + ugh * 4} />
        <Say x={215} y={575} k={pop(f, 50.8, fps) * (1 - ramp(T, 52.45, 52.65))} text="¿Pizza?" side={1} />
        <Say x={660} y={430} k={Math.min(1.1, say)} text="Yo quiero tacos 🌮" side={-1} bg={YEL} size={54} />
        {ugh > 0 && <Say x={215} y={575} k={pop(f, 52.8, fps)} text="Mmm…" side={1} />}</AbsoluteFill>;
    } else {
      // it is fear: three things she is afraid of
      const at = [45.1, 46.1, 47.1];
      const P = [{l: COLLEAGUE, bg: '#a8632f', p: {...NEUTRAL, sh: [30, 30], el: [-95, -95], brow: -0.8, mouth: -0.7} as Pose}, {l: PARENT, bg: '#7a2f3b', p: AKIMBO}, {l: PARTNER, bg: '#3d6fa6', p: {...CALM, back: true} as Pose}];
      scene = <AbsoluteFill><Room win={-400} />
        {P.map((q, i) => { const k = pop(f, at[i], fps, {damping: 13, stiffness: 170, mass: 0.7}), go = i === 2 ? ramp(T, 47.25, 47.92) : 0; return k > 0.01 && <div key={i} style={{position: 'absolute', left: 60 + i * 327, top: 200, width: 306, height: 430, borderRadius: 36, overflow: 'hidden', background: q.bg, border: '7px solid #ffffff', transform: `translateY(${(1 - k) * -60}px) scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k)}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}><Person {...base} x={146 + go * 100} y={i === 2 ? 470 : 660} scale={(i === 2 ? 0.68 : 0.98) - go * 0.16} look={q.l} pose={q.p} op={1 - go * 0.5} /></div></div>; })}
        <Person {...base} x={540 + Math.sin(T * 38) * 2.5} y={G} scale={0.86} look={WOMAN} pose={{...HB, brow: 1, mouth: -0.45, headDrop: 6 + 5 * ramp(T, 45, 47.3)}} lookX={T < 46.1 ? -5 : T < 47.1 ? 0 : 5} holdFront={<g transform="translate(150 392)"><Box glow={0.3} /></g>} /><Vignette k={0.35} /></AbsoluteFill>;
    }
  } else if (ins) {
    // disagrees, but goes along
    const nod = ramp(t, 24.95, 25.2);
    scene = <AbsoluteFill><Room day={0.5} win={-250} />{corner(4, 25.85, 0.5)}
      <Person {...base} x={215} y={G} scale={1.02} look={FRIEND} pose={{...HAPPY, sh: [7, 30], el: [-6, 50 + Math.sin(t * 6) * 10], open: [false, true]}} lookX={5} />
      <Person {...base} x={560} y={G} scale={1.05} look={WOMAN} pose={mix({...WORRY, brow: -0.25, mouth: -0.4, sh: [7, 28], el: [-6, -100], headTilt: 4}, {...SMILE, headDrop: nod * Math.max(0, Math.sin((t - 25) * 9)) * 9}, nod)} lookX={-4} />
      <Say x={270} y={500} k={pop(f, 22.7, fps) * (1 - ramp(t, 24.6, 24.8))} text="Así es mejor, ¿no?" side={1} size={42} />
      <Say x={610} y={490} k={pop(f, 24.9, fps)} text="Sí, tienes razón" side={-1} size={50} />
      <Swallow t={t} f={f} fps={fps} at={23.1} go={25.25} x={825} y={535} text="No estoy de acuerdo" size={36} /></AbsoluteFill>;
  } else if (t < B[1]) {
    // little Ana says what she wants
    const no = pop(f, 2.1, fps, {damping: 10, stiffness: 170, mass: 0.7});
    scene = <AbsoluteFill><Room win={-90} />
      <Person {...base} x={400 + Math.min(1, no) * 0} y={G} scale={0.86} headScale={1.55} look={GIRL} lookX={4 + ramp(t, 2.2, 2.4) * Math.sin((t - 2.2) * 13) * 4} pose={mix(HAPPY, {...STOP, mouth: -0.45, brow: -0.35, headTilt: Math.sin((t - 2.1) * 13) * 5}, Math.min(1, no))} />
      <Say x={690} y={690} k={no} text="No quiero" side={1} bg={YEL} size={64} />
      <Hook f={f} fps={fps} plain={['¿Te', 'cuesta']} hot={['decir que no?']} hide={ramp(t, 2.75, 3.1)} top={190} /></AbsoluteFill>;
  } else if (t < B[2]) {
    const mad = ramp(t, 3.7, 4.05, out), cower = ramp(t, 3.95, 4.4), shake = mad * (1 - ramp(t, 4.6, 5.2)) * Math.sin(t * 34) * 6;
    scene = <AbsoluteFill><AbsoluteFill style={{transform: `translateX(${shake}px)`}}><Room red={mad * 0.9} win={90} />
      <Person {...base} x={800} y={G + 160 + (1 - mad) * 40} scale={1.75 + mad * 0.18} look={PARENT} pose={mix({...NEUTRAL, brow: 0, mouth: -0.1}, AKIMBO, mad)} lookX={-6} />
      <Person {...base} x={270} y={G} scale={0.82 - cower * 0.05} headScale={1.55} look={GIRL} lookX={5} pose={mix({...STOP, mouth: -0.45, brow: -0.2}, SHRINK, cower)} />
      <Note x={330} y={650 + cower * 130} k={0.9 * (1 - cower * 0.75)} op={1 - cower * 0.9} text="No quiero" rot={cower * -14} />
      <Burst x={410} y={430} k={pop(f, 3.85, fps, {damping: 9, stiffness: 200, mass: 0.6})} text="¡!" t={t} /></AbsoluteFill><Vignette k={0.25 + mad * 0.35} /></AbsoluteFill>;
  } else if (t < B[3]) {
    const z = ramp(t, B[2], B[3], (x) => x), hush = pop(f, 6.8, fps);
    scene = <AbsoluteFill style={{opacity: fade(B[2])}}><Room win={-250} />
      <Person {...base} x={540} y={G + 250} scale={1.35 + z * 0.06} headScale={1.5} look={GIRL} pose={mix({...WORRY, headDrop: 6}, {...WORRY, mouth: 0, headDrop: 10, eyes: 0.6}, Math.min(1, hush))} lookX={-3} />
      <div style={{position: 'absolute', left: 540, top: 410, transform: `translate(-50%,-50%) scale(${hush})`, background: '#fff', color: NAVY, fontFamily: FONT, fontWeight: 800, fontSize: 58, padding: '30px 50px', borderRadius: 80, whiteSpace: 'nowrap'}}>Mejor me callo…
        <div style={{position: 'absolute', bottom: -30, left: '56%', width: 34, height: 34, borderRadius: 20, background: '#fff'}} /><div style={{position: 'absolute', bottom: -62, left: '54%', width: 20, height: 20, borderRadius: 20, background: '#fff'}} /></div>
      <Vignette k={0.35} /></AbsoluteFill>;
  } else if (t < B[4]) {
    // what she wants to say goes into the box
    const close = ramp(t, 11.25, 11.55, io), sx = 770, sy = G - 178;
    const L = [['No quiero', 8.5], ['Tengo miedo', 9.35], ['No me gusta', 10.2]] as const;
    const inside = L.reduce((a, [, at]) => a + ramp(t, at + 0.85, at + 0.95), 0);
    scene = <AbsoluteFill style={{opacity: fade(B[3])}}><Room win={120} /><Stool x={sx} />
      <StageBox x={sx} y={sy} k={1.5} open={ramp(t, 8.15, 8.45) * (1 - close)} glow={0.3 + inside * 0.12 * (1 - close)} fill={0} lock={ramp(t, 11.5, 11.65)} />
      <Person {...base} x={310} y={G} scale={0.86} headScale={1.55} look={GIRL} lookX={5} pose={mix({...WORRY, sh: [7, 46], el: [-6, 34], open: [false, true]}, {...WORRY, sh: [7, 26], headDrop: 6}, close)} />
      {L.map(([w, at], i) => { const g = ramp(t, at + 0.25, at + 0.9, io); return g < 1 && <Note key={i} x={interpolate(g, [0, 1], [430, sx])} y={interpolate(g, [0, 1], [560, sy - 130]) - Math.sin(g * Math.PI) * 120} k={pop(f, at, fps) * (1 - g * 0.7)} rot={g * 20} text={w} />; })}</AbsoluteFill>;
  } else if (t < B[5]) {
    const g = ramp(t, 12.35, 12.95, out), zoom = ramp(t, 13.2, 13.9, io), walk = 1 - ramp(t, 13.0, 13.25), s = Math.sin(t * Math.PI * 3.4) * walk;
    const fill = (1 + ramp(t, 14.35, 14.5)) / 6, drop = ramp(t, 13.85, 14.4, io);
    const held = <g transform="translate(150 392)"><Box glow={0.25 + zoom * 0.3} fill={fill} lock={0} /></g>;
    const sc = 0.86 + 0.24 * g, bob = -Math.abs(s) * 8, pose = {...HB, leg: [s * 11, -s * 11] as [number, number]};
    scene = <AbsoluteFill style={{opacity: fade(B[4])}}><AbsoluteFill style={{transform: `scale(${1 + zoom * 0.75})`, transformOrigin: `540px ${G - 330}px`}}>
      <Room day={g * 0.5} pan={(t - B[4]) * 230 * (0.4 + 0.6 * walk)} />
      {g < 1 && <Person {...base} x={540} y={G + bob} scale={sc} headScale={1.55 - 0.55 * g} look={GIRL} pose={pose} op={1 - g} holdFront={held} />}
      <Person {...base} x={540} y={G + bob} scale={sc} headScale={1.3 - 0.3 * g} look={WOMAN} pose={{...pose, headDrop: zoom * 5}} op={g} holdFront={held} />
      {drop > 0 && drop < 1 && <Note x={660 - drop * 110} y={570 + drop * 300} k={0.62 * Math.min(1, drop * 5) * (1 - drop * 0.45)} rot={drop * 30} text="…" size={60} />}</AbsoluteFill><Vignette k={0.2} /></AbsoluteFill>;
  } else if (t < B[6]) {
    // tired, but says yes
    const yes = ramp(t, 17.3, 17.55), at = [17.45, 17.75, 18.05], arm = mix(TIREDP, {...HB, brow: 0.9, mouth: 0.35, headDrop: 6}, yes);
    scene = <AbsoluteFill style={{opacity: fade(B[5])}}><Room day={0.5} win={-60} />{corner(2, 18.75, 1)}
      <Person {...base} x={210} y={G} scale={0.98} look={COLLEAGUE} pose={mix(ASK, {...HAPPY, sh: [7, 20]}, ramp(t, 18.1, 18.4))} lookX={5} />
      <Person {...base} x={560} y={G + yes * 6} scale={1.06} look={WOMAN} pose={arm} lookX={-3}
        holdFront={<g>{PILE.slice(0, 3).map(([c, w, r], i) => { const k = ramp(t, at[i], at[i] + 0.18, out); return <g key={i} opacity={k} transform={`translate(${150 + r} ${392 - i * 31 - (1 - k) * 160}) rotate(${r * 0.5})`}><rect x={-w / 2} y={-29} width={w} height={28} rx={5} fill={c} stroke="#23395d" strokeWidth={2.5} /><path d={`M${-w / 2 + 12} -15 H${w / 2 - 30}`} stroke="#23395d" strokeWidth={3} opacity={0.35} /></g>; })}</g>} />
      <Say x={250} y={510} k={pop(f, 16.35, fps)} text="¿Me ayudas?" side={1} />
      <Say x={575} y={480} k={pop(f, 17.35, fps, {damping: 9, stiffness: 200, mass: 0.6})} text="Sí…" side={-1} size={60} />
      <Swallow t={t} f={f} fps={fps} at={15.55} go={18.15} x={865} y={590} text="Estoy cansada" size={38} /></AbsoluteFill>;
  } else if (t < B[7]) {
    // wants tacos
    const say = ramp(t, 21.2, 21.45);
    scene = <AbsoluteFill style={{opacity: fade(B[6])}}><Room day={0.5} win={425} />{corner(3, 22.1, 1)}
      <Person {...base} x={210} y={G} scale={1.02} look={PARTNER} pose={{...HAPPY, sh: [7, 7 + 26 * (1 - say)], el: [-6, -6 + 50 * (1 - say)], open: [false, say < 0.6]}} lookX={5} />
      <Person {...base} x={560} y={G} scale={1.04} look={WOMAN} pose={mix({...HAPPY, mouth: 0.7}, SMILE, say)} lookX={-4} />
      <Say x={255} y={500} k={pop(f, 19.5, fps) * (1 - ramp(t, 20.95, 21.15))} text="¿Qué cenamos?" side={1} />
      <Say x={620} y={490} k={pop(f, 21.25, fps)} text="Lo que tú quieras" side={-1} size={48} />
      <Swallow t={t} f={f} fps={fps} at={19.85} go={21.5} x={810} y={650} text="Tacos 🌮" size={46} /></AbsoluteFill>;
  } else if (t < B[8]) {
    // the partner decides everything
    const mute = ramp(t, 24.5, 24.8);
    scene = <AbsoluteFill style={{opacity: fade(B[7])}}><Room day={0.5} win={160} />{corner(4.5, 25.45, 0.5)}
      <Person {...base} x={230} y={G} scale={1.06} look={PARTNER} pose={{...HAPPY, sh: [7, 32], el: [-6, 46 + Math.sin(t * 6) * 14], open: [false, true], mouth: 0.5 + 0.4 * Math.sin(t * 13)}} lookX={5} />
      <Person {...base} x={590} y={G} scale={1.0 - mute * 0.03} look={WOMAN} pose={mix({...CALM, mouth: 0.5, brow: 0.3}, {...WORRY, headDrop: 10, headTilt: 5, mouth: -0.2}, mute)} lookX={-5} />
      {(['Vamos al cine', 'Yo elijo la casa', 'Y nos vamos el lunes'] as const).map((w, i) => <Say key={i} x={[270, 320, 380][i]} y={[560, 450, 340][i]} k={pop(f, [22.75, 23.35, 23.95][i], fps)} text={w} size={40} side={1} />)}
      <Swallow t={t} f={f} fps={fps} at={24.3} go={24.85} x={760} y={590} text="Yo quería…" size={42} /></AbsoluteFill>;
  } else if (t < B[9]) {
    // something hurts
    const hurt = pop(f, 26.3, fps, {damping: 9, stiffness: 200, mass: 0.6}), hide = ramp(t, 27.6, 27.9), g = ramp(t, 28.05, 28.6, io);
    scene = <AbsoluteFill style={{opacity: fade(B[8])}}><Room day={0.4} win={425} />{corner(5, 28.6, 1)}
      <Person {...base} x={480} y={G + 30} scale={1.2} look={WOMAN} pose={mix({...WORRY, sh: [30, 4], el: [-100, -6], mouth: -0.7, headDrop: 8, headTilt: -5}, {...SMILE, mouth: 0.6}, hide)} />
      <Say x={520} y={440} k={pop(f, 27.75, fps)} text="No pasa nada" side={-1} size={52} />
      {g < 1 && <div style={{position: 'absolute', left: interpolate(g, [0, 1], [610, BX]), top: interpolate(g, [0, 1], [800, BY - 130]) - Math.sin(g * Math.PI) * 180, transform: `translate(-50%,-50%) scale(${hurt * (1 - g * 0.5)}) rotate(${g * 40}deg)`, fontSize: 120}}>💔</div>}
      {t > 26.6 && t < 27.6 && <Drop x={410} y={655 + ramp(t, 26.6, 27.5) * 45} op={1 - ramp(t, 27.3, 27.6)} />}</AbsoluteFill>;
  } else if (t < B[10]) {
    // nothing else fits... it bursts
    const build = ramp(t, 29.6, 32.1), blow = pop(f, 32.15, fps, {damping: 9, stiffness: 200, mass: 0.6}), boom = ramp(t, 32.15, 32.75, out), done = t > 32.15;
    const sh = (done ? 1 - ramp(t, 32.15, 32.9) : build * 0.8) * Math.sin(t * 42) * 9;
    const tr = ramp(t, 30.35, 30.85, io), bounce = ramp(t, 30.85, 31.4, out);
    const all = [['¡No quiero!', -300, -500], ['¡Estoy cansada!', 230, -590], ['¡Quiero tacos!', -290, -270], ['¡Me duele!', 330, -370], ['¡Yo opino!', 340, -160], ['¡No me gusta!', -40, -730]] as const;
    scene = <AbsoluteFill style={{opacity: fade(B[9])}}><AbsoluteFill style={{transform: `translateX(${sh}px) scale(${1 + build * 0.07})`, transformOrigin: '540px 900px'}}><Room day={0.4 * (1 - build)} red={build * 0.85} win={425} />
      <Person {...base} x={540} y={G + 60} scale={1.3} look={WOMAN} pose={mix(mix({...HB, brow: 0.8, mouth: -0.3}, {...HB, brow: -0.6, mouth: -0.6}, build), {...HB, sh: [62, 62], el: [62, 62], open: [true, true], brow: -1, mouth: -1.2, headDrop: -4}, Math.min(1, blow))}
        holdFront={<g transform="translate(150 392)"><Box k={1.15} fill={done ? 0 : 1} open={Math.min(1.05, blow)} glow={done ? 1 : 0.3 + build * 0.6} tint={RED} rot={sh * 0.5} lock={0} /></g>} />
      {!done && tr > 0 && <Note x={interpolate(tr, [0, 1], [800, 610]) + bounce * 250} y={interpolate(tr, [0, 1], [420, 830]) - Math.sin(bounce * Math.PI) * 160 + bounce * 260} k={0.9} rot={tr * 12 + bounce * 60} op={1 - ramp(t, 31.25, 31.45)} text="…" size={56} />}
      {done && all.map(([w, dx, dy], i) => <Note key={i} x={540 + dx * boom * 0.82} y={960 + dy * boom} k={0.3 + boom * 0.75} rot={(i % 2 ? 1 : -1) * (6 + 3 * Math.sin(t * 8 + i))} text={w} size={42} />)}</AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: done ? 0.55 * (1 - ramp(t, 32.15, 32.4)) : 0}} /><Vignette k={0.25} /></AbsoluteFill>;
  } else if (t < B[11]) {
    // fear: what if they leave me?
    const away = ramp(t, 34.4, 36.0, io), st = Math.sin(t * Math.PI * 3) * 9 * Math.min(1, away * 4), turn = t > 34.5;
    scene = <AbsoluteFill style={{opacity: fade(B[10])}}><Room win={425} />
      <Person {...base} x={210 - away * 130} y={G - 60} scale={0.88} look={PARTNER} op={0.75 - away * 0.4} pose={{...CALM, mouth: -0.3, brow: 0, back: turn, leg: [st, -st]}} />
      <Person {...base} x={870 + away * 130} y={G - 60} scale={0.84} look={COLLEAGUE} op={0.75 - away * 0.4} pose={{...CALM, mouth: -0.3, brow: 0, back: turn, leg: [-st, st]}} />
      <Person {...base} x={540} y={G + 30} scale={1.15} look={WOMAN} pose={mix({...WORRY, mouth: -0.5}, {...SHRINK, sh: [22, 22], el: [-70, -70]}, ramp(t, 33.6, 34.2))} lookX={Math.sin(t * 2.5) * 4} />
      <Say x={540} y={420} k={pop(f, 34.5, fps)} text="¿Y si me dejan?" side={1} size={56} />
      <Vignette k={0.55} /></AbsoluteFill>;
  } else {
    // she gives the girl her voice back
    const op = pop(f, 49.55, fps, {damping: 12, stiffness: 140, mass: 0.8}), rise = ramp(t, 49.6, 50.7, out), day = 0.5 + 0.5 * ramp(t, 49.6, 51.2, io), full = pop(f, 50.95, fps, {damping: 9, stiffness: 140, mass: 0.7});
    scene = <AbsoluteFill style={{opacity: fade(B[15])}}><Room day={day} win={-190} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 60% 35%, rgba(255,225,140,0.5), transparent 60%)', opacity: day}} /><Stool x={800} day={day} />
      {full > 0.01 && new Array(18).fill(0).map((_, i) => { const a = i / 18 * Math.PI * 2 + 0.2, r = 180 + (i % 3) * 90 + (t - 51) * 50, e = Math.min(1, full);
        return <div key={i} style={{position: 'absolute', left: 600 + Math.cos(a) * r * e * 1.15 - 9, top: 440 + Math.sin(a) * r * e * 0.8 - 9, width: 12 + (i % 3) * 6, height: 12 + (i % 3) * 6, borderRadius: 20, background: i % 2 ? '#fff' : YEL, opacity: 0.9 * (1 - ramp(t, 52.2, 53.1))}} />; })}
      <StageBox x={800} y={G - 178} k={1.35} open={Math.min(1.05, op)} glow={0.4 + 0.5 * Math.min(1, op)} lock={0} />
      <Person {...base} x={235} y={G} scale={0.76} headScale={1.55} look={GIRL} pose={mix({...CALM, mouth: 0.1, brow: 0.5}, {...HAPPY, sh: [78, 7], el: [78, -6], open: [true, false]}, ramp(t, 50.4, 51.2))} lookX={6} />
      <Person {...base} x={500} y={G} scale={1.06} look={WOMAN} pose={mix({...CALM, sh: [54, 7], el: [-4, -6], headTilt: 4}, {...HAPPY, sh: [54, 7], el: [-4, -6], headTilt: -4}, ramp(t, 50.2, 50.8))} lookX={6} />
      <Voice x={interpolate(rise, [0, 1], [800, 600])} y={interpolate(rise, [0, 1], [G - 300, 420])} k={0.2 + rise * 0.7 + Math.min(1.1, full) * 0.6} t={t} op={Math.min(1, op * 1.5)} /></AbsoluteFill>;
  }
  return <AbsoluteFill style={{background: '#1d3458', fontFamily: FONT}}>{scene}
    <Wipe t={R} at={B[4]} /><Wipe t={R} at={DEF[5] + GAP} />
    <Captions t={R} words={WORDS} end={61.1} top={1225} left={70} width={860} />
    {late && <EndCard t={t} f={f} fps={fps} end={CAJA_END} />}<Audio src={staticFile('ep05_caja.mp3')} /></AbsoluteFill>;
};

export const CajaPortada: React.FC = () => { loadFont(); return (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffffff 0%, #e4f0fb 55%, #c9e0f5 100%)', fontFamily: FONT}}>
    <div style={{position: 'absolute', top: 70, width: '100%', display: 'flex', justifyContent: 'center'}}><Img src={staticFile('logo_hd.png')} style={{width: 200}} /></div>
    <div style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', lineHeight: 1.05}}><div style={{fontSize: 100, fontWeight: 900, color: NAVY}}>¿Te cuesta</div><div style={{fontSize: 122, fontWeight: 900, color: SKY, fontStyle: 'italic', marginTop: 6}}>decir que no?</div></div>
    <svg width={1080} height={1920} style={{position: 'absolute'}}><ellipse cx={540} cy={1530} rx={420} ry={56} fill={NAVY} opacity={0.12} /></svg>
    <Person x={540} y={1530} scale={1.36} look={WOMAN} op={1} pose={{...HB, brow: 0.7, mouth: -0.2, headTilt: -4}} holdFront={<g transform="translate(150 392)"><Box glow={0.7} /></g>} />
    <div style={{position: 'absolute', bottom: 170, width: '100%', display: 'flex', justifyContent: 'center'}}><div style={{padding: '18px 44px', borderRadius: 50, background: NAVY, color: '#fff', fontSize: 46, fontWeight: 800}}>Subyugación</div></div>
  </AbsoluteFill>); };
