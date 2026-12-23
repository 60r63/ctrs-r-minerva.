import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, interpolateColors, Easing} from 'remotion';
import {Person, Pose, NEUTRAL, mix, Look} from '../Person';
import {RunnerSide} from '../Side';
import {C, ramp, pop, out, io, FONT, Captions, Hook, EndCard, buildCaptions, loadFont, Vignette} from './common';
import TIMES from './ep04_words.json';

export const META_END = 39.6;
export const META_DUR = META_END + 4.0;
const CHUNKS = ['Un niño sacó un nueve', 'y corrió a enseñarlo.', 'Le preguntaron:', '«¿Y el punto que te faltó?»', 'Desde entonces,',
  'cada vez que llega a la meta…', 'la meta se mueve.', 'Quizá te pasa a ti:', 'terminas algo y, en lugar de disfrutarlo,', 'ya estás viendo qué salió mal.',
  'Descansas y sientes culpa.', 'Te felicitan y piensas:', '«no es para tanto».', 'Eso es el esquema de', 'estándares inalcanzables:',
  'sentir que nunca es suficiente,', 'por más que hagas.', 'Pero no te falta esforzarte más.', 'Te falta escuchar', 'lo que ese niño necesitaba oír:',
  '«Lo que hiciste ya es suficiente.', 'Y tú también».'];
const WORDS = buildCaptions(CHUNKS, TIMES as number[][]);

// brand palette (Clínica Minerva)
const NAVY = '#124e86', SKY = '#2b8fd8', ICE = '#e4f0fb', MIST = '#c9e0f5', RED = '#e2483d', YEL = '#f4c55a';
const G = 1170;   // ground line (kept high so captions sit in the TikTok/IG safe zone)

const KID: Look = {skin: '#d9a27a', hair: '#1f1a17', shirt: '#2b8fd8', pants: '#124e86', style: 'curly'};
const ADULT: Look = {skin: '#cf9b74', hair: '#1f1a17', shirt: '#2a78bd', pants: '#2a3442', style: 'curly'};
const PARENT: Look = {skin: '#c99a78', hair: '#3a3a3a', shirt: '#3d4a5c', pants: '#2b313b', style: 'neat'};
const lookMix = (k: number): Look => ({skin: interpolateColors(k, [0, 1], [KID.skin, ADULT.skin]), hair: KID.hair,
  shirt: interpolateColors(k, [0, 1], [KID.shirt, ADULT.shirt]), pants: interpolateColors(k, [0, 1], [KID.pants, ADULT.pants]), style: 'curly'});

const HAPPY: Pose = {...NEUTRAL, brow: 0.05, mouth: 0.8};
const SHOW: Pose = {...HAPPY, sh: [7, 150], el: [-6, -20], headTilt: -4};
const DOWN: Pose = {...NEUTRAL, sh: [7, 60], el: [-6, -30], brow: 1, mouth: -0.7, headDrop: 10, headTilt: 6};
const TIRED: Pose = {...NEUTRAL, sh: [14, 14], el: [-20, -20], brow: 0.7, mouth: -0.3, headDrop: 12, lean: 3};
const WORK: Pose = {...NEUTRAL, sh: [-14, -14], el: [-70, -70], brow: 0.2, mouth: 0.3, headDrop: 8};
const CRIT: Pose = {...WORK, brow: -0.4, mouth: -0.5, headDrop: 14, headTilt: 4};
const SIT: Pose = {...NEUTRAL, sh: [16, 16], el: [-50, -50], leg: [-3, 3], brow: 0.1, mouth: 0.5, headTilt: -6, eyes: 0.6};
const TENSE: Pose = {...SIT, brow: 1, mouth: -0.6, eyes: 1, headTilt: 0, headDrop: -4};
const PROUD: Pose = {...HAPPY, sh: [7, 40], el: [-6, -90]};
const SHY: Pose = {...NEUTRAL, sh: [-8, -8], el: [-30, -30], brow: 0.6, mouth: -0.2, headTilt: 8, headDrop: 8, eyes: 0.6};
const FACE: Pose = {...NEUTRAL, brow: 0.6, mouth: -0.1};
const WARM: Pose = {...NEUTRAL, sh: [7, 70], el: [-6, -40], brow: 0.2, mouth: 0.8, headTilt: 8, headDrop: 6};
const run = (p: Pose, t: number, k: number, hz = 2.6): Pose => {
  const s = Math.sin(t * Math.PI * 2 * hz) * k;
  return {...p, leg: [s * 26, -s * 26], sh: [p.sh[0] - s * 22, p.sh[1] + s * 22], el: [p.el[0] - 40 * k, p.el[1] - 40 * k], lean: p.lean + 5 * k};
};

