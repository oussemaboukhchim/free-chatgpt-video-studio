import React from 'react';
import { AbsoluteFill, Easing, Html5Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionPill, FONT_MAIN, HighlightSpan, PALETTE } from '../components/NotebookStage';
import { BadgeStamp, HandArrow, Mascot, ReceiptCard, Sparkle } from '../components/ExplainerKit';
import { line, prog, toSec } from '../timing';

export const ResultScene: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = from + toSec(frame);
  const l1 = line('Compare one hundred');
  const l2 = line('Drop your prompt');

  const titleSpring = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 120 } });
  const titleHi = prog(t, l1.start + 0.2, l1.start + 0.9, Easing.out(Easing.cubic));
  const receiptSpring = spring({ frame: frame - 14, fps, config: { damping: 13, stiffness: 115 } });
  const receiptHi = prog(t, l1.start + 0.7, l1.start + 1.4, Easing.out(Easing.cubic));
  const arrowProg = prog(t, l1.start + 1.2, l1.start + 1.9, Easing.out(Easing.cubic));
  const freeCardSpring = spring({ frame: frame - 46, fps, config: { damping: 13, stiffness: 125 } });
  const stampSpring = spring({ frame: frame - 66, fps, config: { damping: 10, stiffness: 150 } });
  const captionHi = prog(t, l2.start + 0.4, l2.start + 1.1, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill>
      <Sequence from={2} durationInFrames={20}>
        <Html5Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={14} durationInFrames={20}>
        <Html5Audio src={staticFile('sfx/hit.wav')} volume={0.38} />
      </Sequence>
      <Sequence from={66} durationInFrames={26}>
        <Html5Audio src={staticFile('sfx/impact.wav')} volume={0.38} />
      </Sequence>
      <Sequence from={74} durationInFrames={24}>
        <Html5Audio src={staticFile('sfx/shimmer.wav')} volume={0.3} />
      </Sequence>

      {/* Top Headline */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT_MAIN,
          fontSize: 62,
          fontWeight: 800,
          color: PALETTE.ink,
          opacity: titleSpring,
          transform: `translateY(${(1 - titleSpring) * -28}px)`,
        }}
      >
        Paid AI Stack vs.{' '}
        <HighlightSpan progress={titleHi} color={PALETTE.mintHighlight} textColor={PALETTE.mintInk} padX={18}>
          $0 Blueprint
        </HighlightSpan>
      </div>

      {/* Left: Paid Stack Receipt */}
      <div style={{ position: 'absolute', left: 175, top: 210 }}>
        <ReceiptCard
          title="Paid AI Video Stack"
          rows={[
            { label: 'ChatGPT Plus', value: '$20 / mo' },
            { label: 'AI Video + Images', value: '$65 / mo' },
            { label: 'Stock + Cloud Editor', value: '$62 / mo' },
          ]}
          totalLabel="Monthly Bill"
          totalValue="$147 / mo"
          footnote="$1,764 every year"
          appear={receiptSpring}
          highlightProgress={receiptHi}
          tiltDeg={-2.2}
        />
      </div>

      {/* Curved Arrow */}
      <div style={{ position: 'absolute', left: 740, top: 380 }}>
        <HandArrow progress={arrowProg} width={270} height={120} />
      </div>

      {/* Right: Free Studio Card */}
      <div
        style={{
          position: 'absolute',
          right: 175,
          top: 230,
          width: 610,
          backgroundColor: '#FFFFFF',
          borderRadius: 26,
          border: `5px solid ${PALETTE.ink}`,
          boxShadow: '0 20px 44px rgba(31, 42, 68, 0.14)',
          padding: '34px 38px',
          fontFamily: FONT_MAIN,
          transform: `rotate(1.6deg) scale(${0.86 + 0.14 * freeCardSpring})`,
          opacity: freeCardSpring,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 800, color: PALETTE.ink }}>Free ChatGPT Video Studio</div>
        <div style={{ fontSize: 24, fontWeight: 700, color: PALETTE.mutedInk }}>• ChatGPT Free — Scripts & Prompts ($0)</div>
        <div style={{ fontSize: 24, fontWeight: 700, color: PALETTE.mutedInk }}>• Remotion + FFmpeg — 1080p Render ($0)</div>
        <div style={{ fontSize: 24, fontWeight: 700, color: PALETTE.mutedInk }}>• Gemini TTS / Edge TTS — Voiceover ($0)</div>
        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center' }}>
          <BadgeStamp text="TOTAL: $0 / MONTH" appear={stampSpring} />
        </div>
        <div style={{ position: 'absolute', right: -22, top: -22 }}>
          <Sparkle size={36} scale={stampSpring} rotate={frame * 1.4} />
        </div>
      </div>

      <Mascot frame={frame} mood="happy" appear={1} />
      <CaptionPill appear={1}>
        <span>Clone the repo & render in</span>
        <HighlightSpan progress={captionHi} color={PALETTE.yellowHighlight} padX={14}>
          crisp 1080p
        </HighlightSpan>
        <span>today!</span>
      </CaptionPill>
    </AbsoluteFill>
  );
};
