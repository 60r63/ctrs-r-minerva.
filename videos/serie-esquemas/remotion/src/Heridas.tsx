import React from 'react';
import {AbsoluteFill, Audio, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, random} from 'remotion';

const T = {
  cold1: '#070f17', cold2: '#173246', warm1: '#1c0e06', warm2: '#6a3916',
  skin: '#9fb7c4', stone: '#58636c', stoneEdge: '#8a96a0',
  red: '#ff4f45', gold: '#f4c55a', ink: '#f5f3ee', dim: 'rgba(245,243,238,0.38)',
  font: 'DejaVu Sans, Helvetica, Arial, sans-serif',
};
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.bezier(0.65, 0, 0.35, 1);
const out = Easing.bezier(0.22, 1, 0.36, 1);
const ramp = (t: number, a: number, b: number, e = io) => interpolate(t, [a, b], [0, 1], {...C, easing: e});

// Phrases timed from the real pauses in the voice-over (silencedetect)
const PHRASES: {s: number; e: number; text: string}[] = [
  {s: 0.15, e: 2.59, text: 'Tres hermanos tenían la misma herida.'},
  {s: 3.27, e: 4.21, text: 'El primero dijo:'},
  {s: 4.78, e: 5.57, text: '«Así soy…»'},
  {s: 6.07, e: 6.78, text: 'y se rindió.'},
  {s: 7.74, e: 10.59, text: 'El segundo huyó de todo lo que se la recordara.'},
  {s: 11.25, e: 15.61, text: 'El tercero se volvió duro, para que nadie la tocara otra vez.'},
  {s: 16.53, e: 17.71, text: 'Ninguno sanó.'},
  {s: 18.77, e: 22.17, text: 'Sanar no es rendirse, huir ni atacar.'},
  {s: 22.7, e: 24.02, text: 'Es mirar la herida…'},
  {s: 24.52, e: 25.4, text: 'y cuidarla.'},
];
// Word timings spread across each phrase by length
const WORDS = PHRASES.map((p) => {
  const ws = p.text.split(' ');
  const wt = ws.map((w) => w.length + 2);
  const tot = wt.reduce((a, b) => a + b, 0);
  let acc = 0;
  return ws.map((w, i) => {
    const s = p.s + (acc / tot) * (p.e - p.s); acc += wt[i];
    return {w, s, e: p.s + (acc / tot) * (p.e - p.s)};
  });
});
const wordTime = (pi: number, word: string) => WORDS[pi].find((x) => x.w.toLowerCase().startsWith(word))!.s;
const tRendirse = wordTime(7, 'rendirse'), tHuir = wordTime(7, 'huir'), tAtacar = wordTime(7, 'atacar');