// ---------- props ----------
// small exam sheet drawn inside a character's svg, gripped by its left edge (origin = grip point)
const HeldSheet: React.FC<{nine?: number; circle?: number; star?: number; rot?: number; k?: number}> = ({nine = 1, circle = 0, star = 0, rot = 12, k = 0.42}) => (
  <g transform={`rotate(${rot}) scale(${k}) translate(0 -290)`}>
    <rect width={300} height={390} rx={14} fill="#ffffff" stroke="#d6e2ee" strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={30} y={40 + i * 26} width={i % 2 ? 150 : 200} height={9} rx={4} fill={MIST} />)}
    <g transform={`translate(205 240) scale(${nine}) rotate(-8)`}><text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={900} fontSize={150} fill={RED}>9</text></g>
    {circle > 0 && <ellipse cx={180} cy={240} rx={105} ry={88} fill="none" stroke={RED} strokeWidth={8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circle} transform="rotate(-14 180 240)" strokeLinecap="round" />}
    {star > 0 && <g transform={`translate(80 120) scale(${star})`}><polygon points={new Array(10).fill(0).map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 24 : 54; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(' ')} fill={YEL} stroke="#d99a1a" strokeWidth={5} strokeLinejoin="round" /></g>}
  </g>
);
const Paper: React.FC<{x: number; y: number; w: number; rot?: number; nine?: number; circle?: number; ghost?: number; star?: number}> = ({x, y, w, rot = 0, nine = 1, circle = 0, ghost = 0, star = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.65, width: w, height: w * 1.3, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 10px 16px rgba(10,40,80,0.28))'}}>
    <svg viewBox="0 0 300 390" width="100%" height="100%" style={{overflow: 'visible'}}>
      <rect width={300} height={390} rx={14} fill="#ffffff" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={30} y={40 + i * 26} width={i % 2 ? 150 : 200} height={9} rx={4} fill={MIST} />)}
      {[0, 1, 2].map((i) => <rect key={'l' + i} x={30} y={300 + i * 24} width={240} height={7} rx={3} fill={MIST} opacity={0.7} />)}
      <g transform={`translate(205 230) scale(${nine}) rotate(-8)`}>
        <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={900} fontSize={150} fill={RED}>9</text>
      </g>
      {ghost > 0 && <text x={128} y={232} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={900} fontSize={150}
        fill="none" stroke={RED} strokeWidth={4} strokeDasharray="10 9" opacity={ghost} transform="rotate(-8 128 232)">1</text>}
      {circle > 0 && <ellipse cx={175} cy={232} rx={115} ry={92} fill="none" stroke={RED} strokeWidth={8} pathLength={1} strokeDasharray="1 1"
        strokeDashoffset={1 - circle} transform="rotate(-14 175 232)" strokeLinecap="round" />}
      {star > 0 && <g transform={`translate(80 130) scale(${star}) rotate(${(1 - star) * -40})`}>
        <polygon points={new Array(10).fill(0).map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 24 : 54; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(' ')}
          fill={YEL} stroke="#d99a1a" strokeWidth={5} strokeLinejoin="round" /></g>}
    </svg>
  </div>
);

