"""Analyze any reference video to extract style keyframes, 0.1s motion strips, and a color palette.

Usage:
    python scripts/analyze.py reference/sample.mp4 --out analysis/sample

Requirements: FFmpeg & ffprobe on PATH. Optional: Pillow + NumPy for palette.png & contact sheets.
"""
import argparse
import json
import subprocess
from pathlib import Path


def probe_video(path: Path) -> dict:
    raw = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration:stream=width,height,r_frame_rate,codec_name",
            "-select_streams", "v:0",
            "-of", "json",
            str(path),
        ],
        text=True,
    )
    info = json.loads(raw)
    st = info["streams"][0]
    num, den = (int(x) for x in st["r_frame_rate"].split("/"))
    return {
        "width": int(st["width"]),
        "height": int(st["height"]),
        "fps": round(num / max(1, den), 2),
        "duration": round(float(info["format"]["duration"]), 2),
        "codec": st["codec_name"],
    }


def extract_frames(video: Path, out_dir: Path, dur: float):
    frames_dir = out_dir / "frames"
    motion_dir = out_dir / "motion"
    frames_dir.mkdir(parents=True, exist_ok=True)
    motion_dir.mkdir(parents=True, exist_ok=True)

    # 1. Sample 12 evenly spaced keyframes across the video
    n_samples = min(12, max(4, int(dur)))
    step = dur / (n_samples + 1)
    for i in range(1, n_samples + 1):
        ts = round(i * step, 2)
        dst = frames_dir / f"frame_{i:02d}_{ts:.2f}s.jpg"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-ss", str(ts), "-i", str(video), "-frames:v", "1", "-vf", "scale=960:-1", str(dst)],
            check=True,
        )

    # 2. Extract 3 motion bursts (8 frames spaced 0.1s apart -> 4x2 contact strip via FFmpeg tile!)
    burst_starts = [max(0.2, dur * p) for p in (0.15, 0.45, 0.75)]
    for idx, ts in enumerate(burst_starts, 1):
        dst = motion_dir / f"motion_{idx:02d}_t{ts:.1f}s.jpg"
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y",
                "-ss", str(round(ts, 2)),
                "-i", str(video),
                "-t", "0.85",
                "-vf", "fps=10,scale=480:-1,tile=4x2:padding=4:color=black",
                "-frames:v", "1",
                str(dst),
            ],
            check=True,
        )

    # 3. Extract dominant color palette using FFmpeg palettegen
    palette_png = out_dir / "palette.png"
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y",
            "-i", str(video),
            "-vf", "fps=1,scale=320:-1,palettegen=max_colors=16:stats_mode=diff",
            str(palette_png),
        ],
        check=True,
    )


def main():
    ap = argparse.ArgumentParser(description="Analyze a reference video for style cloning")
    ap.add_argument("video", type=Path, help="Path to reference .mp4/.mov video")
    ap.add_argument("--out", type=Path, default=Path("analysis/reference"), help="Output directory")
    args = ap.parse_args()

    if not args.video.exists():
        raise SystemExit(f"Reference video not found: {args.video}")

    args.out.mkdir(parents=True, exist_ok=True)
    meta = probe_video(args.video)
    extract_frames(args.video, args.out, meta["duration"])

    report = [
        f"# Reference Style Report — `{args.video.name}`",
        "",
        f"- **Resolution:** {meta['width']}x{meta['height']}",
        f"- **FPS:** {meta['fps']}",
        f"- **Duration:** {meta['duration']}s",
        f"- **Codec:** {meta['codec']}",
        "",
        "## Generated Artifacts",
        "- `frames/` — Evenly spaced keyframes across the video",
        "- `motion/` — 4x2 contact strips at 0.1s intervals (inspect entrance/exit motion & easing)",
        "- `palette.png` — 16-color dominant palette swatch",
        "",
        "## Next Step",
        "Upload `palette.png` + 2 images from `motion/` into ChatGPT Free using `prompts/02-clone-style.md`.",
    ]
    report_path = args.out / "report.md"
    report_path.write_text("\n".join(report) + "\n", encoding="utf-8")
    print(f"Analysis complete -> {args.out}")
    print(f"  Resolution: {meta['width']}x{meta['height']} @ {meta['fps']}fps ({meta['duration']}s)")
    print(f"  Report:     {report_path}")


if __name__ == "__main__":
    main()
