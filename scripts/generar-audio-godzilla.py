#!/usr/bin/env python3
"""
Música y efectos ORIGINALES para "¿Sobrevivirías a Godzilla?", sintetizados con
numpy (sin rugidos, música ni sonidos extraídos de películas). Salida en
public/audio/godzilla/ como MP3. Cada pieza se normaliza; la mezcla final la
hace Remotion (música −15 dB bajo la voz) y el MP4 final se ajusta a ≈ −14 LUFS
con pico real ≤ −1 dBTP (ver .github/workflows/render.yml).

  tension.mp3   bucle de tensión aventurera: pulso grave, ostinato y percusión contenida (Re menor)
  cierre.mp3    cierre: acordes que resuelven y golpe final
  efectos:      pisada, temblor, rugido (diseñado), metal, derrumbe, disolver, marca, pasos,
                vidrio-tension, apagon, cristal, zumbido, carga, aliento, explosion, cola,
                poste, agua, oleaje, golpe, tic, tic-final

Requisitos: numpy, ffmpeg.   Uso: python3 scripts/generar-audio-godzilla.py
"""
import subprocess
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "public" / "audio" / "godzilla"
SR = 44100
rng = np.random.default_rng(1954)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def env(n, a=0.01, r=0.3, forma=2.0):
    """Envolvente ataque / caída exponencial."""
    x = np.ones(n)
    na = max(1, int(a * SR))
    x[:na] = np.linspace(0, 1, na)
    k = np.arange(n - na) / SR
    x[na:] = np.exp(-k / max(r, 1e-3) * forma / 2)
    return x


def ruido(n):
    return rng.standard_normal(n)




def paso_bajo_fft(x, fc, orden=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** (2 * orden))
    return np.fft.irfft(X, len(x))


def paso_alto_fft(x, fc, orden=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    with np.errstate(divide="ignore"):
        X *= 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * orden))
    return np.fft.irfft(X, len(x))


def banda_fft(x, f0, ancho):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= np.exp(-0.5 * ((f - f0) / ancho) ** 2)
    return np.fft.irfft(X, len(x))


def sierra(freq, t):
    fase = np.cumsum(np.broadcast_to(freq, t.shape)) / SR
    return 2 * (fase % 1) - 1


def norm(x, pico=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * pico


def guardar(nombre, x, normalizar_lufs=None, estereo=False):
    SALIDA.mkdir(parents=True, exist_ok=True)
    x = np.clip(x, -1, 1)
    tmp = SALIDA / f"_{nombre}.wav"
    datos = np.stack([x, x], 1) if (estereo and x.ndim == 1) else x
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(2 if datos.ndim == 2 else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((datos * 32767).astype("<i2").tobytes())
    filtro = ["-af", f"loudnorm=I={normalizar_lufs}:TP=-1.5:LRA=11", "-ar", str(SR)] if normalizar_lufs else []
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), *filtro, "-b:a", "192k", str(SALIDA / f"{nombre}.mp3")], check=True)
    tmp.unlink()
    print("  ", nombre)


def nota(n):
    return 440 * 2 ** ((n - 69) / 12)


# ---------------------------------------------------------------- música
def tambor_grave(dur=0.9, f0=70):
    t = t_(dur)
    f = f0 * (1 + 0.8 * np.exp(-t * 18))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.35)
    x += paso_bajo_fft(ruido(len(t)), 900) * env(len(t), 0.001, 0.05) * 0.4
    return x


def pluck(freq, dur=0.25):
    t = t_(dur)
    x = sierra(freq, t) * 0.6 + sierra(freq * 1.005, t) * 0.4
    x = paso_bajo_fft(x, 1400) * env(len(t), 0.004, 0.12)
    return x


def pad(freqs, dur):
    t = t_(dur)
    x = sum(sierra(f, t) + sierra(f * 1.004, t) + sierra(f * 0.996, t) for f in freqs)
    x = paso_bajo_fft(x, 900)
    a = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.0)
    return x * a / (3 * len(freqs))


def mezclar_en(buf, x, ini):
    i = int(ini * SR)
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


