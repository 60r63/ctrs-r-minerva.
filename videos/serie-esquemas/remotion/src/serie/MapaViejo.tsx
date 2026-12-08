import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, interpolateColors, Easing} from 'remotion';
import {Person, Pose, NEUTRAL, mix, Look} from '../Person';
import {C, ramp, pop, out, io, FONT, Captions, Hook, EndCard, buildCaptions, loadFont, CrayonDefs, Vignette} from './common';
import TIMES from './ep01_words.json';

export const MAPA_END = 22.0;
export const MAPA_DUR = MAPA_END + 4.0;
const CHUNKS = ['Un niño dibujó un mapa', 'de su barrio para no perderse,', 'y le sirvió.', 'Creció, se fue a otra ciudad…',
  'y siguió usando el mismo mapa.', 'Se perdía,', 'y pensaba que el problema era él.', 'Un esquema es eso:',
  'un mapa que hiciste de niño', 'para sobrevivir.', 'No estaba mal…', 'solo que ya no es tu ciudad.'];
const WORDS = buildCaptions(CHUNKS, TIMES as number[][]);

const KID: Look = {skin: '#f1c7a1', hair: '#5a3822', shirt: '#f0a03a', pants: '#3f6c9c', style: 'short'};
const ADULT: Look = {skin: '#e9bb93', hair: '#4a2f1d', shirt: '#c7792f', pants: '#2f4257', style: 'short'};
const lookMix = (k: number): Look => ({
  skin: interpolateColors(k, [0, 1], [KID.skin, ADULT.skin]), hair: interpolateColors(k, [0, 1], [KID.hair, ADULT.hair]),
  shirt: interpolateColors(k, [0, 1], [KID.shirt, ADULT.shirt]), pants: interpolateColors(k, [0, 1], [KID.pants, ADULT.pants]), style: 'short'});

const HAPPY: Pose = {...NEUTRAL, brow: 0.1, mouth: 0.7};
const DRAW: Pose = {...HAPPY, sh: [7, 128], el: [-6, -40], headTilt: 8};
const HOLD: Pose = {...NEUTRAL, sh: [30, 30], el: [-120, -120], brow: 0.2, mouth: 0.1, headDrop: 6, headTilt: 0};
const LOST: Pose = {...NEUTRAL, sh: [22, 22], el: [-10, -10], brow: 0.9, mouth: -0.6, headTilt: -6};
const SELF: Pose = {...NEUTRAL, sh: [7, 24], el: [-6, -127], brow: 1, mouth: -0.8, headDrop: 14, headTilt: 6, eyes: 0.55};
const SOFT: Pose = {...HOLD, brow: 0.45, mouth: 0.35, headDrop: 10};
const HEART: Pose = {...NEUTRAL, sh: [7, 24], el: [-6, -127], brow: 0.2, mouth: 0.55, headDrop: 0};
const UP: Pose = {...HEART, mouth: 0.75, brow: 0, headTilt: -3};
const walkPose = (p: Pose, t: number, k: number): Pose => {
  const s = Math.sin(t * Math.PI * 2 * 1.7) * k;
  return {...p, leg: [s * 13, -s * 13], sh: [p.sh[0] - s * 9, p.sh[1] + s * 9]};
};

