# LÁMPARA — Arquitectura técnica (prototipo)

> **Producto**: app móvil en español. Feed vertical tipo TikTok/Reels dedicado a la lectura bíblica, versículo a versículo, con herramientas de estudio, descubrimiento, personalización y compartir.
> **Stack (decidido, inamovible)**: React Native + Expo (managed workflow) + TypeScript + Expo Router + Zustand + AsyncStorage + `react-native-pager-view` + `react-native-view-shot` + `expo-sharing` + `@expo/vector-icons`.
> **Documento**: especificación única de arquitectura. No contiene código de implementación; sí contiene interfaces, estructura de archivos y comandos reales para que un desarrollador implemente sin tomar decisiones adicionales.

---

## 0. Decisiones clave (resumen ejecutivo)

| # | Decisión | Elección | Justificación |
|---|----------|----------|---------------|
| D1 | Navegación | **Expo Router** (no React Navigation a secas) | First-class en managed Expo: rutas por archivos, tabs tipadas sin boilerplate, deep linking incluido. Expo Router ya usa React Navigation bajo el capó, así que no se pierde control si hiciera falta. |
| D2 | Organización | **Feature-first en `src/`** | Cada feature (feed, estudio, descubrir, biblioteca, composer, ajustes) es autocontenida: `screens/ + components/ + hooks/`. `app/` solo contiene rutas finas que delegan a la feature. `domain/` guarda tipos puros compartidos. |
| D3 | Modelo de elementos guardados | **`SavedItem` unificada (discriminada)** | Un solo tipo (`favorito` / `marcador` / `nota`) en un único store (`useLibraryStore`). La Biblioteca se renderiza desde una sola colección; evita 3 stores paralelos. |
| D4 | Identidad de versículo | **Doble clave**: canónica `libroId_capitulo_versiculo` (independiente de versión) para favoritos, referencias y estudios; `versionId:libroId_cap_v` para `Verse.id` | Los favoritos, notas y referencias cruzadas sobreviven al cambio de versión bíblica. |
| D5 | Contenido | **Dataset JSON embebido** con `schemaVersion: 1` | 100% offline, sin APIs ni API keys. `BibleRepository` es el punto de extensión para descargas reales. |
| D6 | Nombre de la app | **Lámpara** | En español; evoca «Lámpara a mis pies es tu palabra» (Salmo 119:105). Prefix de storage: `@lampara:`. |
| D7 | Tipografía | **Cormorant Garamond** (versículos) + sans-serif de sistema (UI) | Serif elegante muy legible a 16–28 pt. Se empaquetan 3 TTFs (Regular 400, SemiBold 600, Italic 500i) vía `expo-font`. |
| D8 | Versiones NVT/NVI | **No empaquetadas** (`disponibleEnApp: false` en prototipo) | No son de dominio público (licencia de Vida / NAVPRESS-Bíblica). Pipeline de descarga con checksum ya definido para cuando exista licencia; el prototipo usa RVR1960 (dominio público). |
| D9 | Idiomas | UI 100% español; identificadores de código en inglés estándar; comentarios en español | Regla del enunciado, resuelta de forma concreta. |

---

## A. Estructura de carpetas

```
proyect_testing/                    # raíz del workspace (proyecto Expo)
├── app/                            # SOLO rutas Expo Router (archivos finos, sin lógica)
│   ├── _layout.tsx                 # RootLayout: fuentes, tema, Stack base
│   └── (tabs)/
│       ├── _layout.tsx             # TabsLayout: navegación inferior (4 pestañas)
│       ├── index.tsx               # ruta "/"          → FeedScreen
│       ├── descubrir.tsx           # ruta "/descubrir" → DiscoverScreen
│       ├── biblioteca.tsx          # ruta "/biblioteca"→ LibraryScreen
│       └── ajustes.tsx             # ruta "/ajustes"   → SettingsScreen
├── src/
│   ├── components/
│   │   └── ui/                     # átomos reutilizables (sin conocimiento de negocio)
│   │       ├── Texto.tsx           # wrapper tipográfico (familia, escala, tema)
│   │       ├── BotonIcono.tsx      # botón circular 44 pt (rail estilo TikTok)
│   │       ├── ChipReferencia.tsx  # chip "JUAN 3:16 · RVR1960"
│   │       ├── HojaInferior.tsx    # bottom sheet (Modal nativo + Animated spring)
│   │       └── Cargando.tsx        # spinner + texto
│   ├── features/
│   │   ├── feed/
│   │   │   ├── screens/FeedScreen.tsx
│   │   │   ├── components/
│   │   │   │   ├── BibleFeedPager.tsx
│   │   │   │   ├── VerseCard.tsx
│   │   │   │   ├── ParrafoCard.tsx
│   │   │   │   └── ActionRail.tsx
│   │   │   └── hooks/useFeed.ts
│   │   ├── estudio/
│   │   │   ├── components/
│   │   │   │   ├── StudySheet.tsx
│   │   │   │   ├── EstudioProfundoView.tsx
│   │   │   │   ├── IdiomaOriginalView.tsx
│   │   │   │   ├── WordCard.tsx
│   │   │   │   ├── ExplicacionSencillaView.tsx
│   │   │   │   └── RelacionadosView.tsx
│   │   │   └── hooks/useStudyData.ts
│   │   ├── descubrir/
│   │   │   ├── screens/DiscoverScreen.tsx
│   │   │   ├── components/
│   │   │   │   ├── DiscoveryPager.tsx
│   │   │   │   └── DiscoveryCardView.tsx
│   │   │   └── hooks/useDescubrir.ts
│   │   ├── biblioteca/
│   │   │   ├── screens/LibraryScreen.tsx
│   │   │   └── components/
│   │   │       ├── SavedItemRow.tsx
│   │   │       └── NotaEditor.tsx
│   │   ├── composer/
│   │   │   ├── components/
│   │   │   │   ├── CardComposer.tsx
│   │   │   │   └── PreviewCard.tsx
│   │   │   └── hooks/useCompartirImagen.ts
│   │   └── ajustes/
│   │       ├── screens/SettingsScreen.tsx
│   │       └── components/
│   │           ├── SelectorTamanoTexto.tsx
│   │           ├── SelectorVersion.tsx
│   │           └── SelectorTema.tsx
│   ├── data/
│   │   ├── bible-sample.json       # RVR1960: 5 capítulos de muestra
│   │   ├── study-sample.json       # 5 versículos con estudio completo
│   │   ├── discovery-sample.json   # 12 tarjetas de descubrimiento
│   │   └── repository/
│   │       ├── LocalRepository.ts  # implementación sobre dataset embebido
│   │       └── index.ts            # getRepository() singleton
│   ├── domain/
│   │   ├── tipos/
│   │   │   ├── biblia.ts           # Testamento, Libro, LIBROS_BIBLIA, VerseReference, Verse
│   │   │   ├── estudio.ts          # PalabraOriginal, EstudioIdiomaOriginal, StudyData
│   │   │   ├── feed.ts             # FeedItem (discriminada)
│   │   │   ├── descubrir.ts        # DiscoveryCard
│   │   │   ├── biblioteca.ts       # SavedItem (discriminada)
│   │   │   ├── versiones.ts        # BibleVersion
│   │   │   ├── ajustes.ts          # Preferences, UserProfile, ModoLectura
│   │   │   └── repository.ts       # interfaz BibleRepository
│   │   └── const/
│   │       ├── libros.ts           # LIBROS_BIBLIA (66 libros, español)
│   │       ├── versiones.ts        # VERSIONES_META (RVR1960, NVT, NVI)
│   │       └── claves.ts           # STORAGE_KEYS, APP_INFO
│   ├── stores/
│   │   ├── useReadingStore.ts
│   │   ├── useLibraryStore.ts
│   │   ├── useSettingsStore.ts
│   │   ├── useVersionsStore.ts
│   │   └── useFeedStore.ts         # NO persistido (cola del feed)
│   ├── hooks/
│   │   ├── useTema.ts              # resuelve paleta según temaOscuro
│   │   └── useTipografia.ts        # resuelve escalas según tamanoTexto
│   ├── lib/
│   │   ├── claves.ts               # claveDeVersiculo(ref), parsearClave(clave)
│   │   ├── formateo.ts             # formatearReferencia(ref) → "Juan 3:16"
│   │   └── ids.ts                  # crearId(prefixo) → "nota_1730000000000"
│   └── theme/
│       ├── tokens.ts               # paletas, espaciado, radios, sombras
│       ├── tipografia.ts           # fuentes + función escalas(tamanoBase)
│       └── animaciones.ts          # springs + duraciones
├── assets/
│   ├── fonts/
│   │   ├── CormorantGaramond-Regular.ttf
│   │   ├── CormorantGaramond-SemiBold.ttf
│   │   └── CormorantGaramond-Italic.ttf
│   └── fondos/
│       ├── pergamino.jpg           # fondo composer (900×1200 o superior)
│       ├── nocturna.jpg
│       └── oro.jpg
├── app.json
├── package.json
├── tsconfig.json
└── README.md
```

**Justificación de la organización**

1. **`app/` es solo enrutado.** Cada archivo de `app/` tiene ≤ 15 líneas: importa la pantalla de su feature y la exporta. Esto evita que la lógica viva en rutas (testable y portable).
2. **Feature-first sobre layer-first.** El 80% del trabajo es iterar en una feature a la vez; feature-first agrupa cohesivamente lo que cambia juntos (componentes + hooks + pantalla) y elimina la tentación de "components compartidos" prematuros. Solo sube a `src/components/ui/` lo que usan ≥ 2 features.
3. **`domain/` puro.** Tipos y constantes sin imports de React ni de stores. Cualquier feature, el repository y los stores lo importan; nada de `domain/` importa de `src/` (salvo la const de libros que usa sus propios tipos).
4. **`data/` aislado.** Los JSON y su única implementación. Sustituir por descargas reales solo toca esta carpeta (ver sección E).