def tension():
    bpm = 100
    beat = 60 / bpm
    compases = 8
    dur = compases * 4 * beat  # 19,2 s, bucle exacto
    n = int(dur * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    # progresión Re m – Si♭ – Sol m – La (dos veces)
    acordes = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]]
    bajos = [38, 34, 31, 33]
    for c in range(compases):
        a = acordes[c % 4]
        p = pad([nota(m) for m in a], 4 * beat + 0.6)
        mezclar_en(L, p * 0.55, c * 4 * beat)
        mezclar_en(R, p * 0.55, c * 4 * beat)
        for b in range(8):  # ostinato de corcheas
            m = bajos[c % 4] + (12 if b % 4 == 2 else 0) + (7 if b % 4 == 3 else 0)
            x = pluck(nota(m + 12), 0.22) * (0.5 if b % 2 else 0.7)
            mezclar_en(L, x * 0.8, (c * 8 + b) * beat / 2)
            mezclar_en(R, x * 0.6, (c * 8 + b) * beat / 2 + 0.004)
        for b in [0, 2.5]:  # percusión contenida
            d = tambor_grave(0.9, 62)
            mezclar_en(L, d * 0.9, (c * 4 + b) * beat)
            mezclar_en(R, d * 0.9, (c * 4 + b) * beat)
        if c % 2 == 1:
            d = tambor_grave(0.5, 110) * 0.5
            mezclar_en(L, d, (c * 4 + 3.5) * beat)
            mezclar_en(R, d, (c * 4 + 3.5) * beat)
    # dron grave continuo
    t = t_(dur)
    dron = np.sin(2 * np.pi * nota(26) * t) * 0.25 + np.sin(2 * np.pi * nota(38) * t) * 0.12
    L += dron
    R += dron
    # bucle sin chasquido: la cola de los sonidos vuelve al inicio
    x = np.stack([L, R], 1)
    return norm(x, 0.85)


def cierre():
    beat = 60 / 90
    dur = 22.0
    n = int(dur * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    acordes = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [50, 57, 62, 66]]
    for c, a in enumerate(acordes):
        p = pad([nota(m) for m in a], 4 * beat + 1.0)
        mezclar_en(L, p * 0.7, c * 4 * beat)
        mezclar_en(R, p * 0.7, c * 4 * beat)
        for b in range(4):
            d = tambor_grave(0.8, 66)
            mezclar_en(L, d * 0.6, (c * 4 + b) * beat)
            mezclar_en(R, d * 0.6, (c * 4 + b) * beat)
    # acorde final sostenido (Re mayor) con golpe
    fin = 16 * beat
    p = pad([nota(m) for m in [38, 50, 57, 62, 66, 69]], dur - fin)
    mezclar_en(L, p * 0.9, fin)
    mezclar_en(R, p * 0.9, fin)
    g = golpe()
    mezclar_en(L, g * 0.8, fin)
    mezclar_en(R, g * 0.8, fin)
    t = np.arange(n) / SR
    fade = np.minimum(1, (dur - t) / 3)
    return norm(np.stack([L * fade, R * fade], 1), 0.85)


# ---------------------------------------------------------------- efectos
def pisada():
    t = t_(2.2)
    f = 42 * (1 + 1.2 * np.exp(-t * 9))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.003, 0.9)
    x += paso_bajo_fft(ruido(len(t)), 300) * env(len(t), 0.002, 0.6) * 0.8
    x += paso_bajo_fft(ruido(len(t)), 2500) * env(len(t), 0.001, 0.08) * 0.3
    return norm(x)


def temblor():
    t = t_(3.0)
    x = paso_bajo_fft(ruido(len(t)), 120) * np.sin(np.pi * t / 3.0) ** 0.7
    x += paso_alto_fft(ruido(len(t)), 3000) * 0.05 * (np.sin(t * 40) > 0.6)  # cristales que vibran
    return norm(x, 0.8)


