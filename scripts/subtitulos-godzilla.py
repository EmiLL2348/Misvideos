#!/usr/bin/env python3
"""
Exporta, con los tiempos REALES del audio (public/<carpeta>/voz.json):
  uso: subtitulos-godzilla.py [guion.json] [carpeta de salida]
  out/godzilla/locucion.md   locución segmentada con marcas de tiempo (lista para otro sintetizador)
  out/godzilla/subtitulos.srt  subtítulos (frases de ≤ 9 palabras, una línea)
Replica la línea de tiempo de src/godzilla/tiempo.ts:
  tramo = max(min, entrada + audio + salida) + salidaExtra · cuenta = 5 s exactos.
Sin voz.json estima ~150 palabras por minuto (y lo indica en el archivo).
"""
import json
import math
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
FPS = 30
RUTA_GUION = RAIZ / (sys.argv[1] if len(sys.argv) > 1 else "src/godzilla/guion.json")
guion = json.loads(RUTA_GUION.read_text(encoding="utf-8"))
ruta_voz = RAIZ / "public" / guion["carpeta"] / "voz.json"
voz = json.loads(ruta_voz.read_text(encoding="utf-8")) if ruta_voz.exists() else None
SALIDA = RAIZ / (sys.argv[2] if len(sys.argv) > 2 else "out/godzilla")
SALIDA.mkdir(parents=True, exist_ok=True)


def tc(seg, srt=True):
    ms = int(round(seg * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}" if srt else f"{m:02}:{s:02}.{ms // 100}"


cursor = 0
lineas_md = [f"# Locución segmentada · {guion.get('tituloVideo', '¿Sobrevivirías a GODZILLA?')}", ""]
if not voz:
    lineas_md += ["> Tiempos ESTIMADOS (~150 ppm): no hay voz.json generado.", ""]
else:
    lineas_md += [f"Voz: {voz['voz']} · tiempos medidos sobre el audio sintetizado.", ""]
lineas_md += ["| Tramo | Inicio | Fin voz | Texto (se narra) |", "|---|---|---|---|"]
frases = []
for e in guion["escenas"]:
    if e.get("cuenta"):
        cs = guion.get("cuentaSeg", 5)
        lineas_md.append(f"| {e['id']} | {tc(cursor / FPS, False)} | — | *(cuenta regresiva de {cs} s, sin narración)* |")
        cursor += round(cs * FPS)
        continue
    toks = e["texto"].split()
    v = voz["escenas"].get(e["id"]) if voz else None
    dur = v["duracion"] if v else len(toks) / 150 * 60
    ini = cursor / FPS + guion["entrada"]
    # tiempos por palabra: los de edge-tts si coinciden en número; si no, reparto proporcional
    if v and len(v["palabras"]) == len(toks):
        tiempos = [(p["inicio"], p["fin"]) for p in v["palabras"]]
    else:
        pesos = [len(re.sub(r"\W", "", w)) + 2 + (9 if re.search(r"[.?!:]$", w) else 0) for w in toks]
        tot = sum(pesos)
        acc = 0
        tiempos = []
        for p in pesos:
            tiempos.append((acc / tot * dur, (acc + p) / tot * dur))
            acc += p
    actual = []
    for w, (a, b) in zip(toks, tiempos):
        actual.append((w, ini + a, ini + b))
        if re.search(r"[.?!…:;]$", w) or (w.endswith(",") and len(actual) >= 4) or len(actual) >= 9:
            frases.append(actual)
            actual = []
    if actual:
        frases.append(actual)
    lineas_md.append(f"| {e['id']} | {tc(ini, False)} | {tc(ini + dur, False)} | {e.get('textoVoz') or e['texto']} |")
    seg = max(e.get("min", 0), guion["entrada"] + dur + guion["salida"]) + e.get("salidaExtra", 0)
    cursor += math.ceil(seg * FPS)

lineas_md += ["", f"Duración total: {tc(cursor / FPS, False)} ({cursor} fotogramas a 30 fps)."]
(SALIDA / "locucion.md").write_text("\n".join(lineas_md) + "\n", encoding="utf-8")
srt = []
for i, fr in enumerate(frases, 1):
    a = fr[0][1]
    b = fr[-1][2] + 0.2
    if i < len(frases):
        b = min(b, frases[i][0][1] - 0.02)
    srt += [str(i), f"{tc(a)} --> {tc(b)}", " ".join(w for w, _, _ in fr), ""]
(SALIDA / "subtitulos.srt").write_text("\n".join(srt), encoding="utf-8")
print(f"locucion.md y subtitulos.srt en {SALIDA.relative_to(RAIZ)} · duración {cursor / FPS:.1f} s")
