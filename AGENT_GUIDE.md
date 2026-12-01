# AI Agent & ChatGPT Guide

Read this file before generating or editing any scene inside `free-chatgpt-video-studio`.

## 1. Golden Rules of Remotion
- Every frame MUST be a pure function of `useCurrentFrame()` and `fps`.
- **NEVER use**: CSS `transition` / `@keyframes`, `setTimeout`, `Math.random()`, or mutable state across frames.
- For deterministic randomness, use `random('seed-' + i)` from `remotion`.
- Always time animations from `video/src/timing.ts` (`line()`, `word()`, `cutBefore()`, `prog()`) so visuals stay locked to the narration.

## 2. Typography & RTL/LTR Support
- Load Google Fonts once at module top via `@remotion/google-fonts/<FontName>` (e.g. `PlusJakartaSans`, `Cairo`, `SpaceGrotesk`, `JetBrainsMono`).
- Keep `lineHeight >= 1.3` (or `1.38` for Arabic scripts) to prevent clipped ascenders/descenders.
- For Arabic text: NEVER split words into per-letter `<span>` elements (breaks letter joining). Use `dir="rtl"` and `<bdi>` around Latin words/numbers.

## 3. Visual Quality & Pacing
- Change something visual every 3–5 seconds (highlight sweep, card entrance, stat roll-up, mascot reaction, or arrow draw-on).
- Keep margins generous (`>= 60px` safe zone from edges) and never overlap titles, illustrations, or the bottom caption pill.
- Use `spring({ frame, fps, config: { damping: 14, stiffness: 120 } })` for playful cartoon pops, and `prog(t, start, end, Easing.out(Easing.cubic))` for highlighter sweeps and charts.

## 4. Audio Mixing
- Voiceover: `volume={1.0}`
- Micro SFX (`pop`, `blip`, `whoosh`, `hit`, `pen`, `shimmer`): `volume={0.28}` – `0.42` only on key visual beats.
- Background music bed (`music.wav`): `volume={0.14}` under narration (or `0.32` without voiceover).

## 5. Verification Before Full Render
1. Run `npm run typecheck` inside `video/` (must pass with 0 errors).
2. Capture key frames with `npm run stills -- 2 6 10` and inspect PNGs in `video/out/stills/`.
3. Render full 1080p MP4 with `npm run render`.