const Track: React.FC<{scroll: number; finish: number; dusk?: number; ribbon?: number}> = ({scroll, finish, dusk = 0, ribbon = 1}) => {
  const sky1 = interpolateColors(dusk, [0, 1], ['#bfe0fa', '#f6c99a']), sky2 = interpolateColors(dusk, [0, 1], [ICE, '#fdebd3']);
  const off = -((scroll * 900) % 260);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(${sky1}, ${sky2} 60%)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* stands */}
        <g transform={`translate(${-((scroll * 300) % 180)} 0)`}>
          {new Array(9).fill(0).map((_, i) => <rect key={i} x={i * 180} y={G - 330} width={170} height={190} rx={10} fill={interpolateColors(dusk, [0, 1], [MIST, '#e9c3a4'])} />)}
          {new Array(40).fill(0).map((_, i) => <circle key={'h' + i} cx={(i % 20) * 90 + 30} cy={G - 300 + Math.floor(i / 20) * 70} r={16} fill={interpolateColors(dusk, [0, 1], ['#a9cbea', '#dcaa86'])} />)}
        </g>
        <rect x={0} y={G - 140} width={1080} height={140} fill="#7dc383" />
        <rect x={0} y={G - 14} width={1080} height={1920 - G + 14} fill={interpolateColors(dusk, [0, 1], ['#2f74b8', '#4a6fa0'])} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={0} y={G + 40 + i * 130} width={1080} height={7} fill="#fff" opacity={0.7} />)}
        {new Array(6).fill(0).map((_, i) => <rect key={'d' + i} x={off + i * 260} y={G + 98} width={110} height={10} fill="#fff" opacity={0.5} />)}
      </svg>
      {/* finish line */}
      <div style={{position: 'absolute', left: finish - 160, top: G - 470, width: 320, height: 480}}>
        <svg viewBox="0 0 320 480" width="100%" height="100%" style={{overflow: 'visible'}}>
          <rect x={10} y={0} width={14} height={480} fill="#e8eef5" /><rect x={296} y={0} width={14} height={480} fill="#e8eef5" />
          <g opacity={ribbon}>
            {new Array(16).fill(0).map((_, i) => <rect key={i} x={24 + (i % 8) * 34} y={20 + Math.floor(i / 8) * 34} width={34} height={34} fill={(i + Math.floor(i / 8)) % 2 ? '#1c2430' : '#ffffff'} />)}
            <rect x={24} y={20} width={272} height={68} fill="none" stroke="#1c2430" strokeWidth={4} />
            <rect x={70} y={100} width={180} height={64} rx={12} fill={YEL} />
            <text x={160} y={134} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={900} fontSize={44} fill={NAVY}>META</text>
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const Room: React.FC<{wall?: string; dim?: number}> = ({wall = ICE, dim = 0}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: interpolateColors(dim, [0, 1], [wall, '#9fb4c9'])}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <rect x={640} y={300} width={300} height={380} rx={16} fill="#ffffff" opacity={0.75} />
      <line x1={790} x2={790} y1={300} y2={680} stroke={MIST} strokeWidth={10} /><line x1={640} x2={940} y1={490} y2={490} stroke={MIST} strokeWidth={10} />
      <rect x={0} y={G} width={1080} height={1920 - G} fill={interpolateColors(dim, [0, 1], ['#a9c7e4', '#7a8fa6'])} />
      <rect x={0} y={G} width={1080} height={12} fill="#8fb1d3" />
    </svg>
  </AbsoluteFill>
);

const Confetti: React.FC<{t: number; at: number; k: number}> = ({t, at, k}) => {
  if (t < at || k <= 0) return null;
  const e = t - at;
  return <svg width={1080} height={1920} style={{position: 'absolute'}}>{new Array(26).fill(0).map((_, i) => {
    const a = (i / 26) * Math.PI * 2, v = 380 + (i % 5) * 70;
    const x = 540 + Math.cos(a) * v * Math.min(e, 0.7) * 1.2, y = 640 + Math.sin(a) * v * Math.min(e, 0.7) - 40 + e * e * 260;
    return <rect key={i} x={x} y={y} width={18} height={10} rx={3} fill={[SKY, YEL, RED, '#7dc383'][i % 4]} transform={`rotate(${i * 40 + e * 300} ${x} ${y})`} opacity={k} />;
  })}</svg>;
};

const Wipe: React.FC<{t: number; at: number}> = ({t, at}) => {
  const a = ramp(t, at - 0.3, at, io), b = ramp(t, at, at + 0.3, io);
  if (a <= 0 || b >= 1) return null;
  return <AbsoluteFill style={{background: SKY, clipPath: `inset(0 ${(1 - a) * 100}% 0 ${b * 100}%)`}} />;
};

