import React from 'react';
import {interpolateColors} from 'remotion';
import {Hand, Thumb, CurlyHair} from './Person';
import type {Look} from './Person';

const shade = (c: string, k = 0.18) => interpolateColors(k, [0, 1], [c, '#000000']);
const D = Math.PI / 180;

// side-view runner facing right (same 300x620 box as Person, feet at ~y 598)
export const RunnerSide: React.FC<{x: number; y: number; scale: number; look: Look; t: number; hz?: number; amp?: number;
  headScale?: number; mood?: number; armUp?: number; op?: number; lean?: number; hold?: React.ReactNode}> = ({x, y, scale, look, t, hz = 2.6, amp = 1, headScale = 1, mood = 0.4, armUp = 0, op = 1, lean = 7, hold}) => {
  const W = 300, H = 620;
  const ph = t * Math.PI * 2 * hz;
  const bounce = -((1 - Math.cos(2 * ph)) / 2) * 12 * amp;
  const far = shade(look.pants, 0.22), farShirt = shade(look.shirt, 0.18), farSkin = shade(look.skin, 0.15);
  const shoe = look.shoes ?? '#2d333b';
  const R = (deg: number, L: number): [number, number] => [-L * Math.sin(deg * D), L * Math.cos(deg * D)];
  const ease = (v: number) => v * v * (3 - 2 * v);
  // one leg as a single smooth stroke hip -> knee -> ankle (no visible "wooden" joints)
  const leg = (p: number, pants: string, sh: string, key: string) => {
    const thigh = -amp * (10 + 36 * Math.sin(p));
    const knee = amp * (10 + 85 * Math.pow(ease(Math.max(0, Math.cos(p - 0.2))), 1.3) + 18 * Math.max(0, -Math.sin(p))) + 3;
    const H: [number, number] = [150, 392];
    const k = R(thigh, 102), K: [number, number] = [H[0] + k[0], H[1] + k[1]];
    const a2 = R(thigh + knee, 98), A: [number, number] = [K[0] + a2[0], K[1] + a2[1]];
    const foot = Math.max(-35, Math.min(30, (thigh + knee) * 0.55 - 8 * amp * Math.sin(p)));
    return (
      <g key={key}>
        <path d={`M${H[0]} ${H[1]} Q${K[0] + 4} ${K[1]} ${K[0]} ${K[1]} T${A[0]} ${A[1]}`} stroke={pants} strokeWidth={38} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${A[0]} ${A[1] + 2}) rotate(${foot})`}>
          <path d="M-20 -12 Q-24 8 -14 10 L40 10 Q48 8 44 -2 Q38 -12 18 -14 L-14 -16 Z" fill={sh} />
          <rect x={-22} y={6} width={70} height={8} rx={4} fill="#e9e5dc" />
          <path d="M6 -10 L14 -4 M12 -12 L20 -6" stroke="#f3f1ea" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
        </g>
      </g>
    );
  };
  // arm as a smooth stroke; returns the wrist point too (for holding things)
  const armPts = (a: number, e: number) => {
    const S: [number, number] = [150, 246];
    const u = R(a, 82), E: [number, number] = [S[0] + u[0], S[1] + u[1]];
    const w = R(a + e, 74), Wr: [number, number] = [E[0] + w[0], E[1] + w[1]];
    return {S, E, Wr};
  };
  const arm = (a: number, e: number, shirt: string, skin: string, key: string) => {
    const {S, E, Wr} = armPts(a, e);
    const mid: [number, number] = [S[0] + (E[0] - S[0]) * 0.75, S[1] + (E[1] - S[1]) * 0.75];
    return (
      <g key={key}>
        <path d={`M${S[0]} ${S[1]} Q${E[0]} ${E[1]} ${Wr[0]} ${Wr[1]}`} stroke={skin} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={`M${S[0]} ${S[1]} L${mid[0]} ${mid[1]}`} stroke={shirt} strokeWidth={31} fill="none" strokeLinecap="round" />
        <g transform={`translate(${Wr[0]} ${Wr[1]}) rotate(${a + e})`}><Hand skin={skin} r={0.9} /></g>
      </g>
    );
  };
  const swing = (p: number) => amp * (38 * Math.sin(p) + 5 * Math.sin(2 * p));
  const nearA = armUp > 0 ? -122 * armUp + (1 - armUp) * -swing(ph) + armUp * 4 * Math.sin(ph * 2) : -swing(ph);
  const nearE = armUp > 0 ? -12 * armUp + (1 - armUp) * -80 : -70 - 18 * Math.cos(ph);
  const farA = swing(ph), farE = -70 - 18 * Math.cos(ph + Math.PI);
  const held = armPts(nearA, nearE).Wr;
  const hair = look.hair;
  const m = mood;
  return (
    <div style={{position: 'absolute', left: x - (W / 2) * scale, top: y - 600 * scale, width: W * scale, height: H * scale, opacity: op}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W * scale} height={H * scale} style={{overflow: 'visible'}}>
        <g transform={`translate(0 ${bounce}) rotate(${lean} 150 590)`}>
          {arm(farA, farE, farShirt, farSkin, 'fa')}
          {leg(ph + Math.PI, far, shade(shoe, 0.2), 'fl')}
          {leg(ph, look.pants, shoe, 'nl')}
          <g transform={`rotate(${Math.sin(ph) * 2 * amp} 150 400)`}>
          {/* torso */}
          <path d="M116 168 C122 190 122 206 108 232 L190 236 C176 222 170 210 172 190 Z" fill={look.skin} />
          <path d="M121 188 C136 204 154 210 172 208 L173 214 C152 219 134 212 121 200 Z" fill={shade(look.skin, 0.3)} opacity={0.35} />
          <path d="M112 236 Q118 218 152 216 Q186 220 190 240 L184 404 Q150 412 116 404 Z" fill={look.shirt} stroke={look.shirt} strokeWidth={14} strokeLinejoin="round" />
          {/* head */}
          <g transform={`translate(152 200) rotate(${Math.sin(ph - 0.6) * 2.5 * amp} 152 200) scale(${headScale}) translate(-152 -200)`}>
            {/* one continuous profile: forehead, nose, lips, chin, jaw, skull */}
            <path d="M152 78 C184 78 201 96 200 122 C199 129 198 132 200 137 C204 146 210 152 213 158 C215 163 210 166 203 166 C201 169 202 171 205 174 C209 177 208 180 203 181 C208 183 208 188 203 190 C199 191 199 193 199 195 C199 202 191 206 181 205 C161 204 140 199 124 186 C108 174 100 158 100 140 C100 104 120 78 152 78 Z" fill={look.skin} />
                        <path d="M204 162 Q207 159 210 162" stroke={shade(look.skin, 0.25)} strokeWidth={2.2} fill="none" strokeLinecap="round" />
            <ellipse cx={186} cy={138} rx={5.5} ry={7} fill="#2a2320" />
            <circle cx={188} cy={135} r={1.8} fill="#fff" />
            <path d={`M174 ${120 - m * 3} L196 ${118 + m * 2}`} stroke={shade(hair, 0.1)} strokeWidth={5.5} strokeLinecap="round" />
            <path d="M196 178 C200 174 204 174 206 176 C208 178 207 180 203 181 C208 183 207 188 203 189 C199 189 197 185 194 181 Z" fill="#b8685c" opacity={0.55} />
            <path d={`M204 181 Q195 ${182 + m * 3} ${186 - m * 2} ${180 - m * 5}`} stroke="#7a3a2e" strokeWidth={3} fill="none" strokeLinecap="round" />
            <circle cx={176} cy={160} r={8} fill="#e88a7a" opacity={0.25} />
{look.style === 'curly'
              ? <CurlyHair c={hair} side />
              : look.style === 'bob'
                ? <path d="M100 186 Q88 70 152 72 Q206 74 204 116 Q170 96 150 104 Q130 120 124 150 Q120 176 126 186 Z" fill={hair} />
                : <path d="M100 150 Q94 74 152 74 Q204 74 204 112 Q176 98 150 104 Q130 108 118 130 Q108 140 100 150 Z" fill={hair} />}
            <ellipse cx={136} cy={146} rx={9} ry={14} fill={look.skin} stroke={shade(look.skin, 0.15)} strokeWidth={2} />
          </g>
          </g>
          {arm(nearA, nearE, look.shirt, look.skin, 'na')}
          {hold && <g transform={`translate(${held[0] - 10 * Math.sin((nearA + nearE) * D)} ${held[1] + 10 * Math.cos((nearA + nearE) * D)})`}>{hold}</g>}
          {hold && <g transform={`translate(${held[0]} ${held[1]}) rotate(${nearA + nearE}) scale(0.9)`}><Thumb skin={look.skin} /></g>}

        </g>
      </svg>
    </div>
  );
};
