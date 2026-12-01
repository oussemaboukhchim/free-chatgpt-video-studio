"""Synthesize clean, royalty-free motion-graphics SFX into video/public/sfx/.

Zero downloads, zero copyright issues. Requires NumPy (`pip install numpy`).
Usage:
    python scripts/sfx.py
"""
import argparse
import wave
from pathlib import Path
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def t(d: float):
    return np.arange(int(SR * d)) / SR


def env(n: int, a=0.002, r=0.1, curve=4.0):
    x = np.arange(n) / SR
    return np.clip(x / max(a, 1e-4), 0, 1) * np.exp(-curve * x / max(r, 1e-4))


def noise(n: int):
    return rng.standard_normal(n)


def lowpass(x, cut):
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def sweep_filter(x, f0, f1):
    n = len(x)
    f = np.geomspace(f0, f1, n)
    a = np.exp(-2 * np.pi * f / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(n):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def band(x, lo, hi):
    return lowpass(x, hi) - lowpass(x, lo)


def tone(freqs, d):
    n = int(SR * d)
    f = np.full(n, freqs) if np.isscalar(freqs) else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(freqs)), freqs)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def fades(x, fi=0.003, fo=0.02):
    a, b = int(SR * fi), int(SR * fo)
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)
    return x


def norm(x, peak_db=-4.0):
    return x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)


def build_all():
    s = {}
    n = int(SR * 0.05)
    s["tick"] = norm(band(noise(n), 2500, 9000) * env(n, 0.0005, 0.012), -8)
    n = int(SR * 0.08)
    s["click"] = norm((band(noise(n), 1500, 7000) * 0.6 + tone(2200, 0.08) * 0.4) * env(n, 0.0005, 0.02), -7)
    d = 0.12
    s["pop"] = norm(tone(np.geomspace(900, 300, 50), d) * env(int(SR * d), 0.001, 0.05), -6)
    d = 0.09
    s["blip"] = norm((tone(1320, d) + 0.3 * tone(2640, d)) * env(int(SR * d), 0.001, 0.035), -10)
    d = 0.45
    n = int(SR * d)
    s["hit"] = norm(tone(np.geomspace(120, 45, 80), d) * env(n, 0.002, 0.12) + 0.15 * lowpass(noise(n), 900) * env(n, 0.001, 0.03), -4)
    d = 0.85
    n = int(SR * d)
    s["impact"] = norm(tone(np.geomspace(90, 32, 120), d) * env(n, 0.002, 0.28) + 0.3 * lowpass(noise(n), 1500) * env(n, 0.001, 0.08), -3)
    for name, d, f0, f1, peak in (("whoosh", 0.38, 300, 5000, -8), ("swish", 0.85, 200, 2500, -12)):
        n = int(SR * d)
        s[name] = norm(fades(sweep_filter(noise(n), f0, f1) * (np.sin(np.linspace(0, np.pi, n)) ** 1.5)), peak)
    d = 0.75
    n = int(SR * d)
    s["shimmer"] = norm(sum(tone(f, d) * env(n, 0.005 + k * 0.03, 0.22) for k, f in enumerate((2637, 3136, 3951, 4699))), -15)
    d = 0.9
    n = int(SR * d)
    s["pen"] = norm(fades(band(noise(n), 2000, 6000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t(d)))), 0.02, 0.05), -20)
    return s


def write_wav(path: Path, x: np.ndarray):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    st = np.repeat(pcm[:, None], 2, axis=1).tobytes()
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(st)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="video/public/sfx")
    args = ap.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for name, x in build_all().items():
        write_wav(out / f"{name}.wav", x.astype(np.float64))
        print(f"  {name:8s} {len(x) / SR:.2f}s")
    print(f"Generated SFX -> {out}/")


if __name__ == "__main__":
    main()
