"""Synthesize a clean, royalty-free background music bed into video/public/music.wav.

Reads duration automatically from video/src/data/words.json (or --duration).
Usage:
    python scripts/music.py --mood bright
"""
import argparse
import json
import wave
from pathlib import Path
import numpy as np

SR = 44100
rng = np.random.default_rng(3)

PROGS = {
    "minor": [(0, "m"), (8, "M"), (3, "M"), (10, "M")],
    "major": [(3, "M"), (10, "M"), (0, "m"), (8, "M")],
}
SHAPE = {"m": (0, 3, 7), "M": (0, 4, 7)}


def hz(semi, base=110.0):
    return base * 2 ** (semi / 12)


def pad_voice(f, n, detune=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for h in range(1, 6):
        out += (0.55 ** (h - 1)) / h * np.sin(2 * np.pi * f * h * (1 + detune) * t + rng.uniform(0, 6.28))
    return out


def env_ar(n, a, r):
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na:
        e[:na] = np.linspace(0, 1, na) ** 2
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def pluck(f, d):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 9)


def synthesize(duration: float, bpm: float, mood: str):
    n = int(duration * SR)
    L, R = np.zeros(n), np.zeros(n)
    beat = 60.0 / bpm
    chord_len = 8 * beat
    prog = PROGS["major" if mood == "bright" else "minor"]

    t0, k = 0.0, 0
    while t0 < duration:
        root, q = prog[k % len(prog)]
        a, b = int(t0 * SR), min(n, int((t0 + chord_len + 0.5) * SR))
        m = b - a
        e = env_ar(m, 0.8, 1.1)
        for iv in SHAPE[q] + (12,):
            f = hz(root + iv + 12)
            L[a:b] += 0.11 * pad_voice(f, m, -0.0025) * e
            R[a:b] += 0.11 * pad_voice(f, m, 0.0025) * e
        fb = hz(root - 12)
        sb = 0.20 * np.sin(2 * np.pi * fb * np.arange(m) / SR) * e
        L[a:b] += sb
        R[a:b] += sb
        if mood in ("tech", "bright"):
            tones = [root + iv + 24 for iv in SHAPE[q]] + [root + SHAPE[q][1] + 36]
            for i in range(16):
                s = int((t0 + i * beat / 2) * SR)
                if s >= n:
                    break
                p = pluck(hz(tones[(i * 3) % len(tones)]), beat * 1.1)
                e2 = min(n, s + len(p))
                pan = 0.5 + 0.35 * np.sin(i * 1.3)
                L[s:e2] += 0.055 * (1 - pan) * p[: e2 - s]
                R[s:e2] += 0.055 * pan * p[: e2 - s]
        t0 += chord_len
        k += 1

    fi, fo = min(n // 4, int(1.5 * SR)), min(n // 3, int(2.5 * SR))
    for ch in (L, R):
        ch[:fi] *= np.linspace(0, 1, fi)
        ch[-fo:] *= np.linspace(1, 0, fo) ** 1.5
    st = np.stack([L, R], 1)
    return st / (np.max(np.abs(st)) + 1e-9) * 10 ** (-4 / 20)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mood", choices=["calm", "bright", "tech"], default="bright")
    ap.add_argument("--duration", type=float, default=None)
    ap.add_argument("--words", default="video/src/data/words.json")
    ap.add_argument("--out", default="video/public/music.wav")
    args = ap.parse_args()

    dur = args.duration
    if dur is None:
        dur = float(json.loads(Path(args.words).read_text(encoding="utf-8"))["duration"]) + 1.0
    bpm = {"calm": 80, "bright": 114, "tech": 106}[args.mood]
    st = synthesize(dur, bpm, args.mood)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(st, -1, 1) * 32767).astype("<i2").tobytes())
    print(f"Generated {args.mood} music ({bpm} bpm, {dur:.1f}s) -> {out}")


if __name__ == "__main__":
    main()
