#!/usr/bin/env python3
"""
Música y efectos ORIGINALES para "¿Sobrevivirías al Kaiju?" (v2), sintetizados
con numpy (nada extraído de películas; el rugido es propio: capas de gruñido
animal grave + chirrido metálico). Salida: public/audio/kaiju/*.mp3

Música (−16 LUFS cada pista; Remotion la deja 12 dB bajo la voz y la calla en
cada cuenta regresiva):
  musica-gancho  golpe grave + subida            musica-r1 … r5  intensidad creciente
  musica-cierre  acordes que resuelven

Requisitos: numpy, ffmpeg.   Uso: python3 scripts/generar-audio-kaiju.py
"""
import importlib.util
import subprocess
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "public" / "audio" / "kaiju"

# funciones de síntesis comunes (mismo autor, scripts/generar-audio-godzilla.py)
_spec = importlib.util.spec_from_file_location("base_audio", RAIZ / "scripts" / "generar-audio-godzilla.py")
B = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(B)
SR = B.SR
t_, env, ruido, norm, nota, sierra = B.t_, B.env, B.ruido, B.norm, B.nota, B.sierra
pb, pa, banda = B.paso_bajo_fft, B.paso_alto_fft, B.banda_fft
mezclar_en = B.mezclar_en
rng = np.random.default_rng(2026)


def guardar(nombre, x, lufs=None):
    SALIDA.mkdir(parents=True, exist_ok=True)
    x = np.clip(x, -1, 1)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    tmp = SALIDA / f"_{nombre}.wav"
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    filtro = ["-af", f"loudnorm=I={lufs}:TP=-2:LRA=11", "-ar", str(SR)] if lufs else []
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), *filtro, "-b:a", "192k", str(SALIDA / f"{nombre}.mp3")], check=True)
    tmp.unlink()
    print("  ", nombre)


def fade(x, a=0.02, b=0.2):
    n = len(x)
    e = np.ones(n)
    na, nb = int(a * SR), int(b * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nb:
        e[-nb:] = np.linspace(1, 0, nb)
    return x * (e if x.ndim == 1 else e[:, None])


def ruido_rosa(n):
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    X /= np.sqrt(np.maximum(f, 20))
    return norm(np.fft.irfft(X, n))


# ---------------------------------------------------------------- rugido original
def rugido():
    """Gruñido animal grave (sierra con jitter + aspereza) + chirrido METÁLICO inarmónico."""
    dur = 3.4
    t = t_(dur)
    n = len(t)
    jit = pb(rng.standard_normal(n), 8) * 40
    f0 = 58 + 34 * np.sin(np.pi * np.minimum(t / 2.6, 1)) - 14 * np.maximum(0, t - 2.4) + jit
    voz = sierra(f0, t) + 0.5 * sierra(f0 * 2.02, t) + 0.3 * sierra(f0 * 0.5, t)
    aspereza = 0.55 + 0.45 * np.sin(2 * np.pi * (28 + 6 * np.sin(t * 3)) * t)
    voz = np.tanh(2.6 * voz * aspereza)
    animal = banda(voz, 320, 140) * 1.6 + banda(voz, 780, 220) + pb(voz, 220) * 0.9
    # garganta: ruido filtrado con formante que sube
    garg = banda(ruido(n), 1100, 380) * (0.4 + 0.6 * np.sin(np.pi * np.minimum(t / 2.8, 1)))
    # capa metálica: parciales inarmónicos que se doblan hacia abajo + raspado
    curva = 1 - 0.18 * (t / dur)
    metal = sum(np.sin(2 * np.pi * np.cumsum(fr * curva * (1 + 0.004 * np.sin(t * 7 + i))) / SR) / (1 + i * 0.6) for i, fr in enumerate([311, 467, 733, 1049, 1621, 2333]))
    metal *= (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * t))) * np.minimum(1, t / 0.6) * 0.35
    raspado = banda(ruido(n), 3400, 700) * np.abs(np.sin(2 * np.pi * 9 * t)) * 0.35
    sub = np.sin(2 * np.pi * 34 * t) * env(n, 0.02, 0.6) * 0.8
    x = animal * 0.55 + garg * 0.35 + metal + raspado * np.minimum(1, t / 1.2) + sub
    a = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 1.1)
    x = norm(x * a, 0.9)
    # estéreo: la capa metálica un poco abierta
    return np.stack([x, np.roll(x, 90) * 0.96], 1)


