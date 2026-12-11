#!/usr/bin/env python3
"""
Música y efectos ORIGINALES para "¿Qué pasaría si dejaras de dormir?" (sintetizados con numpy).
Reutiliza las funciones base de generar-audio-kaiju.py / generar-audio-godzilla.py.
Salida en public/audio/sueno/:

  música (bucles sin corte, −16 LUFS):
    musica-alegre     alegre y suave (ukelele, carillón, bajo, shaker) · 112 ppm
    musica-cansada1   más lenta y apagada · 96 ppm
    musica-cansada2   aún más lenta, un poco desafinada · 82 ppm
    musica-rara       "torcida" y divertida (vibrato, escala de tonos enteros) · 74 ppm
    musica-record     pizzicato curioso · 100 ppm
    musica-final      alegre y brillante otra vez · 116 ppm
  efectos: tictac, tic-final, pop, titulo, alerta, sube, campana, arena, poder, brillo,
    bostezo, grrr, confuso, rodar, tic-lapiz, golpe, tropiezo, boing, apagon, sobresalto,
    puerta, guau, clic, mareo, raro, risita, poof, tache, burbujas, sello, ronquido,
    recarga, despertar, acierto

Uso: python3 scripts/generar-audio-sueno.py
"""
import importlib.util
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("audio_kaiju", RAIZ / "scripts" / "generar-audio-kaiju.py")
A = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(A)
A.SALIDA = RAIZ / "public" / "audio" / "sueno"
B = A.B
SR = A.SR
t_, env, ruido, norm, nota, sierra = A.t_, A.env, A.ruido, A.norm, A.nota, A.sierra
pb, pa, banda = A.pb, A.pa, A.banda
rng = np.random.default_rng(1964)


def en(buf, x, ini):
    i = int(ini * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


# ---------------------------------------------------------------- timbres
def uke(f, dur=0.7, brillo=1.0):
    t = t_(dur)
    x = sum((1 / k) * np.sin(2 * np.pi * k * f * t) * np.exp(-t * (4 + k * 2.2 / brillo)) for k in range(1, 7))
    return x * np.minimum(1, t / 0.003)


def carillon(f, dur=1.2):
    t = t_(dur)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 16)
    return x * np.minimum(1, t / 0.002)


def bajo(f, dur=0.5):
    t = t_(dur)
    x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.005, dur * 0.8)
    return x


def pizz(f, dur=0.35):
    t = t_(dur)
    x = sum((0.8 ** k) * np.sin(2 * np.pi * k * f * t) for k in range(1, 5)) * np.exp(-t * 14)
    return x * np.minimum(1, t / 0.002)


def shaker(dur=0.08):
    n = int(dur * SR)
    return pa(ruido(n), 6000) * env(n, 0.01, dur * 0.7)


def chasquido():
    n = int(0.12 * SR)
    return banda(ruido(n), 1800, 1400) * env(n, 0.001, 0.05)


def bombito():
    t = t_(0.3)
    return np.sin(2 * np.pi * np.cumsum(60 + 80 * np.exp(-t * 30)) / SR) * np.exp(-t * 14)


# ---------------------------------------------------------------- música
MAYOR = [0, 2, 4, 5, 7, 9, 11]


