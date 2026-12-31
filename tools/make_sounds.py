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


GLASS = ((1, 1.0), (2.76, 0.35), (5.4, 0.12))
WOOD = ((1, 1.0), (2.3, 0.4))
TILE = ((1, 1.0), (1.83, 0.6), (3.1, 0.3))
OUT.mkdir(parents=True, exist_ok=True)


def clack(pitch=1.0):
    """A tile smacked on the table: hard click, short tile ring, dull table thud."""
    return mix(
        (0, 0.5, noise(0.012, lambda p: 1 - p, lambda p: 0.9)),
        (0, 0.8, tone(1150 * pitch, 0.06, 75, TILE, attack=0.001)),
        (0.002, 1.0, tone(170 * pitch, 0.12, 38, WOOD, attack=0.001)),
    )


save("clack", clack(), 0.65)
save("draw", mix((0, 0.5, noise(0.09, lambda p: math.sin(math.pi * p) ** 2, lambda p: 0.35)), (0.08, 0.5, clack(1.35))), 0.45)
save("rattle", mix(*[(i * 0.085, 0.9 - i * 0.12, clack(1.1 + 0.13 * (i % 3))) for i in range(5)]), 0.55)
save("knock", mix(*[(i * 0.16, 1.0, tone(150, 0.13, 32, WOOD, attack=0.001)) for i in range(2)]), 0.75)
save("spoon", mix((0, 1.0, tone(2100, 0.5, 9, GLASS, attack=0.001)), (0.11, 0.6, tone(2350, 0.45, 10, GLASS, attack=0.001))), 0.4)
save("slide", noise(0.45, lambda p: math.sin(math.pi * p) ** 1.5, lambda p: 0.12 + 0.2 * math.sin(math.pi * p)), 0.45)
save("pair", mix((0, 1.0, clack(1.2)), (0.12, 1.0, clack(1.5)), (0.14, 0.5, tone(1175, 0.4, 9, GLASS))), 0.55)
save("win", mix(*[(i * 0.13, 1.0, tone(f, 0.7, 5, GLASS)) for i, f in enumerate((587, 698, 880, 784, 1175))]), 0.6)
save("lose", mix((0, 1.0, tone(330, 0.35, 7, WOOD)), (0.24, 1.0, tone(247, 0.7, 5, WOOD))), 0.5)
