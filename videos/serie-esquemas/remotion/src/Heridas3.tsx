import React from 'react';
import {AbsoluteFill, Audio, Img, delayRender, continueRender, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, random} from 'remotion';
import {Person, NEUTRAL, mix, Pose, Look} from './Person';

const T = {cold1: '#070f17', cold2: '#173246', warm1: '#1c0e06', warm2: '#6a3916', gold: '#f4c55a', ink: '#f5f3ee', dim: 'rgba(245,243,238,0.38)',
  font: 'Montserrat, DejaVu Sans, sans-serif'};

const fontHandle = delayRender('font');
new FontFace('Montserrat', `url(${staticFile('montserrat.woff2')}) format('woff2')`, {weight: '100 900'}).load()
  .then((ff) => { (document.fonts as any).add(ff); continueRender(fontHandle); }).catch(() => continueRender(fontHandle));
const SCHEMA = 'Abandono';
const COPING = ['Rendición', 'Evitación', 'Sobrecompensación'];
const END = 25.65;

const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.bezier(0.65, 0, 0.35, 1);
const out = Easing.bezier(0.22, 1, 0.36, 1);
const ramp = (t: number, a: number, b: number, e = io) => interpolate(t, [a, b], [0, 1], {...C, easing: e});

const PHRASES = [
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
const WORDS = PHRASES.map((p) => {
  const ws = p.text.split(' '); const wt = ws.map((w) => w.length + 2); const tot = wt.reduce((a, b) => a + b, 0); let acc = 0;
  return ws.map((w, i) => { const s = p.s + (acc / tot) * (p.e - p.s); acc += wt[i]; return {w, s, e: p.s + (acc / tot) * (p.e - p.s)}; });
});
const wordTime = (pi: number, word: string) => WORDS[pi].find((x) => x.w.toLowerCase().startsWith(word))!.s;
const tRendirse = wordTime(7, 'rendirse'), tHuir = wordTime(7, 'huir'), tAtacar = wordTime(7, 'atacar');

const LOOKS: Look[] = [
  {skin: '#e2b38c', hair: '#3b2a22', shirt: '#5b7fa8', pants: '#2c3440', style: 'short'},
  {skin: '#d9a57d', hair: '#1f1a18', shirt: '#4f8f84', pants: '#33302c', style: 'curly'},
  {skin: '#dfae86', hair: '#7a3a22', shirt: '#b3634a', pants: '#2a2f38', style: 'neat'},
];
const YOU: Look = {skin: '#e6b993', hair: '#2e211b', shirt: '#e9dcc6', pants: '#4a4038', style: 'bob'};

const Bg: React.FC<{t: number; warm: number}> = ({t, warm}) => {
  const c1 = interpolateColors(warm, [0, 1], [T.cold1, T.warm1]); const c2 = interpolateColors(warm, [0, 1], [T.cold2, T.warm2]);
  return <AbsoluteFill style={{background: `radial-gradient(circle at ${50 + Math.sin(t / 1.7) * 8}% ${42 + Math.cos(t / 2.2) * 6}%, ${c2} 0%, ${c1} 68%)`}} />;
};
const Ground: React.FC<{warm: number}> = ({warm}) => (
  <div style={{position: 'absolute', left: -100, top: 1225, width: 1280, height: 90, borderRadius: '50%',
    background: `radial-gradient(ellipse, ${interpolateColors(warm, [0, 1], ['rgba(120,170,200,0.16)', 'rgba(246,200,92,0.22)'])} 0%, transparent 70%)`}} />
);
const Dust: React.FC<{t: number; warm: number}> = ({t, warm}) => (
  <AbsoluteFill>{new Array(46).fill(0).map((_, i) => {
    const x = random(`x${i}`) * 1080 + Math.sin(t * 0.6 + i) * 14;
    let y = (random(`y${i}`) * 2100 - t * (18 + random(`v${i}`) * 30)) % 2100; if (y < -100) y += 2100;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: 5, height: 5, borderRadius: 3,
      background: interpolateColors(warm, [0, 1], ['#9cc3d6', T.gold]), opacity: 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * (1 + random(`s${i}`)) + i))}} />;
  })}</AbsoluteFill>
);