# ---------------------------------------------------------------- música por ronda
def bombo(dur=0.5, f0=55):
    t = t_(dur)
    f = f0 * (1 + 2.5 * np.exp(-t * 30))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.25) + pb(ruido(len(t)), 2000) * env(len(t), 0.001, 0.01) * 0.3


def caja(dur=0.25):
    t = t_(dur)
    return (pa(ruido(len(t)), 1500) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.5) * env(len(t), 0.001, 0.09)


def hat(dur=0.06):
    t = t_(dur)
    return pa(ruido(len(t)), 7000) * env(len(t), 0.001, 0.02)


def tom(f0=110, dur=0.5):
    t = t_(dur)
    f = f0 * (1 + 0.6 * np.exp(-t * 12))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.25)


def stab(freqs, dur=0.3):
    t = t_(dur)
    x = sum(sierra(f, t) + sierra(f * 1.007, t) for f in freqs) / len(freqs)
    return pb(x, 2400) * env(len(t), 0.003, 0.12)


def cuerdas_tremolo(freqs, dur):
    t = t_(dur)
    x = sum(sierra(f, t) * 0.5 + sierra(f * 1.003, t) * 0.5 for f in freqs) / len(freqs)
    x = pb(x, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 12 * t) ** 2)
    return x * np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.3)


def coro(freqs, dur):
    t = t_(dur)
    x = sum(banda(sierra(f, t) + sierra(f * 1.006, t), 700, 260) + banda(sierra(f, t), 1200, 300) * 0.6 for f in freqs) / len(freqs)
    return x * np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.8)