**Pestañas (4)**: `Leer` (feed, `/`), `Descubrir` (`/descubrir`), `Biblioteca` (`/biblioteca`), `Ajustes` (`/ajustes`).
**Decisión**: no existe pestaña "Perfil" separada: sin login en el prototipo, un perfil vacío sería ruido. `UserProfile` queda definido como tipo para el futuro, pero la pestaña 4 es Ajustes (preferencias + versiones + tema), que es donde vive la personalización real.

---

## B. Modelos de datos (TypeScript completo)

### B.1 — `src/domain/tipos/biblia.ts`

```ts
export type Testamento = 'AT' | 'NT';

/** Libro canónico. 66 libros en orden bíblico (AT 1–39, NT 40–66). */
export interface Libro {
  id: string;            // slug sin acentos: "juan", "1-samuel"
  nombre: string;        // español: "Juan"
  abreviatura: string;   // "Jn"
  testamento: Testamento;
  numCapitulos: number;
  orden: number;         // 1..66 (orden canónico)
}

/** Lista canónica completa: ver tabla B.1.1 (66 entradas). */
export const LIBROS_BIBLIA: readonly Libro[] = [ /* 66 entradas */ ];

export type LibroId = (typeof LIBROS_BIBLIA)[number]['id'];

/** Referencia canónica, INDEPENDIENTE de la versión bíblica. */
export interface VerseReference {
  libroId: LibroId;
  capitulo: number;
  versiculo?: number;                          // ausente → referencia al capítulo completo
  rangoVersiculos?: [inicial: number, final: number]; // opcional, para rangos
}

/** Versículo concreto en una versión concreta. */
export interface Verse {
  id: string;              // `${versionId}:${libroId}_${capitulo}_${versiculo}` → "rvr1960:juan_3_16"
  versionId: string;       // "rvr1960"
  libroId: LibroId;
  capitulo: number;
  versiculo: number;
  texto: string;           // 100% español
  parrafoId?: string;      // agrupa versículos contiguos en párrafos (modo párrafo)
  referenciasCruzadas: VerseReference[];
  metadatos?: {
    temas?: string[];      // etiquetas editoriales, opcionales
    palabras: number;      // conteo de palabras (layout / métricas)
  };
}
```

#### B.1.1 — Estructura canónica de los 66 libros (`src/domain/const/libros.ts`)

El `const` `LIBROS_BIBLIA` contiene exactamente estas 66 entradas (columna `id` → `id`, `Abrev.` → `abreviatura`, `Cap.` → `numCapitulos`):

| Ord. | id | Nombre | Abrev. | Cap. | Tst. | Ord. | id | Nombre | Abrev. | Cap. | Tst. |
|-----:|----|--------|-------|-----:|:----:|-----:|----|--------|-------|-----:|:----:|
| 1 | genesis | Génesis | Gn | 50 | AT | 34 | nahum | Nahúm | Nah | 3 | AT |
| 2 | exodo | Éxodo | Éx | 40 | AT | 35 | habacuc | Habacuc | Hab | 3 | AT |
| 3 | levitico | Levítico | Lv | 27 | AT | 36 | sofonia | Sofonías | Sof | 3 | AT |
| 4 | numeros | Números | Nm | 36 | AT | 37 | hageo | Hageo | Hag | 2 | AT |
| 5 | deuteronomio | Deuteronomio | Dt | 34 | AT | 38 | zacarias | Zacarías | Zac | 14 | AT |
| 6 | josue | Josué | Jos | 24 | AT | 39 | malaquias | Malaquías | Mal | 4 | AT |
| 7 | jueces | Jueces | Jue | 21 | AT | 40 | mateo | Mateo | Mt | 28 | NT |
| 8 | rut | Rut | Rut | 4 | AT | 41 | marc | Marcos | Mc | 16 | NT |
| 9 | 1-samuel | 1 Samuel | 1 S | 31 | AT | 42 | lucas | Lucas | Lc | 24 | NT |
| 10 | 2-samuel | 2 Samuel | 2 S | 24 | AT | 43 | juan | Juan | Jn | 21 | NT |
| 11 | 1-reyes | 1 Reyes | 1 R | 22 | AT | 44 | hechos | Hechos | Hch | 28 | NT |
| 12 | 2-reyes | 2 Reyes | 2 R | 25 | AT | 45 | romanos | Romanos | Ro | 16 | NT |
| 13 | 1-cronicas | 1 Crónicas | 1 Cr | 29 | AT | 46 | 1-corintios | 1 Corintios | 1 Co | 16 | NT |
| 14 | 2-cronicas | 2 Crónicas | 2 Cr | 36 | AT | 47 | 2-corintios | 2 Corintios | 2 Co | 13 | NT |
| 15 | esdras | Esdras | Ed | 10 | AT | 48 | galatas | Gálatas | Ga | 6 | NT |
| 16 | nehemias | Nehemías | Ne | 13 | AT | 49 | efesios | Efesios | Ef | 6 | NT |
| 17 | ester | Ester | Es | 10 | AT | 50 | filipenses | Filipenses | Fil | 4 | NT |
| 18 | job | Job | Job | 42 | AT | 51 | colosenses | Colosenses | Col | 4 | NT |
| 19 | salmos | Salmos | Sal | 150 | AT | 52 | 1-tesalonicenses | 1 Tesalonicenses | 1 Ts | 5 | NT |
| 20 | proverbios | Proverbios | Pr | 31 | AT | 53 | 2-tesalonicenses | 2 Tesalonicenses | 2 Ts | 3 | NT |
| 21 | eclesiates | Eclesiastés | Ec | 12 | AT | 54 | 1-timoteo | 1 Timoteo | 1 Tm | 6 | NT |
| 22 | cantares | Cantares | Ct | 8 | AT | 55 | 2-timoteo | 2 Timoteo | 2 Tm | 4 | NT |
| 23 | isaias | Isaías | Is | 66 | AT | 56 | tito | Tito | Tit | 3 | NT |
| 24 | jeremias | Jeremías | Jr | 52 | AT | 57 | filemon | Filemón | Fm | 1 | NT |
| 25 | lamentaciones | Lamentaciones | Lam | 5 | AT | 58 | hebreos | Hebreos | Heb | 13 | NT |
| 26 | ezequiel | Ezequiel | Eze | 48 | AT | 59 | santiago | Santiago | Stg | 5 | NT |
| 27 | daniel | Daniel | Dan | 12 | AT | 60 | 1-pedro | 1 Pedro | 1 P | 5 | NT |
| 28 | oseas | Oseas | Os | 14 | AT | 61 | 2-pedro | 2 Pedro | 2 P | 3 | NT |
| 29 | joel | Joel | Jl | 3 | AT | 62 | 1-juan | 1 Juan | 1 Jn | 5 | NT |
| 30 | amos | Amós | Am | 9 | AT | 63 | 2-juan | 2 Juan | 2 Jn | 1 | NT |
| 31 | abdias | Abdías | Abd | 1 | AT | 64 | 3-juan | 3 Juan | 3 Jn | 1 | NT |
| 32 | jonas | Jonás | Jon | 4 | AT | 65 | judas | Judas | Jud | 1 | NT |
| 33 | miqueas | Miqueas | Mi | 7 | AT | 66 | apocalipsis | Apocalipsis | Ap | 22 | NT |

### B.2 — `src/domain/tipos/estudio.ts`

```ts
export type LenguajeOriginal = 'hebreo' | 'griego' | 'arameo';

export interface PalabraOriginal {
  palabraOriginal: string;        // "ἀγαπάω"
  transliteracion: string;        // "agapaō"
  transliteracionIPA: string;     // "a.ɡaˈpaː.ɔː"
  definicion: string;             // léxico breve en español
  usoEnElTexto: string;           // cómo opera en ESTE versículo
  fueroStrong?: string;           // "G26" (número Strong), opcional
}

export interface EstudioIdiomaOriginal {
  lenguaje: LenguajeOriginal;
  fraseOriginal?: string;         // el versículo completo en lengua original
  transliteracionFrase?: string;  // transliteración de toda la frase
  palabras: PalabraOriginal[];    // 2–6 palabras clave, ordenadas por relevancia
}

/** Estudio de un versículo. Clave: canónica (`juan_3_16`), independiente de versión. */
export interface StudyData {
  id: string;                     // = claveDeVersiculo(referencia)
  referencia: VerseReference;
  estudioProfundo: {
    contextoHistorico: string;    // 1–2 párrafos
    significado: string;          // 1–2 párrafos
    aplicacion: string;           // 1 párrafo, aplicación práctica
  };
  idiomaOriginal: EstudioIdiomaOriginal;
  explicacionSencilla: string;    // paráfrasis moderna, 3–5 líneas
  relacionados: VerseReference[]; // referencias cruzadas editoriales (3–6)
  actualizadoEn?: string;         // ISO 8601, versionado del contenido
}
```

### B.3 — `src/domain/tipos/feed.ts`

```ts
/** Elemento de la cola del feed principal (discriminada por `tipo`). */
export type FeedItem =
  | {
      tipo: 'verso';
      id: string;                 // = verso.id
      verso: Verse;
    }
  | {
      tipo: 'parrafo';
      id: string;                 // `${versionId}:${parrafoId}`
      versionId: string;
      referencia: VerseReference; // referencia del PRIMER versículo del párrafo
      versiculos: Verse[];        // versículos contiguos agrupados por parrafoId
    };
```

