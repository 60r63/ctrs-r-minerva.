import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

const theme = {
  bg1: '#0b1f2a', bg2: '#12495e', accent: '#5fd3c6', ink: '#f4f7f6', soft: '#a9c7cc',
  font: 'DejaVu Sans, Helvetica, Arial, sans-serif',
  ease: Easing.bezier(0.22, 1, 0.36, 1),
  springIn: {damping: 14, stiffness: 120, mass: 0.8},
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 40) * 18, y = 40 + Math.cos(f / 55) * 14;
  return <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% ${y}%, ${theme.bg2} 0%, ${theme.bg1} 65%)`}} />;
};

const Word: React.FC<{text: string; delay: number; size: number; color: string; weight?: number}> = ({text, delay, size, color, weight = 800}) => {
  const f = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig();
  const s = spring({frame: f - delay, fps, config: theme.springIn});
  const exit = interpolate(f, [durationInFrames - Math.round(0.35 * fps), durationInFrames], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const breathe = Math.sin((f - delay) / 18) * 3 * s;
  return (
    <span style={{display: 'inline-block', margin: '0 14px', fontSize: size, fontWeight: weight, color,
      opacity: s * (1 - exit),
      transform: `translateY(${(1 - s) * 90 + breathe - exit * 60}px) scale(${0.85 + 0.15 * s}) rotate(${(1 - s) * 6}deg)`}}>{text}</span>
  );
};

const Line: React.FC<{delay: number}> = ({delay}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const w = interpolate(f, [delay, delay + Math.round(0.6 * fps)], [0, 520], {...clamp, easing: theme.ease});
  return <div style={{height: 8, width: w, borderRadius: 4, background: theme.accent, margin: '40px auto'}} />;
};

export const Intro: React.FC = () => {
  const {fps} = useVideoConfig();
  const st = Math.round(0.15 * fps);
  return (
    <AbsoluteFill style={{fontFamily: theme.font}}>
      <Bg />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
        <div>
          <Word text="Clínica" delay={8} size={150} color={theme.ink} />
        </div>
        <div>
          <Word text="Minerva" delay={8 + st} size={170} color={theme.accent} />
        </div>
        <Line delay={8 + 3 * st} />
        <div>
          {['Prueba', 'de', 'animación'].map((w, i) => (
            <Word key={w} text={w} delay={8 + 4 * st + i * 4} size={64} color={theme.soft} weight={500} />
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};
