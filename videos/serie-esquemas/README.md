# Serie de videos · Terapia de Esquemas (Clínica Minerva)

Animaciones verticales (1080×1920) para Reels, hechas con código (Remotion) y voz de ElevenLabs.

## Contenido

- `tres_hermanos_v8.mp4`: video 1, versión final (voz de Camila).
- `remotion/`: proyecto de animación.
  - `src/Person.tsx`: personaje ilustrado (poses, expresiones, herida, coraza, espinas, aura).
  - `src/Heridas6.tsx`: video 1 «Tres hermanos» (versión final).
  - `src/*_words.json`: tiempos por palabra de la voz (transcripción de ElevenLabs).
  - `public/`: voces, logo y tipografía Montserrat.
- `audio/`: scripts que generan la música de fondo y los efectos (`synth3.py` es el del video 1 final).
- `voces/`: voces de Camila para los videos 1 a 4 y sus transcripciones con tiempos.

## Voz

ElevenLabs, voz **Camila** (`spPXlKT5a4JMfbhPRAzA`), modelo `eleven_v4`,
stability 0.8, similarity 0.75, style 0, speed 1.03, sin etiquetas de emoción.

## Cómo renderizar

```bash
cd remotion
npm install
npx remotion render src/index.ts Heridas6 out/video.mp4
```

Después se mezcla la música y los efectos, se normaliza a −14 LUFS y se exporta para Reels
con `kajisho5/ffmpeg-skill` (`audio.py`, `loudness.py`, `export.py --preset reels`).

## La caja (subyugación)
- Video: `la_caja_v5.mp4` · Portada: `la_caja_portada.png`
- Voz: `voces/05-caja_camila.mp3` · Música y efectos: `audio/synth_caja.py`
- Composiciones de Remotion: `LaCaja` y `CajaPortada` (`remotion/src/serie/LaCaja.tsx`)

## La casa fría (privación emocional)
- Video: `la_casa_fria_v1.mp4` · Portada: `la_casa_fria_portada.png`
- Voz: `voces/06-casa_camila.mp3` · Música y efectos: `audio/synth_casa.py`
- Composiciones de Remotion: `CasaFria` y `CasaPortada` (`remotion/src/serie/CasaFria.tsx`)

## La ventana (abandono)
- Video: `la_ventana_v1.mp4` · Portada: `la_ventana_portada.png`
- Voz: `voces/07-ventana_camila.mp3` · Música y efectos: `audio/synth_ventana.py`
- Composiciones de Remotion: `LaVentana` y `VentanaPortada` (`remotion/src/serie/LaVentana.tsx`)

## La jarra (autosacrificio)
- Video: `la_jarra_v2.mp4` · Portada: `la_jarra_portada.png`
- Voz: `voces/08b-jarra_camila.mp3` · Música y efectos: `audio/synth_jarra.py`
- Composiciones de Remotion: `LaJarra` y `JarraPortada` (`remotion/src/serie/LaJarra.tsx`)

## La grieta (defectuosidad / vergüenza)
- Video: `la_grieta_v6.mp4` · Portada: `la_grieta_portada.png`
- Voz: `voces/09b-grieta_camila.mp3` (en el video lleva 1 s de pausa extra: `remotion/public/ep09c_grieta.mp3`) · Música y efectos: `audio/synth_grieta.py`
- Composiciones de Remotion: `LaGrieta` y `GrietaPortada` (`remotion/src/serie/LaGrieta.tsx`)
