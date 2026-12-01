import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MAIN, HighlightSpan, PALETTE } from './NotebookStage';

/**
 * Tilted white paper receipt card with sawtooth bottom edge for cost comparisons or checklists.
 */
export const ReceiptCard: React.FC<{
  title: string;
  rows: { label: string; value: string }[];
  totalLabel: string;
  totalValue: string;
  footnote?: string;
  appear: number;
  highlightProgress: number;
  tiltDeg?: number;
  width?: number;
}> = ({
  title,
  rows,
  totalLabel,
  totalValue,
  footnote,
  appear,
  highlightProgress,
  tiltDeg = -2.0,
  width = 520,
}) => {
  const p = Math.max(0, Math.min(1, appear));
  const h = 240 + rows.length * 46;
  const teeth = 16;
  const toothW = width / teeth;
  let zig = `M 0 0 L ${width} 0 L ${width} ${h - 18}`;
  for (let i = teeth; i >= 1; i--) {
    zig += ` L ${((i - 0.5) * toothW).toFixed(1)} ${h} L ${((i - 1) * toothW).toFixed(1)} ${h - 18}`;
  }
  zig += ' Z';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height: h,
        transform: `translateY(${(1 - p) * -40}px) rotate(${tiltDeg}deg) scale(${0.88 + 0.12 * p})`,
        opacity: p,
        filter: 'drop-shadow(0 18px 28px rgba(31, 42, 68, 0.13))',
        fontFamily: FONT_MAIN,
      }}
    >
      <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} style={{ position: 'absolute', inset: 0 }}>
        <path d={zig} fill="#FFFFFF" stroke="rgba(31, 42, 68, 0.08)" strokeWidth={1.5} />
      </svg>

      <div style={{ position: 'relative', padding: '28px 34px 36px 34px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: PALETTE.ink, textAlign: 'center' }}>{title}</div>
        <div style={{ borderTop: '2.5px dashed rgba(31, 42, 68, 0.32)', margin: '4px 0' }} />

        {rows.map((r, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 23, fontWeight: 700, color: PALETTE.mutedInk }}>
            <span>{r.label}</span>
            <span style={{ color: PALETTE.ink }}>{r.value}</span>
          </div>
        ))}

        <div style={{ borderTop: '2.5px dashed rgba(31, 42, 68, 0.32)', margin: '6px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: PALETTE.coralText }}>{totalLabel}</span>
          <HighlightSpan progress={highlightProgress} color={PALETTE.coralHighlight} textColor={PALETTE.coralText} padX={14}>
            <span style={{ fontSize: 32, fontWeight: 800 }}>{totalValue}</span>
          </HighlightSpan>
        </div>

        {footnote && (
          <div style={{ textAlign: 'center', fontSize: 17, fontWeight: 700, color: PALETTE.mutedInk, marginTop: 4 }}>
            {footnote}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Cute cartoon explainer mascot with pencil, blinking eyes, and optional lightbulb.
 */
export const Mascot: React.FC<{
  frame: number;
  mood?: 'thinking' | 'amazed' | 'happy';
  appear?: number;
}> = ({ frame, mood = 'thinking', appear = 1 }) => {
  const p = Math.max(0, Math.min(1, appear));
  const bobY = Math.sin(frame * 0.11) * 4;
  const pencilTilt = Math.sin(frame * 0.14) * 5;
  const isBlinking = frame % 96 >= 90 && frame % 96 <= 94;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 58,
        left: '50%',
        transform: `translateX(-50%) translateY(${(1 - p) * 65 + bobY}px) scale(${0.88 + 0.12 * p})`,
        opacity: p,
        zIndex: 12,
        pointerEvents: 'none',
      }}
    >
      <svg width="220" height="215" viewBox="0 0 240 230" fill="none">
        {mood === 'happy' && (
          <g transform="translate(120, 12)">
            <circle cx="0" cy="14" r="23" fill="rgba(255, 226, 106, 0.48)" />
            <path d="M-11 16 C-11 7 -6 1 0 1 C6 1 11 7 11 16 C11 21 7 24 6 28 H-6 C-7 24 -11 21 -11 16 Z" fill="#FFE26A" stroke={PALETTE.ink} strokeWidth={3.5} />
            <line x1="-5" y1="32" x2="5" y2="32" stroke={PALETTE.ink} strokeWidth={3.5} strokeLinecap="round" />
          </g>
        )}
        <rect x="86" y="162" width="68" height="62" rx="18" fill="#3B4D75" stroke={PALETTE.ink} strokeWidth={5} />
        <g transform={`translate(178, 104) rotate(${24 + pencilTilt})`}>
          <polygon points="-7,28 7,28 0,44" fill="#F4D3A1" stroke={PALETTE.ink} strokeWidth={3.5} strokeLinejoin="round" />
          <polygon points="-2.5,38 2.5,38 0,44" fill={PALETTE.ink} />
          <rect x="-7" y="-26" width="14" height="54" fill="#FFD24C" stroke={PALETTE.ink} strokeWidth={3.8} />
          <rect x="-7" y="-34" width="14" height="9" fill="#CBD5E1" stroke={PALETTE.ink} strokeWidth={3.5} />
          <rect x="-7" y="-44" width="14" height="11" rx="4" fill="#F29999" stroke={PALETTE.ink} strokeWidth={3.5} />
        </g>
        <circle cx="67" cy="126" r="11" fill="#FFE2C6" stroke={PALETTE.ink} strokeWidth={4.8} />
        <circle cx="173" cy="126" r="11" fill="#FFE2C6" stroke={PALETTE.ink} strokeWidth={4.8} />
        <ellipse cx="120" cy="122" rx="52" ry="49" fill="#FFE2C6" stroke={PALETTE.ink} strokeWidth={5.2} />
        <path d="M68 116 C66 78 92 60 124 62 C154 64 174 82 172 116 C164 98 148 92 132 95 C119 97 110 86 100 94 C88 102 76 104 68 116 Z" fill={PALETTE.ink} stroke={PALETTE.ink} strokeWidth={4} />
        {isBlinking ? (
          <>
            <path d="M88 122 Q99 128 110 122" stroke={PALETTE.ink} strokeWidth={4.2} strokeLinecap="round" />
            <path d="M130 122 Q141 128 152 122" stroke={PALETTE.ink} strokeWidth={4.2} strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="99" cy="122" r="12.5" fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth={4} />
            <circle cx="141" cy="122" r="12.5" fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth={4} />
            <circle cx="101" cy="122" r="5.5" fill={PALETTE.ink} />
            <circle cx="143" cy="122" r="5.5" fill={PALETTE.ink} />
          </>
        )}
        {mood === 'thinking' && <path d="M112 146 Q120 144 128 148" stroke={PALETTE.ink} strokeWidth={4} strokeLinecap="round" />}
        {mood === 'amazed' && <ellipse cx="120" cy="147" rx="7" ry="8.5" fill="#DC5545" stroke={PALETTE.ink} strokeWidth={3.8} />}
        {mood === 'happy' && <path d="M107 142 Q120 157 133 142" fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth={4} strokeLinecap="round" />}
        <circle cx="142" cy="160" r="10.5" fill="#FFE2C6" stroke={PALETTE.ink} strokeWidth={4.2} />
      </svg>
    </div>
  );
};

/**
 * Hand-drawn curved arrow with progressive stroke draw-on.
 */
export const HandArrow: React.FC<{ progress: number; width?: number; height?: number }> = ({
  progress,
  width = 240,
  height = 110,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  const headOpacity = interpolate(p, [0.75, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <svg width={width} height={height} viewBox="0 0 260 120" fill="none">
      <path d="M 22 86 C 84 22, 174 20, 232 68" stroke={PALETTE.ink} strokeWidth={5.5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.82} />
      <path d="M 212 69 L 236 70 L 228 48" stroke={PALETTE.ink} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" opacity={headOpacity * 0.85} />
    </svg>
  );
};

/**
 * Bouncy angled rubber stamp badge (e.g., "100% FREE", "$0 / MONTH").
 */
export const BadgeStamp: React.FC<{
  text: string;
  appear: number;
  bg?: string;
  color?: string;
  tilt?: number;
}> = ({ text, appear, bg = PALETTE.mintHighlight, color = PALETTE.mintInk, tilt = -4 }) => {
  const p = Math.max(0, Math.min(1, appear));
  return (
    <div
      style={{
        display: 'inline-block',
        transform: `rotate(${tilt}deg) scale(${0.5 + 0.5 * p})`,
        opacity: p,
        backgroundColor: bg,
        border: `5px solid ${PALETTE.ink}`,
        borderRadius: 20,
        padding: '12px 32px',
        boxShadow: '0 14px 26px rgba(31, 42, 68, 0.16)',
        fontFamily: FONT_MAIN,
        fontSize: 38,
        fontWeight: 800,
        color,
      }}
    >
      {text}
    </div>
  );
};

export const Sparkle: React.FC<{ size?: number; color?: string; scale?: number; rotate?: number }> = ({
  size = 34,
  color = PALETTE.goldFill,
  scale = 1,
  rotate = 0,
}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ transform: `scale(${scale}) rotate(${rotate}deg)` }}>
    <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill={color} stroke={PALETTE.ink} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);
