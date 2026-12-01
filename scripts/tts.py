"""Free AI Voiceover & Word-Timing Generator for Free ChatGPT Video Studio.

Supports three engines:
  1. gemini  — Google AI Studio (gemini-2.5-flash-preview-tts) using free GEMINI_API_KEY from .env
  2. edge    — Microsoft Edge TTS (`pip install edge-tts`) — 100% free, unlimited, no API key,
               with real millisecond WordBoundary timestamps!
  3. silent  — Reading-speed timings with no voiceover (for fast SFX-only previews)

Outputs:
  - video/public/voice.mp3      (for gemini / edge)
  - video/src/data/words.json   (line + word timings for Remotion)

Examples:
  python scripts/tts.py --engine gemini --script script.txt --voice Puck
  python scripts/tts.py --engine edge   --script script.txt --voice en-US-AndrewNeural
  python scripts/tts.py --engine silent --script script.txt --wps 2.4
"""
import argparse
import asyncio
import base64
import hashlib
import json
import os
import re
import subprocess
import urllib.error
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SCRIPT = ROOT / "script.txt"
DEFAULT_MP3 = ROOT / "video" / "public" / "voice.mp3"
DEFAULT_JSON = ROOT / "video" / "src" / "data" / "words.json"
CACHE_DIR = ROOT / "audio_cache"

GEMINI_MODEL = "gemini-2.5-flash-preview-tts"
LINE_GAP_SEC = 0.25


def load_env_var(name: str, default: str = "") -> str:
    val = os.environ.get(name, "").strip()
    if val:
        return val
    env_file = ROOT / ".env"
    if env_file.exists():
        for raw in env_file.read_text(encoding="utf-8").splitlines():
            s = raw.strip()
            if not s or s.startswith("#") or "=" not in s:
                continue
            k, v = s.split("=", 1)
            if k.strip() == name:
                cleaned = v.strip().strip('"').strip("'")
                if cleaned and not cleaned.startswith("your_free_"):
                    return cleaned
    return default


def read_script_lines(path: Path) -> list[str]:
    lines = []
    for raw in path.read_text(encoding="utf-8").splitlines():
        s = raw.strip()
        if not s or s.startswith("#"):
            continue
        lines.append(s)
    if not lines:
        raise SystemExit(f"Script file has no spoken lines: {path}")
    return lines


def probe_duration(audio_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ],
        text=True,
    ).strip()
    return float(out)


def distribute_words_in_span(text: str, start: float, end: float) -> list[dict]:
    """Proportional word-timing fallback weighted by spoken character length."""
    tokens = text.split()
    if not tokens:
        return []
    weights = [max(2, len(re.sub(r"[^\w]", "", tok))) for tok in tokens]
    total_w = sum(weights)
    span = max(0.1, end - start)
    cur = start
    out = []
    for tok, w in zip(tokens, weights):
        dur = span * (w / total_w)
        out.append({"w": tok, "start": round(cur, 3), "end": round(cur + dur * 0.94, 3)})
        cur += dur
    return out


