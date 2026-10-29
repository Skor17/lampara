# Lámpara 📖

> **Lámpara a mis pies es tu palabra** (Salmo 119:105)

App móvil en **español**: feed vertical tipo TikTok/Reels dedicado a la lectura
bíblica versículo a versículo, con herramientas de estudio, descubrimiento,
biblioteca personal y tarjetas para compartir. **100 % offline** (modo avión).

Documento de referencia: [`ARCHITECTURE.md`](./ARCHITECTURE.md) (no modificar).

---

## Stack

React Native + **Expo (managed)** + **TypeScript** + **Expo Router** +
**Zustand** + **AsyncStorage** + `react-native-pager-view` +
`react-native-view-shot` + `expo-sharing` + `@expo/vector-icons` +
`expo-font` (Cormorant Garamond).

## Estructura

```
app/                  # SOLO rutas Expo Router (archivos finos)
  _layout.tsx         # fuentes, tema, Stack
  (tabs)/             # 4 pestañas: Leer / Descubrir / Biblioteca / Ajustes
src/
  components/ui/      # átomos: Texto, BotonIcono, ChipReferencia, HojaInferior, Cargando
  features/
    feed/             # F1: pager vertical, guardado de posición, modo verso/párrafo
    estudio/          # F2: StudySheet (4 secciones) + WordCard
    descubrir/        # F3: pager de tarjetas + «Descubrir más»
    biblioteca/       # F4a: favoritos / notas / marcadores (SavedItem unificada)
    composer/         # F4b: tarjeta PNG 900×1200 + compartir
    ajustes/          # F5: tamaño de texto, versiones, tema, modo de lectura
  data/               # JSON embebidos + LocalRepository (BibleRepository)
  domain/             # tipos puros + constantes (66 libros, versiones, claves)
  stores/             # Zustand: lectura, biblioteca, ajustes, versiones, feed
  hooks/              # useTema, useTipografia
  lib/                # claves canónicas, formato de referencias, ids
  theme/              # tokens (Pergamino/Nocturna), tipografía, springs
assets/
  fondos/             # pergamino.jpg · nocturna.jpg · oro.jpg (900×1200)
  fonts/              # Cormorant Garamond (3 TTF, OFL) → ver assets/fonts/LEEME.txt
```

## Cómo ejecutar

```bash
npm install        # una vez (este workspace se generó sin red: instalar localmente)
npx expo start     # y escanear el QR con Expo Go (o `npx expo start --android/--ios`)
```

Tipos: `npx tsc --noEmit`.

> ⚠️ **Fuentes**: coloca los 3 TTF de Cormorant Garamond en `assets/fonts/`
> (instrucciones en `assets/fonts/LEEME.txt`). Si no están, la app cae a la
> serif del sistema y sigue funcionando (fallback H10).

## Dataset embebido (RVR1960, dominio público)

| Archivo | Contenido |
|---|---|
| `src/data/bible-sample.json` | 5 capítulos: Génesis 1:1–10 · Salmo 23 · Proverbios 3:1–8 · Juan 1:1–14 · Juan 3:16–21 (41 versículos, con párrafos y ref. cruzadas) |
| `src/data/study-sample.json` | 5 estudios completos en hebreo/griego (Gen 1:1 · Sal 23:1 · Prov 3:5 · Jn 1:1 · Jn 3:16) con IPA y números Strong |
| `src/data/discovery-sample.json` | 12 tarjetas de Descubrir (2 versículo, 4 contexto, 3 cultura, 3 dato curioso) |

**Versiones**: RVR1960 embebida y activa. **NVT/NVI** aparecen deshabilitadas
con «No disponible — requiere licencia» (Vida / NAVPRESS-Bíblica, decisión D8/H1).

## Licencias

- **RVR1960**: dominio público.
- **Cormorant Garamond**: SIL Open Font License (OFL) — Google Fonts.
- **NVT/NVI**: NO empaquetadas (derechos de autor). Solo con licencia del
  editor, mediante el pipeline de descargas de la sección E.5 del documento de
  arquitectura.
- Fondos del composer: generados localmente (`scripts/generar_fondos.py`).

## Notas de implementación

- El proyecto se escribió **manualmente** (sin `create-expo-app`) porque el
  entorno no tenía Node ni red. `package.json` usa **Expo SDK 53**
  (RN 0.79 / React 19). Tras `npm install`, `npx tsc --noEmit` debe quedar limpio.
- La app funciona **100 % en modo avión**: cero llamadas de red; todo el
  contenido vive en el bundle (JSON) y la persistencia en AsyncStorage.
# lampara