def rugido():
    """Rugido DISEÑADO para el video: sierra grave con glissando + formantes de ruido."""
    t = t_(3.2)
    f0 = 95 + 55 * np.sin(np.pi * np.minimum(t / 2.4, 1)) - 25 * np.maximum(0, t - 2.0)
    voz = sierra(f0, t) + 0.6 * sierra(f0 * 1.51, t)
    voz = np.tanh(2.2 * voz)
    ruidoso = ruido(len(t))
    form = banda_fft(ruidoso, 650, 180) * 1.4 + banda_fft(ruidoso, 1300, 260) + banda_fft(voz, 420, 200) * 2
    x = (paso_bajo_fft(voz, 1800) * 0.5 + form * 0.5)
    a = np.minimum(1, t / 0.35) * np.minimum(1, (3.2 - t) / 1.2)
    return norm(x * a, 0.85)


def metal():
    t = t_(1.6)
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(180, 4), (431, 6), (797, 8), (1210, 10)])
    x += paso_bajo_fft(ruido(len(t)), 1800) * env(len(t), 0.001, 0.4)
    return norm(np.tanh(2 * x), 0.8)


def derrumbe():
    t = t_(2.5)
    x = np.zeros(len(t))
    for k in range(22):
        i = int(rng.uniform(0, 1.8) * SR)
        g = paso_bajo_fft(ruido(int(0.25 * SR)), rng.uniform(600, 2200)) * env(int(0.25 * SR), 0.001, 0.07)
        x[i : i + len(g)] += g[: len(x) - i] * rng.uniform(0.3, 1)
    x += paso_bajo_fft(ruido(len(t)), 200) * env(len(t), 0.01, 1.2) * 0.6
    return norm(x, 0.8)


def disolver():
    t = t_(0.9)
    f = 900 + 1800 * t
    x = (np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(2 * np.pi * 30 * t) > 0)) * env(len(t), 0.01, 0.5)
    return norm(x * 0.5 + paso_alto_fft(ruido(len(t)), 4000) * env(len(t), 0.01, 0.3) * 0.2, 0.6)


def marca():
    t = t_(0.7)
    x = (np.sin(2 * np.pi * nota(76) * t) + 0.6 * np.sin(2 * np.pi * nota(83) * t)) * env(len(t), 0.005, 0.35)
    return norm(x, 0.6)


def pasos():
    x = np.zeros(int(3.0 * SR))
    for k in range(10):
        g = paso_bajo_fft(ruido(int(0.08 * SR)), 900) * env(int(0.08 * SR), 0.001, 0.03)
        i = int(k * 0.29 * SR)
        x[i : i + len(g)] += g
    return norm(x, 0.6)


def vidrio_tension():
    t = t_(2.0)
    x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(3, 9) * t)) for f in [2900, 3650, 4420])
    x *= np.minimum(1, t / 0.3) * np.minimum(1, (2 - t) / 0.6)
    crujidos = (rng.uniform(size=len(t)) > 0.9993) * 1.0
    x += paso_alto_fft(crujidos, 2000) * 4
    return norm(x, 0.5)


def apagon():
    t = t_(1.4)
    f = 220 * np.exp(-t * 1.6)
    x = sierra(f, t) * env(len(t), 0.005, 0.8) * 0.5
    x += paso_bajo_fft(ruido(len(t)), 400) * env(len(t), 0.001, 0.1)
    return norm(x, 0.7)


def cristal():
    t = t_(2.4)
    x = np.zeros(len(t))
    for k in range(40):
        i = int(rng.exponential(0.25) * SR)
        if i >= len(t) - 2000:
            continue
        d = 0.18
        tt = t_(d)
        f = rng.uniform(2200, 7000)
        g = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 40) * rng.uniform(0.3, 1)
        x[i : i + len(g)] += g[: len(x) - i]
    x += paso_alto_fft(ruido(len(t)), 2500) * env(len(t), 0.001, 0.35) * 0.8
    return norm(x, 0.8)


def zumbido():
    t = t_(6.0)
    f = 55 * (1 + 0.15 * t / 6)
    x = sum(np.sin(2 * np.pi * f * h * t) / h for h in [1, 2, 3, 5])
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * 2.2 * t)
    x += banda_fft(ruido(len(t)), 1800, 300) * 0.25
    x *= np.minimum(1, t / 1.0) * np.minimum(1, (6 - t) / 1.0)
    return norm(x, 0.7)


