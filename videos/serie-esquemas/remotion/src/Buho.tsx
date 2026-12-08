import React from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, random} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';

const T = {
  bg1: '#07141c', bg2: '#123c4d', teal: '#5fd3c6', gold: '#e9c46a', ink: '#f4f7f6', soft: '#a9c7cc',
  owl: '#3b5563', owlDark: '#263a45', belly: '#c9d6d3',
  font: 'DejaVu Sans, Helvetica, Arial, sans-serif',
  ease: Easing.bezier(0.22, 1, 0.36, 1),
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const src = staticFile('voz.mp3');

// Smoothed voice level 0..1 from the real audio
const useLevel = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const data = useAudioData(src);
  if (!data) return {level: 0, bands: new Array(32).fill(0)};
  const bands = visualizeAudio({fps, frame: f, audioData: data, numberOfSamples: 64, smoothing: true}).slice(0, 32);
  const raw = bands.slice(1, 14).reduce((a, b) => a + b, 0) / 13;
  return {level: Math.min(1, raw * 9), bands};
};

const Bg: React.FC<{level: number}> = ({level}) => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 50) * 15, y = 42 + Math.cos(f / 65) * 10;
  return <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% ${y}%, ${T.bg2} 0%, ${T.bg1} ${62 + level * 8}%)`}} />;
};

const Stars: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {new Array(40).fill(0).map((_, i) => {
        const x = random(`x${i}`) * 1080, y = random(`y${i}`) * 1920;
        const tw = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(f / (12 + random(`s${i}`) * 20) + i));
        const drift = Math.sin(f / 90 + i) * 6;
        return <div key={i} style={{position: 'absolute', left: x + drift, top: y - (f * (0.2 + random(`v${i}`) * 0.4)) % 1920, width: 4, height: 4, borderRadius: 2, background: T.soft, opacity: tw}} />;
      })}
    </AbsoluteFill>
  );
};

const Rings: React.FC<{level: number}> = ({level}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      {[0, 1, 2].map((i) => {
        const p = ((f / 45 + i / 3) % 1);
        const size = 520 + p * 520 + level * 60;
        return <div key={i} style={{position: 'absolute', top: 960 - size / 2 - 60, width: size, height: size, borderRadius: '50%',
          border: `3px solid ${T.teal}`, opacity: (1 - p) * (0.15 + level * 0.6)}} />;
      })}
    </AbsoluteFill>
  );
};

const Owl: React.FC<{level: number}> = ({level}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const enter = spring({frame: f - 4, fps, config: {damping: 13, stiffness: 110, mass: 0.9}});
  const bob = Math.sin(f / 22) * 10;
  const tilt = Math.sin(f / 37) * 3 + level * 2;
  // blink every ~3.3 s, quick close/open
  const bp = f % 100; const blink = bp < 6 ? 1 - Math.abs(bp - 3) / 3 : 0;
  const eyeH = 1 - blink * 0.92;
  const beak = Math.pow(level, 0.7) * 42;
  const pupil = 26 + level * 10;
  const look = Math.sin(f / 70) * 8;
  return (
    <div style={{position: 'absolute', left: 540 - 300, top: 960 - 360 + bob + (1 - enter) * 400, width: 600, height: 640,
      opacity: enter, transform: `rotate(${tilt}deg) scale(${0.8 + 0.2 * enter + level * 0.03})`}}>
      <svg viewBox="0 0 600 640" width={600} height={640}>
        <defs>
          <radialGradient id="glow"><stop offset="0%" stopColor={T.teal} stopOpacity={0.55} /><stop offset="100%" stopColor={T.teal} stopOpacity={0} /></radialGradient>
        </defs>
        <circle cx={300} cy={330} r={300} fill="url(#glow)" opacity={0.25 + level * 0.75} />
        {/* ears */}
        <path d="M150 150 L120 40 L230 120 Z" fill={T.owlDark} />
        <path d="M450 150 L480 40 L370 120 Z" fill={T.owlDark} />
        {/* body */}
        <ellipse cx={300} cy={340} rx={210} ry={260} fill={T.owl} />
        <ellipse cx={300} cy={440} rx={130} ry={150} fill={T.belly} opacity={0.9} />
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
          <path key={`${r}${c}`} d={`M${222 + c * 52 + (r % 2) * 26} ${390 + r * 50} q12 14 24 0`} stroke={T.owl} strokeWidth={5} fill="none" opacity={0.6} />
        )))}
        {/* wings */}
        <path d={`M95 320 Q60 ${450 + level * 20} 140 ${540 - level * 30} Q150 420 120 330 Z`} fill={T.owlDark} />
        <path d={`M505 320 Q540 ${450 + level * 20} 460 ${540 - level * 30} Q450 420 480 330 Z`} fill={T.owlDark} />
        {/* face disc */}
        <circle cx={215} cy={230} r={92} fill={T.owlDark} />
        <circle cx={385} cy={230} r={92} fill={T.owlDark} />
        {/* eyes */}
        <g transform={`translate(215 230) scale(1 ${eyeH})`}>
          <circle r={70} fill={T.gold} />
          <circle cx={look} r={pupil} fill="#0b1014" />
          <circle cx={look + 12} cy={-14} r={9} fill="#fff" />
        </g>
        <g transform={`translate(385 230) scale(1 ${eyeH})`}>
          <circle r={70} fill={T.gold} />
          <circle cx={look} r={pupil} fill="#0b1014" />
          <circle cx={look + 12} cy={-14} r={9} fill="#fff" />
        </g>
        {/* glasses (sabio) */}
        <circle cx={215} cy={230} r={84} fill="none" stroke={T.teal} strokeWidth={8} />
        <circle cx={385} cy={230} r={84} fill="none" stroke={T.teal} strokeWidth={8} />
        <path d="M299 226 Q300 214 301 226" stroke={T.teal} strokeWidth={8} fill="none" />
        {/* beak: upper + lower opening with the voice */}
        <path d="M272 296 L328 296 L300 338 Z" fill={T.gold} />
        <path d={`M278 ${314 + beak * 0.35} L322 ${314 + beak * 0.35} L300 ${340 + beak} Z`} fill="#c9a24c" /><ellipse cx={300} cy={320 + beak * 0.3} rx={10 + beak * 0.25} ry={beak * 0.3} fill="#5a2a1e" />
        {/* feet */}
        <path d="M250 592 l-14 22 M250 592 l0 26 M250 592 l14 22" stroke={T.gold} strokeWidth={8} strokeLinecap="round" />
        <path d="M350 592 l-14 22 M350 592 l0 26 M350 592 l14 22" stroke={T.gold} strokeWidth={8} strokeLinecap="round" />
      </svg>
    </div>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig();
  const words = ['Sabio', 'Minerva'];
  const exit = interpolate(f, [durationInFrames - 12, durationInFrames], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center'}}>
      {words.map((w, i) => {
        const s = spring({frame: f - 18 - i * 6, fps, config: {damping: 14, stiffness: 120, mass: 0.8}});
        return <span key={w} style={{display: 'inline-block', margin: "0 14px", fontSize: 104, fontWeight: 800, color: i ? T.teal : T.ink,
          opacity: s * (1 - exit), transform: `translateY(${(1 - s) * 80 + Math.sin((f - i * 10) / 20) * 3 - exit * 50}px) scale(${0.85 + 0.15 * s})`}}>{w}</span>;
      })}
      <div style={{height: 7, borderRadius: 4, background: T.gold, margin: '26px auto 0',
        width: interpolate(f, [34, 56], [0, 360], {...clamp, easing: T.ease}), opacity: 1 - exit}} />
    </div>
  );
};

const Bars: React.FC<{bands: number[]}> = ({bands}) => {
  const f = useCurrentFrame();
  const appear = interpolate(f, [20, 40], [0, 1], {...clamp, easing: T.ease});
  const mirrored = [...bands.slice(0, 16).reverse(), ...bands.slice(0, 16)];
  return (
    <div style={{position: 'absolute', bottom: 300, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, height: 240, opacity: appear}}>
      {mirrored.map((v, i) => {
        const h = 14 + Math.min(1, Math.sqrt(v * 3)) * 200;
        return <div key={i} style={{width: 18, height: h, borderRadius: 9,
          background: `linear-gradient(${T.teal}, ${T.gold})`, opacity: 0.5 + Math.min(0.5, v * 4)}} />;
      })}
    </div>
  );
};

const Progress: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', bottom: 200, left: 240, width: 600, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.12)'}}>
      <div style={{height: 6, borderRadius: 3, width: `${(f / durationInFrames) * 100}%`, background: T.teal}} />
    </div>
  );
};

export const Buho: React.FC = () => {
  const {level, bands} = useLevel();
  return (
    <AbsoluteFill style={{fontFamily: T.font, overflow: 'hidden'}}>
      <Audio src={src} />
      <Bg level={level} />
      <Stars />
      <Rings level={level} />
      <Owl level={level} />
      <Title />
      <Bars bands={bands} />
      <Progress />
      <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 55%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};
