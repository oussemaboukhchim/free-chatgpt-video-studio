# Prompt 03 — Generate a Remotion Scene (Paste into ChatGPT Free)

Paste this prompt along with your `STYLE.md` and one scene from your script:

```text
Act as a Remotion (React + TypeScript) Motion Graphics Engineer.

Build ONE standalone Remotion scene file (`video/src/scenes/MyScene.tsx`) for a 1920x1080 30fps video using our existing components:
- `NotebookStage`, `HighlightSpan`, `CaptionPill`, `PALETTE`, `FONT_MAIN` from `../components/NotebookStage`
- `ChatGPTCard` from `../components/ChatGPTCard`
- `ReceiptCard`, `CompareBars`, `Mascot`, `HandArrow`, `Sparkle`, `BadgeStamp` from `../components/ExplainerKit`
- `line`, `word`, `prog`, `toSec`, `toFrame` from `../timing`

Scene Script Lines:
[PASTE 2–4 LINES FROM script.txt HERE]

Visual Goal:
[DESCRIBE WHAT SHOULD APPEAR ON SCREEN]

Strict Remotion Rules:
- Export `export const MyScene: React.FC<{ from: number }> = ({ from }) => { ... }`.
- Compute global video time as `const t = from + toSec(useCurrentFrame());`.
- Use ONLY Remotion `spring()`, `interpolate()`, and `prog()`. Never use CSS animations or `Math.random()`.
- Add 2–4 subtle `<Sequence>` `<Html5Audio>` SFX clips from `staticFile('sfx/pop.wav')`, `blip.wav`, `whoosh.wav`, or `hit.wav` at volume 0.32.
- Return ONLY clean, ready-to-paste TypeScript code with zero syntax errors.
```