// ---------- the crayon map (600x600 units) ----------
const Q = (u: number): [number, number] => {          // dotted route (quadratic bezier)
  const p0 = [95, 485], p1 = [150, 250], p2 = [462, 182];
  const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
  return [a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]];
};
const HOUSES = [[200, 420, '#d9534f'], [330, 300, '#4f86c6'], [150, 150, '#5aa469'], [455, 405, '#9b6ac9']] as const;
const House: React.FC<{x: number; y: number; c: string; k: number}> = ({x, y, c, k}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 2)}>
    <rect x={-34} y={-20} width={68} height={52} fill="none" stroke={c} strokeWidth={7} />
    <path d="M-44 -18 L0 -58 L44 -18" fill="none" stroke={c} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
    <rect x={-9} y={8} width={18} height={24} fill={c} opacity={0.6} />
  </g>
);
const Star: React.FC<{x: number; y: number; r: number; op?: number; fill?: string}> = ({x, y, r, op = 1, fill = '#f4c13a'}) => {
  const pts = new Array(10).fill(0).map((_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(' ');
  return <polygon points={pts} fill={fill} stroke="#d98a1a" strokeWidth={5} strokeLinejoin="round" opacity={op} />;
};
const CrayonMap: React.FC<{draw: number; route: number; star: number; glow?: number; walker?: number; paper?: boolean}> = ({draw, route, star, glow = 0, walker = -1, paper = true}) => {
  const seg = (a: number, b: number) => interpolate(draw, [a, b], [0, 1], C);
  const dots = 16;
  return (
    <svg viewBox="0 0 600 600" width="100%" height="100%" style={{overflow: 'visible'}}>
      <CrayonDefs id="crayonM" scale={4} />
      {paper && <rect x={0} y={0} width={600} height={600} rx={10} fill="#fffaf0" stroke="#e5d9bf" strokeWidth={3} />}
      <g filter="url(#crayonM)" strokeLinecap="round" fill="none">
        <path d="M30 520 Q250 470 330 360 T580 90" stroke="#e8892b" strokeWidth={22} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - seg(0, 0.35)} opacity={0.85} />
        <path d="M60 230 Q300 260 570 300" stroke="#e8892b" strokeWidth={18} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - seg(0.15, 0.45)} opacity={0.85} />
        {HOUSES.map(([x, y, c], i) => <House key={i} x={x} y={y} c={c} k={out(seg(0.35 + i * 0.1, 0.5 + i * 0.1))} />)}
        <g opacity={seg(0.75, 0.9)} transform="translate(520 500)">
          <circle cx={0} cy={-30} r={30} fill="#7cc47f" opacity={0.8} /><rect x={-6} y={-6} width={12} height={34} fill="#8a5a33" />
        </g>
        {new Array(dots).fill(0).map((_, i) => {
          const u = i / (dots - 1); const [x, y] = Q(u);
          return <circle key={i} cx={x} cy={y} r={7} fill="#3b3b6d" opacity={route > u ? 0.9 : 0} />;
        })}
        <path d="M78 468 L112 502 M112 468 L78 502" stroke="#c0392b" strokeWidth={8} opacity={seg(0.9, 1)} />
      </g>
      {glow > 0 && <circle cx={462} cy={182} r={60 + glow * 50} fill="#ffd45e" opacity={0.35 * glow} />}
      {star > 0 && <g transform={`translate(462 182) scale(${star}) translate(-462 -182)`}><Star x={462} y={182} r={42} /></g>}
      {walker >= 0 && (() => { const [x, y] = Q(walker); return (
        <g transform={`translate(${x} ${y - 30 - Math.abs(Math.sin(walker * 30)) * 8})`}>
          <circle cx={0} cy={-26} r={15} fill="#f1c7a1" stroke="#5a3822" strokeWidth={3} />
          <path d="M0 -10 L0 18 M0 18 L-10 36 M0 18 L10 36 M-14 2 L14 2" stroke="#f0a03a" strokeWidth={7} strokeLinecap="round" />
        </g>); })()}
    </svg>
  );
};

// ---------- backgrounds ----------
const Paper: React.FC<{tint?: number}> = ({tint = 0}) => (
  <AbsoluteFill style={{background: interpolateColors(tint, [0, 1], ['#f4ecd8', '#efe3c6'])}}>
    <svg width={1080} height={1920}>
      {new Array(30).fill(0).map((_, i) => <line key={i} x1={0} x2={1080} y1={120 + i * 62} y2={120 + i * 62} stroke="#7fa4c9" strokeWidth={2} opacity={0.28} />)}
      <line x1={110} x2={110} y1={0} y2={1920} stroke="#d9786b" strokeWidth={3} opacity={0.4} />
    </svg>
  </AbsoluteFill>
);