def pista(bpm, nivel, raiz=38, compases=8):
    """nivel 1…5: cada nivel añade capas (pulso → ostinato → percusión → cuerdas → coro)."""
    beat = 60 / bpm
    dur = compases * 4 * beat
    n = int(dur * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    prog = [0, -4, 3, -2] if nivel < 4 else [0, -4, -2, -1]
    for c in range(compases):
        r0 = raiz + prog[c % 4]
        acorde = [nota(r0 + 12), nota(r0 + 15), nota(r0 + 19)]
        p = B.pad(acorde, 4 * beat + 0.6)
        mezclar_en(L, p * 0.5, c * 4 * beat)
        mezclar_en(R, p * 0.5, c * 4 * beat)
        # bajo pulsante (todas)
        for b in range(8 if nivel >= 2 else 4):
            paso = beat / (2 if nivel >= 2 else 1)
            x = B.pluck(nota(r0), 0.25) * 0.9
            mezclar_en(L, x, c * 4 * beat + b * paso)
            mezclar_en(R, x, c * 4 * beat + b * paso)
        # ostinato (≥2)
        if nivel >= 2:
            figura = [0, 12, 7, 12, 3, 12, 7, 15]
            for b in range(16 if nivel >= 3 else 8):
                paso = beat / (4 if nivel >= 3 else 2)
                x = B.pluck(nota(r0 + 24 + figura[b % 8]), 0.16) * (0.35 if b % 2 else 0.5)
                mezclar_en(L, x * 0.9, c * 4 * beat + b * paso)
                mezclar_en(R, x * 0.6, c * 4 * beat + b * paso + 0.006)
        # percusión
        for b in range(4):
            if nivel >= 1 and (b == 0 or (nivel >= 3 and b == 2)):
                mezclar_en(L, bombo() * 0.9, (c * 4 + b) * beat)
                mezclar_en(R, bombo() * 0.9, (c * 4 + b) * beat)
            if nivel >= 3 and b in (1, 3):
                mezclar_en(L, caja() * 0.45, (c * 4 + b) * beat)
                mezclar_en(R, caja() * 0.45, (c * 4 + b) * beat)
            if nivel >= 2:
                for h in range(2 if nivel < 4 else 4):
                    mezclar_en(R if h % 2 else L, hat() * 0.25, (c * 4 + b) * beat + h * beat / (2 if nivel < 4 else 4))
        if nivel >= 3 and c % 2 == 1:
            for k, f0 in enumerate([150, 120, 95, 80]):
                mezclar_en(L, tom(f0) * 0.5, (c * 4 + 3) * beat + k * beat / 4)
                mezclar_en(R, tom(f0) * 0.5, (c * 4 + 3) * beat + k * beat / 4)
        if nivel >= 3:
            for b in [0, 1.5, 3]:
                x = stab([nota(r0 + 24), nota(r0 + 27), nota(r0 + 31)]) * 0.3
                mezclar_en(L, x, (c * 4 + b) * beat)
                mezclar_en(R, x, (c * 4 + b) * beat)
        if nivel >= 4:
            x = cuerdas_tremolo([nota(r0 + 24), nota(r0 + 31), nota(r0 + 36)], 4 * beat) * 0.35
            mezclar_en(L, x, c * 4 * beat)
            mezclar_en(R, np.roll(x, 300), c * 4 * beat)
        if nivel >= 5:
            x = coro([nota(r0 + 12), nota(r0 + 19), nota(r0 + 24)], 4 * beat + 0.4) * 0.6
            mezclar_en(L, x, c * 4 * beat)
            mezclar_en(R, x, c * 4 * beat)
            mezclar_en(L, bombo(0.6, 45) * 0.7, (c * 4 + 3.5) * beat)
            mezclar_en(R, bombo(0.6, 45) * 0.7, (c * 4 + 3.5) * beat)
    t = t_(dur)
    dron = np.sin(2 * np.pi * nota(raiz - 12) * t) * 0.2
    L += dron
    R += dron
    return norm(np.stack([L, R], 1), 0.85)


def gancho():
    dur = 9.0
    n = int(dur * SR)
    L = np.zeros(n)
    t = t_(dur)
    sube = pb(ruido(n), 300) * np.minimum(1, t / 2.2) ** 2 * (t < 2.2)
    L += sube * 0.6
    braaam = sum(sierra(nota(m) * (1 - 0.01 * np.exp(-t * 2)), t) for m in [26, 38, 45, 50]) / 4
    braaam = pb(np.tanh(2 * braaam), 900) * np.where(t > 2.2, np.exp(-(t - 2.2) / 2.5), 0)
    L += braaam * 1.2
    mezclar_en(L, B.golpe() * 0.9, 2.2)
    for k in range(10):
        mezclar_en(L, tom(90, 0.4) * 0.35, 4.0 + k * 0.4)
    p = B.pad([nota(50), nota(53), nota(57)], 5.0) * 0.6
    mezclar_en(L, p, 3.8)
    return norm(np.stack([L, np.roll(L, 120)], 1), 0.85)


def cierre():
    beat = 60 / 92
    dur = 24.0
    n = int(dur * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    acordes = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [50, 57, 62, 66]]
    for c, a in enumerate(acordes * 2):
        p = B.pad([nota(m) for m in a], 4 * beat + 1.0)
        mezclar_en(L, p * 0.7, c * 4 * beat)
        mezclar_en(R, p * 0.7, c * 4 * beat)
        for b in range(4):
            mezclar_en(L, bombo(0.5, 50) * 0.5, (c * 4 + b) * beat)
            mezclar_en(R, bombo(0.5, 50) * 0.5, (c * 4 + b) * beat)
            mezclar_en(L, hat() * 0.15, (c * 4 + b + 0.5) * beat)
            mezclar_en(R, hat() * 0.15, (c * 4 + b + 0.5) * beat)
    t = np.arange(n) / SR
    return norm(np.stack([L, R], 1) * np.minimum(1, (dur - t) / 3)[:, None], 0.85)


# ---------------------------------------------------------------- efectos
def loop(fn_ruido, dur, a=0.6):
    t = t_(dur)
    x = fn_ruido(len(t))
    return fade(x, a, a)


def ciudad():
    t = t_(12)
    x = pb(ruido_rosa(len(t)), 900) * 0.6
    for k in range(6):  # bocinas lejanas
        i = int(rng.uniform(0, 11) * SR)
        tt = t_(0.5)
        b = (sierra(420, tt) + sierra(530, tt)) * env(len(tt), 0.02, 0.4) * 0.15
        x[i : i + len(b)] += pb(b, 1500)[: len(x) - i]
    return fade(norm(x, 0.6), 1, 1)


def gritos():
    t = t_(8)
    x = np.zeros(len(t))
    for k in range(14):
        d = rng.uniform(0.4, 0.9)
        tt = t_(d)
        f = rng.uniform(500, 900) * (1 + 0.2 * np.sin(np.pi * tt / d))
        g = banda(sierra(f, tt), rng.uniform(900, 1600), 300) * np.sin(np.pi * tt / d)
        i = int(rng.uniform(0, 7) * SR)
        x[i : i + len(g)] += g[: len(x) - i] * rng.uniform(0.2, 0.5)
    x = pb(x, 2500) + pb(ruido_rosa(len(t)), 1200) * 0.3
    return fade(norm(x, 0.5), 0.6, 1)


def viento():
    t = t_(14)
    x = banda(ruido_rosa(len(t)), 500, 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t) + 0.2 * np.sin(2 * np.pi * 0.31 * t))
    return fade(norm(x, 0.6), 1.5, 1.5)


