import React from 'react';
import { interpolate } from 'remotion';
import { FONT_MAIN, PALETTE } from './NotebookStage';

/**
 * Animated ChatGPT Free desktop window mockup — ideal for showing live prompts,
 * Director Tables, and generated Remotion code inside YouTube tutorials.
 */
export const ChatGPTCard: React.FC<{
  promptText: string;
  responseLines: string[];
  appear: number;
  typeProgress: number; // 0..1 for user prompt typing
  replyProgress: number; // 0..1 for AI reply reveal
  width?: number;
  badgeText?: string;
}> = ({
  promptText,
  responseLines,
  appear,
  typeProgress,
  replyProgress,
  width = 1040,
  badgeText = 'FREE ACCOUNT • $0',
}) => {
  const p = Math.max(0, Math.min(1, appear));
  const typedCount = Math.floor(promptText.length * Math.max(0, Math.min(1, typeProgress)));
  const visiblePrompt = promptText.slice(0, typedCount);
  const showCursor = typeProgress > 0.02 && typeProgress < 0.98;

  return (
    <div
      style={{
        width,
        backgroundColor: '#FFFFFF',
        borderRadius: 26,
        border: `5px solid ${PALETTE.ink}`,
        boxShadow: '0 22px 48px rgba(31, 42, 68, 0.14)',
        overflow: 'hidden',
        fontFamily: FONT_MAIN,
        transform: `translateY(${(1 - p) * 40}px) scale(${0.92 + 0.08 * p})`,
        opacity: p,
      }}
    >
      {/* Window Header Bar */}
      <div
        style={{
          backgroundColor: '#F8F9FB',
          borderBottom: `3.5px solid ${PALETTE.ink}`,
          padding: '16px 26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 15, height: 15, borderRadius: 99, backgroundColor: '#F27D6D', border: `2.5px solid ${PALETTE.ink}` }} />
          <span style={{ width: 15, height: 15, borderRadius: 99, backgroundColor: '#FFE26A', border: `2.5px solid ${PALETTE.ink}` }} />
          <span style={{ width: 15, height: 15, borderRadius: 99, backgroundColor: '#8ED18E', border: `2.5px solid ${PALETTE.ink}` }} />
          <span style={{ marginLeft: 12, fontSize: 24, fontWeight: 800, color: PALETTE.ink }}>
            ChatGPT
          </span>
        </div>

        <div
          style={{
            backgroundColor: PALETTE.mintHighlight,
            border: `3px solid ${PALETTE.ink}`,
            borderRadius: 12,
            padding: '5px 16px',
            fontSize: 19,
            fontWeight: 800,
            color: PALETTE.mintInk,
          }}
        >
          {badgeText}
        </div>
      </div>

      {/* Chat Body */}
      <div style={{ padding: '28px 34px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* User Prompt Bubble */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <div
            style={{
              maxWidth: '86%',
              backgroundColor: '#EEF2F8',
              border: `3px solid ${PALETTE.ink}`,
              borderRadius: '20px 20px 6px 20px',
              padding: '16px 22px',
              fontSize: 25,
              fontWeight: 700,
              color: PALETTE.ink,
              lineHeight: 1.4,
            }}
          >
            {visiblePrompt}
            {showCursor && (
              <span
                style={{
                  display: 'inline-block',
                  width: 3,
                  height: 24,
                  backgroundColor: PALETTE.ink,
                  marginLeft: 4,
                  verticalAlign: 'middle',
                }}
              />
            )}
          </div>
        </div>

        {/* Assistant Structured Reply */}
        {replyProgress > 0.01 && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
            <div
              style={{
                width: 46,
                height: 46,
                minWidth: 46,
                borderRadius: 14,
                backgroundColor: PALETTE.chatgptGreen,
                border: `3.5px solid ${PALETTE.ink}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              AI
            </div>
            <div
              style={{
                flex: 1,
                backgroundColor: '#FFFDF7',
                border: `3px solid rgba(31, 42, 68, 0.22)`,
                borderRadius: 18,
                padding: '18px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {responseLines.map((ln, idx) => {
                const startP = idx / Math.max(1, responseLines.length);
                const endP = (idx + 0.85) / Math.max(1, responseLines.length);
                const lp = interpolate(replyProgress, [startP, endP], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                return (
                  <div
                    key={idx}
                    style={{
                      fontSize: 23,
                      fontWeight: 700,
                      color: PALETTE.ink,
                      lineHeight: 1.4,
                      opacity: lp,
                      transform: `translateY(${(1 - lp) * 10}px)`,
                    }}
                  >
                    {ln}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
