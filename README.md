# Video de entrada — boda de Liseth y Jhon

Video que se proyecta en el salón y termina justo cuando entran los novios.
Concepto: **"Vuelo LJ-2026 con destino Felices para Siempre"**.

- **Boda:** 8 de diciembre de 2026.
- **Entrega final:** 6 de diciembre. El 7 queda de margen para probar en el proyector.
- **Formato:** 1920x1080, 30 fps, unos 4:10 de duración.

Este archivo es el contexto completo del proyecto. La memoria de Claude del PC original no viaja con el repo, así que todo lo que hay que saber está aquí.

## Estado actual (4 dic 2026)

- El texto del guion (v2) está **aprobado**.
- El estilo del tablero de embarque (`video/src/Tablero.tsx`) está **aprobado**.
- Voces elegidas y música de fondo ya bajada un 30 % a pedido del usuario.
- Último render: `vuelo-LJ2026-v2.mp4` (4:11), **pendiente de revisión del usuario**. Los renders no están en el repo (pesan 149 MB); hay que volver a renderizar o copiarlos aparte.
- Siguiente paso: aplicar las correcciones que dé el usuario en `timeline.ts` / `Vuelo.tsx` y renderizar de nuevo.

## Stack

| Qué | Con qué | Versión usada |
|---|---|---|
| Composición y render del video | [Remotion](https://www.remotion.dev) 4 + React 19 + TypeScript | Node 22.13 |
| Voces del narrador | `edge-tts` (voces neuronales de Microsoft, gratis, sin API key) | Python 3.13, edge-tts 7.4 |
| Duraciones y utilidades de medios | `ffmpeg` / `ffprobe` en el PATH | ffmpeg 9.1 |

No hay claves ni servicios de pago. `edge-tts` necesita internet para generar las voces.

**Skills de Claude:** no se usó ninguna. Todo se hizo con Remotion directamente. Las skills instaladas en el PC original (three.js, GSAP, etc.) son globales de ese equipo, no están en el repo y no hacen falta.

## Puesta en marcha en un PC nuevo

```bash
cd video
npm install
pip install edge-tts        # solo si se van a regenerar voces
```

Instalar también `ffmpeg` y dejarlo en el PATH (`winget install Gyan.FFmpeg`).

Las voces ya generadas (`video/public/voz/*.mp3`) y `video/src/duraciones.json` están en el repo, así que se puede renderizar sin Python.

## Comandos

Todos desde `video/`:

```bash
# Vista previa interactiva
npx remotion studio src/index.ts

# Render completo
npx remotion render src/index.ts Vuelo out/vuelo-LJ2026-v3.mp4

# Un fotograma suelto para revisar un momento (rápido)
npx remotion still src/index.ts Vuelo out/f.png --frame=330

# Regenerar todas las voces, o solo algunas líneas
python voces.py
python voces.py a03 c06
```

Hay dos composiciones: `Vuelo` (el video completo) y `Tablero` (solo el tablero, para pruebas).

## Estructura

```
WhatsApp *.jpeg / *.mp4     Originales que mandó la pareja (38 fotos, 13 videos)
video/
  guion.json                Líneas del narrador: id, escena, voz (A o C), texto
  voces.py                  guion.json -> public/voz/<id>.mp3 + src/duraciones.json
  src/
    timeline.ts             Montaje: segmentos, qué fotos van con cada línea, pausas
    Vuelo.tsx               Composición principal (tarjetas, HUD, subtítulos, audio)
    Tablero.tsx             Tablero de embarque tipo split-flap
    Root.tsx, index.ts      Registro de composiciones
    duraciones.json         Generado por voces.py. No editar a mano
    media.json              Ancho, alto y duración de cada foto/clip (de ffprobe)
  public/
    media/                  F01..F38.jpeg y V01..V13.mp4 (copias renombradas de los originales)
    voz/                    Un mp3 por línea del guion
    stock/                  Fondos de video y música
  out/                      Renders (los .mp4 están ignorados) y muestras de voz
```

## Cómo se hacen los cambios habituales

**Cambiar el texto de una línea.** Editar `texto` en `guion.json` y correr `python voces.py <id>`. Eso regenera el mp3 y actualiza `duraciones.json`; el montaje se reacomoda solo porque los tiempos se calculan a partir de las duraciones.

**Cambiar qué fotos salen y cuándo.** Editar `DEFS` en `timeline.ts`. Cada entrada es un segmento:
- `lineas`: ids del guion que suenan, una tras otra.
- `pantallas`: grupos de fotos o clips que se muestran juntos (1 o 2 por pantalla). El tiempo del segmento se reparte por igual entre las pantallas.
- `pre` / `post`: segundos de silencio antes y después de la voz. `seg`: duración fija para segmentos sin voz.
- `fondo`: `nubes`, `atardecer`, `aterrizaje` o `ninguno`. `etapa`: índice en `ETAPAS` (mueve el avioncito del HUD). `titulo`: rótulo opcional.
- El campo `media` de `guion.json` es solo una nota de la primera versión; lo que manda es `pantallas` en `timeline.ts`.

**Recortar o ralentizar un clip.** Mapa `CLIP` en `Vuelo.tsx` (`ini` = segundo de inicio, `vel` = velocidad).

**Volumen de la música.** Función `volCanon` en `Vuelo.tsx`: 0.29 mientras hay voz, 0.66 en las pausas.

**Pronunciación.** Mapa `PRONUNCIA` en `voces.py` (Buster se dice "Báster", Jhon se dice "Yon"). Solo afecta la voz; los subtítulos conservan la ortografía real.

**Agregar una foto o clip nuevo.** Copiarlo a `public/media/` con el siguiente número (`F39.jpeg`, `V14.mp4`) y añadir su entrada en `src/media.json` con `w`, `h`, `v` (true si es video) y `d` (duración en segundos), sacados con `ffprobe`.

## Decisiones del usuario (respetarlas)

- **Tono:** matrimonial y emotivo, con toques pequeños de humor y el toque de vuelo. El primer guion fue rechazado por demasiado cómico. No es un video humorístico.
- **No debe ser un desfile de fotos**: por eso hay tablero, HUD de vuelo, rótulos y narración.
- **Nombre:** se escribe **Liseth** (ortografía confirmada), no Lizeth.
- **Papás fallecidos:** sin narración sobre ellos. Como el usuario no tiene fotos de ellos, el homenaje es un momento de cielo con la frase "Y a quienes hoy nos acompañan desde lo más alto", sin voz.
- **Cierre:** "démosles la bienvenida a los novios".
- **Música:** la Marcha nupcial entra **solo al final**, cuando se dicen los nombres. El resto va con el Canon en Re de fondo.
- **Voces:** `es-MX-DaliaNeural` (sobrecargo, voz "A") y `en-US-BrianMultilingualNeural` (capitán, voz "C"), elegidas tras comparar las muestras de `out/muestras-voz/`. Las voces es-CO se descartaron por sonar muy sintéticas.
- **Buster**, el husky de la pareja, es el "jefe de cabina".

## Datos de la pareja

- Se conocieron trabajando en la Secretaría de Educación. Ambos son licenciados.
- Novios desde el 30 de julio de 2022. Viven juntos desde marzo de 2025.
- Los papás de ambos fallecieron con un año de diferencia.
- Ambos son hijos menores, tienen tres sobrinos, son cercanos a su mamá y aman los perros.
- Uno es distraído y el otro atento; uno cocina y el otro come. No dijeron quién es quién, así que el guion no lo atribuye.

## Material y límites

- Solo hay 38 fotos y 13 videos, todos de WhatsApp y de baja resolución. Por eso van dentro de marcos tipo tarjeta y no a pantalla completa.
- `public/stock/`:
  - `nubes.mp4`, `atardecer.mp4`: "Up in the Clouds - May 2019", Wikimedia Commons, CC BY-SA 4.0.
  - `aterrizaje.mp4`: "Bumpy landing at Gatwick", Wikimedia Commons, CC BY 2.0.
  - `canon.mp3`: Canon en Re, Kevin MacLeod, CC BY 3.0.
  - `marcha.mp3`: Marcha nupcial de Mendelssohn, grabación antigua en dominio público.