def alarma_coche():
    t = t_(5)
    f = np.where((t * 2.5) % 1 < 0.5, 950, 1250)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5
    return fade(pb(x, 3000) * 0.7, 0.02, 0.3)


def vidrio():
    return B.cristal()


def revela():
    t = t_(2.5)
    x = B.golpe() * 0.8
    s = sum(np.sin(2 * np.pi * nota(m) * t) for m in [50, 57, 62]) * env(len(t), 0.005, 1.2) * 0.3
    return norm(x + s, 0.9)


def acierto():
    t = t_(1.2)
    x = np.zeros(len(t))
    for k, m in enumerate([74, 78, 81, 86]):
        tt = t_(0.5)
        g = (np.sin(2 * np.pi * nota(m) * tt) + 0.4 * np.sin(4 * np.pi * nota(m) * tt)) * env(len(tt), 0.003, 0.3)
        mezclar_en(x, g, k * 0.07)
    return norm(x, 0.7)


def marca_no():
    t = t_(0.35)
    x = sierra(180 * (1 - 0.3 * t), t) * env(len(t), 0.003, 0.15)
    return norm(pb(x, 1600), 0.6)


def tic(alto):
    t = t_(0.12)
    f = 2400 if alto else 1700
    x = np.sin(2 * np.pi * f * t) * env(len(t), 0.0005, 0.02) + pa(ruido(len(t)), 3000) * env(len(t), 0.0005, 0.006) * 0.6
    return norm(x, 0.7)


def tic_final():
    t = t_(0.6)
    x = (np.sin(2 * np.pi * 1200 * t) + 0.5 * np.sin(2 * np.pi * 1800 * t)) * env(len(t), 0.001, 0.25)
    return norm(x, 0.75)


def alarma_interior():
    t = t_(6)
    f = 700 + 300 * (np.sin(2 * np.pi * 0.8 * t) > 0)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.1
    return fade(pb(x, 2500), 0.05, 0.5)