# ---------------------------------------------------------------------------
# Engine 1: Google AI Studio — Gemini 2.5 Flash Preview TTS (Free API Key)
# ---------------------------------------------------------------------------
def gemini_tts_chunk(text: str, api_key: str, voice_name: str, style_prompt: str, out_wav: Path):
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent?key={api_key}"
    )
    prompt_text = f"{style_prompt}\n\n{text}" if style_prompt else text
    payload = {
        "contents": [{"parts": [{"text": prompt_text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice_name}
                }
            },
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise SystemExit(f"Gemini TTS API error {e.code}:\n{body}")

    parts = data["candidates"][0]["content"]["parts"]
    inline = None
    for p in parts:
        inline = p.get("inlineData") or p.get("inline_data")
        if inline and inline.get("data"):
            break
    if not inline:
        raise SystemExit(f"Gemini TTS returned no audio payload: {json.dumps(data)[:400]}")

    pcm_bytes = base64.b64decode(inline["data"])
    # Gemini TTS returns 24kHz, 16-bit signed PCM, mono
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(24000)
        wf.writeframes(pcm_bytes)


def run_gemini(lines: list[str], voice: str, style: str, out_mp3: Path, out_json: Path):
    api_key = load_env_var("GEMINI_API_KEY")
    if not api_key:
        raise SystemExit(
            "GEMINI_API_KEY not found!\n"
            "1. Get a free key at https://aistudio.google.com/apikey\n"
            "2. Copy .env.example to .env and paste GEMINI_API_KEY=your_key\n"
            "   (Or run with `--engine edge` for unlimited free TTS with zero API key!)"
        )

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    silence_wav = CACHE_DIR / f"sil_{LINE_GAP_SEC:.2f}s.wav"
    if not silence_wav.exists():
        n_frames = int(24000 * LINE_GAP_SEC)
        with wave.open(str(silence_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(24000)
            wf.writeframes(b"\x00\x00" * n_frames)

    wavs: list[Path] = []
    timed_lines: list[dict] = []
    cursor = 0.0

    for idx, line_text in enumerate(lines, 1):
        key = hashlib.sha256(f"{GEMINI_MODEL}|{voice}|{style}|{line_text}".encode("utf-8")).hexdigest()[:12]
        line_wav = CACHE_DIR / f"gemini_{idx:03d}_{key}.wav"
        if line_wav.exists():
            print(f"  [{idx:02d}/{len(lines)}] Cached: {line_text[:55]}")
        else:
            print(f"  [{idx:02d}/{len(lines)}] Gemini TTS ({voice}): {line_text[:55]}")
            gemini_tts_chunk(line_text, api_key, voice, style, line_wav)

        dur = probe_duration(line_wav)
        words = distribute_words_in_span(line_text, cursor, cursor + dur)
        timed_lines.append(
            {
                "text": line_text,
                "start": round(cursor, 3),
                "end": round(cursor + dur, 3),
                "words": words,
            }
        )
        wavs.append(line_wav)
        cursor += dur
        if idx < len(lines):
            cursor += LINE_GAP_SEC

    concat_txt = CACHE_DIR / "gemini_concat.txt"
    entries = []
    for i, w in enumerate(wavs):
        entries.append(f"file '{w.as_posix()}'")
        if i + 1 < len(wavs):
            entries.append(f"file '{silence_wav.as_posix()}'")
    concat_txt.write_text("\n".join(entries), encoding="utf-8")

    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-c:a", "libmp3lame", "-b:a", "160k", str(out_mp3),
        ],
        check=True,
    )
    total_dur = probe_duration(out_mp3)
    write_timings(out_json, f"Google AI Studio {GEMINI_MODEL} ({voice})", out_mp3.name, total_dur, timed_lines)


# ---------------------------------------------------------------------------
# Engine 2: Microsoft Edge TTS (100% Free, Unlimited, Real Word Timestamps!)
# ---------------------------------------------------------------------------
async def edge_tts_line(text: str, voice: str, rate: str, out_mp3: Path) -> list[dict]:
    try:
        import edge_tts
    except ImportError:
        raise SystemExit("edge-tts is not installed. Run: pip install edge-tts")

    comm = edge_tts.Communicate(text, voice=voice, rate=rate, boundary="WordBoundary")
    words = []
    with out_mp3.open("wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                st = chunk["offset"] / 10_000_000.0
                en = (chunk["offset"] + chunk["duration"]) / 10_000_000.0
                words.append({"w": chunk["text"], "start": round(st, 3), "end": round(en, 3)})
    return words


def run_edge(lines: list[str], voice: str, rate: str, out_mp3: Path, out_json: Path):
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    silence_mp3 = CACHE_DIR / f"sil_{LINE_GAP_SEC:.2f}s.mp3"
    if not silence_mp3.exists():
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y",
                "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                "-t", str(LINE_GAP_SEC),
                "-c:a", "libmp3lame", "-b:a", "128k", str(silence_mp3),
            ],
            check=True,
        )
    actual_gap = probe_duration(silence_mp3)

    mp3s: list[Path] = []
    timed_lines: list[dict] = []
    cursor = 0.0

    for idx, line_text in enumerate(lines, 1):
        key = hashlib.sha256(f"edge|{voice}|{rate}|{line_text}".encode("utf-8")).hexdigest()[:12]
        line_mp3 = CACHE_DIR / f"edge_{idx:03d}_{key}.mp3"
        line_meta = CACHE_DIR / f"edge_{idx:03d}_{key}.json"
        if line_mp3.exists() and line_meta.exists():
            print(f"  [{idx:02d}/{len(lines)}] Cached: {line_text[:55]}")
            raw_words = json.loads(line_meta.read_text(encoding="utf-8"))
        else:
            print(f"  [{idx:02d}/{len(lines)}] Edge TTS ({voice}): {line_text[:55]}")
            raw_words = asyncio.run(edge_tts_line(line_text, voice, rate, line_mp3))
            line_meta.write_text(json.dumps(raw_words, ensure_ascii=False), encoding="utf-8")

        dur = probe_duration(line_mp3)
        if raw_words:
            shifted = [
                {"w": w["w"], "start": round(w["start"] + cursor, 3), "end": round(w["end"] + cursor, 3)}
                for w in raw_words
            ]
        else:
            shifted = distribute_words_in_span(line_text, cursor, cursor + dur)

        timed_lines.append(
            {
                "text": line_text,
                "start": shifted[0]["start"] if shifted else round(cursor, 3),
                "end": shifted[-1]["end"] if shifted else round(cursor + dur, 3),
                "words": shifted,
            }
        )
        mp3s.append(line_mp3)
        cursor += dur
        if idx < len(lines):
            cursor += actual_gap

    concat_txt = CACHE_DIR / "edge_concat.txt"
    entries = []
    for i, m in enumerate(mp3s):
        entries.append(f"file '{m.as_posix()}'")
        if i + 1 < len(mp3s):
            entries.append(f"file '{silence_mp3.as_posix()}'")
    concat_txt.write_text("\n".join(entries), encoding="utf-8")

    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-c:a", "libmp3lame", "-b:a", "160k", str(out_mp3),
        ],
        check=True,
    )
    total_dur = probe_duration(out_mp3)
    write_timings(out_json, f"Microsoft Edge TTS ({voice})", out_mp3.name, total_dur, timed_lines)