def cancion(bpm, compases, nivel, raiz=60, desafina=0.0, filtro=None, tonos_enteros=False, semilla=1, pizzicato=False, brillo=1.0):
    """Canción en bucle (I–V–vi–IV). nivel 1…3 añade capas. Devuelve estéreo."""
    r = np.random.default_rng(semilla)
    beat = 60 / bpm
    dur = compases * 4 * beat
    n = int(dur * SR)
    extra = int(2.5 * SR)
    L = np.zeros(n + extra)
    R = np.zeros(n + extra)
    prog = [0, 7, 9, 5] if not tonos_enteros else [0, 2, 4, -2]
    escala = [0, 2, 4, 6, 8, 10] if tonos_enteros else MAYOR
    # motivo de 2 compases (8 tiempos) que se repite con variaciones
    ritmo = [0, 1, 1.5, 2, 3, 4, 5, 5.5, 6]
    motivo = [int(r.integers(0, 5)) for _ in ritmo]
    for c in range(compases):
        r0 = raiz + prog[c % 4]
        triada = [r0, r0 + (4 if not tonos_enteros else 4), r0 + (7 if not tonos_enteros else 8)]
        t0 = c * 4 * beat
        # bajo
        for b in ([0, 2] if nivel < 2 else [0, 1.5, 2, 3]):
            x = bajo(nota(r0 - 24), beat * 0.9) * 0.55
            en(L, x, t0 + b * beat)
            en(R, x, t0 + b * beat)
        # acompañamiento (rasgueo de ukelele o pizzicato)
        for b in [0, 1, 2, 3] if nivel >= 1 else [0, 2]:
            for k, m in enumerate(triada):
                x = (pizz(nota(m), 0.3) if pizzicato else uke(nota(m), beat * 1.2, brillo)) * 0.16
                en(L, x * 0.8, t0 + b * beat + k * 0.012)
                en(R, x * 1.0, t0 + b * beat + k * 0.012 + 0.004)
        # melodía (carillón)
        if nivel >= 2 or c % 2 == 0:
            for k, b in enumerate(ritmo):
                if b >= 4 and c % 2 == 0:
                    continue
                bb = b if c % 2 == 0 else b - 4
                if bb < 0:
                    continue
                grado = motivo[k] + (2 if (c // 2) % 2 else 0)
                m = raiz + 12 + prog[c % 4] * 0 + escala[grado % len(escala)] + 12 * (grado // len(escala))
                if c % 4 == 3 and k == len(ritmo) - 1:
                    m = raiz + 12
                x = carillon(nota(m), 1.0) * 0.32
                en(L, x * 1.0, t0 + bb * beat)
                en(R, x * 0.75, t0 + bb * beat + 0.006)
        # percusión suave
        if nivel >= 2:
            for b in range(8):
                x = shaker() * (0.12 if b % 2 else 0.18)
                en(L if b % 2 else R, x, t0 + b * beat / 2)
            for b in [1, 3]:
                en(L, chasquido() * 0.25, t0 + b * beat)
                en(R, chasquido() * 0.25, t0 + b * beat)
        if nivel >= 3:
            for b in [0, 2]:
                en(L, bombito() * 0.5, t0 + b * beat)
                en(R, bombito() * 0.5, t0 + b * beat)
    # bucle sin corte: la cola vuelve al inicio
    L[:extra] += L[n:]
    R[:extra] += R[n:]
    L, R = L[:n], R[:n]
    x = np.stack([L, R], 1)
    if desafina:
        tt = np.arange(n) / SR
        # vibrato lento: periodo que divide exactamente la duración (bucle limpio)
        ciclos = max(1, round(dur / 2.5))
        off = desafina * np.sin(2 * np.pi * ciclos * tt / dur)
        idx = np.clip(tt + off, 0, dur - 1 / SR) * SR
        x = np.stack([np.interp(idx, np.arange(n), x[:, 0]), np.interp(idx, np.arange(n), x[:, 1])], 1)
    if filtro:
        x = np.stack([pb(x[:, 0], filtro), pb(x[:, 1], filtro)], 1)
    return norm(x, 0.85)


# ---------------------------------------------------------------- efectos
def tictac():
    t = t_(0.1)
    x = np.sin(2 * np.pi * 2200 * t) * env(len(t), 0.0005, 0.02) + pa(ruido(len(t)), 3500) * env(len(t), 0.0005, 0.006) * 0.5
    return norm(x, 0.7)


def tic_final():
    t = t_(0.7)
    x = (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * env(len(t), 0.001, 0.3)
    return norm(x, 0.75)


def pop():
    t = t_(0.15)
    f = 500 + 900 * np.exp(-t * 40)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30), 0.7)


def titulo():
    x = np.zeros(int(2.0 * SR))
    for k, m in enumerate([72, 76, 79, 84]):
        en(x, carillon(nota(m), 1.4) * 0.6, k * 0.09)
    t = t_(2.0)
    x += pa(ruido(len(t)), 7000) * np.exp(-t * 3) * 0.06
    return norm(x, 0.8)


def alerta():
    x = np.zeros(int(0.8 * SR))
    for k in range(2):
        t = t_(0.22)
        en(x, (sierra(880, t) * 0.3 + np.sin(2 * np.pi * 880 * t)) * env(len(t), 0.005, 0.08), k * 0.26)
    return norm(pb(x, 4000), 0.6)


def sube():
    t = t_(0.5)
    f = 300 + 700 * t / 0.5
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.2) * 0.8, 0.55)


def campana():
    x = carillon(nota(88), 1.5) + 0.6 * carillon(nota(95), 1.5)
    return norm(x, 0.7)


def arena():
    t = t_(2.4)
    x = pa(ruido(len(t)), 3000) * (0.4 + 0.2 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (2.4 - t) / 0.4)
    return norm(x, 0.4)


def poder():
    x = np.zeros(int(1.4 * SR))
    for k, m in enumerate([67, 71, 74, 79, 83]):
        en(x, carillon(nota(m), 1.0) * 0.5, k * 0.045)
    return norm(x, 0.75)


def brillo():
    x = np.zeros(int(1.8 * SR))
    for k in range(10):
        en(x, carillon(nota(84 + int(rng.integers(0, 12))), 0.8) * 0.3, k * 0.07)
    return norm(x, 0.6)


