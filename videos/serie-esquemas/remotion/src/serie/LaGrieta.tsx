import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Person, Pose, NEUTRAL, mix, Look} from '../Person';
import {ramp, pop, io, FONT, Captions, Hook, EndCard, buildCaptions, loadFont, Vignette} from './common';
import {Say, mixc} from './LaCaja';
import {rnd, Thought, Tears} from './CasaFria';
import TIMES from './ep09c_words.json';
import MAP from './ep09_map.json';

// scene clock <- current voice take
const toScene = (x: number) => interpolate(x, MAP.map((m) => m[1]), MAP.map((m) => m[0]));

export const GRIETA_END = 79.9;
export const GRIETA_DUR = GRIETA_END + 4.0;
const WORDS = buildCaptions(["Mateo tiene miedo", "de mostrarse tal como es.", "No porque tenga", "algo que ocultar,", "sino porque ha aprendido", "a avergonzarse de quién es.", "De niño,", "no siempre fueron gritos.", "A veces fue", "una mirada de decepción", "cuando se equivocaba,", "un «¿por qué no puedes", "ser como tu hermano?»", "o una burla por su peso", "o su color de piel.", "Poco a poco,", "Mateo dejó de pensar", "«hice algo mal»", "y empezó a creer", "«hay algo malo en mí».", "Y aprendió a esconder", "lo que le daba vergüenza:", "su cuerpo,", "su color de piel,", "su forma de ser.", "Hoy, cuando alguien", "le dice algo bonito, piensa:", "«Si me conociera de verdad,", "no diría eso».", "Se siente inferior", "a los demás y,", "cuando alguien", "se acerca mucho,", "se aleja,", "por miedo a que descubra", "cómo es.", "¿Alguna vez te has sentido", "como Mateo?", "En psicología,", "esto se conoce como", "esquema de defectuosidad", "y vergüenza:", "un patrón que te hace sentir", "que hay algo malo en ti,", "que vales menos", "que los demás", "y que, si te conocen", "de verdad,", "dejarán de quererte.", "Puedes aprender a mirarte", "con compasión,", "reconocer tus cualidades,", "aceptar tus limitaciones", "sin sentirte inferior", "y mostrarte", "tal como eres.", "No tienes por qué", "seguir mirándote", "con los ojos de quienes", "te hicieron sentir vergüenza", "de quién eres."], TIMES as number[][]);

const NAVY = '#124e86', SKY = '#2b8fd8', YEL = '#f9cf62', G = 1170, GOLD2 = '#ffc53d', RUST = '#cf5f43', DENIM = '#3d5f86';
const NINO: Look = {skin: '#a9704a', hair: '#4a2e20', shirt: RUST, pants: '#46566e', style: 'tousled', kid: true, shoes: '#f3eee6'};
const HERMANO: Look = {skin: '#b9825a', hair: '#3a241a', shirt: '#4b9a8d', pants: '#3f4a63', style: 'neat', kid: true, shoes: '#f3eee6'};
const NINA2: Look = {skin: '#eec3a0', hair: '#241815', shirt: '#e8a93f', pants: '#eec3a0', skirt: '#5a78b8', style: 'pigtails', kid: true, shoes: '#fff', tie: '#e5527a'};
const NINO3: Look = {skin: '#eec3a0', hair: '#7a4a2c', shirt: '#6f63b5', pants: '#3f4a63', style: 'curly', kid: true, shoes: '#f3eee6'};
const PAPA: Look = {skin: '#a9704a', hair: '#3a2a24', shirt: '#6f7f96', pants: '#39404f', style: 'neat', masc: true};
const MATEO: Look = {skin: '#a9704a', hair: '#4a2e20', shirt: DENIM, pants: '#39404f', style: 'tousled', masc: true};
const SARA: Look = {skin: '#c48a62', hair: '#2c1b18', shirt: '#e8a93f', pants: '#4a4f6e', style: 'bob', fem: true};
const LEO: Look = {skin: '#9c6845', hair: '#1f1614', shirt: '#4b9a8d', pants: '#3b4358', style: 'curly', masc: true};

const CALM: Pose = {...NEUTRAL, brow: 0.25, mouth: 0.2};
const HAPPY: Pose = {...NEUTRAL, brow: 0.05, mouth: 0.8};
const SAD: Pose = {...NEUTRAL, brow: 0.95, mouth: -0.55, headDrop: 6};
const CHEST: Pose = {...NEUTRAL, sh: [7, 24], el: [-6, -112]};
const HOLDP: Pose = {...NEUTRAL, sh: [38, 38], el: [-62, -62]};
const OPENR: Pose = {...NEUTRAL, sh: [7, 34], el: [-6, 46], open: [false, true]};
const OPENL: Pose = {...NEUTRAL, sh: [34, 7], el: [46, -6], open: [true, false]};