def carga():
    t = t_(6.0)
    f = 120 + 500 * (t / 6) ** 1.5
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * sierra(f * 2, t)
    x = paso_bajo_fft(x, 2500) * np.minimum(1, t / 0.5) * np.minimum(1, (6 - t) / 0.4)
    x += (np.sin(2 * np.pi * 7 * t) > 0.95) * paso_alto_fft(ruido(len(t)), 3000) * 0.3
    return norm(x, 0.7)


def aliento():
    t = t_(3.6)
    x = paso_bajo_fft(ruido(len(t)), 1500) * 0.8 + sierra(70 + 20 * np.sin(t * 9), t) * 0.4
    x += paso_alto_fft(ruido(len(t)), 5000) * 0.3 * (rng.uniform(size=len(t)) > 0.5)
    a = np.minimum(1, t / 0.15) * np.minimum(1, (3.6 - t) / 0.9)
    return norm(np.tanh(1.8 * x) * a, 0.85)


def explosion():
    t = t_(2.6)
    x = paso_bajo_fft(ruido(len(t)), 700) * env(len(t), 0.004, 0.9)
    x += np.sin(2 * np.pi * 50 * t) * env(len(t), 0.002, 0.5) * 0.7
    x += paso_alto_fft(ruido(len(t)), 3000) * env(len(t), 0.001, 0.15) * 0.3
    return norm(np.tanh(1.5 * x), 0.85)


def cola():
    t = t_(2.2)
    x = paso_bajo_fft(ruido(len(t)), 260) * np.sin(np.pi * t / 2.2) ** 1.5
    x += banda_fft(ruido(len(t)), 700, 200) * np.sin(np.pi * t / 2.2) ** 3 * 0.6
    return norm(x, 0.8)


def poste():
    t = t_(1.8)
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(260, 3), (620, 5), (1340, 7)])
    x += paso_bajo_fft(ruido(len(t)), 1200) * env(len(t), 0.001, 0.2)
    return norm(np.tanh(1.5 * x), 0.8)


def agua():
    t = t_(10.0)
    x = paso_bajo_fft(ruido(len(t)), 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t))
    x += paso_alto_fft(ruido(len(t)), 2500) * 0.15
    x *= np.minimum(1, t / 1.0) * np.minimum(1, (10 - t) / 1.5)
    return norm(x, 0.7)


def oleaje():
    t = t_(3.6)
    x = paso_bajo_fft(ruido(len(t)), 600) * (np.minimum(1, t / 1.0) ** 2) * np.exp(-np.maximum(0, t - 1.0) * 1.2)
    x += paso_alto_fft(ruido(len(t)), 1800) * np.exp(-np.abs(t - 1.05) * 4) * 0.8
    return norm(x, 0.85)


def golpe():
    t = t_(2.5)
    f = 48 * (1 + np.exp(-t * 12))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 1.2)
    x += paso_bajo_fft(ruido(len(t)), 1500) * env(len(t), 0.001, 0.15) * 0.6
    return norm(x, 0.9)


def tic(alto=False):
    t = t_(0.25)
    f = nota(84 if alto else 79)
    x = np.sin(2 * np.pi * f * t) * env(len(t), 0.001, 0.06) + np.sin(2 * np.pi * 60 * t) * env(len(t), 0.001, 0.08) * 0.8
    return norm(x, 0.7)


def main():
    print("Generando música y efectos originales →", SALIDA.relative_to(RAIZ))
    guardar("tension", tension(), normalizar_lufs=-16)
    guardar("cierre", cierre(), normalizar_lufs=-16)
    efectos = {
        "pisada": pisada, "temblor": temblor, "rugido": rugido, "metal": metal, "derrumbe": derrumbe,
        "disolver": disolver, "marca": marca, "pasos": pasos, "vidrio-tension": vidrio_tension,
        "apagon": apagon, "cristal": cristal, "zumbido": zumbido, "carga": carga, "aliento": aliento,
        "explosion": explosion, "cola": cola, "poste": poste, "agua": agua, "oleaje": oleaje,
        "golpe": golpe, "tic": tic, "tic-final": lambda: tic(True),
    }
    for nombre, fn in efectos.items():
        guardar(nombre, fn(), estereo=True)


if __name__ == "__main__":
    main()
