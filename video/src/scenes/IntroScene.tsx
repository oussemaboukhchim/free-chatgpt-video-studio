import React from 'react';
import { AbsoluteFill, Easing, Html5Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionPill, FONT_MAIN, HighlightSpan, PALETTE } from '../components/NotebookStage';
import { ChatGPTCard } from '../components/ChatGPTCard';
import { Mascot, Sparkle } from '../components/ExplainerKit';
import { line, prog, toSec } from '../timing';

export const IntroScene: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = from + toSec(frame);
  const l1 = line('Everyone thinks');
  const l2 = line('What if a completely free');

  const titleSpring = spring({ frame: frame - 5, fps, config: { damping: 16, stiffness: 120 } });
  const titleHi = prog(t, l1.start + 0.6, l1.start + 1.3, Easing.out(Easing.cubic));
  const cardSpring = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 110 } });
  const typeProg = prog(t, l1.start + 0.8, l2.start + 0.5, Easing.linear);
  const replyProg = prog(t, l2.start + 0.2, l2.end - 0.2, Easing.out(Easing.cubic));
  const captionSpring = spring({ frame: frame - 26, fps, config: { damping: 16, stiffness: 120 } });
  const captionHi = prog(t, l2.start + 0.4, l2.start + 1.1, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill>
      <Sequence from={6} durationInFrames={22}>
        <Html5Audio src={staticFile('sfx/pen.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={18} durationInFrames={16}>
        <Html5Audio src={staticFile('sfx/pop.wav')} volume={0.35} />
      </Sequence>
      <Sequence from={Math.max(1, Math.round((l2.start - from) * fps))} durationInFrames={16}>
        <Html5Audio src={staticFile('sfx/blip.wav')} volume={0.35} />
      </Sequence>

      {/* Top Headline */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT_MAIN,
          fontSize: 64,
          fontWeight: 800,
          color: PALETTE.ink,
          lineHeight: 1.3,
          transform: `translateY(${(1 - titleSpring) * -30}px)`,
          opacity: titleSpring,
        }}
      >
        Only a{' '}
        <HighlightSpan progress={titleHi} color={PALETTE.yellowHighlight} padX={18}>
          FREE ChatGPT
        </HighlightSpan>{' '}
        Account?
      </div>

      {/* Animated ChatGPT Free Window */}
      <div
        style={{
          position: 'absolute',
          top: 205,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <ChatGPTCard
          promptText="Write a 3-column YouTube Director Script & Remotion scene for a $0 video..."
          responseLines={[
            '1. Hook (0:00–0:15): Challenge the $147/month AI subscription myth',
            '2. Visual Blueprint: Clean 1080p SVG + Highlighter Motion Graphics',
            '3. Free Audio: Google AI Studio Gemini TTS + word-synced captions',
          ]}
          appear={cardSpring}
          typeProgress={typeProg}
          replyProgress={replyProg}
        />
        <div style={{ position: 'absolute', right: -26, top: -22 }}>
          <Sparkle size={38} scale={cardSpring} rotate={frame * 1.2} />
        </div>
      </div>

      <Mascot frame={frame} mood="thinking" appear={titleSpring} />
      <CaptionPill appear={captionSpring}>
        <span>Build crisp 1080p videos for</span>
        <HighlightSpan progress={captionHi} color={PALETTE.yellowHighlight} padX={14}>
          $0 / month.
        </HighlightSpan>
      </CaptionPill>
    </AbsoluteFill>
  );
};