def helicoptero():
    t = t_(8)
    pulso = (np.sin(2 * np.pi * 11 * t) > 0.6) * 1.0
    x = pb(ruido(len(t)), 500) * (0.3 + pulso) + np.sin(2 * np.pi * 22 * t) * 0.3
    x += banda(ruido(len(t)), 2200, 500) * 0.1
    return fade(norm(x, 0.7), 0.5, 0.5)


def ajustar(x, n):
    return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))


def impacto():
    n = int(2.5 * SR)
    return norm(ajustar(B.pisada(), n) * 0.8 + ajustar(B.derrumbe(), n) * 0.4, 0.9)


def noche():
    t = t_(14)
    x = pb(ruido_rosa(len(t)), 600) * 0.4
    for k in range(40):  # grillos y zumbido de neón
        i = int(rng.uniform(0, 13.5) * SR)
        tt = t_(0.15)
        g = np.sin(2 * np.pi * 4800 * tt) * (np.sin(2 * np.pi * 40 * tt) > 0) * env(len(tt), 0.005, 0.08) * 0.06
        x[i : i + len(g)] += g
    x += np.sin(2 * np.pi * 120 * t) * 0.03
    return fade(norm(x, 0.5), 1, 1)


def ola_calor():
    t = t_(3.0)
    x = pb(ruido(len(t)), 1800) * env(len(t), 0.05, 1.6) + np.sin(2 * np.pi * np.cumsum(70 + 40 * t) / SR) * env(len(t), 0.01, 1.2) * 0.6
    x += pa(ruido(len(t)), 4000) * env(len(t), 0.1, 1.0) * 0.3
    return norm(np.tanh(1.6 * x), 0.9)


def fuego():
    t = t_(4)
    x = pb(ruido_rosa(len(t)), 1200) * 0.6
    cr = (rng.uniform(size=len(t)) > 0.9985) * 1.0
    x += pa(cr, 1500) * 3
    return fade(norm(x, 0.7), 0.1, 1)


def vapor():
    t = t_(3)
    x = pa(ruido(len(t)), 3000) * env(len(t), 0.2, 1.5)
    burb = np.zeros(len(t))
    for k in range(30):
        i = int(rng.uniform(0, 2.6) * SR)
        tt = t_(0.05)
        g = np.sin(2 * np.pi * rng.uniform(300, 900) * (1 + tt * 8) * tt) * env(len(tt), 0.001, 0.02)
        burb[i : i + len(g)] += g
    return norm(x * 0.6 + burb, 0.7)


def alivio():
    t = t_(2.0)
    x = sum(np.sin(2 * np.pi * nota(m) * t) for m in [62, 66, 69, 74]) * env(len(t), 0.3, 1.2)
    return norm(x, 0.5)


def lluvia():
    t = t_(14)
    x = pa(ruido_rosa(len(t)), 800) * 0.8 + pb(ruido(len(t)), 300) * 0.2
    gotas = (rng.uniform(size=len(t)) > 0.997) * rng.uniform(0.2, 1, len(t))
    x += pa(gotas, 2500) * 1.5
    return fade(norm(x, 0.6), 1, 1)


def trueno():
    t = t_(4.5)
    x = pb(ruido(len(t)), 220) * env(len(t), 0.02, 2.4) + pb(ruido(len(t)), 1500) * env(len(t), 0.001, 0.2) * 0.6
    x *= 1 + 0.5 * np.sin(2 * np.pi * 3 * t)
    return norm(x, 0.85)


def sirena():
    t = t_(12)
    f = 560 + 340 * (0.5 - 0.5 * np.cos(2 * np.pi * t / 4))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    x = pb(np.tanh(1.5 * x), 3000)
    eco = np.roll(x, int(0.25 * SR)) * 0.3
    return fade(norm(x + eco, 0.6), 0.6, 1)


def olas():
    t = t_(14)
    x = pb(ruido_rosa(len(t)), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * t) ** 2)
    return fade(norm(x, 0.6), 1, 1)