> **Derivación**: en `modoLectura: 'verso'` el repository emite un `FeedItem` por versículo. En `modoLectura: 'parrafo'` agrupa por `parrafoId` (los versículos sin `parrafoId` son párrafos de un solo versículo).

### B.4 — `src/domain/tipos/descubrir.ts`

```ts
export type TipoDiscoveryCard =
  | 'verso-aleatorio'
  | 'contexto-historico'
  | 'cultura'
  | 'dato-curioso';

export interface DiscoveryCard {
  id: string;                     // "desc-cult-001"
  tipo: TipoDiscoveryCard;
  titulo: string;                 // español, ≤ 60 caracteres
  contenido: string;              // español, 40–180 palabras
  versoReferencia?: VerseReference; // opcional: enlace a un versículo real
  imagen?: string;                // nombre de asset en assets/descubrir (sin ruta), opcional
}
```

### B.5 — `src/domain/tipos/ajustes.ts` (posición de lectura incluida aquí por agrupación)

```ts
export type ModoLectura = 'verso' | 'parrafo';

/** Posición de lectura persistida. Se actualiza al cambiar de página del feed. */
export interface ReadingPosition {
  libroId: LibroId;
  capitulo: number;
  versiculo: number;              // verseIndex de la posición
  versionId: string;
  modo: ModoLectura;
  actualizadoEn: string;          // ISO 8601
}

export interface Preferences {
  tamanoTexto: number;            // 16–28 (paso 1), por defecto 20
  versionActiva: string;          // "rvr1960"
  temaOscuro: boolean;            // false → "Pergamino", true → "Nocturna"
  modoLectura: ModoLectura;       // por defecto "verso"
  animaciones: boolean;           // por defecto true (accesibilidad)
}

/** Tipo reservado para el futuro (sin login en el prototipo). No se persiste ahora. */
export interface UserProfile {
  nombre?: string;
  creadoEn: string;               // ISO 8601
}
```

### B.6 — `src/domain/tipos/biblioteca.ts`

```ts
/**
 * SavedItem unificada (decisión D3).
 * - favoritos y marcadores: UNO por versículo → id = clave canónica "juan_3_16"
 * - notas: MÚLTIPLES por versículo → id = "nota_<timestamp>"
 */
interface BaseSaved {
  referencia: VerseReference;
  agregadoEn: string;             // ISO 8601
}

export type SavedItem =
  | (BaseSaved & { id: string; tipo: 'favorito' })
  | (BaseSaved & { id: string; tipo: 'marcador'; etiqueta?: string })
  | {
      id: string;                 // "nota_1730000000000"
      tipo: 'nota';
      referencia: VerseReference;
      texto: string;              // ≤ 5000 caracteres
      creadoEn: string;           // ISO 8601
      actualizadoEn: string;      // ISO 8601
    };

export type TipoSavedItem = SavedItem['tipo'];
```

### B.7 — `src/domain/tipos/versiones.ts`

```ts
export interface BibleVersion {
  id: string;                     // "rvr1960" | "nvt" | "nvi"
  nombre: string;                 // "Reina-Valera 1960"
  abreviatura: string;            // "RVR1960"
  esPublico: boolean;             // true → dominio público, descargable sin licencia
  disponibleEnApp: boolean;       // false → prototipo no la ofrece (NVT/NVI)
  descargada: boolean;            // estado local (se persiste)
  tamanoKB?: number;
  urlDescarga?: string;
  checksumSHA256?: string;        // verificación de integridad de descargas
  notaLicencia?: string;          // texto mostrado en UI: "Requiere licencia…"
}

export type ResultDescarga =
  | { ok: true }
  | { ok: false; motivo: 'sin-rede' | 'checksum-invalido' | 'no-disponible' | 'error-generico' };
```

### B.8 — `src/domain/tipos/repository.ts` (interfaz — implementación en sección E)

```ts
import type { Verse, VerseReference, StudyData, DiscoveryCard,
             BibleVersion, Libro, FeedItem, Testamento } from './...';

export interface BibleRepository {
  /** Metadatos de versiones (RVR1960/NVT/NVI) fusionados con estado de descarga. */
  listarVersiones(): Promise<BibleVersion[]>;

  /** Estructura canónica de 66 libros. */
  getLibros(): Promise<Libro[]>;

  /** Versículos de un capítulo en una versión (≈ getChapterVerses). */
  getCapitulo(
    versionId: string,
    ref: { libroId: LibroId; capitulo: number }
  ): Promise<Verse[]>;

  /** Un versículo exacto (≈ getBook para un único nodo). */
  getVersiculo(versionId: string, ref: VerseReference): Promise<Verse>;

  /**
   * Página de la cola del feed, continuando desde `desde` (null → inicio).
   * Ya aplica el modo verso/párrafo. (≈ getRandomVerse NO es esto; ver siguiente.)
   */
  getSecuenciaFeed(
    versionId: string,
    modo: ModoLectura,
    desde: VerseReference | null,
    limite: number
  ): Promise<FeedItem[]>;

  /** Versículo aleatorio (≈ getRandomVerse). */
  getVersiculoAleatorio(
    versionId: string,
    filtro?: { testamento?: Testamento }
  ): Promise<Verse>;

  /** Estudio de un versículo; null si no hay contenido editorial (≈ getStudy). */
  getEstudio(ref: VerseReference): Promise<StudyData | null>;

  /** Tarjetas de Descubrir (≈ getDiscoveryCards); evita duplicados recientes. */
  getTarjetasDescubrir(limite: number, evitarIds?: string[]): Promise<DiscoveryCard[]>;
}
```

### B.9 — Convenciones de identificadores

| Entidad | Formato | Ejemplo |
|---|---|---|
| Clave canónica (favoritos, marcadores, estudios, notas) | `${libroId}_${capitulo}_${versiculo}` | `juan_3_16` |
| `Verse.id` | `${versionId}:${claveCanonica}` | `rvr1960:juan_3_16` |
| Párrafo feed | `${versionId}:${parrafoId}` | `rvr1960:juan-3-a` |
| Nota | `nota_${Date.now()}` | `nota_1730000000000` |
| Tarjeta Descubrir | `desc-${tipoAbrev}-${seq}` | `desc-cult-001` |
| Claves AsyncStorage | `@lampara:<nombre>` | `@lampara:lectura` |

`claveDeVersiculo(ref: VerseReference): string` (en `src/lib/claves.ts`) es la única función que construye claves canónicas; `parsearClave(clave): VerseReference` su inversa.

---

## C. Árbol de componentes

```mermaid
flowchart TD
  RL[RootLayout · app/_layout] --> TL[TabsLayout · navegación inferior]
  TL --> FE[FeedScreen]
  TL --> DE[DiscoverScreen]
  TL --> BI[LibraryScreen]
  TL --> AJ[SettingsScreen]
  FE --> BP[BibleFeedPager]
  BP --> VC[VerseCard]
  BP --> PC[ParrafoCard]
  VC --> AR[ActionRail]
  PC --> AR
  FE --> SH[StudySheet · modal]
  SH --> T1[EstudioProfundoView]
  SH --> T2[IdiomaOriginalView]
  T2 --> WC[WordCard]
  SH --> T3[ExplicacionSencillaView]
  SH --> T4[RelacionadosView]
  FE --> CC[CardComposer · modal]
  CC --> PRC[PreviewCard + ViewShot]
  DE --> DP[DiscoveryPager]
  DP --> DC[DiscoveryCardView]
  BI --> SR[SavedItemRow]
  BI --> NE[NotaEditor · modal]
  AJ --> S1[SelectorTamanoTexto]
  AJ --> S2[SelectorVersion]
  AJ --> S3[SelectorTema]
```

Nota: `HojaInferior` (ui) es la base de `StudySheet` y `NotaEditor`; `Texto`, `BotonIcono`, `ChipReferencia`, `Cargando` se usan en varias features.

### C.1 — Raíz y navegación

| Componente | Archivo | Props principales | Estado que gestiona | Hooks que usa |
|---|---|---|---|---|
| **RootLayout** | `app/_layout.tsx` | — (slot de Expo Router) | Splash visible hasta cargar fuentes | `useFonts` (expo-font), `useSettingsStore` (temaOscuro), `useTema` |
| **TabsLayout** | `app/(tabs)/_layout.tsx` | — | — (declarativo) | `useTema` (colores de la barra) | Iconos Ionicons: `book`, `compass`, `bookmarks`, `settings` |

### C.2 — Feature Feed