def bostezo():
    """Bostezo caricaturesco: vocal "aaah" que sube y baja, con aire."""
    dur = 1.8
    t = t_(dur)
    f0 = 150 + 110 * np.sin(np.pi * np.clip(t / 1.3, 0, 1)) - 40 * np.clip((t - 1.3) / 0.5, 0, 1)
    voz = sierra(f0, t) * 0.5 + ruido(len(t)) * 0.12
    x = banda(voz, 750, 500) + 0.6 * banda(voz, 1200, 500) + 0.25 * banda(voz, 2600, 800)
    a = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.45)
    return norm(x * a, 0.8)


def grrr():
    t = t_(0.6)
    x = sierra(110 + 10 * np.sin(2 * np.pi * 30 * t), t) * (0.6 + 0.4 * np.sin(2 * np.pi * 26 * t))
    return norm(pb(x, 1200) * env(len(t), 0.02, 0.25), 0.5)


def confuso():
    t = t_(1.2)
    f = 600 + 200 * np.sin(2 * np.pi * 3 * t)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.02, 0.4) * 0.6, 0.5)


def rodar():
    t = t_(0.35)
    x = banda(ruido(len(t)), 2500, 1500) * (0.5 + 0.5 * np.sin(2 * np.pi * 40 * t))
    return norm(x * env(len(t), 0.01, 0.1), 0.35)


def tic_lapiz():
    x = np.zeros(int(0.4 * SR))
    for k, a in enumerate([1.0, 0.4]):
        t = t_(0.08)
        en(x, (np.sin(2 * np.pi * 1800 * t) + banda(ruido(len(t)), 3000, 2000) * 0.6) * env(len(t), 0.0005, 0.03) * a, k * 0.12)
    return norm(x, 0.6)


def golpe():
    t = t_(0.5)
    x = np.sin(2 * np.pi * np.cumsum(80 + 60 * np.exp(-t * 25)) / SR) * np.exp(-t * 12) + pb(ruido(len(t)), 900) * np.exp(-t * 30) * 0.5
    return norm(x, 0.85)


def tropiezo():
    t = t_(0.25)
    x = banda(ruido(len(t)), 900, 700) * env(len(t), 0.005, 0.1)
    return norm(x, 0.5)


def boing():
    t = t_(0.9)
    f = 180 + 140 * np.exp(-t * 3) * (1 + 0.35 * np.sin(2 * np.pi * 9 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5)
    g = golpe()
    x[: len(g)] += g[: len(x)] * 0.35
    return norm(x, 0.8)


def apagon():
    t = t_(0.6)
    f = 800 * np.exp(-t * 6) + 60
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.005, 0.3), 0.6)


def sobresalto():
    t = t_(0.5)
    f = 300 + 1200 * (t / 0.5) ** 0.5
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.003, 0.2)
    return norm(x, 0.65)


def puerta():
    t = t_(0.5)
    x = pb(ruido(len(t)), 600) * env(len(t), 0.003, 0.12) + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 18) * 0.6
    x += banda(ruido(len(t)), 4000, 2500) * np.exp(-t * 40) * 0.2
    return norm(x, 0.7)


def guau():
    x = np.zeros(int(0.8 * SR))
    for k in range(2):
        t = t_(0.2)
        f = 420 - 200 * t / 0.2
        v = sierra(f, t) + ruido(len(t)) * 0.2
        y = banda(v, 900, 600) + 0.5 * banda(v, 1800, 700)
        en(x, y * env(len(t), 0.005, 0.08), k * 0.28)
    return norm(x, 0.7)


def clic():
    t = t_(0.06)
    x = banda(ruido(len(t)), 3500, 2500) * env(len(t), 0.0005, 0.015) + np.sin(2 * np.pi * 2500 * t) * env(len(t), 0.0005, 0.01)
    return norm(x, 0.7)


def mareo():
    t = t_(2.0)
    f = 500 + 250 * np.sin(2 * np.pi * 1.5 * t) * (1 + t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.05, 0.6) * 0.5 + carillon(nota(79), 2.0) * 0.2
    return norm(x, 0.55)


def raro():
    x = np.zeros(int(2.4 * SR))
    for k, m in enumerate([72, 74, 76, 78, 80, 82]):
        y = carillon(nota(m), 1.2)
        tt = np.arange(len(y)) / SR
        y = y * (1 + 0.3 * np.sin(2 * np.pi * 6 * tt))
        en(x, y * 0.4, k * 0.14)
    return norm(x, 0.6)


def risita():
    x = np.zeros(int(1.0 * SR))
    for k in range(4):
        t = t_(0.11)
        f = 700 - k * 40 + 60 * np.sin(2 * np.pi * 25 * t)
        v = sierra(f, t)
        en(x, (banda(v, 1500, 700) + 0.5 * banda(v, 2800, 900)) * env(len(t), 0.005, 0.05), k * 0.14)
    return norm(x, 0.6)