def gaviotas():
    t = t_(6)
    x = np.zeros(len(t))
    for k in range(7):
        d = 0.5
        tt = t_(d)
        f = 1500 * (1 + 0.4 * np.sin(np.pi * tt / d)) * (1 - 0.3 * tt)
        g = banda(sierra(f, tt), 1800, 600) * np.sin(np.pi * tt / d) ** 2
        mezclar_en(x, g * 0.5, rng.uniform(0, 5.4))
    return fade(norm(x, 0.5), 0.1, 0.5)


def chapoteo():
    t = t_(2.0)
    x = pb(ruido(len(t)), 1400) * env(len(t), 0.01, 0.7) + pa(ruido(len(t)), 2500) * env(len(t), 0.005, 0.25) * 0.5
    x += np.sin(2 * np.pi * 60 * t) * env(len(t), 0.01, 0.5) * 0.5
    return norm(x, 0.85)


def motor_lancha():
    t = t_(5)
    f = 48 * (1 + 0.6 * np.minimum(1, t / 1.0))
    x = sierra(f, t) * 0.6 + sierra(f * 2, t) * 0.3
    x = pb(np.tanh(2 * x), 1200) * np.minimum(1, t / 0.15)
    return fade(norm(x + pb(ruido(len(t)), 600) * 0.2, 0.7), 0.01, 0.3)


def golpe_agua():
    t = t_(2.5)
    x = ajustar(chapoteo(), len(t)) + pb(ruido(len(t)), 600) * env(len(t), 0.002, 1.0)
    return norm(x, 0.9)


def silbido_caida():
    t = t_(1.6)
    f = 300 + 900 * (1 - t / 1.6)
    x = pb(ruido(len(t)), 600) * (t / 1.6) ** 2 + np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / 1.6) * 0.15
    return norm(x, 0.7)


def titulo():
    t = t_(2.0)
    x = B.golpe()[: len(t)] * 0.7 + sum(np.sin(2 * np.pi * nota(m) * t) for m in [38, 45, 50]) * env(len(t), 0.005, 1.0) * 0.4
    return norm(x, 0.85)


def main():
    print("Generando música y efectos originales →", SALIDA.relative_to(RAIZ))
    guardar("musica-gancho", gancho(), lufs=-16)
    for i, (bpm, raiz) in enumerate([(100, 38), (108, 38), (116, 36), (124, 37), (132, 38)], 1):
        guardar(f"musica-r{i}", pista(bpm, i, raiz), lufs=-16)
    guardar("musica-cierre", cierre(), lufs=-16)
    efectos = {
        "rugido": rugido, "ciudad": ciudad, "gritos": gritos, "viento": viento, "pisada": B.pisada,
        "vidrio": vidrio, "alarma-coche": alarma_coche, "metal": B.metal, "derrumbe": B.derrumbe,
        "revela": revela, "acierto": acierto, "marca-no": marca_no, "tic": lambda: tic(True),
        "tac": lambda: tic(False), "tic-final": tic_final, "alarma-interior": alarma_interior,
        "temblor": B.temblor, "helicoptero": helicoptero, "vidrio-tension": B.vidrio_tension,
        "impacto": impacto, "apagon": B.apagon, "cristal": B.cristal, "pasos": B.pasos, "noche": noche,
        "carga": B.carga, "ola-calor": ola_calor, "explosion": B.explosion, "fuego": fuego, "vapor": vapor,
        "alivio": alivio, "lluvia": lluvia, "trueno": trueno, "cola": B.cola, "poste": B.poste,
        "sirena": sirena, "olas": olas, "gaviotas": gaviotas, "chapoteo": chapoteo,
        "motor-lancha": motor_lancha, "golpe-agua": golpe_agua, "agua": B.agua, "oleaje": B.oleaje,
        "silbido-caida": silbido_caida, "titulo": titulo,
    }
    for nombre, fn in efectos.items():
        guardar(nombre, fn())


if __name__ == "__main__":
    main()
