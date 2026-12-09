# Misvideos

Videos generados con [Remotion](https://www.remotion.dev/).

| Composición | Formato | Archivo |
|---|---|---|
| `AuraVideo` | 1080×1920 · 30 fps · 15 s | `src/AuraVideo.tsx` |
| `CuerpoExtremo` | 1920×1080 · 30 fps · ~2:45 (según la narración) | `src/cuerpo/` |
| `Stallone` | 1920×1080 · 30 fps · ~3:20 (según la narración) | `src/stallone/` |
| `Downey` | 1920×1080 · 30 fps · ~3:00 (según la narración) | `src/downey/` |
| `Godzilla` | 1920×1080 · 30 fps · ~3:30 (según la narración) | `src/godzilla/` |
| `Kaiju` | 1920×1080 · 30 fps · ~4:00 (según la narración) | `src/kaiju/` |

## ¿Cuánto aguanta tu cuerpo? (`CuerpoExtremo`)

- Guion completo: [`guion-cuerpo-extremo.md`](guion-cuerpo-extremo.md)
- Texto narrado por escena: `src/cuerpo/guion.json` (fuente única para la voz y los subtítulos)
- Personaje reutilizable "el humano": `src/cuerpo/Humano.tsx` (expresiones `normal`, `sorprendido`, `cansado`, `frio`, `feliz`)
- Escenas: `src/cuerpo/Escena1.tsx` … `Escena6.tsx`

### Narración con edge-tts

`scripts/generar-voz.py` usa [edge-tts](https://github.com/rany2/edge-tts) (gratis) con la voz
**es-MX-JorgeNeural** y genera en `public/audio/`:

- `voz-s1.mp3` … `voz-s6.mp3`: un audio por escena
- `voz.json`: la duración exacta de cada audio y el tiempo de cada palabra

Remotion lee `voz.json` (`calculateMetadata`) y:

1. ajusta la duración de cada escena al largo de su audio (0.5 s de entrada + audio + 0.6 s de salida; la última suma 5 s de pantalla final),
2. reproduce cada audio con `<Audio />` dentro de su escena,
3. sincroniza las animaciones con las palabras ("al decir *límites*…") y los subtítulos.

Para cambiar la voz o la velocidad, edita `voz`/`velocidad` en `src/cuerpo/guion.json`
(por ejemplo `es-MX-DaliaNeural`, `+8%`) o usa las variables `VOZ` y `VOZ_VELOCIDAD`.

La música ambiental y los efectos (`whoosh`, `tic`) se sintetizan con
`scripts/generar-musica.py`, así que no tienen derechos de autor.

## 106 dólares y un sueño (`Stallone`)

- Guion: [`guion-stallone-rocky.md`](guion-stallone-rocky.md) · texto narrado en `src/stallone/guion.json`
- Estilo **Opción A**: 2D cinematográfico con parallax (ciudades por capas, lluvia, vapor, neón, grano de película y viñeteado)
- Personajes ilustrados originales y reutilizables en `src/stallone/Personajes.tsx`: **Sly** (decidido, cansado, triste, eufórico; de frente, de espaldas y de perfil), **Sasha**, **Butkus** y siluetas. No imitan el parecido de personas reales.
- Sin fotos, fotogramas, póster ni estatuilla oficial: los premios son copas doradas genéricas.
- Voz: **es-ES-AlvaroNeural** (castellano, masculina) a -6 % de velocidad y -6 Hz de tono, generada en `public/audio/stallone/`.
- Música original compuesta en MIDI e interpretada con instrumentos reales (FluidSynth + FluidR3_GM, licencia MIT) en `scripts/generar-musica-stallone.py`: piano melancólico (escenas 1–4) → cuerdas que crecen (5–6) → **fanfarria de trompetas estilo años 70** en la escalinata → orquesta épica (7) → piano (8). La fanfarria es una melodía propia: comparte el estilo, no las notas, del tema de la película. Voz y música van en pistas separadas.
- Efectos (lluvia, portazos, neón, clic, público) y grano de película: `scripts/generar-audio-stallone.py`.

## Recluso P50522 (`Downey`)

- Guion: [`guion-downey-jr.md`](guion-downey-jr.md) · texto narrado en `src/downey/guion.json`
- Reglas de calidad del guion aplicadas en el código:
  - **Nada flota:** cada escena define su `SUELO` y los personajes y objetos se colocan con `topDePie`, `topSentado` o `topSobre`, con sombra de contacto.
  - **Nada traspasa:** orden de capas fijo; las manos se colocan con cinemática inversa (`resolverBrazo`) en el punto exacto que tocan.
  - **Movimiento creíble:** los pasos avanzan a la velocidad del pie (`AVANCE_POR_RADIAN`) y las caídas usan gravedad con un único rebote.
  - **Imagen nítida:** vectores, sin grano y con viñeteado mínimo; exportación con H.264, CRF 17, preset `slow` y `yuv420p`.
- Personajes originales (Robert en tres edades) y siluetas para los secundarios reales. Armadura genérica gris y máscara lisa genérica, sin logotipos.
- Voz `es-ES-AlvaroNeural` normalizada a −16 LUFS.
- Música original por bloques (`scripts/generar-audio-downey.py`): misterio → tensión → silencio + esperanza → épica → oscuro. Fundidos cruzados de 1 s en los cortes y bajada de −12 dB bajo la voz.
- Fotogramas de control por escena en `control/downey/`. GitHub Actions también exporta la voz, la música y los efectos en pistas separadas (artifact `downey-recluso-p50522-pistas`).

## ¿Sobrevivirías a GODZILLA? (`Godzilla`)

- Guion y dirección: [`guiones/godzilla-guion-largo.txt`](guiones/godzilla-guion-largo.txt) · locución por tramos en `src/godzilla/guion.json`
- Cinco rondas con tres opciones; respuestas **2, 3, 1, 2, 3**. Cada ronda: peligro → destinos y pistas → cuenta de **5 s exactos** (sin narración, un pulso por segundo, la acción sigue en cámara lenta) → consecuencias → explicación → enlace.
- Línea de tiempo maestra en `src/godzilla/tiempo.ts`: cada tramo dura `max(min, voz)`, así que la duración final sale del audio real.
- Model sheets reutilizados en todos los planos: `Godzilla.tsx` (interpretación 2D del diseño de 2019; cinemática inversa en piernas, cola por segmentos desde la pelvis, brillo azul que recorre las placas de la cola al cuello) y `Avatares.tsx` (1 turquesa, 2 mostaza, 3 violeta; marcha sin patinar). Vista previa: composición `GodzillaModelSheet`.
- Las alternativas descartadas se disuelven en píxeles de simulación **antes** del impacto; la destrucción no se revierte; partículas y escombros con semilla fija.
- Música y efectos originales sintetizados: `npm run audio:godzilla` (`scripts/generar-audio-godzilla.py`).
- GitHub Actions genera la voz (`es-MX-JorgeNeural`), renderiza, normaliza el MP4 a −14 LUFS / −1 dBTP, comprueba resolución, duración y audio, y publica `sobrevivirias-a-godzilla-entregables` (MP4, `subtitulos.srt`, `locucion.md`, `comprobacion.txt`) y las pistas separadas.

## ¿Sobrevivirías al KAIJU? (`Kaiju`, versión 2)

- Kaiju de **diseño original** (`src/kaiju/Kaiju.tsx`, vista previa `KaijuModelSheet`): bípedo encorvado, piernas digitígradas con rodilla y corvejón, garras que se clavan en el asfalto, cabeza en cuña con dos cuernos, lomo de escudos con fisuras de magma que se encienden de la cola a la cabeza y ataque en ola de calor anaranjada. Rugido propio (gruñido grave + capa metálica).
- Gancho de 8 s (pie que cae hacia la cámara) y contador **ACIERTOS 0/5**. Cinco rondas de **cinco opciones** con dificultad creciente; respuestas **4, 3, 3, 5, 4**. Giro en la ronda 3 (sigue el ruido), sembrado en la 2 (helicóptero) y resuelto en la 5.
- Estructura común en `src/kaiju/Ronda.tsx`: la cuenta de 5 s calla la música (solo tic-tac); la revelación repite la misma escena en cámara lenta con la cámara sobre cada opción equivocada y termina con **✓ SOBREVIVES**.
- Una paleta por ronda (`estilo.ts`): atardecer, emergencia roja, noche con neones, tormenta, amanecer en el puerto. Agua de la ronda 5: la superficie es una capa delante de lo sumergido, con espuma y estela.
- Música y efectos originales: `npm run audio:kaiju`. Mezcla: voz −16 LUFS, música −12 dB bajo la voz; el MP4 final queda a −16 LUFS con pico real ≤ −1 dBTP.
- GitHub Actions: con `[solo:Kaiju]` en el mensaje del commit solo se renderiza este video; con `[entrega]` el MP4, los subtítulos, la locución, la comprobación y las pistas separadas (`pistas/voz.m4a`, `musica.m4a`, `efectos.m4a`) se guardan en `entregas/kaiju/`.

## Comandos

```bash
npm install
pip install edge-tts mutagen
npm run voz            # genera la narración (requiere internet)
npm run dev            # Remotion Studio
npm run render         # out/video.mp4 (AuraVideo)
npm run render:cuerpo  # out/cuerpo-extremo.mp4
npm run voz:stallone   # narración en castellano
npm run render:stallone # out/stallone-106-dolares.mp4
```

Sin `voz.json`, el video se puede previsualizar igual: los tiempos se estiman a ~150 palabras por minuto.

## GitHub Actions

`.github/workflows/render.yml` corre en cada push (o manualmente desde
**Actions → Render video → Run workflow**), renderiza las composiciones en paralelo y
sube los artifacts `video` (AuraVideo), `cuerpo-extremo` y `stallone-106-dolares` (con la narración incluida).