const Captions: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const pi = PHRASES.findIndex((p, i) => t >= p.s - 0.12 && t < (PHRASES[i + 1]?.s ?? 99) - 0.12);
  if (pi < 0 || t > END) return null;
  const p = PHRASES[pi];
  const inS = spring({frame: Math.round((t - (p.s - 0.12)) * fps), fps, config: {damping: 16, stiffness: 160, mass: 0.7}});
  const big = pi === 6 || pi >= 8;
  return (
    <div style={{position: 'absolute', top: 1380, left: 80, width: 920, textAlign: 'center', lineHeight: 1.22,
      fontSize: big ? 78 : 64, fontWeight: 800, opacity: inS, transform: `translateY(${(1 - inS) * 40}px)`}}>
      {WORDS[pi].map((w, i) => {
        const on = t >= w.s; const nxt = WORDS[pi][i + 1];
        const cur = on && (nxt ? t < nxt.s : t < w.e + 0.4);
        const ws = spring({frame: Math.round((t - w.s) * fps), fps, config: {damping: 12, stiffness: 200, mass: 0.6}});
        return <span key={i} style={{display: 'inline-block', margin: '0 10px', color: cur ? T.gold : on ? T.ink : T.dim,
          transform: `translateY(${on ? (1 - ws) * 14 : 0}px) scale(${cur ? 1 + 0.08 * ws : 1})`, textShadow: '0 4px 18px rgba(0,0,0,0.65)'}}>{w.w}</span>;
      })}
    </div>
  );
};

// poses
const SLUMP: Pose = {sh: [2, 2], el: [2, 2], leg: [0, 0], headTilt: 8, headDrop: 26, lean: -3, brow: 1, mouth: -1, eyes: 0.12};
const CROSSED: Pose = {sh: [-22, -18], el: [-108, -112], leg: [0, 0], headTilt: -3, headDrop: -4, lean: 0, brow: -1, mouth: -0.1, eyes: 0.85};
const SAD: Pose = {...NEUTRAL, brow: 0.9, mouth: -0.7, headDrop: 6};
const HEART: Pose = {sh: [7, 24], el: [-6, -127], leg: [0, 0], headTilt: 0, headDrop: 16, lean: 0, brow: 0.5, mouth: -0.2, eyes: 0.35};
const HEALED: Pose = {...HEART, headDrop: 4, brow: 0.1, mouth: 0.8, eyes: 0.8};