# ---------------------------------------------------------------------------
# Engine 3: Silent reading-speed timings (No Voiceover)
# ---------------------------------------------------------------------------
def run_silent(lines: list[str], wps: float, gap: float, out_json: Path):
    t = 0.4
    timed_lines = []
    for line_text in lines:
        tokens = line_text.split()
        ws = []
        for tok in tokens:
            n = max(1, len(re.sub(r"[^\w]", "", tok)))
            d = (1.0 / wps) * min(1.5, max(0.6, n / 5.0))
            ws.append({"w": tok, "start": round(t, 3), "end": round(t + d * 0.92, 3)})
            t += d
        timed_lines.append({"text": line_text, "start": ws[0]["start"], "end": ws[-1]["end"], "words": ws})
        t += gap
    total_dur = round(timed_lines[-1]["end"] + 0.8, 3)
    write_timings(out_json, f"Reading speed ({wps} words/s, no voiceover)", None, total_dur, timed_lines)


def write_timings(out_json: Path, source: str, audio: str | None, duration: float, timed_lines: list[dict]):
    payload = {"source": source, "audio": audio, "duration": round(duration, 3), "lines": timed_lines}
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nWrote timings -> {out_json} (duration: {duration:.2f}s, {len(timed_lines)} lines)")
    for ln in timed_lines:
        print(f"  {ln['start']:6.2f}s - {ln['end']:6.2f}s  {ln['text'][:72]}")


def main():
    ap = argparse.ArgumentParser(description="Free AI Voiceover + Word Timing Generator")
    ap.add_argument("--engine", choices=["gemini", "edge", "silent"], default="edge")
    ap.add_argument("--script", type=Path, default=DEFAULT_SCRIPT)
    ap.add_argument("--mp3", type=Path, default=DEFAULT_MP3)
    ap.add_argument("--out", type=Path, default=DEFAULT_JSON)
    ap.add_argument("--voice", default=None, help="Gemini voice (e.g. Puck, Kore) or Edge voice (e.g. en-US-AndrewNeural)")
    ap.add_argument("--style", default="Speak enthusiastically and clearly like an engaging YouTube explainer host:", help="Style instruction for Gemini TTS")
    ap.add_argument("--rate", default="+4%", help="Speaking rate for Edge TTS (e.g. +0%%, +5%%)")
    ap.add_argument("--wps", type=float, default=2.3, help="Words per second for silent mode")
    ap.add_argument("--gap", type=float, default=0.75, help="Pause between lines for silent mode")
    args = ap.parse_args()

    lines = read_script_lines(args.script)
    if args.engine == "gemini":
        voice = args.voice or load_env_var("GEMINI_TTS_VOICE", "Puck")
        run_gemini(lines, voice, args.style, args.mp3, args.out)
    elif args.engine == "edge":
        voice = args.voice or "en-US-AndrewNeural"
        run_edge(lines, voice, args.rate, args.mp3, args.out)
    else:
        run_silent(lines, args.wps, args.gap, args.out)


if __name__ == "__main__":
    main()