export const MetaSeMueve: React.FC = () => {
  loadFont();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps, f = frame;
  const blink = (() => { const m = t % 3.3; return m < 0.12 ? Math.sin((m / 0.12) * Math.PI) : 0; })();
  const breath = Math.sin(t * 2.2);
  const B = [0, 3.05, 5.85, 10.5, 11.9, 16.75, 18.9, 22.1, 28.95, 34.45];
  const fadeIn = (a: number) => ramp(t, a, a + 0.25);
  let scene: React.ReactNode = null;

  if (t < B[1]) {
    // S1: the kid gets a 9 and runs to show it
    const p9 = pop(f, 1.0, fps, {damping: 9, stiffness: 200, mass: 0.6});
    const runK = ramp(t, 1.6, 1.9);
    const x = 420 + ramp(t, 1.7, 3.1, Easing.in(Easing.quad)) * 700;
    const pose = run(mix(HAPPY, SHOW, ramp(t, 0.3, 0.8)), t, runK, 3);
    const sc = 0.72;
    scene = (
      <AbsoluteFill>
        <Room />
        <Person x={x} y={G} scale={sc} headScale={1.35} look={KID} pose={mix(HAPPY, SHOW, ramp(t, 0.3, 0.8))} blink={blink} breath={breath} op={runK > 0.5 ? 0 : 1}
          holdR={<HeldSheet nine={0.2 + 0.8 * p9} rot={-8 + Math.sin(t * 3) * 3} k={0.5} />} />
        {runK > 0.5 && <RunnerSide x={x} y={G} scale={sc} headScale={1.35} look={KID} t={t} hz={3} amp={ramp(t, 1.6, 2.0)} mood={0.8} armUp={1}
          hold={<HeldSheet rot={4 + Math.sin(t * 6 * Math.PI) * 6} k={0.5} />} />}
        <Hook f={f} fps={fps} plain={['¿Nada', 'de', 'lo', 'que', 'haces', 'es']} hot={['suficiente?']} hide={ramp(t, 2.6, 3.0)} top={200} />
      </AbsoluteFill>
    );
  } else if (t < B[2]) {
    // S2: "¿Y el punto que te faltó?" – the adult looms, the 9 gets circled, the kid deflates
    const circ = ramp(t, 4.35, 5.0, Easing.linear);
    const ghost = ramp(t, 4.8, 5.2);
    const sad = ramp(t, 4.9, 5.5);
    scene = (
      <AbsoluteFill style={{opacity: fadeIn(B[1])}}>
        <Room dim={sad * 0.4} />
        <Person x={880} y={G + 140} scale={2.15} look={PARENT} pose={{...NEUTRAL, sh: [(40 + circ * 10) * (1 - sad) + 9 * sad, 7], el: [-50 + sad * 42, -6], brow: -0.2, mouth: -0.3, headDrop: 10}} blink={blink} op={1} />
        <Person x={340} y={G} scale={0.72} headScale={1.35} look={KID} pose={mix(SHOW, DOWN, sad)} blink={blink} breath={breath} op={1}
          holdR={<HeldSheet circle={circ} rot={-6 + sad * 24} k={0.85} />} />
        <Vignette k={0.2 + sad * 0.3} />
      </AbsoluteFill>
    );
  } else if (t < B[3]) {
    // S3: running – grows up – reaches the finish line… and it moves
    const grow = ramp(t, 6.0, 7.1, out);
    const sc = 0.72 + 0.32 * grow;
    const scroll = t - B[2];
    const approach = ramp(t, 6.4, 8.5, io);
    const flee = ramp(t, 8.95, 10.2, Easing.in(Easing.cubic));
    const finish = 1250 - approach * 450 + flee * 900;
    const strain = ramp(t, 9.2, 9.9);
    const pose = run(mix({...HAPPY, mouth: 0.5}, {...TIRED, brow: 0.9, mouth: -0.4}, strain), t, 1, 2.8);
    const drop = strain > 0 ? ramp(t, 9.5, 10.3) : 0;
    scene = (
      <AbsoluteFill style={{opacity: fadeIn(B[2])}}>
        <Track scroll={scroll} finish={finish} />
        <RunnerSide x={440} y={G} scale={sc} headScale={1.35 - 0.35 * grow} look={lookMix(grow)} t={t} hz={2.8} mood={0.5 - strain * 1.1} lean={7 + strain * 4} />
        {drop > 0 && <div style={{position: 'absolute', left: 530, top: G - 600 * sc + drop * 60, fontSize: 60, opacity: 1 - drop}}>💧</div>}
      </AbsoluteFill>
    );
  } else if (t < B[4]) {
    // S4: "Quizá te pasa a ti" – he turns to the viewer
    const z = ramp(t, B[3], B[4], Easing.linear);
    scene = (
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #ffffff, ${MIST} 75%)`}}>
        <Person x={540} y={G + 520 - z * 40} scale={1.75 + z * 0.1} look={ADULT} pose={{...FACE, mouth: -0.1 + z * 0.2}} blink={blink} breath={breath} op={1} />
      </AbsoluteFill>
    );
  } else if (t < B[5]) {
    // S5: finishes something -> instead of enjoying, hunts for mistakes
    const done = pop(f, 12.6, fps);
    const conf = 1 - ramp(t, 14.6, 15.0);
    const lens = ramp(t, 14.7, 15.2, out);
    const crit = ramp(t, 14.8, 15.3);
    const marks = [15.3, 15.55, 15.8, 16.05, 16.3];
    const tap = Math.sin(t * 18) * 3 * (1 - crit);
    scene = (
      <AbsoluteFill style={{opacity: fadeIn(B[4])}}>
        <Room />
        <Person x={330} y={G} scale={1.0} look={ADULT} pose={mix({...WORK, el: [-70 + tap, -70 - tap]}, CRIT, crit)} blink={blink} breath={breath} op={1} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <rect x={80} y={G - 300} width={880} height={26} rx={8} fill="#8a6a50" />
          <rect x={160} y={G - 274} width={20} height={274} fill="#7a5c44" /><rect x={860} y={G - 274} width={20} height={274} fill="#7a5c44" />
        </svg>
        <div style={{position: 'absolute', left: 520, top: G - 740, width: 420, height: 440, background: '#fff', borderRadius: 18, boxShadow: '0 14px 30px rgba(10,40,80,0.2)', transform: `scale(${0.95 + crit * 0.05})`}}>
          <svg viewBox="0 0 420 440" width="100%" height="100%">
            {new Array(9).fill(0).map((_, i) => <rect key={i} x={36} y={40 + i * 40} width={i % 3 === 2 ? 220 : 340} height={14} rx={6} fill={MIST} />)}
            {marks.map((m, i) => { const k = pop(f, m, fps); return <g key={i} opacity={Math.min(1, k * 1.5)}>
              <ellipse cx={80 + (i * 67) % 280} cy={70 + i * 72} rx={60 * k} ry={22 * k} fill="none" stroke={RED} strokeWidth={6} /></g>; })}
          </svg>
        </div>
        <div style={{position: 'absolute', left: 600, top: G - 900, padding: '16px 34px', borderRadius: 40, background: '#22c55e', color: '#fff', fontFamily: FONT,
          fontWeight: 800, fontSize: 56, transform: `scale(${done * (1 - crit * 0.4)})`, opacity: 1 - crit * 0.6}}>✓ Listo</div>
        <Confetti t={t} at={12.65} k={conf} />
        {lens > 0 && <div style={{position: 'absolute', left: 560 + Math.sin(t * 3) * 120, top: G - 700 + Math.cos(t * 2.3) * 90, width: 230, height: 230,
          transform: `scale(${lens})`}}>
          <svg viewBox="0 0 230 230" width="100%" height="100%"><circle cx={95} cy={95} r={75} fill="rgba(255,255,255,0.35)" stroke={NAVY} strokeWidth={16} />
            <line x1={150} y1={150} x2={215} y2={215} stroke={NAVY} strokeWidth={26} strokeLinecap="round" /></svg>
        </div>}
      </AbsoluteFill>
    );
  } else if (t < B[6]) {
    // S6: rests and feels guilty
    const guilt = ramp(t, 18.2, 18.6);
    const listK = pop(f, 18.25, fps);
    scene = (
      <AbsoluteFill style={{opacity: fadeIn(B[5])}}>
        <Room wall="#eaf2fa" dim={guilt * 0.3} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <rect x={170} y={G - 360} width={740} height={260} rx={40} fill="#5f8fc0" />
          <rect x={130} y={G - 165} width={820} height={125} rx={36} fill="#4f7fb2" />
          <rect x={190} y={G - 40} width={30} height={40} fill="#3b5f86" /><rect x={860} y={G - 40} width={30} height={40} fill="#3b5f86" />
        </svg>
        <Person x={540} y={G + 42 - guilt * 8} scale={0.95} sit={1} look={ADULT} pose={mix(SIT, TENSE, guilt)} blink={blink} breath={breath} op={1} />
        <div style={{position: 'absolute', left: 560, top: 150, width: 420, padding: '26px 34px', background: '#fff', borderRadius: 22, fontFamily: FONT,
          boxShadow: '0 14px 30px rgba(10,40,80,0.25)', transform: `scale(${listK}) rotate(${-3 + Math.sin(t * 5) * 1.5}deg)`, opacity: Math.min(1, listK * 1.5)}}>
          {['Pendientes', '☐  ', '☐  ', '☐  '].map((s, i) => <div key={i} style={{fontSize: i ? 50 : 46, fontWeight: 800, color: i ? NAVY : RED, margin: '6px 0'}}>
            {s}{i > 0 && <span style={{display: 'inline-block', width: 240 - i * 30, height: 16, borderRadius: 8, background: MIST, verticalAlign: 'middle'}} />}</div>)}
        </div>
      </AbsoluteFill>
    );
  } else if (t < B[7]) {
    // S7: gets congratulated -> "no es para tanto" (hides the medal)
    const give = ramp(t, 19.1, 19.7, out);
    const claps = [19.25, 19.45, 19.65, 19.85, 20.05];
    const hide = ramp(t, 20.85, 21.5, io);
    scene = (
      <AbsoluteFill style={{opacity: fadeIn(B[6])}}>
        <Room />
        <Person x={300} y={G} scale={0.95} look={{...PARENT, shirt: '#e08a3c', style: 'bob', hair: '#6b3b23', skin: '#e6b993'}} pose={{...HAPPY, sh: [7, 70 - give * 30], el: [-6, -60]}} blink={blink} op={1} />
        <Person x={760} y={G} scale={1.0} look={ADULT} pose={mix({...PROUD, mouth: 0.4}, SHY, hide)} blink={blink} breath={breath} op={1} />
        {(() => {
          // medal: from the colleague's hand -> hung on his chest -> he takes it off and hides it at his side
          const hx = 760, neckY = G - 600 + 226;
          const chestX = hx, chestY = G - 600 + 318;
          const mx = interpolate(give, [0, 1], [420, chestX]) + hide * 95, my = interpolate(give, [0, 1], [G - 470, chestY]) + hide * 150;
          const hung = give * (1 - hide);
          const r = 40 * (1 - hide * 0.35);
          return (
            <svg width={1080} height={1920} style={{position: 'absolute', opacity: 1 - hide * 0.5}}>
              {hung > 0.02 && <path d={`M${hx - 34} ${neckY} L${mx - 10} ${my - r + 4} M${hx + 34} ${neckY} L${mx + 10} ${my - r + 4}`} stroke={SKY} strokeWidth={14} strokeLinecap="round" opacity={hung} />}
              {give < 1 && <path d={`M${mx - 26} ${my - r - 50} L${mx} ${my - r + 4} L${mx + 26} ${my - r - 50}`} stroke={SKY} strokeWidth={14} fill="none" strokeLinecap="round" opacity={1 - give} />}
              <circle cx={mx} cy={my} r={r} fill={YEL} stroke="#d99a1a" strokeWidth={7} />
              <text x={mx} y={my + 2} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={900} fontSize={r * 0.95} fill="#b07a12">1</text>
            </svg>
          );
        })()}
        {claps.map((c, i) => { const k = pop(f, c, fps) * (1 - ramp(t, c + 0.5, c + 0.9));
          return <div key={i} style={{position: 'absolute', left: 140 + (i % 3) * 120, top: G - 820 - i * 40, fontSize: 70, opacity: k, transform: `scale(${k})`}}>👏</div>; })}
      </AbsoluteFill>
    );
  } else if (t < B[8]) {
    // S8: keyword + the bar that always sits at 99%
    const kw = pop(f, 23.0, fps);
    const kw2 = pop(f, 23.5, fps);
    const fill = ramp(t, 25.3, 26.7, Easing.out(Easing.quad)) * 0.99;
    const jump = ramp(t, 26.6, 27.0, out);
    const strain = ramp(t, 27.5, 28.0);
    scene = (
      <AbsoluteFill style={{opacity: fadeIn(B[7]), background: `linear-gradient(${ICE}, #ffffff)`}}>
        <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT}}>
          <div style={{fontSize: 56, fontWeight: 700, color: SKY, opacity: kw, transform: `translateY(${(1 - kw) * 30}px)`}}>el esquema de</div>
          <div style={{fontSize: 104, fontWeight: 900, color: NAVY, lineHeight: 1.0, marginTop: 10, transform: `scale(${0.7 + 0.3 * kw2})`, opacity: kw2}}>ESTÁNDARES<br />INALCANZABLES</div>
        </div>
        <div style={{position: 'absolute', left: 120, top: 720, width: 840, height: 74, borderRadius: 40, background: '#dbe7f3', overflow: 'visible'}}>
          <div style={{width: `${fill * 100 * (1 - jump * 0.06)}%`, height: '100%', borderRadius: 40, background: `linear-gradient(90deg, ${SKY}, ${NAVY})`}} />
          <div style={{position: 'absolute', right: -20 - jump * 120, top: -70, fontSize: 64, opacity: fill > 0.5 ? 1 : 0, transform: `translateX(${jump * 60}px)`}}>🏁</div>
          <div style={{position: 'absolute', left: 0, width: '100%', top: -96, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: NAVY, opacity: fill > 0 ? 1 : 0}}>
            {Math.round(fill * 100 * (1 - jump * 0.06))}%</div>
        </div>
        <RunnerSide x={540} y={G + 30} scale={0.78} look={ADULT} t={t} hz={2.4} amp={0.6 + 0.4 * ramp(t, 25.3, 25.8)} mood={0.2 - strain} lean={7 + strain * 5} op={ramp(t, 25.0, 25.4)} />
      </AbsoluteFill>
    );
  } else if (t < B[9]) {
    // S9: stops running; the kid with the 9 appears
    const stop = ramp(t, 29.2, 29.9, out);
    const kidK = pop(f, 32.45, fps);
    const look = ramp(t, 32.6, 33.1);
    scene = (
      <AbsoluteFill style={{opacity: fadeIn(B[8])}}>
        <Track scroll={(t - B[8]) * (1 - stop)} finish={1400} dusk={ramp(t, B[8], 34.5) * 0.8} />
        {stop < 1 && <RunnerSide x={690} y={G} scale={1.04} look={ADULT} t={t} hz={2.6} amp={1 - stop} mood={-0.3} lean={9} op={1 - ramp(t, 29.6, 29.9)} />}
        <Person x={690} y={G} scale={1.04} look={ADULT} op={ramp(t, 29.6, 29.9)} pose={mix(run(TIRED, t, 1 - stop, 2.6), {...TIRED, headDrop: 4 * (1 - look), brow: 0.6 - look * 0.4, mouth: -0.2 + look * 0.3, headTilt: look * -8}, stop)}
          blink={blink} breath={breath * (1 + (1 - look))} lookX={-look * 8} />
        {kidK > 0.01 && <Person x={230} y={G + (1 - kidK) * 100} scale={0.72} headScale={1.35} look={KID} pose={{...SHOW, sh: [7, 110], mouth: 0.1, brow: 0.6}} blink={blink} op={Math.min(1, kidK * 1.4)} lookX={6}
          holdR={<HeldSheet circle={1} rot={2} k={0.6} />} />}
      </AbsoluteFill>
    );
  } else {
    // S10: "Lo que hiciste ya es suficiente. Y tú también."
    const star = pop(f, 35.75, fps, {damping: 9, stiffness: 180, mass: 0.6});
    const erase = ramp(t, 35.3, 35.8);
    const you = ramp(t, 37.2, 37.8, io);
    const warm = ramp(t, 34.5, 38.5);
    const ribbon = ramp(t, 37.4, 38.4, out);
    scene = (
      <AbsoluteFill>
        <Track scroll={0} finish={1300 - ribbon * 470} dusk={0.8} />
        <AbsoluteFill style={{background: 'radial-gradient(circle at 45% 55%, rgba(255,214,120,0.45), transparent 55%)', opacity: warm}} />
        <Person x={230} y={G} scale={0.72} headScale={1.35} look={KID} pose={mix({...SHOW, sh: [7, 110], mouth: 0.1 + star * 0.5, brow: 0.6 - star * 0.4}, {...HAPPY, sh: [7, 24], el: [-6, -8], headTilt: 5}, you)} blink={blink} op={1} lookX={6}
          holdR={<HeldSheet circle={1 - erase} star={star} rot={2 + you * 6} k={0.6 - you * 0.12} />} />
        <Person x={690 - you * 205} y={G} scale={1.04} look={ADULT} op={1} lookX={-8} blink={blink} breath={breath} glow={you * 0.3}
          pose={(() => {
            const w = Math.sin(you * Math.PI) * Math.sin(t * Math.PI * 4) * 10;                  // small steps as he comes closer
            const rest: Pose = {...TIRED, brow: 0.2, mouth: 0.1, headTilt: -8, headDrop: 0};
            const reach: Pose = {...rest, lean: 0, headDrop: 4, sh: [72, 7], el: [6, -6], mouth: 0.5};                 // places the star
            const hug: Pose = {...rest, lean: 0, sh: [54, 7], el: [-4, -6], mouth: 0.8, headDrop: 6};      // hand on the kid's shoulder
            const p = mix(mix(rest, reach, ramp(t, 35.1, 35.65)), hug, you);
            return {...p, leg: [w, -w]};
          })()} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{background: ICE, fontFamily: FONT}}>
      {scene}
      <Wipe t={t} at={B[3]} /><Wipe t={t} at={B[7]} />
      <Captions t={t} words={WORDS} end={38.4} top={1215} left={70} width={860} />
      <EndCard t={t} f={f} fps={fps} end={META_END} />
      <Audio src={staticFile('ep04_meta.mp3')} />
    </AbsoluteFill>
  );
};

