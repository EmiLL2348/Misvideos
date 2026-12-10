#!/usr/bin/env python3
"""
Sonidos ORIGINALES extra para el Short vertical "¿Dónde te escondes del fuego?"
(sintetizados con numpy; reutiliza las funciones de generar-audio-kaiju.py).
Salida en public/audio/kaiju/:
  musica-short   pulso tenso y rápido (150 ppm), −16 LUFS
  latido         latido grave doble (cuenta atrás)
  golpe-short    golpe musical + destello para la revelación
  zumbido        zumbido grave de carga (más largo y grave que "carga")

Uso: python3 scripts/generar-audio-kaijushort.py
"""
import importlib.util
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("audio_kaiju", RAIZ / "scripts" / "generar-audio-kaiju.py")
A = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(A)
B = A.B
SR = A.SR
t_, norm, sierra, pb, pa, ruido = A.t_, A.norm, A.sierra, A.pb, A.pa, A.ruido


def latido():
    """Dos golpes graves (lub-dub) con cuerpo sub-grave."""
    dur = 0.9
    x = np.zeros(int(dur * SR))
    for ini, f0, amp in [(0.0, 58, 1.0), (0.24, 50, 0.7)]:
        t = t_(0.32)
        f = f0 * (1 + 0.6 * np.exp(-t * 30))
        g = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)
        g += pb(ruido(len(t)), 180) * np.exp(-t * 40) * 0.4
        A.mezclar_en(x, g * amp, ini)
    return norm(x, 0.9)


def golpe_short():
    t = t_(2.2)
    sub = np.sin(2 * np.pi * np.cumsum(40 + 60 * np.exp(-t * 8)) / SR) * np.exp(-t * 2.2)
    brillo = pa(ruido(len(t)), 4000) * np.exp(-t * 6) * 0.35
    acorde = sum(sierra(A.nota(n), t) for n in (50, 57, 62, 66)) * np.exp(-t * 1.6) * 0.12
    return norm(pb(sub + acorde, 3000) + brillo, 0.9)


def zumbido():
    t = t_(8.0)
    f = 48 + 10 * (t / 8)
    x = sierra(f, t) * 0.6 + sierra(f * 2.01, t) * 0.3 + np.sin(2 * np.pi * 31 * t) * 0.5
    x = pb(x, 500) * (1 + 0.25 * np.sin(2 * np.pi * 5.5 * t))
    x *= np.minimum(1, t / 0.4) * np.minimum(1, (8 - t) / 0.6)
    return norm(x, 0.75)


def main():
    print("Generando audio del Short →", A.SALIDA.relative_to(RAIZ))
    A.guardar("musica-short", A.pista(150, 4, 37, compases=12), lufs=-16)
    A.guardar("latido", latido())
    A.guardar("golpe-short", golpe_short())
    A.guardar("zumbido", zumbido())


if __name__ == "__main__":
    main()