| Componente | Archivo | Props principales | Estado | Hooks |
|---|---|---|---|---|
| **FeedScreen** | `src/features/feed/screens/FeedScreen.tsx` | — | `estudioAbierto: VerseReference \| null`; `compartiendo: Verse \| null`; `paginaActiva` (deriva del store) | `useReadingStore` (posición, saltos), `useSettingsStore` (tamanoTexto, modoLectura, temaOscuro), `useFeed`, `useFocusEffect` (persistir posición al perder foco) |
| **BibleFeedPager** | `src/features/feed/components/BibleFeedPager.tsx` | `paginas: FeedItem[]`; `paginaInicial: number`; `onPaginaSeleccionada(i)`; `onEstudio(ref)`; `onCompartir(verso)`; `onAlternarFavorito(ref)`; `onAlternarMarcador(ref)`; `onAbrirNotas(ref)`; `tamanoTexto: number` | Ninguno (controlado por padre). Ventana de render: solo página `i-1, i, i+1` | `PagerView` (react-native-pager-view, `orientation="vertical"`, `standardStyle`), `useMemo`, `useCallback` |
| **VerseCard** | `src/features/feed/components/VerseCard.tsx` | `verso: Verse`; `enFoco: boolean`; `tamanoTexto: number`; `esFavorito`, `esMarcador: boolean`; `conteoNotas: number`; callbacks del rail | Ninguno (`React.memo`) | `Animated` (entrada: opacity 0→1 + translateY 14→0 al `enFoco`; se anula si `animaciones: false`), `useTipografia` |
| **ParrafoCard** | `src/features/feed/components/ParrafoCard.tsx` | `parrafo: Verse[]`; `versionAbrev: string`; `enFoco: boolean`; `tamanoTexto: number`; mismo rail | Ninguno (`React.memo`) | Ídem VerseCard |
| **ActionRail** | `src/features/feed/components/ActionRail.tsx` | `tema: 'pergamino' \| 'nocturna'`; `esFavorito`, `esMarcador: boolean`; `conteoNotas: number`; `onFavoritar`, `onMarcar`, `onNotas`, `onCompartir`, `onEstudio` | Escala de presion local (`Animated`, spring `presion`) | `useCallback` | Botones (arriba→abajo): corazón (favorito),bookmark (marcador), lápiz (notas, badge con conteo), compartir (abre CardComposer), libro abierto (estudio, abre StudySheet). 44 pt, espaciado 16, etiqueta 10 pt bajo el icono; activo → relleno `acento` |

**Flujo de datos del feed**: `useFeed` (hook) consume `useFeedStore` y `BibleRepository.getSecuenciaFeed`; `FeedScreen` convierte `indiceActual` en `ReadingPosition` y lo escribe en `useReadingStore` (persistido). Navegar desde Biblioteca/Estudio/Descubrir = `fijarSalt(ref)` + `router.push('/')`; `FeedScreen` al montar consume el salto, localiza el índice y fija la página inicial del pager.

### C.3 — Feature Estudio

| Componente | Archivo | Props principales | Estado | Hooks |
|---|---|---|---|---|
| **StudySheet** | `src/features/estudio/components/StudySheet.tsx` | `referencia: VerseReference \| null` (null → cerrada); `versionActiva: string`; `onCerrar()`; `onNavegarA(ref)` | `pestanaActiva: 'profundo' \| 'idioma' \| 'sencilla' \| 'relacionados'` (por defecto `'profundo'`) | `useStudyData(referencia)` (carga `StudyData \| null`, estados cargando/error), `HojaInferior` |
| **EstudioProfundoView** | `.../EstudioProfundoView.tsx` | `datos: StudyData['estudioProfundo']`; `tamanoTexto: number` | Ninguno | `useTema` | Tres bloques con subtítulo: **Contexto histórico** / **Significado** / **Aplicación** |
| **IdiomaOriginalView** | `.../IdiomaOriginalView.tsx` | `datos: EstudioIdiomaOriginal` | Ninguno | — | Muestra `fraseOriginal` + `transliteracionFrase` (si existen) y lista de `WordCard` |
| **WordCard** | `.../WordCard.tsx` | `palabra: PalabraOriginal` | Ninguno | — | Layout: palabra original (serif 24) → translit + IPA (13, secundario) → definición (14) → uso en el texto (13, itálica) |
| **ExplicacionSencillaView** | `.../ExplicacionSencillaView.tsx` | `texto: string`; `tamanoTexto: number` | Ninguno | — | |
| **RelacionadosView** | `.../RelacionadosView.tsx` | `refs: VerseReference[]`; `onPulsar(ref)` | Ninguno | — | Fila: `formatearReferencia(ref)` + chevron; al pulsar → `onNavegarA` (cierra sheet, navega el feed) |

**Fallback**: si `getEstudio` devuelve `null`, `StudySheet` muestra en cada pestaña el mensaje «Estudio en preparación. Pronto verás aquí el contenido editorial.» (nunca rompe; el resto de la app sigue funcionando).

### C.4 — Feature Descubrir

| Componente | Archivo | Props principales | Estado | Hooks |
|---|---|---|---|---|
| **DiscoverScreen** | `src/features/descubrir/screens/DiscoverScreen.tsx` | — | Ninguno (delegado al store) | `useDescubrir`, `useFeedStore` (slice `descubriendo`), `useTema` |
| **DiscoveryPager** | `.../DiscoveryPager.tsx` | `tarjetas: DiscoveryCard[]`; `onPulsarRef(ref)`; `tamanoTexto: number` | `indiceActual` local (el feed de descubrir NO afecta la posición de lectura) | `PagerView` vertical, ventana ±1 |
| **DiscoveryCardView** | `.../DiscoveryCardView.tsx` | `tarjeta: DiscoveryCard`; `enFoco: boolean` | Ninguno (`React.memo`) | `Animated` (entrada); rama por `tipo`: icono Ionicons — `verso-aleatorio`: `sparkles`, `contexto-historico`: `earth`, `cultura`: `chatbubbles`, `dato-curioso`: `bulb` |

Botón fijo inferior **«Descubrir más»** (ghost, acento): llama a `regenerarDescubrir(idsYaVistas)` → 6 tarjetas nuevas sin duplicar. Si `tarjeta.versoReferencia` existe → chip «Ver versículo →» que navega al feed en ese versículo.

### C.5 — Feature Biblioteca

| Componente | Archivo | Props principales | Estado | Hooks |
|---|---|---|---|---|
| **LibraryScreen** | `src/features/biblioteca/screens/LibraryScreen.tsx` | — | `seccion: 'favoritos' \| 'notas' \| 'marcadores'` (segmentado local, defecto `'favoritos'`) | `useLibraryStore`, `useRouter` (navegar a `/`), `useTema` |
| **SavedItemRow** | `.../SavedItemRow.tsx` | `item: SavedItem`; `onPulsar()`; `onEliminar()` | Presion (animación) | — | Muestra: referencia formateada (serif 16) + extracto (nota: 2 líneas; favorito/marcador: texto del versículo si está en el dataset, si no «—») + fecha (12, secundaria). Pulgar largo → `onEliminar` (confirmación inline) |
| **NotaEditor** | `.../NotaEditor.tsx` | `referencia: VerseReference`; `notaInicial?: SavedItem`; `onGuardar(texto)`; `onCancelar()` | `texto` local (controlado) | `HojaInferior`; `TextInput` multilinea (máx 5000), botones Cancelar / Guardar (primario) |

Ordenamiento en las 3 secciones: `agregadoEn` / `actualizadoEn` descendente.

### C.6 — Feature Composer (tarjetas para compartir)

| Componente | Archivo | Props principales | Estado | Hooks |
|---|---|---|---|---|
| **CardComposer** | `src/features/composer/components/CardComposer.tsx` | `verso: Verse \| null` (null → cerrado); `onCerrar()` | `fondo: 'pergamino' \| 'nocturna' \| 'oro'` (defecto `'pergamino'`); `generando: boolean`; `error?: string` | `useCompartirImagen` (ref del ViewShot + `expo-sharing`), `useSettingsStore` (abreviatura de versión para el pie de la tarjeta), `HojaInferior` (variante pantalla completa) |
| **PreviewCard** | `.../PreviewCard.tsx` | `verso: Verse`; `fondo: FondoCompartir`; `versionAbrev: string`; `refCapture: RefObject<ViewShotComponent>` | Ninguno | `forwardRef` — es el componente que captura `view-shot` |

Flujo: pulsar **Compartir** → `generando: true` → `refCapture.current.capture()` con `{ width: 900, height: 1200, format: 'png', quality: 1 }` → `Sharing.shareAsync(uri, { mimeType: 'image/png', dialogs: 'AndroidIntent' })` → `generando: false`. `try/catch`: en error, `error: 'No se pudo generar la imagen. Inténtalo de nuevo.'` visible bajo el botón.

### C.7 — Feature Ajustes

| Componente | Archivo | Props principales | Estado | Hooks |
|---|---|---|---|---|
| **SettingsScreen** | `src/features/ajustes/screens/SettingsScreen.tsx` | — | Ninguno | `useSettingsStore`, `useVersionsStore`, `useTema` |
| **SelectorTamanoTexto** | `.../SelectorTamanoTexto.tsx` | `valor: number`; `onCambio(n: number)` | Ninguno | — | Botones **A− / A+** (paso 1, rango 16–28, con clamp) + vista previa en vivo del versículo de muestra «Lámpara a mis pies es tu palabra» a `valor` pt. *Decisión*: botones en vez de slider para no añadir `@react-native-community/slider` (menos dependencias, menos riesgo en managed). |
| **SelectorVersion** | `.../SelectorVersion.tsx` | `versiones: BibleVersion[]`; `versionActiva: string`; `onSeleccionar(id)` | Ninguno | — | Lista de 3 versiones: RVR1960 activa; NVT/NVI con etiqueta «No disponible — requiere licencia» (disabled). Si `descargada === false` y `esPublico` → botón «Descargar» (pipeline de la sección E). |
| **SelectorTema** | `.../SelectorTema.tsx` | `oscuro: boolean`; `onCambio(o: boolean)` | Ninguno | — | Interruptor «Tema noctuno» (Pergamino ↔ Nocturna). |

### C.8 — Componentes UI (átomos)