// cover (portada) in the clinic's brand style
export const MetaPortada: React.FC = () => {
  loadFont();
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #ffffff 0%, ${ICE} 55%, ${MIST} 100%)`, fontFamily: FONT}}>
      <div style={{position: 'absolute', top: 70, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <img src={staticFile('logo_hd.png')} style={{width: 200}} />
      </div>
      <div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', lineHeight: 1.05}}>
        <div style={{fontSize: 92, fontWeight: 900, color: NAVY}}>¿Nada de lo<br />que haces es</div>
        <div style={{fontSize: 128, fontWeight: 900, color: SKY, fontStyle: 'italic', marginTop: 8}}>suficiente?</div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <ellipse cx={540} cy={1500} rx={420} ry={60} fill={NAVY} opacity={0.12} />
      </svg>
      <Person x={430} y={1500} scale={1.25} headScale={1.35} look={KID} pose={{...SHOW, sh: [7, 150], el: [-6, -20], mouth: 0.6, brow: 0.3}} op={1}
        holdR={<HeldSheet circle={1} rot={6} k={0.56} />} />
            <div style={{position: 'absolute', bottom: 170, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{padding: '18px 44px', borderRadius: 50, background: NAVY, color: '#fff', fontSize: 46, fontWeight: 800}}>Estándares inalcanzables</div>
      </div>
    </AbsoluteFill>
  );
};
