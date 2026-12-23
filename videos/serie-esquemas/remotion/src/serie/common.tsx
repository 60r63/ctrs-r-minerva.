import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useVideoConfig, Easing, delayRender, continueRender} from 'remotion';

export const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const io = Easing.bezier(0.65, 0, 0.35, 1);
export const out = Easing.bezier(0.22, 1, 0.36, 1);
export const ramp = (t: number, a: number, b: number, e = io) => interpolate(t, [a, b], [0, 1], {...C, easing: e});
export const pop = (f: number, at: number, fps: number, cfg = {damping: 14, stiffness: 150, mass: 0.7}) => spring({frame: f - at * fps, fps, config: cfg});
export const FONT = 'Montserrat, DejaVu Sans, sans-serif';
export const INK = '#f5f3ee', GOLD = '#f4c55a', DIM = 'rgba(245,243,238,0.42)';

let fontReady = false;
export const loadFont = () => {
  if (fontReady || typeof window === 'undefined') return; fontReady = true;
  const h = delayRender('font');
  new FontFace('Montserrat', `url(${staticFile('montserrat.woff2')}) format('woff2')`, {weight: '100 900'}).load()
    .then((ff) => { (document.fonts as any).add(ff); continueRender(h); }).catch(() => continueRender(h));
};

export type Word = {w: string; s: number; e: number};
// caption chunks (script text) + word times from the voice transcription
export const buildCaptions = (chunks: string[], times: number[][]) => {
  let k = 0;
  const words = chunks.map((c) => c.split(' ').map((w) => { const [s, e] = times[k++]; return {w, s, e}; }));
  if (k !== times.length) console.warn('caption words', k, 'times', times.length);
  return words;
};

export const Captions: React.FC<{t: number; words: Word[][]; end: number; top?: number; big?: number[]; left?: number; width?: number}> = ({t, words, end, top = 1390, big = [], left = 70, width = 940}) => {
  const {fps} = useVideoConfig();
  const ci = words.findIndex((c, i) => t >= c[0].s - 0.1 && t < (words[i + 1]?.[0].s ?? 99) - 0.1);
  if (ci < 0 || t > end) return null;
  const c = words[ci];
  const inS = spring({frame: (t - (c[0].s - 0.1)) * fps, fps, config: {damping: 16, stiffness: 160, mass: 0.7}});
  return (
    <div style={{position: 'absolute', top, left, width, display: 'flex', justifyContent: 'center', opacity: inS, transform: `translateY(${(1 - inS) * 34}px)`}}>
      <div style={{textAlign: 'center', lineHeight: 1.22, fontSize: big.includes(ci) ? 76 : 64, fontWeight: 800, fontFamily: FONT,
        padding: '14px 26px', borderRadius: 28, background: 'rgba(8,14,22,0.58)'}}>
        {c.map((w, i) => {
          const on = t >= w.s; const nxt = c[i + 1];
          const cur = on && (nxt ? t < nxt.s : t < w.e + 0.4);
          const ws = spring({frame: (t - w.s) * fps, fps, config: {damping: 12, stiffness: 200, mass: 0.6}});
          return <span key={i} style={{display: 'inline-block', margin: '0 14px', color: cur ? GOLD : on ? INK : DIM,
            transform: `translateY(${on ? (1 - ws) * 12 : 0}px) scale(${cur ? 1 + 0.07 * ws : 1})`, textShadow: '0 4px 16px rgba(0,0,0,0.6)'}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

export const Hook: React.FC<{f: number; fps: number; plain: string[]; hot: string[]; hide: number; top?: number}> = ({f, fps, plain, hot, hide, top = 230}) => (
  <div style={{position: 'absolute', top, left: 60, width: 960, textAlign: 'center', opacity: 1 - hide, lineHeight: 1.15, fontFamily: FONT,
    transform: `translateY(${-hide * 40}px)`}}>
    {[...plain, ...hot].map((w, i) => {
      const a = spring({frame: f - i * 2, fps, config: {damping: 13, stiffness: 190, mass: 0.6}});
      return <span key={i} style={{display: 'inline-block', margin: '0 12px', fontSize: 84, fontWeight: 800, color: i >= plain.length ? GOLD : INK,
        textShadow: '0 6px 24px rgba(0,0,0,0.55)', opacity: Math.min(1, a * 1.4), transform: `translateY(${(1 - a) * 40}px) scale(${0.8 + 0.2 * a})`}}>{w}</span>;
    })}
  </div>
);

export const EndCard: React.FC<{t: number; f: number; fps: number; end: number}> = ({t, f, fps, end}) => {
  if (t < end) return null;
  const wipe = ramp(t, end, end + 0.3);
  const l = pop(f, end + 0.15, fps), q = pop(f, end + 0.3, fps), w = pop(f, end + 0.45, fps), s2 = pop(f, end + 0.6, fps);
  const breathe = 1 + 0.025 * Math.sin((t - end) * 4);
  return (
    <AbsoluteFill style={{opacity: wipe, background: '#f9f8f2', fontFamily: FONT}}>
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

export const Vignette: React.FC<{k?: number}> = ({k = 0.55}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle, transparent 55%, rgba(0,0,0,${k}) 100%)`, pointerEvents: 'none'}} />
);

// crayon roughness filter to drop inside an <svg>
export const CrayonDefs: React.FC<{id?: string; scale?: number}> = ({id = 'crayon', scale = 3.5}) => (
  <defs>
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} />
    </filter>
  </defs>
);