export const Heridas3: React.FC = () => {
  const f = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig();
  const t = f / fps;
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
  const warm = ramp(t, 22.3, 25.2);
  const ending = ramp(t, 22.1, 22.9);
  const endFade = interpolate(f, [durationInFrames - 15, durationInFrames], [1, 0], C);
  const blinkAt = (seed: number) => { const p = (t + seed) % 3.4; return p < 0.18 ? 1 - Math.abs(p - 0.09) / 0.09 : 0; };
  const enter = (i: number) => spring({frame: f + 6 - i * 3, fps, config: {damping: 14, stiffness: 160, mass: 0.7}});
  const focus = (i: number) => {
    const spans = [[3.1, 7.3], [7.5, 10.9], [11.0, 15.9]];
    if (!spans.some(([a, b]) => t >= a && t < b)) return 1;
    const [a, b] = spans[i]; return t >= a && t < b ? 1 : 0.42;
  };
  const strike = (ts: number) => ramp(t, ts, ts + 0.45, out);
  const notOp = [1 - 0.82 * strike(tRendirse), 1 - 0.82 * strike(tHuir), 1 - 0.82 * strike(tAtacar)];
  const sad = ramp(t, 16.3, 16.9);

  // brother 1: gives up
  const slump = ramp(t, 4.9, 6.1, out);
  const p1 = mix(mix(NEUTRAL, SAD, sad), SLUMP, slump);
  // brother 2: turns and walks away
  const turn = ramp(t, 7.9, 8.15);
  const walk = ramp(t, 8.1, 10.5, Easing.linear);
  const ph = t * 7.5;
  const walking = walk > 0 && walk < 1 ? 1 : 0;
  const p2base = mix(NEUTRAL, SAD, sad);
  const p2: Pose = {...p2base, back: turn > 0.5,
    leg: [Math.sin(ph) * 20 * walking, -Math.sin(ph) * 20 * walking],
    sh: [p2base.sh[0] - Math.sin(ph) * 16 * walking, p2base.sh[1] + Math.sin(ph) * 16 * walking]};
  // brother 3: hardens
  const harden = ramp(t, 11.6, 12.4, out);
  const armor = spring({frame: f - Math.round(12.6 * fps), fps, config: {damping: 11, stiffness: 140, mass: 0.8}});
  const p3 = mix(mix(NEUTRAL, SAD, sad * (1 - harden)), CROSSED, harden);

  const cam = 1 + 0.05 * ramp(t, 16.3, 17.8) - 0.05 * ramp(t, 18.4, 19.2) + 0.1 * ramp(t, 22.6, 25.2);
  const camY = 40 * ramp(t, 22.6, 25.2);
  const ninguno = t >= 16.3 && t < 18.6;
  const pl = (i: number) => (ninguno ? 0.5 + 0.5 * Math.sin(t * 7 + i) : pulse);
  const baseY = 1265;

  // final person: hand to heart while "mirar", heals on "cuidarla"
  const one = spring({frame: f - Math.round(22.35 * fps), fps, config: {damping: 16, stiffness: 90, mass: 1}});
  const reach = ramp(t, 22.8, 23.9, out);
  const heal = ramp(t, 24.55, 25.5, out);
  const pYbase = mix(mix({...NEUTRAL, brow: 0.6, mouth: -0.4}, HEART, reach), HEALED, heal);
  // subtle massage: small slow circles of the hand over the wound once it arrives
  const rub = ramp(t, 23.7, 24.3) * (1 - ramp(t, END - 0.2, END + 0.3));
  const ang = (t - 23.7) * 2 * Math.PI * 0.75;
  const pY: Pose = {...pYbase, sh: [pYbase.sh[0], pYbase.sh[1] + Math.sin(ang) * 2.2 * rub], el: [pYbase.el[0], pYbase.el[1] + Math.cos(ang) * 4.5 * rub]};

  return (
    <AbsoluteFill style={{fontFamily: T.font, overflow: 'hidden'}}>
      <Audio src={staticFile('voz.mp3')} />
      <Bg t={t} warm={warm} />
      <Dust t={t} warm={warm} />
      <AbsoluteFill style={{transform: `translateY(${camY}px) scale(${cam})`, transformOrigin: '50% 55%'}}>
        <Ground warm={warm} />
        <Person x={540 + walk * 40} y={baseY - walk * 360} scale={1.0 * (1 - 0.58 * walk)} look={LOOKS[1]} pose={p2}
          op={enter(1) * focus(1) * notOp[1] * (1 - ending) * (1 - 0.35 * walk)} blink={blinkAt(1.3)} breath={Math.sin(t * 2.4 + 1)}
          wound={{heal: 0, pulse: pl(1), strength: 1}} gray={walk * 0.25} />
        <Person x={205} y={baseY + slump * 12} scale={1.0} look={LOOKS[0]} pose={p1} gray={slump * 0.85}
          op={enter(0) * focus(0) * notOp[0] * (1 - ending)} blink={blinkAt(0)} breath={Math.sin(t * 2.4)}
          wound={{heal: 0, pulse: pl(0), strength: 1}} />
        <Person x={875} y={baseY} scale={1.0} look={LOOKS[2]} pose={p3} armor={armor} gray={armor * 0.15}
          op={enter(2) * focus(2) * notOp[2] * (1 - ending)} blink={blinkAt(2.1)} breath={Math.sin(t * 2.4 + 2)}
          wound={{heal: 0, pulse: pl(2), strength: 1 - armor * 0.55}} />
        {t > 22.2 && (
          <Person x={540} y={baseY + 30 + (1 - one) * 120} scale={1.3} look={YOU} pose={pY} op={one}
            blink={blinkAt(0.7)} breath={Math.sin(t * 2)} wound={{heal, pulse, strength: 1}} glow={ramp(t, 24.3, 25.7, out)} />
        )}
      </AbsoluteFill>
      <Labels t={t} f={f} fps={fps} ops={[0, 1, 2].map((i) => focus(i) * notOp[i] * (1 - ending))}
        heads={[{x: 205, y: baseY - 560}, {x: 540, y: baseY - 560}, {x: 850, y: baseY - 600}]}
        showAt={[3.3, 7.8, 11.3]} />
      <Header t={t} f={f} fps={fps} hide={ending} />
      <Captions t={t} />
      <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 52%, rgba(0,0,0,0.62) 100%)'}} />
      <EndCard t={t} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

const pop = (f: number, at: number, fps: number) => spring({frame: f - Math.round(at * fps), fps, config: {damping: 14, stiffness: 150, mass: 0.7}});

const Header: React.FC<{t: number; f: number; fps: number; hide: number}> = ({t, f, fps, hide}) => {
  const a = pop(f, 0, fps), b = pop(f, 0.12, fps);
  const glow = 0.5 + 0.5 * Math.sin(t * 4.2);
  return (
    <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', opacity: 1 - hide}}>
      <div style={{fontSize: 40, fontWeight: 600, letterSpacing: 2, color: '#9cc3d6', opacity: a, transform: `translateY(${(1 - a) * -30}px)`}}>TERAPIA DE ESQUEMAS</div>
      <div style={{display: 'inline-block', marginTop: 22, padding: '18px 46px', borderRadius: 60, fontSize: 64, fontWeight: 800, color: T.ink,
        background: 'rgba(255,79,69,0.16)', border: '4px solid rgba(255,79,69,0.85)',
        boxShadow: `0 0 ${30 + glow * 30}px rgba(255,79,69,${0.25 + glow * 0.25})`,
        opacity: b, transform: `scale(${0.7 + 0.3 * b})`}}>
        Herida: <span style={{color: '#ff7a70'}}>{SCHEMA}</span>
      </div>
    </div>
  );
};

const Labels: React.FC<{t: number; f: number; fps: number; ops: number[]; heads: {x: number; y: number}[]; showAt: number[]}> = ({f, fps, ops, heads, showAt}) => (
  <>
    {COPING.map((c, i) => {
      const s = pop(f, showAt[i], fps);
      if (s <= 0.001) return null;
      return (
        <div key={c} style={{position: 'absolute', left: heads[i].x - 260, width: 520, top: heads[i].y - 92, textAlign: 'center', opacity: s * ops[i]}}>
          <span style={{display: 'inline-block', padding: '10px 26px', borderRadius: 40, fontSize: 36, fontWeight: 700, color: T.ink,
            background: 'rgba(10,20,30,0.72)', border: `3px solid ${['#7fa6d1', '#6fc0b3', '#e08a6c'][i]}`,
            transform: `translateY(${(1 - s) * 24}px) scale(${0.8 + 0.2 * s})`}}>{c}</span>
        </div>
      );
    })}
  </>
);

const EndCard: React.FC<{t: number; f: number; fps: number}> = ({t, f, fps}) => {
  if (t < END) return null;
  const wipe = interpolate(t, [END, END + 0.45], [0, 1], {...C, easing: Easing.bezier(0.4, 0, 0.2, 1)});
    const l = pop(f, END + 0.35, fps), q = pop(f, END + 0.7, fps), w = pop(f, END + 1.0, fps), s2 = pop(f, END + 1.25, fps);
  const breathe = 1 + 0.025 * Math.sin((t - END) * 4);
  return (
    <AbsoluteFill style={{opacity: wipe, background: '#f9f8f2', fontFamily: T.font}}>
      <div style={{position: 'absolute', top: 250, width: '100%', display: 'flex', justifyContent: 'center', opacity: l, transform: `translateY(${(1 - l) * 50}px) scale(${0.9 + 0.1 * l})`}}>
        <Img src={staticFile('logo_hd.png')} style={{width: 520}} />
      </div>
      <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center', fontSize: 82, fontWeight: 800, lineHeight: 1.15, color: '#124e86',
        opacity: q, transform: `translateY(${(1 - q) * 40}px)`}}>¿Te identificaste<br />con este video?</div>
      <div style={{position: 'absolute', top: 1215, width: '100%', display: 'flex', justifyContent: 'center', opacity: w}}>
        <div style={{padding: '22px 56px', borderRadius: 70, background: '#22c55e', color: '#fff', fontSize: 66, fontWeight: 800,
          boxShadow: '0 10px 30px rgba(34,197,94,0.35)', transform: `scale(${(0.7 + 0.3 * w) * (w > 0.95 ? breathe : 1)})`}}>WhatsApp&nbsp; 221 417 0489</div>
      </div>
      <div style={{position: 'absolute', top: 1400, width: '100%', textAlign: 'center', fontSize: 43, fontWeight: 700, color: '#2b8fd8',
        opacity: s2, transform: `translateY(${(1 - s2) * 30}px)`}}>Terapia de Esquemas · Clínica Minerva</div>
      <div style={{position: 'absolute', top: 1730, width: '100%', textAlign: 'center', fontSize: 30, fontWeight: 500, color: '#8a8a86', opacity: s2}}>
        Personajes e imágenes creados con IA</div>
    </AbsoluteFill>
  );
};