const Bg: React.FC<{t: number; warm: number}> = ({t, warm}) => {
  const c1 = interpolateColors(warm, [0, 1], [T.cold1, T.warm1]);
  const c2 = interpolateColors(warm, [0, 1], [T.cold2, T.warm2]);
  const x = 50 + Math.sin(t / 1.7) * 8, y = 42 + Math.cos(t / 2.2) * 6;
  return <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% ${y}%, ${c2} 0%, ${c1} 68%)`}} />;
};

const Dust: React.FC<{t: number; warm: number}> = ({t, warm}) => (
  <AbsoluteFill>
    {new Array(46).fill(0).map((_, i) => {
      const x = random(`x${i}`) * 1080 + Math.sin(t * 0.6 + i) * 14;
      const y = (random(`y${i}`) * 2100 - t * (18 + random(`v${i}`) * 30)) % 2100;
      const yy = y < -100 ? y + 2100 : y;
      const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * (1 + random(`s${i}`)) + i));
      return <div key={i} style={{position: 'absolute', left: x, top: yy, width: 5, height: 5, borderRadius: 3,
        background: interpolateColors(warm, [0, 1], ['#9cc3d6', T.gold]), opacity: a}} />;
    })}
  </AbsoluteFill>
);

type FigProps = {x: number; y: number; scale: number; rot?: number; squash?: number; op: number; gray: number;
  armor?: number; heal?: number; headDown?: number; pulse: number; glow?: number; tint?: string};

const Figure: React.FC<FigProps> = ({x, y, scale, rot = 0, squash = 0, op, gray, armor = 0, heal = 0, headDown = 0, pulse, glow = 0, tint = T.skin}) => {
  const wound = interpolateColors(heal, [0, 1], [T.red, T.gold]);
  const body = interpolateColors(gray, [0, 1], [tint, '#4b5359']);
  const wGlow = (0.55 + 0.45 * pulse) * (1 - armor * 0.55);
  return (
    <div style={{position: 'absolute', left: x - 150 * scale, top: y - 260 * scale, width: 300 * scale, height: 520 * scale, opacity: op,
      transformOrigin: '50% 100%', transform: `rotate(${rot}deg) scaleY(${1 - squash * 0.18}) scaleX(${1 + squash * 0.06})`}}>
      <svg viewBox="-40 -40 380 600" width={300 * scale * 380 / 300} height={520 * scale * 600 / 520} style={{position: 'absolute', left: -40 * scale, top: -40 * scale, overflow: 'visible'}}>
        <defs>
          <filter id="g" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="hl"><stop offset="0%" stopColor={T.gold} stopOpacity={0.75} /><stop offset="100%" stopColor={T.gold} stopOpacity={0} /></radialGradient>
        </defs>
        {glow > 0 && <circle cx={150} cy={300} r={60 + glow * 200} fill="url(#hl)" opacity={glow} />}
        <g transform={`translate(${headDown * 6} ${headDown * 26}) rotate(${headDown * 14} 150 90)`}>
          <circle cx={150} cy={90} r={62} fill={body} />
        </g>
        <path d="M60 520 Q52 262 150 186 Q248 262 240 520 Z" fill={body} />
        {/* the wound */}
        <path d="M130 262 L148 286 L134 302 L162 328 L148 350 L164 372" stroke={wound} strokeWidth={6 + heal * 4} fill="none"
          strokeLinecap="round" strokeLinejoin="round" filter="url(#g)" opacity={wGlow} />
        {heal > 0 && <path d="M130 262 L148 286 L134 302 L162 328 L148 350 L164 372" stroke="#fff6d8" strokeWidth={2} fill="none" opacity={heal} />}
        {/* stone armour */}
        {armor > 0 && (
          <g opacity={armor} transform={`translate(150 330) scale(${0.7 + 0.3 * armor}) translate(-150 -330)`}>
            <polygon points="40,520 30,330 70,230 120,180 180,180 230,230 270,330 260,520" fill={T.stone} stroke={T.stoneEdge} strokeWidth={6} strokeLinejoin="round" />
            <polygon points="92,40 150,6 208,40 222,110 150,160 78,110" fill={T.stone} stroke={T.stoneEdge} strokeWidth={6} strokeLinejoin="round" />
            <path d="M70 300 L150 270 L230 300 M60 420 L150 395 L240 420 M150 270 L150 520" stroke={T.stoneEdge} strokeWidth={4} fill="none" opacity={0.7} />
            {/* red light leaking through cracks */}
            <path d="M142 300 L156 318 L146 336" stroke={T.red} strokeWidth={4} fill="none" filter="url(#g)" opacity={0.35 + 0.4 * pulse} />
          </g>
        )}
      </svg>
    </div>
  );
};

const Captions: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  let pi = PHRASES.findIndex((p, i) => t >= p.s - 0.12 && t < (PHRASES[i + 1]?.s ?? 99) - 0.12);
  if (pi < 0) return null;
  const p = PHRASES[pi];
  const inS = spring({frame: Math.round((t - (p.s - 0.12)) * fps), fps, config: {damping: 16, stiffness: 160, mass: 0.7}});
  const big = pi === 6 || pi >= 8; // emphasis lines
  return (
    <div style={{position: 'absolute', top: 1360, left: 80, width: 920, textAlign: 'center', lineHeight: 1.22,
      fontSize: big ? 78 : 64, fontWeight: 800, opacity: inS, transform: `translateY(${(1 - inS) * 40}px)`}}>
      {WORDS[pi].map((w, i) => {
        const on = t >= w.s;
        const nxt = WORDS[pi][i + 1];
        const cur = on && (nxt ? t < nxt.s : t < w.e + 0.4);
        const ws = spring({frame: Math.round((t - w.s) * fps), fps, config: {damping: 12, stiffness: 200, mass: 0.6}});
        return <span key={i} style={{display: 'inline-block', margin: '0 10px',
          color: cur ? T.gold : on ? T.ink : T.dim,
          transform: `translateY(${on ? (1 - ws) * 14 : 0}px) scale(${cur ? 1 + 0.08 * ws : 1})`,
          textShadow: '0 4px 18px rgba(0,0,0,0.65)'}}>{w.w}</span>;
      })}
    </div>
  );
};

export const Heridas: React.FC = () => {
  const f = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig();
  const t = f / fps;
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
  const warm = ramp(t, 22.3, 25.2);
  const ending = ramp(t, 22.2, 23.0);           // brothers out, one figure in
  const endFade = interpolate(f, [durationInFrames - 15, durationInFrames], [1, 0], C);

  // entrances
  const enter = (i: number) => spring({frame: f - 4 - i * 6, fps, config: {damping: 15, stiffness: 100, mass: 0.9}});
  // focus: who is being talked about
  const focus = (i: number) => {
    const spans = [[3.1, 7.3], [7.5, 10.9], [11.0, 15.9]];
    const anyActive = spans.some(([a, b]) => t >= a && t < b);
    if (!anyActive) return 1;
    const [a, b] = spans[i];
    return t >= a && t < b ? 1 : 0.4;
  };
  // "no es rendirse, huir ni atacar": each fades on its word
  const strike = (ts: number) => ramp(t, ts, ts + 0.45, out);
  const notOp = [1 - 0.8 * strike(tRendirse), 1 - 0.8 * strike(tHuir), 1 - 0.8 * strike(tAtacar)];

  const slump = ramp(t, 4.9, 6.0, out);
  const flee = ramp(t, 8.0, 10.4);
  const armor = spring({frame: f - Math.round(12.0 * fps), fps, config: {damping: 11, stiffness: 140, mass: 0.8}});
  const ninguno = t >= 16.3 && t < 18.6 ? 1 : 0;

  // camera: slight push during "Ninguno sanó", then into the single figure
  const cam = 1 + 0.05 * ramp(t, 16.3, 17.8) - 0.05 * ramp(t, 18.4, 19.2) + 0.12 * ramp(t, 22.6, 25.2);
  const camY = 60 * ramp(t, 22.6, 25.2);

  const baseY = 880;
  const figs = [
    {x: 250 - slump * 10, y: baseY + slump * 40, scale: 0.95, rot: -slump * 7, headDown: slump, gray: slump * 0.85,
      op: enter(0) * focus(0) * notOp[0] * (1 - ending)},
    {x: 540 + flee * 60, y: baseY - flee * 300, scale: 0.95 * (1 - 0.55 * flee), rot: Math.sin(flee * Math.PI) * 8, gray: flee * 0.3,
      op: enter(1) * focus(1) * notOp[1] * (1 - ending) * (1 - 0.35 * flee)},
    {x: 830, y: baseY, scale: 0.95, armor, gray: armor * 0.2, op: enter(2) * focus(2) * notOp[2] * (1 - ending)},
  ];
  const heal = ramp(t, 24.55, 25.5, out);
  const one = spring({frame: f - Math.round(22.35 * fps), fps, config: {damping: 16, stiffness: 90, mass: 1}});

  return (
    <AbsoluteFill style={{fontFamily: T.font, overflow: 'hidden', opacity: endFade}}>
      <Audio src={staticFile('voz.mp3')} />
      <Bg t={t} warm={warm} />
      <Dust t={t} warm={warm} />
      <AbsoluteFill style={{transform: `translateY(${camY}px) scale(${cam})`, transformOrigin: '50% 45%'}}>
        {figs.map((p, i) => (
          <Figure key={i} {...p} pulse={ninguno ? 0.5 + 0.5 * Math.sin(t * 7 + i) : pulse} />
        ))}
        {t > 22.2 && (
          <Figure x={540} y={baseY + 40 + (1 - one) * 120} scale={1.25} op={one} gray={0} heal={heal}
            headDown={ramp(t, 22.9, 23.8, out)} pulse={pulse} glow={ramp(t, 24.3, 25.6, out)} tint="#c9b7a6" />
        )}
      </AbsoluteFill>
      <Captions t={t} />
      <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 52%, rgba(0,0,0,0.62) 100%)'}} />
    </AbsoluteFill>
  );
};