| Componente | Archivo | Props principales | Estado | Hooks |
|---|---|---|---|---|
| **Texto** | `src/components/ui/Texto.tsx` | `tamano?: number`; `fuente?: 'ui' \| 'serif' \| 'serifBold' \| 'serifItalic'`; `peso?: 'normal' \| 'medium' \| 'semibold'`; `color?: string`; `lineHeight?: number`; `letterSpacing?: number`; `estilo?: ViewStyle`; children | Ninguno | `useTema` (color por omisión) |
| **BotonIcono** | `src/components/ui/BotonIcono.tsx` | `icono: keyof typeof Ionicons.glyphMap`; `etiqueta?: string`; `activo?: boolean`; `badge?: number`; `onPulsar()`; `dimension?: number` (defecto 44) | Escala de presión (`Animated`) | — |
| **ChipReferencia** | `src/components/ui/ChipReferencia.tsx` | `ref: VerseReference`; `versionAbrev?: string`; `pulsable?: boolean`; `onPulsar?()` | Ninguno | — | Renderiza «JUAN 3:16 · RVR1960» (mayúsculas, 12 pt, letterSpacing 2, color acento) |
| **HojaInferior** | `src/components/ui/HojaInferior.tsx` | `visible: boolean`; `onCerrar()`; `alto?: 'auto' \| 'pleno'`; children | Animación de entrada/salida (spring `hoja`) | `Modal` nativo (`transparent`), `Animated` | *Decisión*: bottom sheet con `Modal` + `Animated` propios en vez de `react-native-bottom-sheet` — una dependencia menos y control total del spring. |
| **Cargando** | `src/components/ui/Cargando.tsx` | `texto?: string` | — | `ActivityIndicator` (color acento) |

---

## D. Estado y persistencia (Zustand)

Patrón común de todos los stores persistidos:

```ts
// Forma (no implementación): cada store persistido se crea así
create<StoreShape>()(
  persist(
    (set, get) => ({ /* estado + acciones, sección por store */ }),
    {
      name: STORAGE_KEYS.X,                       // "@lampara:..."
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,                                 // para migrar en el futuro
      partialize: (s) => ({ /* solo campos persistibles */ }),
    }
  )
)
```

`STORAGE_KEYS` (`src/domain/const/claves.ts`): `LECTURA: '@lampara:lectura'`, `BIBLIOTECA: '@lampara:biblioteca'`, `AJUSTES: '@lampara:ajustes'`, `VERSIONES: '@lampara:versiones'`.

### D.1 — `useReadingStore`

```ts
interface ReadingState {
  posicion: ReadingPosition | null;   // PERSISTIDO
  saltoPendiente: VerseReference | null; // NO persistido (navegación efímera)
}
interface ReadingActions {
  setPosicion: (p: ReadingPosition) => void;   // actualiza posicion + actualizadoEn
  fijarSalt: (r: VerseReference) => void;      // desde Estudio/Biblioteca/Descubrir
  consumirSalt: () => void;                    // FeedScreen lo lee y lo limpia
  reiniciar: () => void;                       // posicion: null
}
```

- **Persiste**: solo `posicion` (`partialize`). `saltoPendiente` es por diseño efímero.
- **Quién escribe**: `FeedScreen` (en `onPaginaSeleccionada`) y `useFeed` al construir la cola. **Quién lee**: `useFeed` (para posicionar el pager) y `FeedScreen` (consumo del salto).

### D.2 — `useLibraryStore`

```ts
interface LibraryState {
  favoritos:  Record<string, SavedItem>;  // key = clave canónica "juan_3_16"
  marcadores: Record<string, SavedItem>;  // key = clave canónica
  notas:      Record<string, SavedItem>;  // key = id "nota_<ts>" (varias por versículo)
}
interface LibraryActions {
  alternarFavorito: (r: VerseReference) => void;
  alternarMarcador: (r: VerseReference, etiqueta?: string) => void;
  agregarNota:    (r: VerseReference, texto: string) => void;
  actualizarNota: (id: string, texto: string) => void;
  eliminarNota:   (id: string) => void;
  // selectores (funciones puras sobre get())
  estaFavoritado: (r: VerseReference) => boolean;
  estaMarcado:    (r: VerseReference) => boolean;
  notasDe:        (r: VerseReference) => Extract<SavedItem, { tipo: 'nota' }>[];
  conteoNotas:    (r: VerseReference) => number;
}
```

- **Persiste**: TODO (`favoritos`, `marcadores`, `notas`).
- Invariantes: 1 favorito y 1 marcador máximo por versículo (toggle); N notas por versículo.
- **Rendimiento**: en componentes, subscribir con selectores (`useLibraryStore(s => s.estaFavoritado(ref))`) o `useShallow`, nunca el store entero, para no re-renderizar el pager en cada cambio.

### D.3 — `useSettingsStore`

```ts
interface SettingsState {
  preferencias: Preferences;   // PERSISTIDO (todo)
}
interface SettingsActions {
  setTamanoTexto:    (n: number) => void;   // clamp 16–28
  setVersionActiva:  (id: string) => void;  // solo versiones con descargada === true
  alternarTema:      () => void;
  setModoLectura:    (m: ModoLectura) => void;
  alternarAnimaciones: () => void;
}
```

- **Defaults** (primera ejecución): `tamanoTexto: 20`, `versionActiva: 'rvr1960'`, `temaOscuro: false`, `modoLectura: 'verso'`, `animaciones: true`.
- **Persiste**: todo.

### D.4 — `useVersionsStore`

```ts
interface VersionsState {
  versiones: Record<string, BibleVersion>;  // PERSISTIDO (solo id + descargada + checksum)
  inicializado: boolean;                    // NO persistido
}
interface VersionsActions {
  inicializar:      () => Promise<void>;    // fusiona VERSIONES_META con estado persistido
  descargarVersion: (id: string) => Promise<ResultDescarga>;
  marcarDescargada: (id: string) => void;
}
```

- **Metadatos** (nombre, esPublico, urlDescarga…) viven SIEMPRE en `VERSIONES_META` (`src/domain/const/versiones.ts`); el store solo guarda el estado de descarga.
- **Persiste**: `versiones` (reducido a `id`, `descargada`, `checksumSHA256` vía `partialize`).
- `VERSIONES_META` del prototipo:
  - `{ id: 'rvr1960', nombre: 'Reina-Valera 1960', abreviatura: 'RVR1960', esPublico: true, disponibleEnApp: true, descargada: true }` (embebida)
  - `{ id: 'nvt', nombre: 'Nueva Versión de la Traducción', abreviatura: 'NVT', esPublico: false, disponibleEnApp: false, descargada: false, notaLicencia: 'Requiere licencia de la sociedad Vida' }`
  - `{ id: 'nvi', nombre: 'Nueva Versión Internacional', abreviatura: 'NVI', esPublico: false, disponibleEnApp: false, descargada: false, notaLicencia: 'Requiere licencia de NAVPRESS-Bíblica' }`
- En prototipo, `descargarVersion` devuelve `{ ok: false, motivo: 'no-disponible' }` para NVT/NVI; el pipeline real se describe en E.3.

### D.5 — `useFeedStore` (NO persistido)

```ts
interface FeedState {
  cola: FeedItem[];                  // cola del feed principal (ventana cargada)
  indiceActual: number;              // página activa
  cargando: boolean;
  descubriendo: DiscoveryCard[];     // feed de Descubrir (separado del de lectura)
  descubriendoVistas: string[];      // ids ya mostrados (para evitarId en regeneración)
}
interface FeedActions {
  construirCola:    (versionId: string, modo: ModoLectura, desde: ReadingPosition | null) => Promise<void>;
  asegurarVentana:  (indice: number) => Promise<void>;  // pre-carga bloques alrededor de indice
  fijarIndice:      (i: number) => void;
  regenerarDescubrir: (limite?: number) => Promise<void>;
}
```

- **No se persiste**: la cola se reconstruye desde `useReadingStore.posicion` + `getRepository()`. Mantenerla en memoria evita hidratar JSON en cada arranque y duplicar datos entre AsyncStorage y bundle.
- **Tamaño de bloque**: `getSecuenciaFeed(limite: 25)` por llamada; `asegurarVentana` dispara la pre-carga cuando `indice` se acerca a los bordes (≤ 3 páginas del final).

### D.6 — Resumen de persistencia

| Store | Clave AsyncStorage | Se persiste | NO se persiste |
|---|---|---|---|
| `useReadingStore` | `@lampara:lectura` | `posicion` | `saltoPendiente` |
| `useLibraryStore` | `@lampara:biblioteca` | `favoritos`, `marcadores`, `notas` | — |
| `useSettingsStore` | `@lampara:ajustes` | `preferencias` (todo) | — |
| `useVersionsStore` | `@lampara:versiones` | `versiones` (reducido) | `inicializado` |
| `useFeedStore` | — (memoria) | — | todo (se reconstruye) |

---

## E. Capa de datos

### E.1 — Arquitectura

```mermaid
flowchart LR
  FE[FeedScreen] --> FD[useFeedStore]
  DE[DiscoverScreen] --> FD
  ST[StudySheet] --> RE
  FD --> RE[BibleRepository]
  RE --> LR[LocalRepository]
  LR --> J1[bible-sample.json]
  LR --> J2[study-sample.json]
  LR --> J3[discovery-sample.json]
  RE -. futuro .-> DR[DescargaRepository]
  DR --> FSX[FileSystem documentDirectory/versiones]
  FD --> AS[(AsyncStorage · stores persistidos)]
```

- **`BibleRepository`** (interfaz, sección B.8) es el único contrato que las features conocen.
- **`LocalRepository`** (`src/data/repository/LocalRepository.ts`): implementa la interfaz sobre los 3 JSON. Carga con `require()` (import estático; en Hermes/Expo un JSON embebido se importa sin red y sin parseo diferido costoso). Construye en memoria, en el constructor:
  - `Map<claveCanonica, Verse[]>` por versión (índice por capítulo para `getCapitulo`),
  - `Map<claveCanonica, StudyData>` para `getEstudio`,
  - `FeedItem[]` pre-ordenado (orden canónico de `LIBROS_BIBLIA`) por modo, para `getSecuenciaFeed` con offset,
  - arrays para `getVersiculoAleatorio` (aleatorio uniforme sobre el dataset) y `getTarjetasDescubrir` (baraja y filtra `evitarIds`).