// the crack, in body coordinates. k draws it, gold turns it into kintsugi
const Crack: React.FC<{k: number; gold?: number; s?: number; id: string; y?: number}> = ({k, gold = 0, s = 1, id, y = 0}) => { if (k <= 0.01) return null; const col = mixc(gold, '#3a1420', GOLD2), L = (d: string, a: number, w: number, i: number) => { const q = Math.max(0, Math.min(1, (k - a) / 0.34)); return q > 0 && <path key={i} d={d} stroke={col} strokeWidth={w * (1 + gold * 0.25)} fill="none" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${q} 2`} />; };
  return <g transform={`translate(150 ${304 + y}) scale(${s}) translate(-150 -304)`}><radialGradient id={`cg${id}`}><stop offset="0%" stopColor={gold > 0.5 ? '#ffe08a' : '#ff7a5c'} stopOpacity={0.75} /><stop offset="100%" stopColor={gold > 0.5 ? '#ffe08a' : '#ff7a5c'} stopOpacity={0} /></radialGradient><circle cx={150} cy={304} r={82} fill={`url(#cg${id})`} opacity={k * (0.45 + gold * 0.5)} />
    {L('M143 250 L156 268 L144 286 L160 306 L148 328 L158 358', 0, 7, 0)}{L('M156 268 L174 262 L183 246', 0.3, 5, 1)}{L('M144 286 L126 294 L118 312', 0.4, 5, 2)}{L('M160 306 L178 316 L184 336', 0.6, 5, 3)}{L('M148 328 L132 338 L128 356', 0.66, 4.5, 4)}</g>; };
// open denim jacket over a rust shirt; close 0..1 zips it over the crack
const Jacket: React.FC<{close: number; k?: number; gold?: number; id: string}> = ({close, k = 1, gold = 0, id}) => { const w = 37 * (1 - close); return <g>
  <clipPath id={`jk${id}`}><path d={`M${150 - w * 0.62} 222 Q150 246 ${150 + w * 0.62} 222 L${150 + w} 262 V411 H${150 - w} V262 Z`} /></clipPath>
  {w > 1 && <g clipPath={`url(#jk${id})`}><rect x={100} y={215} width={100} height={205} fill={RUST} /><Crack id={id} k={k} gold={gold} s={0.86} y={6} /></g>}
  <path d={`M${150 - w * 0.62} 222 L${150 - w} 262 V411 M${150 + w * 0.62} 222 L${150 + w} 262 V411`} stroke="#2c4767" strokeWidth={5} fill="none" strokeLinejoin="round" /><path d={`M128 212 L${150 - w * 0.62 - 3} 246 L${112} 236 Z M172 212 L${150 + w * 0.62 + 3} 246 L188 236 Z`} fill="#4d7199" stroke="#2c4767" strokeWidth={3} strokeLinejoin="round" />
  {[290, 330, 370].map((y) => <circle key={y} cx={150 + w + (w > 6 ? 9 : 0)} cy={y} r={4} fill="#d9b36a" />)}<path d="M108 300 h20 M172 300 h20" stroke="#2c4767" strokeWidth={4} strokeLinecap="round" opacity={0.7} /></g>; };
const S: React.FC<{children: React.ReactNode; op?: number}> = ({children, op = 1}) => <svg width={1080} height={1920} style={{position: 'absolute', opacity: op}}>{children}</svg>;

// rooms share one drawing: home (sand and blue), dim 0..1 makes it night-like, glow 0..1 warms it up
const Room: React.FC<{dim?: number; glow?: number; kind?: 'home' | 'school' | 'cafe' | 'plain'; t: number}> = ({dim = 0, glow = 0, kind = 'home', t}) => { const base = {home: ['#b9cbe4', '#e4ecf6', '#b98a62'], school: ['#bfd9cf', '#e9f3ec', '#c79a6c'], cafe: ['#f0b99a', '#fbe3cd', '#a8694c'], plain: ['#c3cfe6', '#ecf0f8', '#a9b4cc']}[kind], c = (a: string, b: string, g?: string) => mixc(dim, g ? mixc(glow, a, g) : a, b);
  return <AbsoluteFill style={{background: `linear-gradient(${c(base[0], '#20263f', '#ffd596')}, ${c(base[1], '#434b70', '#fff1d3')} 62%)`}}><S>
    {kind === 'home' && <g>{new Array(9).fill(0).map((_, i) => <path key={i} d={`M${60 + i * 120} 0 V${G - 40}`} stroke={c('#a9bddb', '#2b3252', '#ffc97e')} strokeWidth={26} opacity={0.35} />)}
      <rect x={70} y={330} width={190} height={150} rx={8} fill={c('#8a5a3c', '#2d2a40')} /><rect x={84} y={344} width={162} height={122} fill={c('#fff6e4', '#59608a')} /><circle cx={128} cy={410} r={24} fill={c('#cf9870', '#474d74')} /><circle cx={168} cy={424} r={18} fill={c('#dda67c', '#525982')} /><path d="M98 466 Q128 422 158 466 M148 466 Q168 436 190 466" fill={c('#6f7f96', '#3a4066')} /></g>}
    {kind === 'school' && <g><rect x={130} y={300} width={820} height={420} rx={14} fill={c('#a8744c', '#33304a')} /><rect x={152} y={322} width={776} height={376} rx={6} fill={c('#2f6b5a', '#22383f')} /><rect x={420} y={704} width={240} height={14} fill={c('#c99a6b', '#45405e')} /></g>}
    {kind === 'cafe' && <g>{[210, 540, 870].map((x, i) => <g key={x} transform={`rotate(${Math.sin(t * 1.1 + i) * 1.2} ${x} 0)`}><path d={`M${x} 0 V210`} stroke="#6b4636" strokeWidth={5} /><path d={`M${x - 52} 262 Q${x - 44} 206 ${x} 204 Q${x + 44} 206 ${x + 52} 262 Z`} fill={c('#3f7f86', '#2a3a52')} /><ellipse cx={x} cy={262} rx={28} ry={14} fill="#ffe7a6" /></g>)}<rect x={0} y={G - 270} width={1080} height={230} fill={c('#e2a07e', '#363456')} opacity={0.55} /></g>}
    {kind === 'plain' && new Array(14).fill(0).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={140 + rnd(i, 2) * 900} r={16 + rnd(i, 3) * 40} fill="#fff" opacity={0.10} />)}
    <rect y={G - 40} width={1080} height={40} fill={c('#fffaf0', '#5a628c')} /><rect y={G} width={1080} height={750} fill={c(base[2], '#1b1f36', '#d99a63')} />{[70, 170, 300, 460].map((y) => <path key={y} d={`M0 ${G + y} H1080`} stroke="#000" strokeWidth={4} opacity={0.09} />)}<ellipse cx={540} cy={G + 30} rx={430} ry={42} fill="#fff" opacity={0.13 * (1 - dim * 0.6)} /></S></AbsoluteFill>; };
const Tag: React.FC<{x: number; y: number; k: number; text: React.ReactNode; off?: number; bg?: string; fg?: string; r?: number; size?: number}> = ({x, y, k, text, off = 0, bg = '#ffe39a', fg = '#5a3b10', r = 0, size = 44}) => k <= 0.01 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) rotate(${r}deg)`, background: off > 0 ? mixc(off, bg, '#8d93a8') : bg, color: off > 0 ? mixc(off, fg, '#c9cdda') : fg, opacity: 1 - off * 0.45, fontFamily: FONT, fontWeight: 800, fontSize: size, textAlign: 'center', lineHeight: 1.2, padding: '14px 30px', borderRadius: 40, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(10,20,45,0.22)'}}>{text}</div>;
// smiling mask on a stick; origin = the hand that holds it
const Mask: React.FC<{r: number}> = ({r}) => <g transform={`rotate(${r})`}><path d="M0 14 L-26 -40" stroke="#8a5a3c" strokeWidth={9} strokeLinecap="round" /><g transform="translate(-70 -104) rotate(-4)"><path d="M-66 -44 Q-60 -78 0 -80 Q60 -78 66 -44 Q74 20 44 56 Q20 78 0 78 Q-20 78 -44 56 Q-74 20 -66 -44 Z" fill="#fff8ea" stroke="#d8c7a6" strokeWidth={5} /><path d="M-40 -14 Q-26 -34 -12 -14 M12 -14 Q26 -34 40 -14" stroke="#3b3140" strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M-36 18 Q0 62 36 18 Q0 32 -36 18 Z" fill="#d9503f" stroke="#a83a30" strokeWidth={4} strokeLinejoin="round" /><circle cx={-48} cy={12} r={11} fill="#f6a79a" opacity={0.8} /><circle cx={48} cy={12} r={11} fill="#f6a79a" opacity={0.8} /></g></g>;
// heavy dark glasses, in body coordinates: "their" eyes
const Shades: React.FC<{x?: number; y?: number; r?: number; op?: number}> = ({x = 0, y = 0, r = 0, op = 1}) => <g opacity={op} transform={`translate(${150 + x} ${150 + y}) rotate(${r})`}><path d="M-54 -8 L-60 -4 M54 -8 L60 -4 M-6 -6 Q0 -12 6 -6" stroke="#1c1f2e" strokeWidth={7} strokeLinecap="round" fill="none" />{[-1, 1].map((k) => <g key={k}><rect x={k * 29 - 24} y={-19} width={48} height={38} rx={13} fill="#2a2f45" stroke="#1c1f2e" strokeWidth={6} /><path d={`M${k * 29 - 13} -8 l10 -5`} stroke="#8f9ac0" strokeWidth={5} strokeLinecap="round" /></g>)}</g>;

const Kid: React.FC<any> = (p) => <AbsoluteFill style={{transform: 'scaleX(1.16)', transformOrigin: `${p.x}px 0px`}}><Person {...p} /></AbsoluteFill>;
const PARTS = [{e: '🧍🏽', n: 'Mi cuerpo'}, {e: '✋🏽', n: 'Mi color de piel'}, {e: '💭', n: 'Mi forma de ser'}];
const Card: React.FC<{i: number; x: number; y: number; k: number; r?: number; gold?: number}> = ({i, x, y, k, r = 0, gold = 0}) => k <= 0.01 ? null : <div style={{position: 'absolute', left: x, top: y, width: 250, transform: `translate(-50%,-50%) scale(${k}) rotate(${r}deg)`, background: gold ? '#ffe39a' : '#fffaf0', border: gold ? '6px solid #ffc53d' : 'none', borderRadius: 30, textAlign: 'center', fontFamily: FONT, padding: '18px 0 20px', boxShadow: gold ? '0 0 44px rgba(255,197,61,0.8)' : '0 10px 24px rgba(5,15,35,0.3)'}}><div style={{fontSize: 92, fontFamily: 'Noto Color Emoji', lineHeight: 1.2}}>{PARTS[i].e}</div><div style={{fontSize: 36, lineHeight: 1.15, padding: '0 14px', fontWeight: 800, color: gold ? '#5a3b10' : '#3a4766'}}>{PARTS[i].n}</div></div>;
export const LaGrieta: React.FC = () => {
  loadFont();
  const rf = useCurrentFrame(); const {fps} = useVideoConfig(); const rt = rf / fps, t = toScene(rt), f = t * fps;
  const blink = (() => { const m = (t + 0.7) % 3.3; return m < 0.13 ? Math.sin((m / 0.13) * Math.PI) : 0; })();
  const base = {blink, breath: Math.sin(t * 2.2), op: 1}, kid = {...base, headScale: 1.5, look: NINO}, ma = {...base, look: MATEO};
  const lin = (x: number) => x, fade = (a: number) => ramp(t, a, a + 0.22), P = (a: number, c?: any) => pop(f, a, fps, c), PR = (a: number, c?: any) => pop(rf, a, fps, c), bouncy = {damping: 11, stiffness: 170, mass: 0.7};
  let scene: React.ReactNode;

  if (t < 3.2) {
    const off = ramp(t, 0.75, 1.35, io) * (1 - ramp(t, 2.35, 2.8, io)), p: Pose = {...NEUTRAL, sh: [7, 34], el: [-6, -176], brow: 0.95, mouth: -0.4, headDrop: 2, headTilt: 2};
    scene = <AbsoluteFill><AbsoluteFill style={{transform: `scale(${1 + ramp(t, 0, 3.2, lin) * 0.05})`, transformOrigin: '540px 900px'}}><Room t={t} kind="plain" dim={0.45} /><Person {...ma} x={540} y={G + 210} scale={1.5} pose={p} lookX={-3 + off * 3} holdFront={<Jacket id="a" close={1 - off * 0.75} k={1} />} holdR={<Mask r={off * 66} />} /></AbsoluteFill><Vignette k={0.4} />
      <Hook f={f} fps={fps} plain={['¿Sientes que hay']} hot={['algo malo en ti?']} hide={0} top={200} /></AbsoluteFill>;
  } else if (t < 8.5) {
    // nothing wrong with him, yet under other people's eyes he covers up
    const eyes = ramp(t, 5.3, 6.2), cl = ramp(t, 6.4, 7.4, io);
    scene = <AbsoluteFill style={{opacity: fade(3.2)}}><Room t={t} kind="plain" dim={0.12 + eyes * 0.5} />
      {[{x: 150, l: SARA}, {x: 930, l: LEO}].map((q, i) => <Person key={i} {...base} x={q.x} y={G - 34} scale={1.0} look={q.l} pose={mix(HAPPY, {...NEUTRAL, brow: 0, mouth: -0.1}, eyes)} lookX={(i ? -5 : 5) * eyes} op={1} />)}
      <Person {...ma} x={540} y={G} scale={1.18} pose={mix({...CALM, mouth: 0.45}, {...HOLDP, sh: [30, 30], el: [-96, -96], brow: 1, mouth: -0.5, headDrop: 9}, cl)} lookX={eyes * Math.sin(t * 3) * 6} holdFront={<Jacket id="b" close={cl} k={ramp(t, 5.4, 6.6)} />} /></AbsoluteFill>;
  } else if (t < 13.55) {
    // criticised for how he is
    const w = ramp(t, 8.7, 9.7, io), st = Math.sin(t * Math.PI * 4) * 11 * Math.sin(w * Math.PI), no = P(9.6) * (1 - ramp(t, 10.7, 10.95)), look = ramp(t, 11.3, 11.8), z = ramp(t, 11.1, 12.6, io);
    scene = <AbsoluteFill style={{opacity: fade(8.5)}}><AbsoluteFill style={{transform: `scale(${1 + z * 0.2})`, transformOrigin: '540px 900px'}}><Room t={t} dim={look * 0.3} />
      <Person {...base} x={740} y={G} scale={1.14} look={PAPA} pose={mix({...CALM, mouth: 0}, {...NEUTRAL, brow: 0.55, mouth: -0.6, headDrop: 10 + Math.sin(ramp(t, 11.9, 12.8, lin) * Math.PI) * 5, headTilt: 7, eyes: 0.55}, look)} lookX={-5 + ramp(t, 12.4, 12.8) * 10} />
      <Kid {...kid} x={210 + w * 160} y={G - Math.abs(st) * 0.5} scale={0.88} pose={mix(mix({...HAPPY, mouth: 0.9, sh: [10 + st * 0.5, 10 - st * 0.5], el: [-10, -10], leg: [st, -st]}, {...HAPPY, mouth: 1, sh: [44, 9], el: [112 + Math.sin((rt - 9.9) * 8.5) * 13, -9], open: [true, false], headTilt: 4 + Math.sin(rt * 2.2) * 1.5}, ramp(rt, 9.7, 10.15, io)), {...SAD, headDrop: 6, mouth: -0.5}, ramp(rt, 11.7, 12.3))} lookX={6} holdFront={<Crack id="k1" k={ramp(rt, 12.4, 13.2) * 0.35} y={-6} s={0.85} />} /></AbsoluteFill>
      <div style={{position: 'absolute', left: 600, top: 470, transform: `translate(-50%,-100%) scale(${PR(11.35)})`, transformOrigin: '80% 120%', background: '#fff', color: NAVY, fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.18, textAlign: 'center', padding: '24px 42px', borderRadius: 40, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(5,15,35,0.28)'}}>¿Por qué tienes<br />que ser así?<svg width={44} height={34} style={{position: 'absolute', bottom: -28, left: '76%'}}><path d="M38 0 L44 34 L4 0 Z" fill="#fff" /></svg></div>
      {no > 0.01 && <div style={{position: 'absolute', left: 540, top: 370, transform: `translate(-50%,-50%) scale(${no})`}}><svg width={360} height={210} style={{overflow: 'visible'}}><path d="M180 6 L208 46 L262 20 L262 64 L334 58 L300 100 L352 126 L292 142 L306 190 L246 168 L222 206 L184 172 L138 206 L124 166 L62 190 L74 144 L10 128 L62 100 L26 56 L98 64 L98 18 L152 46 Z" fill="#fff" stroke="#d9503f" strokeWidth={8} strokeLinejoin="round" /><text x={180} y={130} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#d9503f">¡¡!!</text><path d="M30 190 L330 20" stroke="#7a8299" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${ramp(t, 9.95, 10.3)} 2`} opacity={ramp(t, 9.95, 10.0)} /></svg></div>}</AbsoluteFill>;
  } else if (t < 16.55) {
    const hurt = ramp(t, 15.4, 16.0);
    scene = <AbsoluteFill style={{opacity: fade(13.55)}}><Room t={t} dim={0.1 + hurt * 0.22} />
      <Person {...base} x={800} y={G} scale={1.14} look={PAPA} pose={{...HAPPY, sh: [48, 7], el: [2, -6], mouth: 0.6}} lookX={t < 14.2 ? -4 : -6} />
      <Person {...base} headScale={1.5} look={HERMANO} x={560} y={G} scale={0.9} pose={{...HAPPY, mouth: 0.9}} lookX={3} holdFront={<g><path d="M128 226 L150 296 L172 226" stroke="#d9503f" strokeWidth={9} fill="none" /><circle cx={150} cy={306} r={21} fill={YEL} stroke="#d99a2b" strokeWidth={5} /><path d="M150 294 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z" fill="#fff6d0" /></g>} />
      <Kid {...kid} x={215} y={G} scale={0.84} pose={mix({...CALM, brow: 0.7, mouth: -0.2}, {...SAD, headDrop: 7, mouth: -0.5}, hurt)} lookX={6 - hurt * 4} holdFront={<Crack id="k2" k={0.35 + hurt * 0.3} y={-6} s={0.85} />} />
      <div style={{position: 'absolute', left: 610, top: 495, transform: `translate(-50%,-100%) scale(${P(14.2)})`, transformOrigin: '80% 120%', background: '#fff', color: NAVY, fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.18, textAlign: 'center', padding: '24px 40px', borderRadius: 40, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(5,15,35,0.28)'}}>¿Por qué no puedes<br />ser como tu hermano?<svg width={44} height={34} style={{position: 'absolute', bottom: -28, left: '78%'}}><path d="M38 0 L44 34 L4 0 Z" fill="#fff" /></svg></div></AbsoluteFill>;
  } else if (t < 18.9) {
    // mocked for his body and his skin
    const q = rt * 9, hurt = ramp(rt, 19.2, 20.2);
    scene = <AbsoluteFill style={{opacity: fade(16.55)}}><Room t={rt} kind="school" dim={hurt * 0.25} /><S><g fontFamily={FONT} fontWeight={700} fill="#f4fff6" opacity={0.85}><text x={540} y={440} fontSize={64} textAnchor="middle">Mi escuela</text></g><path d="M400 470 H680" stroke="#ffd98a" strokeWidth={7} strokeLinecap="round" /></S>
      <Person {...base} headScale={1.5} look={NINO3} x={165} y={G - Math.abs(Math.sin(q)) * 9} scale={0.86} pose={{...HAPPY, mouth: 1, eyes: 0.05, sh: [7, 50], el: [-6, 40], headTilt: 6}} /><Person {...base} headScale={1.5} look={NINA2} x={915} y={G - Math.abs(Math.sin(q + 1)) * 9} scale={0.86} pose={{...HAPPY, mouth: 1, eyes: 0.05, sh: [50, 7], el: [40, -6], headTilt: -6}} />
      <Kid {...kid} x={540} y={G + 20} scale={0.96} pose={mix({...CALM, mouth: 0}, {...SAD, brow: 1, headDrop: 8, sh: [12, 12], el: [-14, -14]}, hurt)} lookX={0} holdFront={<Crack id="k3" k={0.62 + hurt * 0.38} y={-6} s={0.9} />} />
      <Say x={205} y={610} k={PR(18.95)} text="¡Gordo!" side={-1} size={54} /><Say x={875} y={610} k={PR(19.75)} text="¡Prieto!" side={1} size={54} /></AbsoluteFill>;
  } else if (t < 25.75) {
    // guilt turns into shame
    const z = ramp(t, 18.9, 25.7, lin), x1 = ramp(t, 22.75, 23.2), b = ramp(t, 24.0, 24.6), gl = b * (0.6 + 0.4 * Math.sin(t * 6));
    scene = <AbsoluteFill style={{opacity: fade(18.9), background: `radial-gradient(circle at 50% 52%, ${mixc(b, '#6480ab', '#8d4a58')}, ${mixc(b, '#1f2947', '#2a1530')} 82%)`}}>
      <Kid {...kid} x={540} y={G + 230} scale={1.34 + z * 0.06} headScale={1.42} pose={mix({...SAD, headDrop: 3, mouth: -0.3}, {...SAD, brow: 1, headDrop: 9, mouth: -0.65}, b)} lookX={0} holdFront={<Crack id="k4" k={0.7 + b * 0.3} s={0.9 + gl * 0.12} />} />
      <Tears x={540} y={820} dx={50} t={t} k={ramp(t, 24.8, 25.2)} sz={1.5} />
      <div style={{position: 'absolute', left: 540, top: 330 - x1 * 60, transform: `translate(-50%,-50%) scale(${P(21.4) * (1 - x1 * 0.22)})`, background: '#fff', color: NAVY, fontFamily: FONT, fontWeight: 800, fontSize: 72, padding: '28px 56px', borderRadius: 60, whiteSpace: 'nowrap', opacity: 1 - x1 * 0.55}}>Hice algo mal<div style={{position: 'absolute', left: 40, top: '50%', height: 9, borderRadius: 5, background: '#d9503f', width: `${x1 * 86}%`}} /></div>
      <div style={{position: 'absolute', left: 540, top: 440, transform: `translate(-50%,-50%) scale(${P(24.1, bouncy)})`, background: '#c93f3a', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 78, padding: '28px 50px', borderRadius: 60, whiteSpace: 'nowrap', boxShadow: '0 14px 34px rgba(20,0,10,0.45)'}}>Hay algo malo en mí</div></AbsoluteFill>;
  } else if (t < 30.0) {
    // he packs away what makes him ashamed
    const lid = ramp(rt, 33.45, 33.8, (x) => x * x);
    scene = <AbsoluteFill style={{opacity: fade(25.75)}}><Room t={rt} dim={0.42} /><Kid {...kid} x={540} y={G - 30} scale={1.0} pose={mix({...SAD, headDrop: 5, sh: [22, 22], el: [-30, -30]}, {...SAD, headDrop: 8, mouth: -0.3, sh: [30, 30], el: [-40, -40]}, lid)} lookX={0} holdFront={<Crack id="k5" k={1} y={-10} s={0.85} />} />
      <S><path d="M330 960 H750 V1190 H330 Z" fill="#5b3b2c" /></S>
      {[{x: 195, y: 690, a: 30.9}, {x: 885, y: 560, a: 31.85}, {x: 195, y: 400, a: 32.98}].map((q, i) => { const go = ramp(rt, q.a, q.a + 0.45, (x) => x * x); return go < 1 && <Card key={i} i={i} x={q.x + (540 - q.x) * Math.pow(go, 2.5)} y={q.y + go * (1050 - q.y)} k={PR(29.0 + i * 0.25) * (1 - go * 0.45)} r={go * 30 * (i === 1 ? 1 : -1)} />; })}
      <S><path d="M320 984 H760 L748 1200 H332 Z" fill="#c58f5c" /><path d="M320 984 H760 L758 1018 H322 Z" fill="#a87344" /><rect x={486} y={1068} width={108} height={52} rx={8} fill="#a87344" /><g transform={`translate(${(1 - lid) * 800} ${-(1 - lid) * 24})`} opacity={ramp(rt, 33.4, 33.45)}><rect x={300} y={944} width={480} height={52} rx={10} fill="#d9a26c" /><path d="M300 990 H780" stroke="#a87344" strokeWidth={6} /></g></S></AbsoluteFill>;
  } else if (t < 36.1) {
    // the compliment bounces off
    const hit = ramp(t, 32.4, 32.75, lin), fall = ramp(t, 32.75, 33.5, (x) => x * x), up = P(31.25), low = ramp(t, 32.6, 33.1);
    scene = <AbsoluteFill style={{opacity: fade(30.0)}}><Room t={t} kind="cafe" dim={low * 0.28} />
      <Person {...base} x={800} y={G + 40} scale={1.14} look={SARA} pose={{...HAPPY, mouth: 0.75, headTilt: -4}} lookX={-5} />
      <Person {...ma} x={320} y={G + 40} scale={1.16} pose={mix({...CALM, mouth: 0.3}, {...CALM, brow: 0.95, mouth: 0.05, headDrop: 8, headTilt: -5}, low)} lookX={5 - low * 9} holdFront={<Jacket id="c" close={0.94} />} />
      <S><rect x={90} y={985} width={900} height={28} rx={12} fill="#7d4f3a" /><path d={`M150 1013 V${G + 60} M930 1013 V${G + 60}`} stroke="#6b4231" strokeWidth={22} />{[430, 700].map((x) => <g key={x} transform={`translate(${x} 985)`}><path d="M-26 -44 H26 L20 0 H-20 Z" fill="#fff" /><path d="M26 -36 q20 0 16 16 q-4 10 -18 8" stroke="#fff" strokeWidth={6} fill="none" /><path d="M-24 -30 H24" stroke="#3f7f86" strokeWidth={7} /></g>)}</S>
      <div style={{position: 'absolute', left: 710, top: 415, textAlign: 'center', lineHeight: 1.18, transform: `translate(-50%,-50%) scale(${up})`, opacity: 1 - ramp(t, 32.75, 33.1), background: '#fff', color: NAVY, fontFamily: FONT, fontWeight: 800, fontSize: 52, padding: '22px 38px', borderRadius: 40, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(5,15,35,0.25)'}}>¡Me encanta tu<br />forma de ser!</div>
      {fall < 1 && <div style={{position: 'absolute', left: 575 - hit * 165 + fall * 150, top: 550 + hit * 310 + fall * 230 - Math.sin(fall * Math.PI) * 110, transform: `translate(-50%,-50%) scale(${up}) rotate(${fall * 120}deg)`, opacity: 1 - Math.pow(fall, 3), fontSize: 84, fontFamily: 'Noto Color Emoji'}}>💛</div>}
      <Thought x={430} y={400} k={P(33.2)} size={54}>Si me conociera<br />de verdad…</Thought></AbsoluteFill>;
  } else if (t < 38.1) {
    const sm = ramp(t, 36.4, 37.5, io);
    scene = <AbsoluteFill style={{opacity: fade(36.1)}}><Room t={t} kind="plain" dim={0.25 + sm * 0.2} />{[{x: 180, l: SARA}, {x: 900, l: LEO}].map((q, i) => <React.Fragment key={i}><S><rect x={q.x - 115} y={G - sm * 130} width={230} height={sm * 130 + 10} fill="#f0c877" /><rect x={q.x - 130} y={G - sm * 130 - 8} width={260} height={26} rx={8} fill="#ffe09a" /></S><Person {...base} x={q.x} y={G - sm * 130} scale={1.04 + sm * 0.1} look={q.l} pose={HAPPY} /></React.Fragment>)}
      <Person {...ma} x={540} y={G} scale={1.12 - sm * 0.46} pose={mix({...CALM}, {...SAD, brow: 1, headDrop: 7}, sm)} lookX={Math.sin(t * 3) * 6} holdFront={<Jacket id="d" close={0.94} />} /></AbsoluteFill>;
  } else if (t < 40.15) {
    const off = ramp(t, 38.9, 39.8);
    scene = <AbsoluteFill style={{opacity: fade(38.1)}}><Room t={t} kind="plain" dim={0.3 + off * 0.2} /><Person {...ma} x={540} y={G + 60} scale={1.24} pose={{...CALM, brow: 0.85, mouth: -0.25, headDrop: 5, headTilt: -5}} lookX={-6} holdFront={<Jacket id="e" close={0.94} />} />
      <Tag x={235} y={470} k={P(38.2)} text="Creativo" off={off} r={-5} /><Tag x={840} y={410} k={P(38.35)} text="Amable" off={off} r={4} /><Tag x={870} y={690} k={P(38.5)} text="Buen amigo" off={off} r={-3} /><Tag x={200} y={730} k={P(38.65)} text="Sensible" off={off} r={5} /></AbsoluteFill>;
  } else if (t < 43.8) {
    // someone gets close and he steps back
    const cl = ramp(t, 40.5, 41.3, io), bk = ramp(t, 41.9, 42.8, io), st = Math.sin(t * 16) * 8 * Math.sin(bk * Math.PI);
    scene = <AbsoluteFill style={{opacity: fade(40.15)}}><Room t={t} kind="cafe" dim={0.3 + bk * 0.2} /><Person {...base} x={790} y={G} scale={1.12} look={SARA} pose={mix({...CALM, mouth: 0.5}, {...OPENL, brow: 0.6, mouth: 0.15}, ramp(t, 41.0, 41.5))} lookX={-5} />
      <Person {...ma} x={420 - bk * 215} y={G} scale={1.14} pose={{...mix({...CALM, brow: 0.7, mouth: 0}, {...HOLDP, sh: [30, 30], el: [-96, -96], brow: 1, mouth: -0.45, headDrop: 6, headTilt: -5}, cl), leg: [st, -st]}} lookX={5 - bk * 9} holdFront={<Jacket id="f" close={0.3 + cl * 0.66} k={1} />} />
      <Thought x={400} y={410} k={PR(45.3)} size={52}>¿Y si ve cómo<br />soy en realidad?</Thought></AbsoluteFill>;
  } else if (t < 46.1) {
    const z = ramp(t, 43.8, 46.1, lin);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #b9cbe4, #34466e 82%)', opacity: fade(43.8)}}><Person {...ma} x={540} y={G + 330} scale={1.6 + z * 0.08} pose={{...NEUTRAL, brow: 0.7, mouth: 0.05, headTilt: -4 + z * 6}} holdFront={<Jacket id="g" close={0.55} k={1} />} /></AbsoluteFill>;
  } else if (t < 50.9) {
    const a = P(48.2), k = P(48.85, bouncy), k2 = P(49.95, bouncy), cr = ramp(t, 46.6, 47.8);
    scene = <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%, #4a648f, #172038 82%)', opacity: fade(46.1)}}><S><g transform={`translate(540 520) scale(${P(46.2)})`}><path d="M0 170 C-60 120 -190 50 -190 -60 C-190 -150 -70 -180 0 -80 C70 -180 190 -150 190 -60 C190 50 60 120 0 170 Z" fill={RUST} /><path d="M-128 -84 Q-104 -122 -66 -118" stroke="#f0a08a" strokeWidth={16} fill="none" strokeLinecap="round" /><g transform="translate(0 6) scale(2.35) translate(-150 -304)"><Crack id="t" k={cr} /></g></g></S>
      <div style={{position: 'absolute', top: 770, width: '100%', textAlign: 'center', fontFamily: FONT}}><div style={{fontSize: 56, fontWeight: 700, color: '#cfdcf2', opacity: Math.min(1, a)}}>esquema de</div><div style={{fontSize: 104, lineHeight: 1.15, fontWeight: 900, color: YEL, transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k)}}>DEFECTUOSIDAD</div><div style={{fontSize: 72, lineHeight: 1.2, fontWeight: 800, color: '#fff', transform: `scale(${0.6 + 0.4 * k2})`, opacity: Math.min(1, k2)}}>y vergüenza</div></div></AbsoluteFill>;
  } else if (rt < 59.55 || (rt >= 62.75 && rt < 65.3)) {
    // the mirror gives back a dull, small version of him until he wipes it clean
    const less = ramp(rt, 57.8, 58.9, io), bad = ramp(rt, 55.6, 57.2), cln = ramp(rt, 63.2, 64.8, io), dk = bad * (1 - cln), sm = less * (1 - cln), w = rt * 9;
    scene = <AbsoluteFill style={{opacity: ramp(rt, rt < 60 ? 54.5 : 62.75, rt < 60 ? 54.72 : 62.97)}}><Room t={rt} dim={0.25 + dk * 0.35} glow={cln * 0.7} /><S><rect x={556} y={372} width={428} height={782} rx={214} fill="#8a5a3c" /><rect x={556} y={372} width={428} height={782} rx={214} fill="none" stroke="#b98153" strokeWidth={8} /><path d="M600 1150 L560 1196 M940 1150 L980 1196" stroke="#6b4231" strokeWidth={22} strokeLinecap="round" /></S>
      <div style={{position: 'absolute', left: 584, top: 400, width: 372, height: 726, borderRadius: 186, overflow: 'hidden', background: `linear-gradient(${mixc(dk, mixc(cln, '#d5e2f2', '#fff0cf'), '#3a3450')}, ${mixc(dk, mixc(cln, '#f2f6fb', '#ffe2ae'), '#231b30')})`}}><div style={{position: 'absolute', left: -584, top: -400, width: 1080, height: 1920}}>
        <Person {...ma} x={770} y={G + 50 - sm * 50} scale={1.08 - sm * 0.42} look={{...MATEO, shirt: RUST}} gray={dk * 0.55} pose={mix({...SAD, headDrop: 2 + sm * 6, brow: 0.6 + dk * 0.4, mouth: -0.2 - dk * 0.4}, {...CALM, mouth: 0.6, brow: 0.15}, cln)} lookX={0} holdFront={<Crack id="m" k={0.35 + bad * 0.65} gold={cln} s={0.85} />} />
        <div style={{position: 'absolute', left: 584, top: 400, width: 372, height: 726, background: 'radial-gradient(circle at 50% 50%, transparent 28%, #1c1426 100%)', opacity: dk * 0.7}} /><svg width={1080} height={1920} style={{position: 'absolute'}}><path d="M620 700 L760 470 M650 780 L850 460" stroke="#fff" strokeWidth={14} opacity={0.22} strokeLinecap="round" /></svg></div></div>
      <Person {...ma} x={270} y={G + 20} scale={1.16} pose={cln > 0.02 && cln < 0.98 ? {...NEUTRAL, back: true, sh: [7, 74 + Math.sin(w) * 9], el: [-6, 34 + Math.sin(w) * 16]} : {...NEUTRAL, back: true, headDrop: dk * 7}} />
      {cln > 0 && cln < 1 && <S><path d={`M${625 + cln * 270} ${600 + Math.sin(w) * 150} l26 -8 M${640 + cln * 270} ${660 + Math.sin(w) * 150} l22 6`} stroke="#fff" strokeWidth={9} strokeLinecap="round" /></S>}</AbsoluteFill>;
  } else if (rt < 62.75) {
    // only in his head: a thought bubble where he shows himself and they leave
    const op = ramp(rt, 60.3, 61.0, io), go = ramp(rt, 61.45, 62.6, io), st = Math.sin(rt * 14) * 9 * Math.sin(go * Math.PI), bub = PR(59.6), F = 560;
    scene = <AbsoluteFill style={{opacity: ramp(rt, 59.55, 59.77)}}><Room t={rt} kind="plain" dim={0.5} />
      <Person {...ma} x={540} y={G + 30} scale={0.98} pose={{...HOLDP, sh: [30, 30], el: [-96, -96], brow: 1, mouth: -0.35 - go * 0.2, headDrop: 3 + go * 4, headTilt: -4, eyes: 0.9}} lookX={0} holdFront={<Jacket id="r" close={0.95} k={1} />} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 700, transform: `scale(${bub})`, transformOrigin: '540px 640px'}}>
        <S><g fill="#fff"><circle cx={590} cy={640} r={13} /><circle cx={625} cy={606} r={21} />{[[250, 200, 130], [420, 160, 130], [620, 155, 135], [810, 195, 135], [905, 340, 125], [820, 475, 120], [630, 500, 110], [440, 500, 110], [250, 475, 120], [165, 340, 125]].map((c, i) => <circle key={i} cx={c[0]} cy={c[1] + 25} r={c[2]} />)}<rect x={180} y={150} width={710} height={420} rx={150} /></g></S>
        <div style={{position: 'absolute', left: 95, top: 95, width: 890, height: 485, borderRadius: 200, overflow: 'hidden', background: `linear-gradient(${mixc(go, '#d3def0', '#8b93ad')}, ${mixc(go, '#f0f4fb', '#b9bfd1')})`}}><div style={{position: 'absolute', left: -95, top: -95, width: 1080, height: 1920}}>
          <S><rect x={0} y={F - 22} width={1080} height={100} fill={mixc(go, '#b9c5dc', '#7c84a0')} /></S>
          {[{x: 300, l: SARA, d: -1}, {x: 780, l: LEO, d: 1}].map((q, i) => <Person key={i} {...base} x={q.x + q.d * go * 150} y={F - 8} scale={0.62} look={q.l} gray={go * 0.6} op={1 - go * 0.8} pose={{...mix({...CALM, mouth: 0.35}, {...NEUTRAL, brow: 0.2, mouth: -0.3}, ramp(rt, 61.0, 61.4)), leg: [st, -st]}} lookX={go > 0.05 ? q.d * 7 : -q.d * 5} />)}
          <Person {...ma} x={540} y={F + 6} scale={0.68} pose={mix({...HOLDP, sh: [30, 30], el: [-96, -96], brow: 0.9, mouth: -0.15}, {...CALM, sh: [22, 22], el: [16, 16], open: [true, true], brow: 1, mouth: -0.3 - go * 0.3, headDrop: 3 + go * 7}, op)} lookX={0} holdFront={<Jacket id="q" close={0.95 - op * 0.85} k={1} />} />
        </div></div></div></AbsoluteFill>;
  } else if (t < 69.25) {
    const ok = ramp(t, 67.3, 68.0);
    scene = <AbsoluteFill style={{opacity: fade(66.4)}}><Room t={t} kind="plain" glow={0.6} dim={0.1 * (1 - ok)} /><Person {...ma} x={540} y={G + 60} scale={1.24} glow={ok * 0.4} pose={mix({...CALM, brow: 0.5}, {...HAPPY, ...{sh: [7, 24], el: [-6, -112]}, mouth: 0.7, headTilt: 4}, ok)} lookX={Math.sin(t * 2) * 6} holdFront={<Jacket id="i" close={0.25} k={1} gold={1} />} />
      {[{a: 'Me gusta mi', b: 'color de piel', x: 285, r: -3}, {a: 'Me gusta mi', b: 'forma de ser', x: 795, r: 3}].map((q, i) => <Tag key={i} x={q.x} y={375 + Math.sin(rt * 2.5 + i) * 6} k={PR(65.32 + i * 0.22, bouncy)} text={<>{q.a}<br />{q.b}</>} r={q.r} size={54} bg={GOLD2} />)}
      {[{s: 'Creativo', x: 205, y: 575, r: -5}, {s: 'Amable', x: 880, y: 575, r: 4}, {s: 'Buen amigo', x: 855, y: 760, r: -3}, {s: 'Sensible', x: 190, y: 760, r: 5}].map((q, i) => <Tag key={i} x={q.x} y={q.y + Math.sin(t * 2.5 + i) * 6} k={0.8 + P(66.7 + i * 0.3, bouncy) * 0.3} text={q.s} r={q.r} off={1 - ramp(t, 66.7 + i * 0.3, 67.0 + i * 0.3)} />)}</AbsoluteFill>;
  } else if (t < 72.15) {
    // he can laugh at what he is not good at, side by side
    // easy two-step: weight from side to side, elbows bent, arms swinging a little
    const b = (k: number) => Math.sin(rt * 5.2 + k), d = (k: number): Pose => ({...HAPPY, mouth: 0.95, sh: [20 + b(k) * 7, 20 - b(k) * 7], el: [-62 - b(k) * 12, -62 + b(k) * 12], leg: [b(k) * 5, b(k) * 5], headTilt: b(k) * 5, lean: b(k) * 3});
    scene = <AbsoluteFill style={{opacity: fade(69.25)}}><Room t={t} kind="cafe" glow={0.3} /><Person {...base} x={175} y={G} scale={1.08} look={SARA} pose={d(2.4)} lookX={4} /><Person {...base} x={880} y={G} scale={1.1} look={LEO} pose={d(0.4)} lookX={-4} /><Person {...ma} x={560} y={G} scale={1.12} pose={{...d(2.4), sh: [38, 20 + b(3) * 7], el: [122 + b(1) * 10, -62], open: [true, false]}} lookX={0} holdFront={<Jacket id="j" close={0.15} k={1} gold={1} />} />
      <Say x={540} y={485} k={P(69.95)} text="¡Bailo fatal! 😂" side={1} size={56} bg={YEL} />{[0, 1, 2].map((i) => { const k = (t * 0.55 + i * 0.33) % 1; return <div key={i} style={{position: 'absolute', left: [110, 820, 930][i], top: 470 - k * 150, fontSize: 56, opacity: Math.sin(k * Math.PI), fontFamily: 'Noto Color Emoji'}}>🎵</div>; })}</AbsoluteFill>;
  } else if (t < 74.4) {
    const op = ramp(rt, 71.15, 71.8, io);
    scene = <AbsoluteFill style={{opacity: fade(72.15)}}><Room t={rt} kind="cafe" glow={0.3 + op * 0.5} /><Person {...base} x={835} y={G} scale={1.12} look={SARA} pose={mix(CALM, {...HAPPY, mouth: 0.8, headTilt: -5}, ramp(rt, 71.6, 72.0))} lookX={-5} /><Person {...ma} x={300} y={G} scale={1.16} glow={op * 0.5} pose={mix({...HOLDP, sh: [30, 30], el: [-96, -96], brow: 0.8, mouth: -0.1}, {...CALM, sh: [34, 34], el: [30, 30], open: [true, true], mouth: 0.75, brow: 0.2}, op)} lookX={5} holdFront={<Jacket id="l" close={0.95 - op * 0.95} k={1} gold={1} />} />
      <S><path d="M455 1062 H675 V1190 H455 Z" fill="#5b3b2c" /></S>
      {[{x: 200, r: -4}, {x: 545, r: 2}, {x: 885, r: 4}].map((q, i) => { const k = ramp(rt, 71.35 + i * 0.13, 72.0 + i * 0.13, (x) => 1 - Math.pow(1 - x, 3)); return k > 0 && <Card key={i} i={i} gold={1} x={565 + (q.x - 565) * ramp(k, 0.84, 1, io)} y={1120 - k * (1120 - (i === 1 ? 385 : 425)) + Math.sin(rt * 3 + i) * 5} k={0.35 + k * 0.6} r={q.r} />; })}
      <S><path d="M445 1078 H685 L678 1205 H452 Z" fill="#c58f5c" /><path d="M445 1078 H685 L684 1100 H446 Z" fill="#a87344" /><path d="M445 1078 L405 1040 M685 1078 L725 1040" stroke="#d9a26c" strokeWidth={16} strokeLinecap="round" /></S></AbsoluteFill>;
  } else {
    // he takes off the glasses he was given
    const go = ramp(t, 80.1, 81.0, io), lit = ramp(t, 80.5, 81.4), z = ramp(t, 74.4, 84, lin), gh = ramp(t, 75.6, 76.4) * (1 - ramp(t, 80.2, 80.9));
    scene = <AbsoluteFill style={{opacity: fade(74.4)}}><Room t={t} dim={0.6 * (1 - lit)} glow={lit * 0.9} />
      {gh > 0 && <><Person {...base} x={175} y={G - 60} scale={1.12} look={PAPA} op={gh * 0.5} gray={0.7} pose={{...NEUTRAL, brow: 0.5, mouth: -0.6, headTilt: 6, eyes: 0.6}} lookX={5} /><Person {...base} headScale={1.5} look={NINA2} x={910} y={G - 60} scale={0.92} op={gh * 0.5} gray={0.7} pose={{...HAPPY, mouth: 1, eyes: 0.05}} /></>}
      <Person {...ma} x={540} y={G + 90 + z * 10} scale={1.32 + z * 0.05} glow={lit * 0.45} pose={mix({...SAD, headDrop: 4, mouth: -0.35, sh: [7, 7 + ramp(t, 79.5, 80.1) * 27], el: [-6, -6 - ramp(t, 79.5, 80.1) * 168]}, {...HAPPY, mouth: 0.8, sh: [7, 30], el: [-6, 30], headTilt: 3}, go)} lookX={0} holdFront={<><Jacket id="n" close={0.85 - lit * 0.75} k={1} gold={lit} /><Shades x={go * 110} y={4 + go * 190} r={go * 38} op={1 - ramp(t, 81.0, 81.5)} /></>} />
      {lit > 0 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const k = ramp(t, 80.9 + i * 0.12, 83.4 + i * 0.1, lin); return k > 0 && k < 1 && <S key={i} op={Math.sin(k * Math.PI)}><path transform={`translate(${130 + rnd(i) * 820} ${760 - k * 330 - rnd(i, 2) * 160}) scale(${0.7 + rnd(i, 3) * 0.7}) rotate(${t * 40})`} d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6 Z" fill={GOLD2} /></S>; })}</AbsoluteFill>;
  }
  return <AbsoluteFill style={{background: '#34466e', fontFamily: FONT}}>{scene}
    <Captions t={rt} words={WORDS} end={79.3} top={1225} left={70} width={860} />
    <EndCard t={rt} f={rf} fps={fps} end={GRIETA_END} /><Audio src={staticFile('ep09c_grieta.mp3')} /></AbsoluteFill>;
};

export const GrietaPortada: React.FC = () => { loadFont(); return (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffffff 0%, #e4f0fb 55%, #c9e0f5 100%)', fontFamily: FONT}}>
    <div style={{position: 'absolute', top: 70, width: '100%', display: 'flex', justifyContent: 'center'}}><Img src={staticFile('logo_hd.png')} style={{width: 200}} /></div>
    <div style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', lineHeight: 1.05}}><div style={{fontSize: 92, fontWeight: 900, color: NAVY}}>¿Sientes que hay</div><div style={{fontSize: 100, fontWeight: 900, color: SKY, fontStyle: 'italic', marginTop: 10}}>algo malo en ti?</div></div>
    <S><ellipse cx={540} cy={1530} rx={420} ry={56} fill="#bcd4ea" /></S>
    <Person x={540} y={1530} scale={1.42} look={MATEO} op={1} pose={{...HOLDP, sh: [43, 43], el: [-113, -113], brow: 0.95, mouth: -0.35, headDrop: 5, headTilt: 3}} lookX={0} holdFront={<Jacket id="p" close={0} k={1} />} />
    <div style={{position: 'absolute', bottom: 170, width: '100%', display: 'flex', justifyContent: 'center'}}><div style={{padding: '18px 44px', borderRadius: 50, background: NAVY, color: '#fff', fontSize: 46, fontWeight: 800}}>Defectuosidad / vergüenza</div></div>
  </AbsoluteFill>); };