const BUILD = [[-40, 190, 560, '#55657d'], [150, 170, 760, '#4a5a72'], [320, 200, 640, '#5d6f88'], [520, 160, 860, '#465670'],
  [680, 210, 700, '#56688a'], [890, 230, 600, '#4c5d78']] as const;
const hash = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const City: React.FC<{slide: number; warm: number; lit: number; gray?: number; loom?: number; t: number; ground?: number}> = ({slide, warm, lit, gray = 0, loom = 0, t, ground = 1330}) => {
  const sky1 = interpolateColors(warm, [0, 1], ['#6f87a8', '#f2a86b']), sky2 = interpolateColors(warm, [0, 1], ['#a9bcd3', '#fbe0b0']);
  return (
    <AbsoluteFill style={{filter: `grayscale(${gray})`}}>
      <AbsoluteFill style={{background: `linear-gradient(${sky1}, ${sky2} 70%)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <CrayonDefs id="crayonC" scale={3} />
        <g transform={`translate(${(1 - slide) * 1100} 0) translate(540 ${ground}) scale(${1 + loom * 0.14} ${1 + loom * 0.22}) translate(-540 ${-ground})`}>
          {BUILD.map(([x, w, h, c], i) => {
            const top = ground - h, cols = Math.floor(w / 46), rows = Math.floor((h - 60) / 70);
            return (
              <g key={i} filter="url(#crayonC)">
                <rect x={x} y={top} width={w} height={h + 4} fill={c} stroke="#2e3a4c" strokeWidth={5} />
                {new Array(cols * rows).fill(0).map((_, j) => {
                  const cx = j % cols, cy = Math.floor(j / cols);
                  const on = lit > hash(i * 50 + j) ? 1 : 0.12 + 0.1 * hash(j + i);
                  return <rect key={j} x={x + 16 + cx * 46} y={top + 30 + cy * 70} width={22} height={34} rx={3}
                    fill={interpolateColors(on, [0, 1], ['#2b3a55', '#ffd27a'])} />;
                })}
              </g>
            );
          })}
        </g>
        <rect x={0} y={ground} width={1080} height={1920 - ground} fill={interpolateColors(warm, [0, 1], ['#3d4656', '#4a4440'])} />
        <rect x={0} y={ground} width={1080} height={16} fill="#5d6778" />
      </svg>
    </AbsoluteFill>
  );
};
const Street: React.FC<{slide: number; ground?: number}> = ({slide, ground = 1330}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <CrayonDefs id="crayonS" scale={4} />
    <g transform={`translate(${-slide * 1150} 0)`} filter="url(#crayonS)">
      {[[150, '#d9534f', 1.6], [420, '#4f86c6', 1.9], [700, '#5aa469', 1.5], [960, '#9b6ac9', 1.8]].map(([x, c, k], i) => (
        <g key={i} transform={`translate(${x} ${ground - 70 * (k as number)}) scale(${k})`}>
          <House x={0} y={0} c={c as string} k={1} />
        </g>
      ))}
      <path d={`M0 ${ground} L1080 ${ground}`} stroke="#8a6a4a" strokeWidth={8} />
    </g>
  </svg>
);

// map held in the hands (screen coords)
const HeldMap: React.FC<{x: number; y: number; w: number; fold?: number; rot?: number; op?: number}> = ({x, y, w, fold = 0, rot = 0, op = 1}) => {
  const fx = 1 - fold * 0.72;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.4, width: w, height: w * 0.8, opacity: op,
      transform: `rotate(${rot}deg) scaleX(${fx})`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.3))'}}>
      <svg viewBox="0 0 600 480" width="100%" height="100%">
        <rect width={600} height={480} rx={8} fill="#fffaf0" stroke="#d8c9a6" strokeWidth={6} />
        <path d="M20 420 Q220 380 300 290 T580 70" stroke="#e8892b" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.85} />
        <path d="M60 300 L140 230 L220 300 Z M380 210 L460 140 L540 210 Z" fill="none" stroke="#d9534f" strokeWidth={12} />
        <Star x={470} y={110} r={38} />
        {fold > 0.05 && <line x1={300} x2={300} y1={0} y2={480} stroke="#c8b88f" strokeWidth={8} opacity={fold} />}
      </svg>
    </div>
  );
};

const QMark: React.FC<{x: number; y: number; k: number; rot: number}> = ({x, y, k, rot}) => (
  <div style={{position: 'absolute', left: x - 50, top: y - 70, width: 100, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 130,
    color: '#f4c55a', opacity: Math.min(1, k * 1.5), transform: `scale(${k}) rotate(${rot}deg)`, textShadow: '0 6px 16px rgba(0,0,0,0.45)'}}>?</div>
);

export const MapaViejo: React.FC = () => {
  loadFont();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps, f = frame;
  const blink = (() => { const m = t % 3.7; return m < 0.12 ? Math.sin((m / 0.12) * Math.PI) : 0; })();
  const breath = Math.sin(t * 2.2);

  // scene boundaries (cuts land in the voice pauses)
  const S2 = 3.25, S3 = 4.5, S4 = 8.0, S5 = 9.55, S6 = 12.55, S7 = 17.25;
  let scene: React.ReactNode = null;

  if (t < S3) {
    // S1 + S2: the kid draws the map, then we dive into it and the little route reaches the star
    const draw = ramp(t, 0.35, 2.3, Easing.linear);
    const route = ramp(t, 2.0, 3.0, Easing.linear);
    const dive = ramp(t, S2 - 0.05, S2 + 0.55, io);
    const starK = t < 3.0 ? 0 : t < 3.7 ? pop(f, 3.0, fps) * 0.75 : 0.75 + 0.5 * pop(f, 3.72, fps, {damping: 8, stiffness: 180, mass: 0.6});
    const walker = t > S2 + 0.1 ? ramp(t, S2 + 0.1, 3.75, Easing.inOut(Easing.quad)) : -1;
    const kidIn = pop(f, 0.1, fps);
    const scribble = Math.sin(t * 14) * 6;
    const kp = mix(HAPPY, {...DRAW, sh: [7, 128 + scribble], el: [-6, -40 - scribble]}, ramp(t, 0.2, 0.5));
    const camS = 1 + dive * 0.75, camX = dive * -20, camY = dive * 40 + (1 - dive) * Math.sin(t * 0.8) * 4;
    scene = (
      <AbsoluteFill>
        <Paper />
        <AbsoluteFill style={{transform: `translate(${camX}px, ${camY}px) scale(${camS})`, transformOrigin: '560px 900px'}}>
          <div style={{position: 'absolute', left: 170, top: 500, width: 780, height: 780, transform: `rotate(${-2 + dive * 2}deg)`,
            filter: 'drop-shadow(0 14px 24px rgba(90,70,40,0.25))'}}>
            <CrayonMap draw={draw} route={route} star={starK} glow={ramp(t, 3.72, 4.1)} walker={walker} />
          </div>
        </AbsoluteFill>
        <div style={{opacity: 1 - dive, transform: `translateX(${-dive * 300}px)`}}>
          <Person x={190} y={1365 + (1 - kidIn) * 200} scale={0.64} headScale={1.35} look={KID} pose={kp} blink={blink} breath={breath} op={1} />
        </div>
        <Hook f={f} fps={fps} plain={['¿Sigues', 'usando']} hot={['un', 'mapa', 'viejo?']} hide={ramp(t, 3.05, 3.4)} top={215} />
      </AbsoluteFill>
    );
  } else if (t < S4) {
    // S3: grows up, suitcase, crayon houses slide away -> city
    const grow = ramp(t, 4.62, 5.35, out);
    const slide = ramp(t, 5.55, 6.7, io);
    const walkK = t < 7.3 ? 1 : 1 - ramp(t, 7.3, 7.6);
    const hold = ramp(t, 7.4, 7.75, out);
    const look = lookMix(grow);
    const sc = 0.64 + 0.38 * grow;
    const pose = mix(walkPose(mix(HAPPY, {...NEUTRAL, mouth: 0.2, brow: 0.2}, grow), t, walkK), HOLD, hold);
    const x = 540, y = 1340;
    const puff = grow > 0 && grow < 1 ? Math.sin(grow * Math.PI) : 0;
    const enter = ramp(t, S3, S3 + 0.35, out);
    scene = (
      <AbsoluteFill style={{opacity: enter}}>
        <AbsoluteFill style={{opacity: 1 - slide}}><Paper /></AbsoluteFill>
        <AbsoluteFill style={{opacity: slide}}><City slide={slide} warm={0} lit={0.25} t={t} /></AbsoluteFill>
        <Street slide={slide} ground={1340} />
        {puff > 0 && <svg width={1080} height={1920} style={{position: 'absolute'}}>{new Array(9).fill(0).map((_, i) => {
          const a = i / 9 * Math.PI * 2;
          return <circle key={i} cx={x + Math.cos(a) * (120 + grow * 140)} cy={1000 + Math.sin(a) * (180 + grow * 160)} r={26 * puff} fill="#f4c55a" opacity={0.7 * puff} />;
        })}</svg>}
        <Person x={x} y={y + Math.abs(Math.sin(t * Math.PI * 1.7)) * -8 * walkK} scale={sc} headScale={1.35 - 0.35 * grow} look={look} pose={pose} blink={blink} breath={breath} op={1} />
        {grow > 0.3 && hold < 0.5 && (
          <div style={{position: 'absolute', left: x + 62 * sc, top: y - 205 * sc, width: 120, height: 96, opacity: Math.min(1, (grow - 0.3) * 3) * (1 - hold * 2),
            transform: `rotate(${Math.sin(t * Math.PI * 2 * 1.7) * 4 * walkK}deg)`, transformOrigin: '20% 0%'}}>
            <svg viewBox="0 0 120 96"><path d="M40 16 Q40 2 60 2 Q80 2 80 16" stroke="#3b2a1e" strokeWidth={8} fill="none" />
              <rect x={6} y={16} width={108} height={76} rx={12} fill="#8a5a33" stroke="#5e3b20" strokeWidth={6} />
              <rect x={6} y={46} width={108} height={8} fill="#5e3b20" /></svg>
          </div>
        )}
        {hold > 0 && <HeldMap x={x} y={y - 300 * sc} w={240 * hold} rot={-4} />}
      </AbsoluteFill>
    );
  } else if (t < S5) {
    // S4: close-up – the crayon map over the real street plan: nothing matches
    const k = ramp(t, S4, S4 + 0.45, out);
    const wob = Math.sin(t * 3) * 1.5;
    const mis = ramp(t, 8.4, 9.1, io);
    scene = (
      <AbsoluteFill style={{background: '#203048'}}>
        <svg width={1080} height={1920} style={{position: 'absolute', transform: `scale(${1.15 - 0.1 * k}) rotate(${12 * (1 - k)}deg)`, transformOrigin: '540px 900px'}}>
          {new Array(16).fill(0).map((_, i) => <line key={'h' + i} x1={-200} x2={1300} y1={i * 140 + 20} y2={i * 140 - 60} stroke="#7d93b5" strokeWidth={i % 4 ? 10 : 22} opacity={0.55} />)}
          {new Array(12).fill(0).map((_, i) => <line key={'v' + i} x1={i * 120 - 80} x2={i * 120 + 60} y1={-100} y2={2000} stroke="#7d93b5" strokeWidth={i % 3 ? 10 : 20} opacity={0.55} />)}
          {new Array(30).fill(0).map((_, i) => <rect key={i} x={(i % 6) * 190 + 30} y={Math.floor(i / 6) * 330 + 160} width={70} height={70} fill="#2f4566" opacity={0.8} />)}
        </svg>
        <div style={{position: 'absolute', left: 90, top: 420, width: 900, height: 900, opacity: 0.88 * k,
          transform: `translate(${mis * 40}px, ${mis * -30}px) rotate(${-7 + wob - mis * 8}deg) scale(${0.85 + 0.15 * k})`}}>
          <CrayonMap draw={1} route={1} star={0.9} paper={false} />
        </div>
        {mis > 0 && (
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <circle cx={640} cy={640} r={70 * pop(f, 8.7, fps)} fill="none" stroke="#ff5a4f" strokeWidth={12} />
            <path d="M600 600 L680 680 M680 600 L600 680" stroke="#ff5a4f" strokeWidth={12} strokeLinecap="round" opacity={pop(f, 8.85, fps)} />
          </svg>
        )}
        <Vignette k={0.5} />
      </AbsoluteFill>
    );
  } else if (t < S6) {
    // S5: lost; thinks he is the problem
    const think = ramp(t, 10.5, 11.1);
    const self = ramp(t, 11.15, 11.7);
    const turns = t < 10.55 ? Math.floor((t - S5) / 0.38) % 2 : 0;
    const pose = mix(mix({...LOST, headTilt: turns ? 8 : -8}, {...LOST, headDrop: 8, brow: 1}, think), SELF, self);
    const gray = ramp(t, 10.6, 12.2) * 0.8;
    const loom = ramp(t, 10.6, 12.4, io);
    const shake = t < 10.6 ? Math.sin(t * 5) * 2.5 : 0;
    const enter = ramp(t, S5, S5 + 0.3);
    const qs = [[330, 620, 9.68, -14], [760, 560, 9.95, 12], [540, 430, 10.25, -4]] as const;
    scene = (
      <AbsoluteFill style={{opacity: enter}}>
        <AbsoluteFill style={{transform: `rotate(${shake}deg) scale(${1.04 + loom * 0.06})`, transformOrigin: '540px 1300px'}}>
          <City slide={1} warm={0} lit={0.25} gray={gray} loom={loom} t={t} />
        </AbsoluteFill>
        <div style={{transform: `scaleX(${turns ? -1 : 1})`, transformOrigin: '540px 0', position: 'absolute', inset: 0}}>
          <Person x={540} y={1340} scale={1.02 - loom * 0.08} look={ADULT} pose={pose} blink={blink} breath={breath} op={1} gray={gray * 0.6} lookX={turns ? 6 : -6} />
        </div>
        {qs.map(([x, y, at, r], i) => <QMark key={i} x={x} y={y} k={pop(f, at, fps) * (1 - ramp(t, 10.7, 11.2))} rot={r + Math.sin(t * 4 + i) * 6} />)}
        <Vignette k={0.35 + loom * 0.35} />
      </AbsoluteFill>
    );
  } else if (t < S7) {
    // S6: back to the notebook – what a schema is
    const wipe = ramp(t, S6, S6 + 0.35, io);
    const word = 'ESQUEMA';
    const mapK = pop(f, 14.5, fps);
    const kidK = pop(f, 15.3, fps);
    const ring = ramp(t, 16.15, 16.95, Easing.linear);
    const hug = ramp(t, 16.1, 16.5);
    const kp = mix({...HOLD, mouth: 0.5, brow: 0.2, headDrop: 0}, {...HOLD, sh: [36, 36], el: [-130, -130], mouth: 0.75, eyes: 0.6, headTilt: 6}, hug);
    scene = (
      <AbsoluteFill style={{clipPath: `inset(0 0 0 ${(1 - wipe) * 100}%)`}}>
        <Paper tint={0.3} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <CrayonDefs id="crayonW" scale={5} />
          <g filter="url(#crayonW)">
            <path d="M210 560 Q540 600 870 548" stroke="#e8892b" strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1"
              strokeDashoffset={1 - ramp(t, 13.4, 13.9, Easing.linear)} />
            {ring > 0 && <ellipse cx={540} cy={1060} rx={330} ry={330} stroke="#f4c55a" strokeWidth={16} fill="none" pathLength={1}
              strokeDasharray="1 1" strokeDashoffset={1 - ring} transform="rotate(-80 540 1060)" />}
          </g>
        </svg>
        <div style={{position: 'absolute', top: 380, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150,
          letterSpacing: 8, filter: 'url(#crayonW)'}}>
          {word.split('').map((ch, i) => {
            const a = pop(f, 12.95 + i * 0.07, fps, {damping: 10, stiffness: 220, mass: 0.6});
            return <span key={i} style={{display: 'inline-block', color: '#3b3b6d', opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * -60}px) rotate(${(i % 2 ? 4 : -4) * (1 - a)}deg)`}}>{ch}</span>;
          })}
        </div>
        {ring > 0 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(255,214,110,0.35), transparent 45%)', opacity: ring}} />}
        <div style={{position: 'absolute', left: 560 - 190 * (kidK > 0.01 ? 0.4 : 0), top: 760, width: 400, height: 400,
          transform: `scale(${mapK * (1 - 0.55 * kidK)}) rotate(${-6 + kidK * 4}deg) translate(${kidK * -210}px, ${kidK * 260}px)`, opacity: Math.min(1, mapK * 1.5) * (1 - hug)}}>
          <CrayonMap draw={1} route={1} star={0.9} />
        </div>
        {kidK > 0.01 && <Person x={540} y={1360 + (1 - kidK) * 160} scale={0.7} headScale={1.35} look={KID} pose={kp} blink={blink} breath={breath} op={Math.min(1, kidK * 1.4)} />}
        {kidK > 0.01 && <HeldMap x={540} y={1360 - 300 * 0.7 - hug * 10} w={190 + hug * 0} rot={hug * 4} op={hug} />}
      </AbsoluteFill>
    );
  } else {
    // S7: not wrong – just not your city anymore. Fold it, keep it, new light path.
    const enter = ramp(t, S7, S7 + 0.4);
    const look = ramp(t, 17.45, 17.9);
    const fold = ramp(t, 18.0, 18.7, io);
    const keep = ramp(t, 18.75, 19.35, io);
    const up = ramp(t, 19.5, 20.1, io);
    const warm = ramp(t, 19.4, 21.2, io);
    const lit = 0.25 + 0.75 * ramp(t, 19.6, 21.0, Easing.linear);
    const step = ramp(t, 20.8, 21.9, io);
    const pose = mix(mix(mix(HOLD, SOFT, look), HEART, keep), UP, up);
    const pose2 = step > 0 && step < 1 ? walkPose(pose, t, Math.sin(step * Math.PI)) : pose;
    const sc = 1.02 - step * 0.12, x = 540, y = 1340 - step * 40;
    const mapX = x + keep * 24 * sc, mapY = y - 300 * sc - keep * 10;
    const dots = 14;
    scene = (
      <AbsoluteFill style={{opacity: enter}}>
        <AbsoluteFill style={{transform: `scale(${1.02 + 0.04 * ramp(t, S7, MAPA_END, Easing.linear)})`, transformOrigin: '540px 1200px'}}>
          <City slide={1} warm={warm} lit={lit} t={t} />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {new Array(dots).fill(0).map((_, i) => {
              const u = i / (dots - 1);
              const px = 540 + Math.sin(u * 2.4) * 160 * u, py = 1700 - u * 360;
              const on = ramp(t, 20.2 + u * 0.9, 20.35 + u * 0.9);
              return <circle key={i} cx={px} cy={py} r={(16 - u * 9) * on} fill="#ffd45e" opacity={0.9 * on} />;
            })}
          </svg>
          <Person x={x} y={y} scale={sc} look={ADULT} pose={pose2} blink={blink} breath={breath} op={1} glow={keep * 0.35 + warm * 0.15} />
          {keep < 0.98 && <HeldMap x={mapX} y={mapY} w={240 * (1 - keep * 0.75)} fold={fold} rot={-4 + keep * 10} op={1 - ramp(keep, 0.75, 0.98)} />}
        </AbsoluteFill>
        <Vignette k={0.35 - warm * 0.15} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{background: '#f4ecd8', fontFamily: FONT}}>
      {scene}
      <Captions t={t} words={WORDS} end={20.95} />
      <EndCard t={t} f={f} fps={fps} end={MAPA_END} />
      <Audio src={staticFile('ep01_mapa.mp3')} />
    </AbsoluteFill>
  );
};