- **Todo es asíncrono** (`Promise`) aunque el acceso sea local: la firma de la interfaz no cambia al migrar a descargas/red.
- **`getRepository(): BibleRepository`** (`src/data/repository/index.ts`): singleton con lazy init. En el futuro: `new CompositeRepository([DescargaRepository, LocalRepository])` — el repository de descarga intenta primero el archivo en disco, cae al embebido.
- **Fuera del prototipo**: NO hay llamadas a red. `LocalRepository` no importa `expo-file-system` ni `expo-crypto`.

### E.2 — Dataset de muestra: `src/data/bible-sample.json`

Formato (schema v1):

```json
{
  "schemaVersion": 1,
  "version": {
    "id": "rvr1960",
    "nombre": "Reina-Valera 1960",
    "abreviatura": "RVR1960",
    "esPublico": true
  },
  "capitulos": [
    {
      "libroId": "juan",
      "capitulo": 3,
      "versiculos": [
        {
          "n": 16,
          "texto": "Porque de tal manera amó Dios al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna.",
          "parrafoId": "juan-3-a",
          "refCruzadas": [
            { "libroId": "romanos", "capitulo": 5, "versiculo": 8 },
            { "libroId": "juan", "capitulo": 1, "versiculo": 29 }
          ]
        }
      ]
    }
  ]
}
```

Reglas del JSON:
- `n` = número del versículo (el `versiculo` de `Verse`); `libroId`/`capitulo` del padre + `n` forman la clave canónica.
- `parrafoId`: mismo valor para versículos contiguos del mismo párrafo; ausente → párrafo de un solo versículo. Convención: `${libroId}-${capitulo}-${letra}`.
- `refCruzadas`: 1–4 referencias canónicas por versículo.
- **Contenido mínimo exigido**: 5 capítulos de RVR1960: **Génesis 1 (v. 1–10)**, **Salmo 23 (completo)**, **Proverbios 3 (v. 1–8)**, **Juan 1 (v. 1–14)**, **Juan 3 (v. 16–21)**. Con `parrafoId` coherente en todos.

### E.3 — Dataset de estudio: `src/data/study-sample.json`

Array de `StudyData` (sección B.2) con `id` = clave canónica. **Mínimo 5 estudios completos**:

