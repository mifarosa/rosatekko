"""Synthesises every sound effect from scratch: python3 tools/make_sounds.py"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"
rng = random.Random(7)


def tone(freq, length, decay, partials=((1, 1.0),), attack=0.004):
    out = []
    for i in range(int(RATE * length)):
        t = i / RATE
        env = min(1.0, t / attack) * math.exp(-t * decay)
        out.append(env * sum(a * math.sin(2 * math.pi * freq * m * t) for m, a in partials))
    return out


def noise(length, shape, smooth):
    out, low = [], 0.0
    total = int(RATE * length)
    for i in range(total):
        p = i / total
        low += (rng.uniform(-1, 1) - low) * smooth(p)
        out.append(low * shape(p))
    return out


def mix(*layers):
    """Each layer is (start seconds, gain, samples)."""
    size = max(int(start * RATE) + len(s) for start, _, s in layers)
    out = [0.0] * size
    for start, gain, samples in layers:
        offset = int(start * RATE)
        for i, v in enumerate(samples):
            out[offset + i] += v * gain
    return out


def save(name, samples, peak=0.7):
    top = max(abs(v) for v in samples) or 1
    fade = int(RATE * 0.01)
    n = len(samples)
    data = [v / top * peak * min(1.0, (n - i) / fade) for i, v in enumerate(samples)]
    with wave.open(str(OUT / f"{name}.wav"), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(b"".join(struct.pack("<h", int(v * 32767)) for v in data))


BELL = ((1, 1.0), (2.76, 0.35), (5.4, 0.12))
WOOD = ((1, 1.0), (2.3, 0.4))
OUT.mkdir(parents=True, exist_ok=True)

save("play", mix(
    (0, 0.5, noise(0.05, lambda p: 1 - p, lambda p: 0.6)),
    (0.03, 1.0, tone(150, 0.14, 34, WOOD)),
), 0.6)
save("draw", noise(0.13, lambda p: math.sin(math.pi * p) ** 2, lambda p: 0.2 + 0.4 * p), 0.4)
save("bell", mix((0, 1.0, tone(988, 0.9, 5, BELL)), (0.32, 0.9, tone(740, 1.2, 4, BELL))), 0.6)
save("lock", mix((0, 0.7, tone(620, 0.05, 80, WOOD)), (0.09, 1.0, tone(310, 0.12, 40, WOOD))), 0.6)
save("wind", noise(0.7, lambda p: math.sin(math.pi * p) ** 1.5, lambda p: 0.03 + 0.12 * math.sin(math.pi * p)), 0.5)
save("knock", mix(*[(i * 0.13, 1.0, tone(180, 0.1, 40, WOOD)) for i in range(3)]), 0.65)
save("bonus", mix((0, 0.8, tone(784, 0.25, 12, BELL)), (0.1, 1.0, tone(1175, 0.45, 8, BELL))), 0.5)
save("win", mix(*[(i * 0.13, 1.0, tone(f, 0.7, 5, BELL)) for i, f in enumerate((587, 698, 880, 784, 1175))]), 0.6)
save("lose", mix((0, 1.0, tone(330, 0.35, 7, WOOD)), (0.24, 1.0, tone(247, 0.7, 5, WOOD))), 0.5)
