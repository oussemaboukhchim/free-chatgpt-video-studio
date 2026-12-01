# Prompt 02 — Clone Any Reference Video's Style (Paste into ChatGPT Free)

First run `python scripts/analyze.py reference/your-video.mp4 --out analysis/my-style`, then upload `palette.png` and 2–3 images from `analysis/my-style/motion/` into **ChatGPT Free** with this prompt:

```text
Act as a Senior Motion Designer. Study the attached reference frames and color palette from a motion-graphics video.

Write a concrete, code-ready `STYLE.md` style bible (no vague words like "smooth" — give exact numbers):
1. Color Palette: exact HEX codes for background, primary ink, secondary ink, highlight/accent colors, and cards.
2. Background & Texture: solid, lined notebook paper, grid, gradient, or vignette.
3. Typography: recommended Google Font family, weight hierarchy (headline, body, stat, caption), and line-height.
4. Illustration Style: outline thickness in px, corner radius, shadow style, and flat vs shaded look.
5. Motion Language: exact entrance durations in seconds (e.g., 0.35s easeOutCubic), spring bounciness, highlight sweep direction, and transition rhythm.

Remember: extract ONLY the visual style. Never copy text, brands, or logos from the reference.
```
