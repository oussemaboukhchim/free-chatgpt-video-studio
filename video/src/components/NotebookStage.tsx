import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont } from '@remotion/google-fonts/PlusJakartaSans';

const { fontFamily } = loadFont('normal', {
  weights: ['600', '700', '800'],
  subsets: ['latin'],
});

export const FONT_MAIN = fontFamily;

export const PALETTE = {
  paperBg: '#F6F0E2',
  ruleLine: 'rgba(196, 179, 152, 0.42)',
  marginRed: 'rgba(220, 118, 118, 0.48)',
  ink: '#1F2A44',
  mutedInk: '#5E6880',
  yellowHighlight: '#FFE26A',
  coralHighlight: '#FBC7C1',
  coralText: '#DC5545',
  mintHighlight: '#B8F2D6',
  mintInk: '#0E6B4D',
  goldFill: '#F2B83B',
  cardBg: '#FFFFFF',
  chatgptGreen: '#10A37F',
};

/**
 * Warm ruled notebook paper stage supporting both LTR (English, left margin)
 * and RTL (Arabic, right margin).
 */
export const NotebookStage: React.FC<{
  rtl?: boolean;
  children?: React.ReactNode;
}> = ({ rtl = false, children }) => {
  const lineSpacing = 54;
  const lineCount = Math.ceil(1080 / lineSpacing) + 2;
  const marginX = rtl ? 1814 : 106;
  const marginX2 = rtl ? 1821 : 99;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paperBg,
        backgroundImage:
          'radial-gradient(ellipse at 50% 45%, rgba(255, 252, 245, 0.55) 0%, rgba(246, 240, 226, 0) 60%, rgba(212, 196, 166, 0.34) 100%)',
        fontFamily: FONT_MAIN,
        overflow: 'hidden',
      }}
    >
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {Array.from({ length: lineCount }).map((_, i) => (
          <line
            key={i}
            x1={0}
            y1={36 + i * lineSpacing}
            x2={1920}
            y2={36 + i * lineSpacing}
            stroke={PALETTE.ruleLine}
            strokeWidth={1.6}
          />
        ))}
        <line x1={marginX} y1={0} x2={marginX} y2={1080} stroke={PALETTE.marginRed} strokeWidth={2.5} />
        <line x1={marginX2} y1={0} x2={marginX2} y2={1080} stroke="rgba(220, 118, 118, 0.22)" strokeWidth={1.2} />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/**
 * Animated highlighter brush stroke sweeping smoothly behind key words.
 */
export const HighlightSpan: React.FC<{
  children: React.ReactNode;
  progress: number;
  color?: string;
  textColor?: string;
  tilt?: number;
  rtl?: boolean;
  padX?: number;
}> = ({
  children,
  progress,
  color = PALETTE.yellowHighlight,
  textColor,
  tilt = -1.1,
  rtl = false,
  padX = 14,
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        padding: `2px ${padX}px`,
        color: textColor,
        zIndex: 1,
      }}
    >
      <span
        style={{
          position: 'absolute',
          inset: '6% 0 6% 0',
          backgroundColor: color,
          borderRadius: 10,
          transformOrigin: rtl ? 'right center' : 'left center',
          transform: `rotate(${tilt}deg) scaleX(${clamped})`,
          zIndex: -1,
        }}
      />
      {children}
    </span>
  );
};

/**
 * Floating white rounded subtitle/caption pill positioned cleanly above the bottom edge.
 */
export const CaptionPill: React.FC<{
  children: React.ReactNode;
  appear: number;
  rtl?: boolean;
}> = ({ children, appear, rtl = false }) => {
  const p = Math.max(0, Math.min(1, appear));
  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      style={{
        position: 'absolute',
        bottom: 34,
        left: '50%',
        transform: `translateX(-50%) translateY(${(1 - p) * 28}px) scale(${0.92 + 0.08 * p})`,
        opacity: p,
        backgroundColor: PALETTE.cardBg,
        borderRadius: 22,
        padding: '16px 42px',
        boxShadow: '0 14px 36px rgba(31, 42, 68, 0.13), 0 2px 6px rgba(31, 42, 68, 0.06)',
        border: '2px solid rgba(31, 42, 68, 0.08)',
        fontFamily: FONT_MAIN,
        fontSize: 40,
        fontWeight: 800,
        color: PALETTE.ink,
        lineHeight: 1.32,
        whiteSpace: 'nowrap',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        zIndex: 20,
      }}
    >
      {children}
    </div>
  );
};