def poof():
    t = t_(0.6)
    x = pb(ruido(len(t)), 1500) * env(len(t), 0.01, 0.35) + carillon(nota(91), 0.6) * 0.2
    return norm(x, 0.6)


def tache():
    t = t_(0.12)
    x = pa(ruido(len(t)), 2500) * env(len(t), 0.002, 0.05) * np.linspace(0.5, 1, len(t))
    return norm(x, 0.5)


def burbujas():
    x = np.zeros(int(1.5 * SR))
    for k in range(8):
        t = t_(0.12)
        f0 = 500 + rng.random() * 700
        en(x, np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2 * t / 0.12)) / SR) * env(len(t), 0.002, 0.06), k * 0.16 + rng.random() * 0.05)
    return norm(x, 0.5)


def sello():
    t = t_(0.9)
    x = golpe()
    y = np.zeros(len(t))
    y[: len(x)] += x[: len(t)]
    y += pb(ruido(len(t)), 300) * np.exp(-t * 10) * 0.4
    return norm(y, 0.9)


def ronquido():
    """Ronquido simpático: inhalación ronca + silbidito al exhalar."""
    dur = 2.2
    t = t_(dur)
    ins = (t < 0.9) * np.sin(np.pi * np.clip(t / 0.9, 0, 1))
    ronco = pb(ruido(len(t)), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)) * ins
    sil_t = np.clip((t - 1.1) / 0.8, 0, 1)
    silbido = np.sin(2 * np.pi * np.cumsum(900 - 300 * sil_t) / SR) * np.sin(np.pi * sil_t) * 0.25
    return norm(ronco + silbido, 0.6)


def recarga():
    t = t_(2.6)
    f = 200 + 900 * (t / 2.6) ** 1.5
    x = sierra(f, t) * 0.25 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.3
    x = pb(x, 3500) * np.minimum(1, t / 0.1) * np.minimum(1, (2.6 - t) / 0.3)
    fin = np.zeros(len(t))
    en(fin, poder()[: int(1.0 * SR)] * 0.8, 2.0)
    return norm(x + fin, 0.75)


def despertar():
    x = np.zeros(int(2.4 * SR))
    for k, m in enumerate([60, 64, 67, 72, 76]):
        en(x, uke(nota(m), 1.6) * 0.5, k * 0.12)
    for k, m in enumerate([84, 88, 91]):
        en(x, carillon(nota(m), 1.2) * 0.3, 0.7 + k * 0.1)
    return norm(x, 0.75)


def acierto():
    x = np.zeros(int(1.3 * SR))
    for k, m in enumerate([72, 76, 79, 84]):
        en(x, carillon(nota(m), 0.9) * 0.6, k * 0.07)
        en(x, uke(nota(m - 12), 0.6) * 0.3, k * 0.07)
    return norm(x, 0.75)


def main():
    print("Generando audio →", A.SALIDA.relative_to(RAIZ))
    A.guardar("musica-alegre", cancion(112, 16, 2, raiz=60, semilla=3), lufs=-16)
    A.guardar("musica-cansada1", cancion(96, 12, 1, raiz=58, semilla=3, filtro=3500, brillo=0.8), lufs=-16)
    A.guardar("musica-cansada2", cancion(82, 10, 1, raiz=57, semilla=3, filtro=2200, desafina=0.006, brillo=0.6), lufs=-16)
    A.guardar("musica-rara", cancion(74, 8, 1, raiz=60, semilla=7, desafina=0.012, tonos_enteros=True, filtro=4000), lufs=-16)
    A.guardar("musica-record", cancion(100, 12, 2, raiz=62, semilla=11, pizzicato=True), lufs=-16)
    A.guardar("musica-final", cancion(116, 16, 3, raiz=62, semilla=5, brillo=1.2), lufs=-16)
    for nombre, fn in [
        ("tictac", tictac), ("tic-final", tic_final), ("pop", pop), ("titulo", titulo), ("alerta", alerta),
        ("sube", sube), ("campana", campana), ("arena", arena), ("poder", poder), ("brillo", brillo),
        ("bostezo", bostezo), ("grrr", grrr), ("confuso", confuso), ("rodar", rodar), ("tic-lapiz", tic_lapiz),
        ("golpe", golpe), ("tropiezo", tropiezo), ("boing", boing), ("apagon", apagon), ("sobresalto", sobresalto),
        ("puerta", puerta), ("guau", guau), ("clic", clic), ("mareo", mareo), ("raro", raro), ("risita", risita),
        ("poof", poof), ("tache", tache), ("burbujas", burbujas), ("sello", sello), ("ronquido", ronquido),
        ("recarga", recarga), ("despertar", despertar), ("acierto", acierto),
    ]:
        A.guardar(nombre, fn())


if __name__ == "__main__":
    main()