| id | Lenguaje | Palabras clave (mínimo) |
|---|---|---|
| `genesis_1_1` | hebreo | בְּרֵאשִׁית (bereshit), בָּרָא (bara), אֱלֹהִים (elohim), עוֹלָם (olam) |
| `salmo_23_1` | hebreo | יְהוָה (Yehovah), רֹעִי (ro'i), חָסֶר (chaser) |
| `proverbios_3_5` | hebreo | בְּטָחוֹן (betajon), יְהוָה, לְבָב (levav) |
| `juan_1_1` | griego | Λόγος (Logos), Θεός (Theos), ἦν (ēn) |
| `juan_3_16` | griego | κόσμος (kosmos), ἀγαπάω (agapaō), μονογενής (monogenēs), πιστεύων (pisteuōn) |

Cada uno con: `estudioProfundo` (3 campos, 1–2 párrafos en español), `idiomaOriginal` (frase original + transliteración + 2–6 `PalabraOriginal` con IPA y número Strong), `explicacionSencilla`, `relacionados` (3–6).

### E.4 — Dataset Descubrir: `src/data/discovery-sample.json`

Array de `DiscoveryCard` (sección B.4). **Mínimo 12 tarjetas** en español: 2 `verso-aleatorio` (con `versoReferencia`), 4 `contexto-historico`, 3 `cultura`, 3 `dato-curioso`. Ejemplo:

```json
{
  "id": "desc-cult-001",
  "tipo": "cultura",
  "titulo": "¿Qué era un «arenga» en la Roma del siglo I?",
  "contenido": "Los rabinos enseñaban en las sinagogas con discursos llamados arengas…",
  "versoReferencia": { "libroId": "hechos", "capitulo": 17, "versiculo": 22 }
}
```

### E.5 — Estrategia de descargas offline (post-prototipo, ya especificada)

1. **Almacenamiento**: `FileSystem.documentDirectory + 'versiones/'`. Archivo por versión completa: `rvr1960.json` (≈ 2–3 MB). En versiones reales se recomiendo **fragmentos por libro** (`versiones/rvr1960/juan.json`) para cargar solo el capítulo en uso.
2. **Pipeline `descargarVersion(id)`**:
   1. `FileSystem.downloadAsync(urlDescarga, ruta)` con progreso (se expone `motivo` si falla la red).
   2. Verificar integridad: leer el archivo y comparar SHA-256 contra `checksumSHA256` (`expo-crypto` → `digestStringAsync` sobre el contenido, o hash por chunks si el archivo crece).
   3. Si el checksum no coincide → borrar archivo y `{ ok: false, motivo: 'checksum-invalido' }`.
   4. Si coincide → `JSON.parse(FileSystem.readAsStringAsync(ruta))`, validar `schemaVersion`, `marcarDescargada(id)`.
3. **Licencias (decisión obligatoria)**:
   - **RVR1960**: dominio público → se permite descargar, transformar y redistribuir sin restricción.
   - **NVT / NVI**: **protegidas por derechos de autor**. La app NO las empaqueta ni las descarga de fuentes no autorizadas. Solo cuando exista un acuerdo con el editor (Vida / NAVPRESS-Bíblica): URL oficial, aceptación de términos en UI antes de descargar, y uso conforme al contrato. Hasta entonces, `disponibleEnApp: false`.
4. **Límite de AsyncStorage**: los textos bíblicos NUNCA van a AsyncStorage (límite de pocos MB por app); solo los datos de usuario (D.6). Los textos van a bundle (prototipo) o a `FileSystem` (descargas).

---

## F. Diseño UI/UX

### F.1 — Tokens de diseño (`src/theme/tokens.ts`)

**Paleta «Pergamino» (tema claro, por defecto)**

| Token | Hex | Uso |
|---|---|---|
| `fondo` | `#F7F2E7` | Fondo general (feed, tablas) |
| `superficie` | `#FFFDF6` | Tarjetas, sheets, composer |
| `texto` | `#2A211A` | Texto principal |
| `textoSecundario` | `#8A7A66` | Etiquetas, hints, fechas |
| `acento` | `#A67C3D` | Acentos dorados, iconos activos, chips |
| `acentoProfundo` | `#7A5A2E` | Acento en textos sobre pergamino |
| `peligro` | `#B4453A` | Eliminar, errores |
| `borde` | `#E4D9C4` | Separadores, bordes de tarjetas |

**Paleta «Nocturna» (tema oscuro)**

| Token | Hex | Uso |
|---|---|---|
| `fondo` | `#0D1117` | Fondo general |
| `superficie` | `#161B22` | Tarjetas, sheets |
| `texto` | `#EDE4D3` | Blanco cálido «pergamino» |
| `textoSecundario` | `#9AA0AA` | Secundario frío |
| `acento` | `#D6B98A` | Dorado claro |
| `acentoProfundo` | `#E8D5B0` | Acento en textos |
| `peligro` | `#E06C5F` | Eliminar, errores |
| `borde` | `#2A313C` | Separadores |

**Espaciado (retícula 4 pt)**

```ts
export const ESPACIADO = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const RADIOS    = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;
export const SOMBRAS = {
  suave:   { shadowColor: '#1A1206', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },  elevation: 3 },
  media:   { shadowColor: '#1A1206', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },  elevation: 6 },
  elevada: { shadowColor: '#1A1206', shadowOpacity: 0.18, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 10 },
} as const;
```

**Tipografía (`src/theme/tipografia.ts`)**

```ts
export const FUENTES = {
  serif: {
    regular:  'CormorantGaramond_Regular',
    semiBold: 'CormorantGaramond_SemiBold',
    italic:   'CormorantGaramond_Italic',
  },
  ui: Platform.select({ ios: 'System', android: 'sans-serif' }),
} as const;

/** Escalas derivadas del tamaño de texto del usuario (16–28, default 20). */
export function escalas(tamanoBase: number) {
  return {
    versiculo:      tamanoBase,                        // texto del versículo
    referencia:     Math.round(tamanoBase * 0.6),      // chip de referencia
    tituloPantalla: 26,                                // títulos fijos
    tituloSeccion:  20,                                // títulos de pestañas/sheets
    cuerpo:         Math.max(14, tamanoBase - 6),      // textos de estudio, notas
    pie:            12,                                // hints, etiquetas
  };
}
```

Reglas: `lineHeight` 1.55 para versículos y 1.5 para cuerpo; `letterSpacing` 0.3 en versículos; siempre `textAlign: 'center'` en el feed; el versículo es el único texto que escala con `tamanoTexto`.

**Animaciones (`src/theme/animaciones.ts`)**

```ts
export const SPRINGS = {
  hoja:    { damping: 24, stiffness: 140, mass: 0.9 }, // entrada de HojaInferior / modales
  presion: { damping: 28, stiffness: 300 },            // botones del rail (escala 1 → 0.92)
  entrada: { damping: 20, stiffness: 110 },            // contenido de página
} as const;
export const DURACIONES = { fadePagina: 240, textoPagina: 280 } as const;
```

- El swipe entre páginas usa la animación nativa de `react-native-pager-view` (NO añadir `Animated` al scroll: es la causa #1 de jank).
- Al entrar en foco una página (`enFoco: true`): fade de opacity 0→1 (`fadePagina`, `easeOut`) + `translateY` 14→0 del bloque de texto (`textoPagina`, spring `entrada`).
- Si `preferencias.animaciones === false`: todo se renderiza estático (accesibilidad).

### F.2 — Especificación visual: VerseCard

```
┌───────────────────────────────────────┐
│                                       │
│        [ JUAN 3:16 · RVR1960 ]        │  ChipReferencia: 12 pt, mayúsculas,
│                                       │  letterSpacing 2, color acento,
│                                       │  centrado, margen superior xxl
│                                       │
│      Porque de tal manera amó         │  Texto: serif regular, tamanoBase
│      Dios al mundo, que ha dado       │  (default 20 pt), lineHeight 1.55,
│      a su Hijo unigénito, para que    │  color texto, centrado,
│      todo aquel que en él cree,       │  paddingHorizontal xxxl (48)
│      no se pierda, mas tenga         │  máx. ~60% de altura útil
│      vida eterna.                     │
│                                       │
│                              ( ♡ )   │  ActionRail: columna derecha,
│                              ( ⚑ )   │  alineada a final, botones 44 pt
│                              ( ✎ 2)  │  espaciados 16, etiqueta 10 pt
│                              ( ⇪ )   │  bajo cada icono; activo =
│                              ( ❐ )   │  relleno acento + etiqueta acento
│                                       │
│        Toca el texto para estudiar    │  Hint: 12 pt, textoSecundario,
│                                       │  margen inferior xxl
└───────────────────────────────────────┘
```

- **Área táctil**: tocar el cuerpo de la tarjeta → `StudySheet`; el rail tiene sus propios hit-areas (44 pt, sin interferir).
- **Estados del rail**: favorito → corazón relleno; marcador → bookmark relleno; notas → badge numérico (fondo acento, texto sobre acento, radio pill) sobre el lápiz.
- **ParrafoCard**: mismo esqueleto; los versículos del párrafo se muestran como bloques separados por `ESPACIADO.md`; el chip usa la referencia del primer versículo (o `rangoVersiculos` si el párrafo abarca varios: «SALMO 23:1–4»).
- **Fondo**: `fondo` de la paleta, sin textura en el feed (mínimo visual); la textura pergamino se reserva al composer (F.4).

### F.3 — Especificación visual: tarjetas de Descubrir

- Pantalla completa, fondo `fondo`; contenido en tarjeta `superficie` (radio `xl`, padding `xl`, sombra `media`), `paddingHorizontal` `lg`, vertical `xxl`.
- Cabecera: icono de tipo en círculo 40 pt (fondo: acento al 10 % de opacidad, icono acento 20 pt) + `titulo` serif semiBold 22 debajo.
- Cuerpo: `contenido` en fuente UI 16, lineHeight 1.5, color `texto`.
- Si `imagen`: encima del título, aspect ratio 16:9, radio `lg`, sombra `suave`.
- Si `versoReferencia`: pie con `ChipReferencia` pulsable + flecha «Ver versículo →» (ghost, acento, 14 pt).
- Tipo `verso-aleatorio`: usa el esqueleto de VerseCard (serif, centrado) con un pie «¿Lo habías meditado antes?» en textoSecundario.
- CTA fijo: **«Descubrir más»** — botón ghost acento (borde 1 pt acento, radio pill, paddingVertical md, paddingHorizontal xl), centrado, margen inferior `xl`.

### F.4 — Especificación visual: composer de imágenes

- Modal a pantalla completa (fondo `superficie`, o `fondo` si tema oscuro), título «Compartir versículo» (20 semiBold) + botón cerrar (×) arriba.
- **PreviewCard** centrado: 3:4 (captura a 900×1200 px; en pantalla ≈ 280 pt de ancho según dispositivo).
- **Fondos** (3, seleccionables en fila de círculos 56 pt con anillo acento al activo):
  | Fondo | Asset | Texto sobre él |
  |---|---|---|
  | Pergamino | `assets/fondos/pergamino.jpg` | `#2A211A` / acentoProfundo `#7A5A2E` |
  | Nocturna | `assets/fondos/nocturna.jpg` | `#EDE4D3` / acento `#D6B98A` |
  | Oro | `assets/fondos/oro.jpg` | `#2A211A` / `#7A5A2E` |
- **Composición de la tarjeta** (de arriba a abajo, centrado):
  1. Ornamento: `— ✦ —` (16 pt, acentoProfundo), margen superior 96 px.
  2. Texto del versículo: serif 40 px, lineHeight 1.5, ancho máx. 76 %, interlineado generoso.
  3. Referencia: «JUAN 3:16» — 22 px, mayúsculas, letterSpacing 4, acentoProfundo.
  4. Pie: «LÁMPARA · RVR1960» — 14 px, letterSpacing 3, color texto al 60 %, margen inferior 96 px.
- **Controles**: fila de fondos (centrada, margen `xl`) + botón primario **«Compartir»** (fondo acento, texto sobre acento, radio pill, altura 52, ancho pleno menos 32) + «Cancelar» (ghost).
- **Comportamiento**: al pulsar Compartir → spinner dentro del botón; éxito → hoja de compartir del sistema con la PNG; error → mensaje `peligro` bajo el botón + el botón vuelve a «Compartir».

### F.5 — Navegación inferior

- Barra: `Tabs` de Expo Router con `tabBarStyle` transparente sobre `fondo`, borde superior 1 pt `borde`.
- Icono no activo: `textoSecundario`; activo: `acento`. Etiquetas: Leer / Descubrir / Biblioteca / Ajustes (10 pt).
- Respetar `SafeArea` (bottom) en todas las pantallas vía `SafeAreaView` del layout raíz.

---

## G. Roadmap de implementación

### G.1 — Bootstrap (comandos reales)

Desde la raíz del workspace (vacía):

```bash
# 1) Proyecto Expo base en TypeScript, en el directorio actual
npx create-expo-app@latest . --template blank-typescript

# 2) Enrutado
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking

# 3) Feed + captura + compartir + persistencia + iconos + fuentes
npx expo install react-native-pager-view react-native-view-shot
npx expo install expo-sharing expo-async-storage @expo/vector-icons
npx expo install expo-font expo-google-fonts

# 4) Estado
npm install zustand
```

Ajustes manuales posteriores:
- `package.json`: `"main": "expo-router/entry"` (y `"private": true`).
- `app.json`: `name: "Lámpara"`, `slug: "lampara"`, `scheme: "lampara"`, `orientation: "portrait"`, splash en color `fondo` de Pergamino, `backgroundColor: "#F7F2E7"`.
- `tsconfig.json`: `"paths": { "@/*": ["./src/*"] }` con `"baseUrl": "."`.
- `assets/fonts/`: descargar de Google Fonts (licencia OFL) **Cormorant Garamond**: Regular 400, SemiBold 600, Italic 500 → renombrar a `CormorantGaramond-Regular.ttf`, `-SemiBold.ttf`, `-Italic.ttf`.
- `assets/fondos/`: 3 imágenes JPEG ≥ 900×1200 (pergamino, nocturna, oro).
- Eliminar `App.tsx` (el entry de Expo Router no lo usa; evita conflictos de tipos).
- Verificar: `npx expo start --clear`.

### G.2 — Orden exacto de creación de archivos

**Fase 1 — Núcleo (dominio, datos, estado, tema, ui)**

1. `tsconfig.json` (paths `@/*`)
2. `src/domain/tipos/biblia.ts`
3. `src/domain/tipos/estudio.ts`
4. `src/domain/tipos/feed.ts`
5. `src/domain/tipos/descubrir.ts`
6. `src/domain/tipos/biblioteca.ts`
7. `src/domain/tipos/versiones.ts`
8. `src/domain/tipos/ajustes.ts`
9. `src/domain/tipos/repository.ts`
10. `src/domain/const/libros.ts` (66 libros, tabla B.1.1)
11. `src/domain/const/versiones.ts` (`VERSIONES_META`)
12. `src/domain/const/claves.ts` (`STORAGE_KEYS`, `APP_INFO`)
13. `src/lib/claves.ts`
14. `src/lib/formateo.ts`
15. `src/lib/ids.ts`
16. `src/data/bible-sample.json` (5 capítulos, RVR1960)
17. `src/data/study-sample.json` (5 estudios)
18. `src/data/discovery-sample.json` (12 tarjetas)
19. `src/data/repository/LocalRepository.ts`
20. `src/data/repository/index.ts` (`getRepository`)
21. `src/theme/tokens.ts`
22. `src/theme/tipografia.ts`
23. `src/theme/animaciones.ts`
24. `src/stores/useSettingsStore.ts`
25. `src/stores/useReadingStore.ts`
26. `src/stores/useLibraryStore.ts`
27. `src/stores/useVersionsStore.ts`
28. `src/stores/useFeedStore.ts`
29. `src/hooks/useTema.ts`
30. `src/hooks/useTipografia.ts`
31. `src/components/ui/Texto.tsx`
32. `src/components/ui/BotonIcono.tsx`
33. `src/components/ui/ChipReferencia.tsx`
34. `src/components/ui/Cargando.tsx`
35. `src/components/ui/HojaInferior.tsx`

**Fase 2 — Feed (F1)**

36. `src/features/feed/hooks/useFeed.ts`
37. `src/features/feed/components/BibleFeedPager.tsx`
38. `src/features/feed/components/VerseCard.tsx`
39. `src/features/feed/components/ParrafoCard.tsx`
40. `src/features/feed/components/ActionRail.tsx`
41. `src/features/feed/screens/FeedScreen.tsx`
42. `app/_layout.tsx`
43. `app/(tabs)/_layout.tsx`
44. `app/(tabs)/index.tsx`

**Fase 3 — Estudio (F2)**

45. `src/features/estudio/hooks/useStudyData.ts`
46. `src/features/estudio/components/StudySheet.tsx`
47. `src/features/estudio/components/EstudioProfundoView.tsx`
48. `src/features/estudio/components/IdiomaOriginalView.tsx`
49. `src/features/estudio/components/WordCard.tsx`
50. `src/features/estudio/components/ExplicacionSencillaView.tsx`
51. `src/features/estudio/components/RelacionadosView.tsx`
52. Integración en `FeedScreen` (render de `StudySheet` + `onEstudio` del rail/cuerpo)

**Fase 4 — Descubrir (F3)**

53. `src/features/descubrir/hooks/useDescubrir.ts`
54. `src/features/descubrir/components/DiscoveryPager.tsx`
55. `src/features/descubrir/components/DiscoveryCardView.tsx`
56. `src/features/descubrir/screens/DiscoverScreen.tsx`
57. `app/(tabs)/descubrir.tsx`

**Fase 5 — Biblioteca (F4a)**

58. `src/features/biblioteca/components/SavedItemRow.tsx`
59. `src/features/biblioteca/components/NotaEditor.tsx`
60. `src/features/biblioteca/screens/LibraryScreen.tsx`
61. `app/(tabs)/biblioteca.tsx`
62. Integración: `fijarSalt` → consumo en `FeedScreen` (navegación biblioteca→feed)

**Fase 6 — Composer (F4b)**

63. `assets/fondos/pergamino.jpg` · `nocturna.jpg` · `oro.jpg`
64. `src/features/composer/hooks/useCompartirImagen.ts`
65. `src/features/composer/components/PreviewCard.tsx`
66. `src/features/composer/components/CardComposer.tsx`
67. Integración en `FeedScreen` (botón «Compartir» del rail → `CardComposer`)

**Fase 7 — Ajustes, versiones, fuentes (F4c/F5)**

68. `assets/fonts/CormorantGaramond-Regular.ttf` · `-SemiBold.ttf` · `-Italic.ttf`
69. `src/features/ajustes/components/SelectorTamanoTexto.tsx`
70. `src/features/ajustes/components/SelectorVersion.tsx`
71. `src/features/ajustes/components/SelectorTema.tsx`
72. `src/features/ajustes/screens/SettingsScreen.tsx`
73. `app/(tabs)/ajustes.tsx`
74. `README.md` (cómo correr, decisiones, licencias: RVR1960 dominio público, Cormorant Garamond OFL, aviso NVT/NVI)

**Dependencias futuras (NO instalar en el prototipo)**: `npx expo install expo-file-system expo-crypto` — solo para el pipeline de descargas de la sección E.5.

### G.3 — Criterios de aceptación por funcionalidad

**F1 · Feed principal**
- [ ] El swipe vertical recorre TODOS los versículos del dataset (5 capítulos, orden canónico) sin saltos ni duplicados.
- [ ] Al cambiar de página, `useReadingStore.posicion` se actualiza; matar la app y reabrirla restaura el mismo libro/capítulo/versículo.
- [ ] Cambiar `tamanoTexto` en Ajustes se refleja de inmediato en el feed y sobrevive a reinicio.
- [ ] `modoLectura: 'parrafo'` agrupa por `parrafoId` (el chip muestra rango «SALMO 23:1–4» cuando aplica).
- [ ] Sin jank perceptible al deslizar (ventana ±1; las páginas fuera de ventana no se renderizan).

**F2 · Estudio (4 secciones)**
- [ ] Tocar un versículo abre `StudySheet` con las 4 pestañas; Juan 3:16 muestra: contexto/significado/aplicación, palabras en griego (original, transliteración, IPA, definición, uso), paráfrasis y relacionados.
- [ ] Versículo sin estudio → mensaje «Estudio en preparación…» en cada pestaña; la app no rompe.
- [ ] Tocar un versículo relacionado cierra la sheet y el feed navega a ese versículo.

**F3 · Descubrir**
- [ ] Feed vertical con tarjetas de los 4 tipos; «Descubrir más» regenera 6 tarjetas sin repetir las ya vistas.
- [ ] «Ver versículo» navega al feed en el versículo referenciado.

**F4 · Personalización y social**
- [ ] «Compartir» genera una PNG 900×1200 y abre la hoja de compartir del sistema; los 3 fondos son conmutables antes de compartir.
- [ ] Favorito/marcador/nota se persisten (matar y reabrir) y aparecen en las 3 secciones de Biblioteca con la fecha correcta.
- [ ] Tocar un elemento de Biblioteca navega al feed en ese versículo; eliminar (pulsar largo) lo borra de forma instantánea y persistida.
- [ ] Múltiples notas por versículo coexisten; editar una actualiza `actualizadoEn`.

**F5 · Ajustes y versiones**
- [ ] Tema noctuno conmuta toda la app (feed, sheets, composer, tabs) y se persiste.
- [ ] RVR1960 es la versión activa; NVT/NVI aparecen deshabilitadas con «No disponible — requiere licencia».
- [ ] La app funciona 100% en modo avión (cero llamadas de red en el prototipo).

---

## H. Riesgos y decisiones abogadas

| # | Riesgo / tema | Impacto | Decisión y mitigación |
|---|---|---|---|
| H1 | **Licencias NVT/NVI** | Alto | No se empaquetan ni se distribuyen: derechos de autor de Vida (NVT) y NAVPRESS-Bíblica (NVI). `disponibleEnApp: false` en el prototipo. Solo con acuerdo de licencia: descarga oficial + aceptación de términos en UI + pipeline de E.5 (checksum SHA-256, `FileSystem`, fragmentos por libro). RVR1960 es dominio público y sí se descarga libremente cuando se complete la versión completa. |
| H2 | **Contenido de estudio: fuente** | Alto | El prototipo usa **contenido de muestra escrito en español e incluido en el dataset** (5 estudios). NO se usan APIs externas ni keys. `BibleRepository` es la única costura: migrar a contenido editorial real (o a una API propia con key) no toca features ni stores. |
| H3 | **Rendimiento del pager** | Medio | Ventana de render ±1 páginas; `standardStyle`; páginas con `React.memo`; handlers con `useCallback`; selectores de Zustand por campo (nunca el store completo en `VerseCard`); animación nativa de `react-native-pager-view` sin `Animated` sobre el scroll; texto por página acotado (párrafos largos se dividen en 2 páginas). |
| H4 | **Rendimiento en dispositivos Android gama baja** | Medio | `animaciones: false` disponible en Ajustes; sombras con `elevation` limitado; evitar `opacity` en árboles profundos (animar solo el nodo de texto de la página); verificar con `adb shell dumpsys gfxinfo` o React DevTools Profiler durante QA. |
| H5 | **Límite de AsyncStorage** | Medio | AsyncStorage solo guarda datos de usuario (KB–decenas de KB). El contenido bíblico nunca va ahí: bundle (prototipo) o `FileSystem` (descargas). |
| H6 | **`view-shot` en Android** | Medio | Captura explícita al pulsar «Compartir» (nunca al renderizar); ref estable; `try/catch` con retry visible; probar en Pixel + Android 12/14 antes de cerrar la fase 6. Si persiste el fallo: degradación = botón «Compartir» deshabilitado con mensaje, el resto de la app no se bloquea. |
| H7 | **Versionado de datos persistidos** | Medio | `version: 1` + callback `migrate` en cada `persist`; `schemaVersion: 1` en los JSON. Regla: nunca romper la forma persistida; migrar en su lugar. Semver de app en `app.json` desde 1.0.0. |
| H8 | **Tamaño de la Biblia completa (31 102 versículos)** | Alto (post-prototipo) | El prototipo NO intenta embeber la Biblia entera. Versión completa: fragmentos por libro en `FileSystem` + carga bajo demanda del capítulo; estudios editoriales solo para un subconjunto curado (no los 31 102). |
| H9 | **Workspace dentro de OneDrive** | Medio | OneDrive sync + watcher de archivos de Metro se degradan (reindexado, archivos bloqueados). **Recomendación**: desactivar la sincronización de OneDrive para esta carpeta (o trabajar con una copia local) durante el desarrollo. No es bloqueante, pero sí el riesgo ambiental más probable de «Metro lento / build raro». |
| H10 | **Fuentes Cormorant Garamond** | Bajo | Licencia OFL (Google Fonts): empaquetable sin costo; mantener atribución en README. Fallback: si falla `useFonts`, se renderiza con serif de sistema (el layout no depende de métricas exactas). |
| H11 | **Sin login en prototipo** | Bajo (aceptado) | No hay `UserProfile` persistido ni sincronización en la nube. Los datos viven en el dispositivo (AsyncStorage). Si en v2 se añade cuenta: los stores ya están listos para un sync (todo es JSON plano y versionado). |
| H12 | **Accesibilidad** | Medio | Texto mínimo 16 pt; `animaciones` desactivables; hit-areas ≥ 44 pt; los colores de ambas paletas superan 4.5:1 para texto principal sobre `fondo`/`superficie` (verificado con la tabla F.1); `accessibilityLabel` en todos los `BotonIcono` (etiqueta ya existe como prop). |

---

## Apéndice — Glosario de nombres

| Nombre | Significado |
|---|---|
| Lámpara | Nombre de la app; prefix de storage `@lampara:` |
| Clara clave canónica | `libroId_capitulo_versiculo`, independiente de versión |
| Ventana del pager | Páginas ±1 alrededor de la activa que se renderizan |
| Rail | Columna vertical de acciones estilo TikTok (VerseCard) |
| Sheet | Hoja inferior (StudySheet, NotaEditor) |
| Composer | Generador de la tarjeta PNG para compartir |
