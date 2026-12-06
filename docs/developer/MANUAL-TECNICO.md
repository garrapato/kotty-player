# Kotty Player — Manual Técnico

**Versión 1.0.0-rc.1** · Noviembre de 2026 · Para desarrolladores

Este documento describe el diseño, la arquitectura, las APIs y los procesos de construcción, pruebas y despliegue del proyecto. Para el uso de la app, ver el [Manual de Usuario](../manual/MANUAL.md).

---

## Contenido

1. [Visión general](#1-visión-general)
2. [Estructura del repositorio](#2-estructura-del-repositorio)
3. [Arquitectura](#3-arquitectura)
4. [El componente `<kotty-player>`](#4-el-componente-kotty-player)
5. [Modelo de estado y menús](#5-modelo-de-estado-y-menús)
6. [Contrato del adaptador de reproducción](#6-contrato-del-adaptador-de-reproducción)
7. [Integración con Spotify](#7-integración-con-spotify)
8. [Spotify Connect: dispositivos remotos](#8-spotify-connect-dispositivos-remotos)
9. [La página `index.html` y el panel ⚙](#9-la-página-indexhtml-y-el-panel-)
10. [Diseño visual](#10-diseño-visual)
11. [Persistencia](#11-persistencia)
12. [Construcción, pruebas y despliegue](#12-construcción-pruebas-y-despliegue)
13. [Seguridad](#13-seguridad)
14. [Limitaciones conocidas](#14-limitaciones-conocidas)
15. [Guía de extensión](#15-guía-de-extensión)

---

## 1. Visión general

| Aspecto | Decisión |
|---|---|
| **Tipo de app** | Sitio **estático**: HTML y módulos ES. Sin backend: el navegador habla directamente con Spotify. |
| **UI del Kotty Player** | Componente web `<kotty-player>` escrito en **Svelte 5** (runes), compilado a **un único módulo** `kotty-player.js`, con *shadow DOM*, CSS, fuente e imagen incrustados. |
| **Integración** | Código de página en **JavaScript sin framework**: OAuth PKCE, Web API, Web Playback SDK y Spotify Connect. |
| **Desacoplamiento** | El Kotty Player no conoce a Spotify. Recibe un **catálogo** (datos) y un **adaptador de reproducción** (interfaz). Hay dos adaptadores: Spotify y radio, y uno combinado que los alterna. |
| **Dependencias en producción** | Ninguna. Svelte solo se usa al compilar; en tiempo de ejecución se carga únicamente el SDK oficial de Spotify (`sdk.scdn.co`). |
| **Navegadores** | Chrome, Edge, Firefox y Safari actuales. Requiere DRM (EME) para el audio de Spotify. |

---

## 2. Estructura del repositorio

```
kotty-player/
├── index.html              App: Kotty Player + panel ⚙ + radio + Spotify (servida en /)
├── spotify.js              Orquestador de la página (sesión, biblioteca, montaje, dispositivos)
├── connection-panel.js     Panel ⚙: pestañas (Kotty Player, Radio, Spotify, Apple Music), aspecto, orden, ajustes de radio
├── sort-settings.js        Orden A–Z de menús de Spotify (puro + persistencia)
├── radio-settings.js       Ajustes de la radio: máximo de elementos y orden (puro + persistencia)
├── spotify-auth.js         OAuth 2.0 Authorization Code + PKCE, tokens, cliente de la Web API
├── spotify-library.js      Lectura de playlists propias y Tus Me Gusta → catálogo
├── spotify-player.js       Adaptador Spotify (SDK local + Connect remoto), carga del SDK, DRM
├── radio.js                Radio: cliente de la API web del servidor de radio y datos del menú Radio
├── radio-player.js         Radio: adaptador de reproducción (<audio> + /listen/) y adaptador combinado
├── kotty-player.js         ⚠ GENERADO por player-src (no editar a mano)
├── icons/                  kotty-icon.svg (original) y favicons generados
├── player-src/               Fuente del componente (Svelte 5 + Vite)
│   ├── src/main.js           Custom element <kotty-player> (API pública)
│   ├── src/lib/              Lógica pura y modelo (testeable en Node)
│   │   ├── model.svelte.js     PlayerModel: todo el comportamiento ($state/$derived)
│   │   ├── menu.js             Pantallas a partir de una ruta (funciones puras)
│   │   ├── settings.js         Ajustes del aparato + etiquetas
│   │   ├── queue-controller.js Serializa selecciones hacia el adaptador
│   │   ├── catalog.js, store.js, format.js, font.js, clicker.js
│   ├── src/components/       Player, Screen, StatusBar, MenuList, NowPlaying, About, Boot, ClickWheel
│   ├── src/assets/           ChicagoFLF.ttf (dominio público), ipod-photo.webp
│   └── test/lib.test.js      Pruebas del modelo de menús y la lógica
├── tests/                  Pruebas de la integración Spotify (Node test runner)
├── scripts/build_bundle.py Empaquetado de los archivos publicables (lo usa el Dockerfile)
├── server.py               Servidor de desarrollo (127.0.0.1:8080, sin caché)
├── docs/manual/            Manual de Usuario
└── docs/developer/         Este documento
```

---

## 3. Arquitectura

### 3.1 Vista de componentes

```mermaid
flowchart LR
  subgraph Browser["Navegador (sitio estático)"]
    direction TB
    HTML["index.html"]
    SJ["spotify.js<br/>orquestador"]
    CP["connection-panel.js<br/>panel ⚙"]
    SS["sort-settings.js"]
    AU["spotify-auth.js<br/>PKCE + api()"]
    LIB["spotify-library.js<br/>biblioteca → catálogo"]
    PL["spotify-player.js<br/>adaptador de reproducción"]
    IP["kotty-player<br/>kotty-player.js"]
    SDK["Web Playback SDK<br/>(dispositivo 'Kotty Player')"]
    HTML --> SJ & CP
    SJ --> AU & LIB & PL & SS
    CP --> SS
    SJ -- "catalog, playback, skin,<br/>caseColor, sortSettings, devices" --> IP
    IP -- "eventos player-setting-change,<br/>player-devices-open" --> SJ & CP
    PL --> SDK
  end
  subgraph Spotify["Spotify"]
    ACC["Accounts<br/>accounts.spotify.com"]
    API["Web API<br/>api.spotify.com/v1"]
    DEV["Otros dispositivos Connect<br/>(móvil, computadora, Echo…)"]
  end
  AU <--> ACC
  AU <--> API
  LIB --> AU
  PL --> AU
  SDK <--> API
  API <--> DEV
```

**Principios:**

- **El Kotty Player es una vista con comportamiento propio, sin red.** Todo el acceso a Spotify vive fuera del componente.
- **La página es el dueño de las preferencias de página** (estilo, color, orden y dispositivo). El Kotty Player puede mostrarlas y cambiarlas en su menú Settings, pero **emite eventos** y la página persiste y aplica.
- **El adaptador es la única puerta a la reproducción.** El Kotty Player habla con él a través de un contrato de *stores* y métodos (§6), igual para Spotify y para la demo.

### 3.2 Arquitectura interna del componente

```mermaid
flowchart TB
  CE["KottyPlayer (main.js)<br/>custom element + API pública"]
  M["PlayerModel (model.svelte.js)<br/>$state / $derived"]
  MENU["menu.js · buildScreen()<br/>(puro)"]
  QC["queue-controller.js"]
  AD["Adaptador de reproducción<br/>(Spotify o preview)"]
  subgraph View["Componentes Svelte (shadow DOM)"]
    I["Player.svelte<br/>carcasa, teclado, rueda del ratón"]
    S["Screen.svelte"] --> SB["StatusBar"] & ML["MenuList"] & NP["NowPlaying"] & AB["About"] & BO["Boot"]
    CW["ClickWheel.svelte<br/>gestos → acciones"]
    I --> S & CW
  end
  CE -- crea/monta --> M
  CE -- mount(Player, {model}) --> I
  M -- screen = buildScreen(route, state) --> MENU
  M -- play(queue, index) --> QC --> AD
  AD -- "stores (subscribe)" --> M
  CW & I -- "scroll / select / menu /<br/>playPause / next / previous" --> M
  View -. "lee $state" .-> M
```

- **`main.js`** expone la API (§4) y traduce propiedades a estado del modelo.
- **`PlayerModel`** concentra todo el comportamiento: navegación, selección, reproducción, ajustes, retroiluminación y arranque. Los componentes `.svelte` solo dibujan su estado y le reenvían la entrada.
- **`menu.js`** construye cada pantalla a partir de una ruta y del estado. Es puro, sin DOM ni Svelte, y por eso se prueba en Node.

### 3.3 Arranque de la app con Spotify

```mermaid
sequenceDiagram
  autonumber
  actor U as Usuario
  participant P as spotify.js
  participant A as spotify-auth.js
  participant SP as Spotify
  participant SDK as Web Playback SDK
  participant L as spotify-library.js
  participant I as kotty-player
  U->>P: Abre index.html
  P->>A: finishAuthorization()
  alt Vuelve de Spotify con ?code
    A->>SP: POST /api/token (code + code_verifier)
    SP-->>A: access_token, refresh_token
  end
  P->>SDK: loadSdk() + new Spotify.Player({name}) + connect()
  SDK-->>P: ready(device_id)
  P->>P: adapter = playbackAdapter(player, device_id, api, …)
  P->>SP: GET me · GET me/playlists (paginado)
  P->>L: loadLibrary(propias) + loadLikedSongs()
  L->>SP: GET playlists/{id}/items · GET me/tracks (paginado)
  L-->>P: catálogo combinado
  P->>I: mount: skin, caseColor, sortSettings, catalog, playback, devices
  P->>SP: GET me/player (detectPlayback)
  alt Ya suena algo en otro dispositivo
    P->>I: adoptQueue(ids)
    P->>P: adapter.adopt(ids, device) → seguir ese dispositivo
  end
```

---

## 4. El componente `<kotty-player>`

Se registra al importar `kotty-player.js`:

```js
import './kotty-player.js';
const kotty = document.createElement('kotty-player');
kotty.catalog = catalog;   // §5.3
kotty.playback = adapter;  // §6
document.body.append(kotty);
```

### 4.1 Propiedades

| Propiedad | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `catalog` | Catálogo (§5.3) | `null` | Datos de los menús. Reasignarlo **conserva** pantalla, selección (por clave) y cola activa. |
| `playback` | Adaptador (§6) | `null` | Fuente de reproducción. Al cambiarlo se reinician las suscripciones y la cola. |
| `skin` | `'photo' \| 'drawn'` | `'photo'` | Estilo realista (imagen) o sintético (CSS). |
| `caseColor` | `'white' \| 'red' \| 'blue' \| 'orange' \| 'yellow' \| 'green' \| 'steel'` | `'white'` | Color de carcasa y rueda del estilo sintético. |
| `sortSettings` | `{playlists, artists, songs}` (booleanos) o `null` | `null` | Orden que **muestra** *Settings › Sort Order*. `null` oculta la entrada. La página aplica el orden al catálogo. |
| `devices` | `[{id, name, local, current, restricted}]` o `null` | `null` | Lista de *Settings › Play On*. `null` oculta la entrada. |
| `radio` | Datos del menú Radio (§9.1) o `null` | `null` | `null` oculta *Radio*. La página lo rellena cuando el Kotty Player emite `player-radio-open` y lo reemplaza entero en cada cambio. |
| `bootLogo` | URL o `null` | `null` | Silueta de la pantalla de arranque (se aplica como máscara CSS). `null` dibuja la cara de Kotty. |
| `bootDuration` | ms | `2000` | Duración de la pantalla de arranque; `0` la omite. |
| `version` | string o `null` | `null` | Versión que muestra *Settings › About* (fila oculta si es `null`). `index.html` pone el commit desplegado, leído de `VERSION.txt`; sirviendo el repo en local no existe y la fila no aparece. |
| `radioStats` | `{stations, countries, languages}` (enteros ≥ 0) o `null` | `null` | Tamaño del directorio de radio que muestra *Settings › About*: Stations, Countries y Languages. Otro valor equivale a `null` y oculta esas filas. |

### 4.2 Métodos

| Método | Descripción |
|---|---|
| `adoptQueue(songIds)` | Declara que el adaptador ya reproduce esa cola sin que el Kotty Player la iniciara (p. ej., detectada al arrancar). Permite a *Now Playing* resolver la canción. |
| `destroy()` | Libera las suscripciones al adaptador y los temporizadores. No libera el adaptador. |
| `focus(options)` | Da el foco al Kotty Player (para el teclado). |

Exportación del módulo: `KottyPlayer`.

### 4.3 Eventos

Los dos eventos usan `bubbles: true` y `composed: true`, así que atraviesan el shadow DOM y llegan a `document`.

| Evento | `detail` | Cuándo |
|---|---|---|
| `player-setting-change` | `{ setting: 'skin', value }` | *Settings › Style* |
| | `{ setting: 'caseColor', value }` | *Settings › Color* |
| | `{ setting: 'sort', value: {playlists, artists, songs} }` | *Settings › Sort Order* |
| | `{ setting: 'device', value: id }` | *Settings › Play On* |
| `player-devices-open` | — | Al entrar en *Play On*: la página debería refrescar `devices`. |
| `player-radio-open` | `{ type: 'radio-list' \| 'radio-stations', id }` | Al entrar en una lista de Radio: la página la carga en `radio` (§9.1). |

Para `skin` y `caseColor`, el Kotty Player **ya aplicó** el cambio cuando emite el evento. Para `sort` y `device`, el Kotty Player actualiza su vista de forma optimista, y la página aplica el cambio y confirma reasignando `sortSettings` o `devices`.

### 4.4 Entrada

| Origen | Manejo |
|---|---|
| **Rueda** (`ClickWheel.svelte`) | Un único manejador de *pointer events* con captura. La zona se decide por la distancia normalizada al centro: centro < 0.277 < disco < 0.786 < anillo, este último dividido en cuatro botones por ángulo. Girar acumula ángulo y cada **15°** es un paso de `scroll()`; el umbral para considerar que se gira es de 10°. Mantener ⏮/⏭ **500 ms** inicia el avance o retroceso rápido. La normalización es por eje, para admitir la rueda ligeramente ovalada. |
| **Teclado** (`Player.svelte`) | ↑/↓, RePág/AvPág, Inicio/Fin, Enter, Esc/Retroceso (menu), Espacio (play/pausa), ←/→ (anterior/siguiente). Se ignoran si hay modificadores. |
| **Rueda del ratón / trackpad** | Listener *no pasivo*. Acumula `deltaY` y da un paso cada 40 px. |
| **Lectores de pantalla** | Botones ocultos visualmente (Menu, Previous, Play/Pause, Next, Select), `role="listbox"` en los menús y `aria-selected`. |

---

## 5. Modelo de estado y menús

### 5.1 `PlayerModel`

Estado principal (`$state`): `catalog`, `playback`, `player` (espejo de los *stores* del adaptador: `isPlaying`, `time`, `duration`, `hasLoadedItem`, `shuffle`, `repeat`, `volume`, `index` y `outside`), `playingQueue`, `settings` (Backlight y Clicker), `stack` (pila de navegación), `wheelMode` (`'volume'` o `'scrub'`), `overlayVisible`, `backlightOn`, `booting`, `skin`, `caseColor`, `sortSettings` y `devices`.

Derivados (`$derived`): `top` (pantalla actual), `screen = buildScreen(top.route, state)`, `selectedIndex` (resuelto **por clave**, para que reordenar o recargar el catálogo mantenga resaltado el mismo elemento), `firstVisible` (ventana de 6 filas), `hasPlayback`, `nowPlayingSong` y `outsideSong`.

### 5.2 Rutas y pantallas

```mermaid
flowchart LR
  main["main<br/>Kotty Player"] --> playlists["playlists"] --> playlist["playlist {id}"]
  main --> artists["artists"] --> artist["artist {id}"]
  artists --> all["songs (All)"]
  main --> songs["songs"]
  main --> settings["settings"]
  main -. "si hay reproducción" .-> np["now-playing"]
  main -. "si hay kotty.radio" .-> radio["radio"] --> rlist["radio-list {id}<br/>(Genres, Countries, Languages)"] --> rst["radio-stations {id, title}"]
  radio --> rst
  rst -- "play" --> np
  settings --> devices["devices<br/>(Play On)"]
  settings --> sort["sort<br/>(Sort Order)"]
  settings --> reset["reset"]
  settings --> about["about"]
  playlist & artist & songs & all -- "play" --> np
```

Cada pantalla es `{ title, kind: 'list' | 'now-playing' | 'about', items }`. Cada elemento tiene una `key` estable, una `label` y una `action`:

| `action` | Efecto |
|---|---|
| `navigate` | Apila `item.route`. |
| `play` | Reproduce `item.songId`; la cola son todos los elementos `play` de la pantalla. |
| `setting` | Cambia `item.setting` (`shuffle`, `repeat`, `backlight`, `clicker`, `skin`, `caseColor`, `sort`, `device`). |
| `reset` / `back` | Restaura los ajustes del aparato / desapila. |
| `none` | Fila informativa, no seleccionable (*No Music*, dispositivos restringidos). |

Campos opcionales: `value` (texto a la derecha), `chevron` (›) y `check` (✓).

### 5.3 Esquema del catálogo

```ts
type Catalog = {
  songs:     { id: string;            // URI de Spotify (spotify:track:… / spotify:episode:…)
               name: string; artistName: string; albumName: string;
               durationInMillis: number;
               artistIds?: string[]; mediaType?: 'track' | 'episode'; url?: string }[];
  artists:   { id: string; name: string; songIds: string[] }[];
  playlists: { id: string; name: string; songIds: string[];
               nativeContext?: false;       // false: reproducir por URIs, no por contexto
               trackCount?: number; url?: string; curatorName?: string }[];
};
```

- Los **episodios** de podcast se agrupan como "artistas" por programa, porque el Kotty Player original solo tiene Songs y Artists.
- Las filas locales, no reproducibles o duplicadas se descartan (`toCatalog`).
- **Tus Me Gusta** se divide en playlists de 100 canciones con `nativeContext: false`, porque no tiene un contexto de playlist reproducible.

### 5.4 Selección y cola

`queue-controller.js` **serializa** las selecciones: cada petición espera a que la anterior termine o falle antes de llamar a `setQueue` y luego a `changeToQueueItem`, y una petición nueva invalida las pendientes. Así se evita que eventos tardíos de una pista se comparen con la cola siguiente.

---

## 6. Contrato del adaptador de reproducción

El Kotty Player funciona con cualquier objeto que cumpla este contrato. Hay dos implementaciones: `spotify-player.js` y `radio-player.js`; este último también exporta el adaptador combinado que usa la página.

**Stores**, con el contrato de Svelte: `subscribe(fn)` emite el valor de inmediato y devuelve la función para cancelar. Incluyen además `get()` para leer el valor de forma síncrona.

| Store | Tipo | Notas |
|---|---|---|
| `isPlaying` | boolean | |
| `currentPlaybackTime` / `currentPlaybackDuration` | segundos | El adaptador Spotify interpola el tiempo cada 500 ms. |
| `hasLoadedItem` | boolean | Hay una pista **de la cola** cargada. |
| `currentItemIndex` / `queuePosition` | número | Índice en la cola del menú. |
| `shuffleMode` | boolean | |
| `repeatMode` | `'none' \| 'one' \| 'all'` | |
| `volume` | 0..1 | |
| `outsideItem` *(opcional)* | `{name, artistName, albumName}` o `null` | Pista que suena **fuera de la cola**. |
| `isLive` *(opcional)* | boolean | Radio en directo: *Now Playing* muestra **Live** en vez del tiempo restante y no se puede buscar. |
| `liveTitle` *(opcional)* | string o `null` | Título que envía la emisora ("Artista - Canción"). |
| `isBuffering` *(opcional)* | boolean | `true` mientras el audio carga o se atasca: *Now Playing* muestra **Buffering…** (texto fijo, sin animación) en lugar de la barra. La radio lo activa al elegir emisora y con el evento `waiting` del `<audio>`, y lo apaga con `playing`, al pausar o ante un error; mientras tanto el contador de escucha se detiene. |

**Métodos:** `setCatalog(catalog)`, `setQueue(ids)`, `changeToQueueItem(id, index)`, `resume()`, `pause()`, `seekToTime(s)`, `skipToNextItem()`, `skipToPreviousItem()`, `setShuffle(bool)`, `setRepeatMode(mode)`, `setVolume(0..1)`, `clearQueue()`, `dispose()`.

**Solo en el adaptador de radio:** `unlock()`, que debe llamarse dentro de un gesto del usuario para que iOS permita después iniciar el audio (§9.1).

**Solo en el adaptador combinado:** `setSpotify(adapter)`, `useSpotify()`, `active` y `radio` (§9.1).

**Solo en el adaptador Spotify:** `devices()`, `currentDevice()`, `setDevice(id, {supportsVolume})`, `currentPlayback()`, `adopt(ids, device)` y `refreshRemote()` (§8).

---

## 7. Integración con Spotify

### 7.1 Autenticación: Authorization Code + PKCE

```mermaid
sequenceDiagram
  autonumber
  participant B as Navegador (spotify-auth.js)
  participant ACC as accounts.spotify.com
  B->>B: verifier, state = 32 bytes aleatorios<br/>challenge = BASE64URL(SHA-256(verifier))
  B->>B: sessionStorage: clientId, pending {verifier, state, uri, created}
  B->>ACC: GET /authorize?response_type=code&client_id&redirect_uri<br/>&scope&state&code_challenge_method=S256&code_challenge
  ACC-->>B: 302 → /?code=…&state=…
  B->>B: valida state y antigüedad (< 10 min) y limpia la URL
  B->>ACC: POST /api/token grant_type=authorization_code<br/>code, redirect_uri, client_id, code_verifier
  ACC-->>B: access_token, refresh_token, expires_in, scope
  Note over B: Antes de cada llamada: si quedan < 60 s,<br/>POST /api/token grant_type=refresh_token (una sola en curso)
```

- **No se usa el Client Secret.** PKCE permite clientes públicos.
- **Redirect URI:** `new URL('./', location.href)`, la raíz del sitio con barra final (`https://player.kotty.ai/`), sin query ni hash. Para HTTP solo se acepta loopback (`127.0.0.1` o `[::1]`), porque Spotify no admite `localhost`.
- **Scopes:** `streaming`, `user-read-private`, `user-read-email`, `playlist-read-private`, `playlist-read-collaborative`, `user-library-read`, `user-read-playback-state` y `user-modify-playback-state`.
- **`api(path, options)`:**
  - Limita las URLs a `https://api.spotify.com/v1/`.
  - Ante un 401 renueva el token y reintenta una vez.
  - Traduce los códigos 403, 429 y otros errores a mensajes legibles.
  - Los comandos `PUT`/`POST` a `me/player…` devuelven `null`, porque Spotify a veces responde con texto en lugar de JSON.

### 7.2 Endpoints de la Web API

| Método y ruta | Uso |
|---|---|
| `GET me` | Identidad, para reconocer las playlists propias. |
| `GET me/playlists?limit=50` | Playlists del usuario, paginadas. Se filtran las de su propiedad. |
| `GET playlists/{id}/items?limit=50&additional_types=track,episode` | Canciones y episodios de cada playlist, paginado. |
| `GET me/tracks?limit=50` | Tus Me Gusta, paginado. |
| `PUT me/player/play?device_id=` | Reproducir: `{context_uri, offset:{uri}}` o `{uris[≤100], offset:{position}}`; sin cuerpo para reanudar. |
| `PUT me/player/pause` · `seek?position_ms=` · `volume?volume_percent=` | Controles con un dispositivo remoto. |
| `POST me/player/next` · `previous` | Saltos con un dispositivo remoto. |
| `PUT me/player/shuffle?state=` · `repeat?state=off\|context\|track` | Shuffle y repeat. |
| `GET me/player/devices` | Dispositivos Spotify Connect. |
| `PUT me/player` `{device_ids:[id], play}` | Transferir la reproducción. |
| `GET me/player?additional_types=episode` | Estado actual: sondeo remoto y detección al arrancar. |
| `GET me/player/queue` | Próximas pistas, para detectar el fin de la lista con un dispositivo remoto. |

### 7.3 Web Playback SDK

- Se carga bajo demanda desde `https://sdk.scdn.co/spotify-player.js`, con un tiempo máximo de 20 s.
- Crea el dispositivo **"Kotty Player"** (los registros viejos con el nombre anterior, "iPod Classic · Spotify", también se ocultan) con un `getOAuthToken` que llama a `accessToken()`.
- Eventos usados:
  - `ready` y `not_ready`.
  - `player_state_changed`: es la fuente de estado en modo local.
  - `initialization_error`, `authentication_error`, `account_error`, `playback_error` y `autoplay_failed`.
- **DRM:** si falla la inicialización, `drmSupported()` prueba `requestMediaKeySystemAccess` con Widevine, FairPlay y PlayReady para dar un mensaje claro.
- `activateElement()` se llama dentro del gesto del usuario: lo necesita iOS para permitir audio.
- En `pagehide` se llama a `player.disconnect()`, para que Spotify no acumule dispositivos fantasma.

### 7.4 Reproducción de una selección

```mermaid
sequenceDiagram
  autonumber
  participant M as PlayerModel
  participant Q as queue-controller
  participant A as Adaptador Spotify
  participant API as Web API
  participant SDK as SDK / dispositivo
  M->>Q: play(queue, index)
  Q->>A: setQueue(ids)
  Note over A: ¿La cola es una playlist propia en su orden<br/>y sin nativeContext:false? → contexto nativo
  Q->>A: changeToQueueItem(id, index)
  A->>A: pendingSelection = {id} (expira a los 15 s)
  alt contexto nativo
    A->>API: PUT play {context_uri: spotify:playlist:…, offset:{uri}}
  else lista de URIs
    A->>API: PUT play {uris: ventana de ≤100, offset:{position}}
  end
  SDK-->>A: player_state_changed (o sondeo remoto)
  A->>A: sync(): ignora estados de otra pista hasta confirmar la pendiente
  A-->>M: stores: index, tiempo, isPlaying, hasLoadedItem
```

Reglas del adaptador:

- **Contexto nativo o URIs.** Una playlist propia en su orden original se reproduce como contexto (`spotify:playlist:…`), y Spotify continúa en orden. Las colas reordenadas (A–Z), Songs, Artists y Tus Me Gusta se envían como **URIs**, en ventanas de hasta **100**.
- **Fin de ventana.** Si la pista anterior era la última de la ventana enviada, se manda la siguiente ventana.
- **Fin de lista y Autoplay.** Si en `next_tracks` ya no queda ninguna pista de la cola, la lista terminó: el adaptador **pausa** y descarga la pista, como el Kotty Player original. Así se evita que Spotify continúe con su Autoplay ("Basada en…").
- **Relinking.** Spotify puede reproducir otra versión de la pista según el mercado. Se reconoce por `uri`, por `linked_from.uri` o, si falta, por **nombre y duración ±2 s** (eligiendo la más cercana a la fila actual).
- **Pista elegida desde otra app.** Si la pista no está en la cola pero la lista no terminó, el adaptador pasa a modo **adoptado**: publica `outsideItem` y **no** pausa.
- **Saltos.** ⏮/⏭ resuelven cualquier selección pendiente (`settlePending`), para que `sync()` no siga ignorando la pista nueva.

---

## 8. Spotify Connect: dispositivos remotos

```mermaid
stateDiagram-v2
  state "Local (SDK de esta página)" as Local
  state "Remoto (otro dispositivo)" as Remote
  [*] --> Local
  Local --> Remote: setDevice(id) con PUT me/player
  Remote --> Local: setDevice(deviceId)
  Local --> Remote: el SDK pierde el estado y me/player indica otro dispositivo
  Remote --> Remote: me/player indica otro dispositivo (follow)
  Remote --> Remote: sondeo cada 1 s (5 s con la pestaña oculta)
  note right of Local
    target = deviceId del SDK
    estado por player_state_changed
  end note
  note right of Remote
    target = otro dispositivo
    estado por GET me/player (remoteSnapshot)
    GET me/player/queue solo al cambiar de pista
  end note
```

- **Comandos unificados.** El objeto `control` decide la vía para `pause`, `resume`, `seek`, `next`, `previous` y `volume`: los métodos del SDK si el destino es local, o la Web API con `device_id=target` si es remoto.
- **`remoteSnapshot(data, nextTracks)`.** Convierte la respuesta de `GET me/player` a la forma del estado del SDK (`paused`, `position`, `duration`, `shuffle`, `repeat_mode` y `track_window.current_track/next_tracks`), para que la misma función `sync()` sirva en los dos modos.
- **`devices()`.**
  - Pone primero este navegador.
  - Descarta otros dispositivos con el **mismo nombre**, que son pestañas antiguas que Spotify aún lista.
  - Expone `restricted` y `supportsVolume`.
- **Volumen.** Si el dispositivo no lo admite (`supports_volume: false`), `setVolume` no hace nada.
- **Adopción al arrancar.** `spotify.js › detectPlayback()` consulta `me/player`. Si suena algo en otro dispositivo, que no sea un registro viejo del Kotty Player, el Kotty Player lo adopta:
  - Usa como cola la playlist del contexto si es propia, o Songs si la pista está en el catálogo.
  - Llama a `kotty.adoptQueue(ids)` y `adapter.adopt(ids, device)`, **sin enviar comandos**.
  - En modo adoptado, salir de la cola publica `outsideItem` en lugar de pausar.

---

## 9. La página `index.html` y el panel ⚙

- **`spotify.js`** coordina:
  - El ciclo de sesión: `start` → `connectPlayer` → `refreshLibrary` → `mount` → `detectPlayback`.
  - Un contador `generation` que cancela operaciones obsoletas, por ejemplo al desconectar a mitad de una carga.
  - La caché del catálogo en `sessionStorage`, por propietario.
  - La lista de dispositivos (`showDevices`, `playOn`) para el selector *Reproducir en* y para `kotty.devices`.
- **`connection-panel.js`** gestiona:
  - El *popover* nativo en modo `manual`: un clic fuera **no** lo cierra (sigue a la vista mientras carga la biblioteca). Se cierra con el engrane, la ✕ o Esc (con el foco en el panel o en el engrane; en el Kotty Player, Esc es *menu*). El navegador restaura el foco.
  - `showPanel(tabId)` lo abre en una pestaña: `spotify.js` lo usa al volver de Spotify (`?code=` o `?error=`), para mostrar la carga o el motivo del fallo. Abierto así no mueve el foco: enfocar una pestaña sin clic haría que el navegador dibujara el anillo de foco del teclado. Al terminar la carga, la barra queda llena junto al resumen.
  - Las pestañas accesibles.
  - **Aspecto** (`applyLook`) y **orden** (`applySort`), que emite `player:sort-change`, un evento cancelable: la página llama a `preventDefault()` para confirmar que aplicó el orden.
  - **Radio:** máximo de elementos y orden; emite `player:radio-settings-change` (cancelable, igual que el orden) y la página llama a `radioMenu.configure()`.
  - Escucha `player-setting-change` para reflejar en el panel lo que se cambia desde el Kotty Player.
- **Diseño adaptable.** Hasta 480 px de ancho:
  - El Kotty Player se fija arriba con 12 px de margen y su ancho es `min(100vw − 24px, alto disponible × 844/1393)`.
  - El engrane pasa a la esquina inferior derecha y el panel se abre por encima.
  - Se respetan las zonas seguras (`env(safe-area-inset-*)`).

```mermaid
sequenceDiagram
  participant I as kotty-player
  participant C as connection-panel.js
  participant P as spotify.js
  I->>C: player-setting-change {skin|caseColor}
  C->>C: actualiza los selectores y guarda en localStorage
  I->>C: player-setting-change {sort}
  C->>P: player:sort-change (cancelable)
  P->>I: catalog = sortCatalog(...) · sortSettings
  I->>P: player-setting-change {device}
  P->>P: playOn(id) → adapter.setDevice(id)
  P->>I: devices = lista actualizada (✓)
```

### 9.1 Radio por internet

La radio funciona sin cuenta de Spotify: el Kotty Player se monta al cargar la página, con un catálogo vacío y el adaptador combinado. Al cargar la biblioteca de Spotify solo cambia `kotty.catalog`; el elemento ya no se recrea.

**Servidor.** Un [radio-browser-mcp](https://github.com/garrapato/radio-browser-mcp) con su API web (`WEB_API=true`), que debe aceptar el origen de la página en `WEB_ALLOWED_ORIGINS`. `radioApiBase()` elige, en este orden: `localStorage['kotty-player.radio.api']` (un navegador, para desarrollo), `<meta name="kotty-radio-api">` de `index.html` (lo escribe `build_bundle.py` desde `RADIO_API` al desplegar) y, si no hay ninguno, `https://music.kotty.ai`.

| Uso | Petición |
|---|---|
| Géneros, países, idiomas, artistas | `GET /api/v1/tags?limit=150` · `countries?limit=300` · `languages?limit=120` · `artists?limit=500` |
| Emisoras de una lista | `GET /api/v1/stations?tag=…|countryCode=…|language=…&order=clickcount&limit=<máximo>`; `order=random` para Shuffle Stations |
| Emisoras de un artista | `GET /api/v1/recommend?artist=…&limit=<máximo>` (el servidor devuelve como máximo 20) |
| Reproducir | `POST /api/v1/play {id}` → `{sessionId, token, listenUrl}` |
| Título en curso | `GET /api/v1/sessions/:id` con `Authorization: Bearer <token>`, cada 15 s |
| Parar | `DELETE /api/v1/sessions/:id` (con `keepalive`, para que salga aunque se cierre la página) |
| Totales para *About* | `GET /api/v1/stats` → `{stations, countries, languages, tags}`, una vez al cargar la página (el servidor lo guarda 1 h). Sin respuesta, *About* no muestra esas filas |

**Datos del menú** (`kotty.radio`), creados por `createRadioMenu()` de `radio.js`:

```ts
type Radio = {
  genres | countries | languages | artists: { id: string; name: string }[] | null | { error: string };
  stations: Record<string, { id: `radio:${string}`; name: string; detail?: string }[] | null | { error: string }>;
};
```

- `null` significa que se está cargando (*Loading…*) y `{ error }` que falló (*No Connection* / *Unavailable*). Volver a entrar reintenta.
- El `id` de un género, país, idioma o artista es la clave de su lista de emisoras: `genre:rock`, `country:AR`, `language:spanish`, `artist:Soda Stereo`. Las listas fijas son `top` y `random`.
- Las facetas se cargan sin las muy pequeñas (menos de 30 emisoras por género o 10 por país o idioma). Una lista cargada no se vuelve a pedir, salvo `random`.
- **Ajustes de la radio** (`radio-settings.js`, pestaña Radio): `{ limit: 25 | 50 | 100, order: 'original' | 'alphabetical' }`. `createRadioMenu` guarda las listas tal como llegan (más populares primero) y `arrangeRows()` las corta al máximo y, con `alphabetical`, ordena A–Z lo que queda; `random` nunca se ordena. `configure(settings)` publica al instante; solo recarga, en segundo plano, las listas de emisoras pedidas con un máximo menor que venían llenas.
- Cada emisora es una fila `play` con `songId` `radio:<stationuuid>`, así que la cola es la lista entera y ⏭/⏮ cambian de emisora. *Now Playing* resuelve la emisora con `#songFor()`: nombre, `liveTitle` (o el detalle) y el detalle (país · género).

**Adaptador de radio** (`createRadioPlayer`):

```mermaid
sequenceDiagram
  participant I as kotty-player
  participant C as combinePlayback
  participant R as createRadioPlayer
  participant S as music.kotty.ai
  I->>C: setQueue(['radio:…', …])
  C->>C: pausa Spotify · activa la radio
  I->>C: changeToQueueItem(id, i)
  C->>R: changeToQueueItem
  R->>S: DELETE sesión anterior · POST /api/v1/play
  S-->>R: listenUrl
  R->>R: audio.src = listenUrl · play()
  loop cada 15 s
    R->>S: GET /api/v1/sessions/:id
    S-->>R: title → liveTitle
  end
```

- Cada selección crea una sesión nueva y cierra la anterior. Una respuesta lenta que llega después de una selección más nueva se descarta y su sesión se cierra.
- `pause()` suelta el stream (quita `src`) para liberar la conexión; `resume()` reconecta a la misma `listenUrl`, en el punto en directo. Si el stream falla (por ejemplo, la sesión caducó en pausa), se crea una sesión nueva una vez y, si vuelve a fallar, se informa el error.
- `currentPlaybackTime` cuenta los segundos escuchados; `currentPlaybackDuration` es 0 y `seekToTime` no hace nada.
- ⏭/⏮ dan la vuelta a la lista; con Shuffle eligen una emisora al azar. Repeat no tiene efecto.
- **iOS:** un `<audio>` solo puede empezar sin gesto si ya sonó dentro de uno. `spotify.js` llama a `unlock()` en cada `pointerdown` y `keydown`: la primera vez reproduce 0,05 s de silencio (un MP3 de 418 bytes incrustado) en el mismo elemento.

**Adaptador combinado** (`combinePlayback(radio)`): es el `kotty.playback` de la página. `setQueue()` elige la fuente por los ids: una cola `radio:` pausa Spotify y activa la radio; cualquier otra vacía la radio y activa Spotify (o falla con *Conecta Spotify…* si no está conectado). Sus stores reflejan los de la fuente activa, con valores por defecto para los que esa fuente no tiene. `spotify.js` llama a `setSpotify(adapter)` al conectar y a `setSpotify(null)` al desconectar, y `useSpotify()` antes de adoptar lo que ya suena en otro dispositivo.

---

## 10. Diseño visual

### 10.1 Unidades y proporciones

- **Todas las medidas usan `cqw`**: el contenedor `.frame` tiene `container-type: inline-size`, así que el Kotty Player escala solo con su ancho (`--player-width`, por defecto `min(320px, 100vw − 32px)`).
- **Proporción de la carcasa:** `844 / 1393`, la misma de la imagen realista, de modo que los dos estilos miden exactamente lo mismo (320 × 528 px por defecto).
- **Geometría común de los dos estilos** (en % del ancho de la carcasa):

| Elemento | Posición y tamaño |
|---|---|
| Pantalla | left 16.94 · top 9.53 · 65.99 × 52.24 · radio 1.9cqw |
| Rueda | left 8.89 · top 72.09 · 81.40 × 82.89 (1.8 % ovalada) |
| Disco táctil | inset 10.7 % (borde al 78.6 % del radio) |
| Botón central | inset 36.17 % (27.7 % del radio) |

### 10.2 Estilos (*skins*)

| | `photo` (realista) | `drawn` (sintético) |
|---|---|---|
| **Carcasa** | `ipod-photo.webp` (844 × 1393, esquinas transparentes; 73 KB incrustados) | Degradado y sombras interiores de CSS (bordes redondeados en 3D) |
| **Rueda** | Invisible: solo recibe la entrada; la imagen es la parte visible | Anillo toroidal (gradientes radial y cónico), disco y botón a ras |
| **Pantalla** | Igual en los dos: LCD real en HTML | |

### 10.3 Variables CSS

| Variable | Dónde | Uso |
|---|---|---|
| `--plastic`, `--plastic-light`, `--plastic-dark` | `.player` | Tono base de carcasa y rueda; los otros dos se derivan con `color-mix()`. |
| `--case`, `--case-light` | `.player` | Carcasa; los colores la dejan plana. |
| `--case-line`, `--case-label`, `--case-label-pressed` | `.player[data-case]` | Líneas y etiquetas de la rueda: 22 %, 45 % y 65 % hacia negro. |
| `--wheel-line` | `.wheel` | Líneas grabadas (`#AFAFAF` en blanco). |
| `--ink`, `--ink-soft`, `--highlight`, `--paper` | `.lcd` | Tinta `#2A2A2D`, fila desactivada `#6C6C70`, selección `#3C3B3B` y fondo del LCD (con o sin retroiluminación). |
| `--lcd-radius` | `.bezel` | Radio de la pantalla. |

**Colores de carcasa:** blanco `#E6E6E6`, rojo `#D0545B`, azul `#4F86C6`, naranja `#F07D32`, amarillo `#F5C518`, verde `#5BAE6E` y gris acero `#71797E`.

### 10.4 Recursos incrustados

- **Fuente ChicagoFLF** (dominio público), como *data URL*. Chrome ignora `@font-face` dentro del shadow root, así que se registra en `document.fonts` con la API `FontFace`.
- **Clic de la rueda**: ruido filtrado sintetizado con Web Audio (12 ms), sin archivo de audio.
- **Logo de arranque**: la cara de Kotty (`icons/kotty-icon.svg`) en el gris de selección, con los ojos calados.

---

## 11. Persistencia

| Clave | Almacén | Contenido |
|---|---|---|
| `kotty-player.spotify.clientId` | sessionStorage | Client ID |
| `kotty-player.spotify.token` | sessionStorage | `access_token`, `refresh_token`, `expires_at`, `scope` |
| `kotty-player.spotify.pending` | sessionStorage | `verifier`, `state` y URI durante el login |
| `kotty-player.spotify.catalog.v3` | sessionStorage | Catálogo en caché (por propietario) |
| `kotty-player.skin.v1` | localStorage | `photo` \| `drawn` |
| `kotty-player.case.v1` | localStorage | Color de carcasa |
| `kotty-player.spotify.sort.v1` | localStorage | `{playlists, artists, songs}` |
| `kotty-player.settings.v1` | localStorage | `{backlight, clicker}`; `Infinity` se guarda como `null` |
| `kotty-player.radio.settings.v1` | localStorage | `{limit, order}` de la pestaña Radio |
| `kotty-player.radio.api` | localStorage | *(Opcional, desarrollo)* Servidor de radio en lugar del del despliegue |

La sesión se guarda **por pestaña** a propósito: cerrar la pestaña cierra la sesión.

**Claves anteriores.** Hasta el cambio de nombre a Kotty Player, estas claves empezaban por `ipod.` (o `classic-ipod.` la de `settings.v1`). `storage-migration.js` es lo primero que carga `index.html`: mueve una sola vez cada clave vieja a su nombre nuevo (si ya existe la nueva, gana la nueva), así que nadie pierde sus ajustes ni su sesión.

---

## 12. Construcción, pruebas y despliegue

### 12.1 Desarrollo

```bash
python3 server.py
```

```bash
cd player-src && npm install && npm run build
```

```bash
cd player-src && npm run watch
```

- `server.py` sirve el proyecto en `http://127.0.0.1:8080` con `Cache-Control: no-cache`. Es la Redirect URI de desarrollo `http://127.0.0.1:8080/`; `/index.html` redirige a `/`.
- `npm run build` genera `../kotty-player.js`: Vite en modo librería, un solo módulo ES2022 sin minificar, con el CSS inyectado (`css: 'injected'`) y los recursos incrustados con `?inline`.
- **`kotty-player.js` se versiona en Git**, porque el sitio es estático y no se compila en el servidor.

### 12.2 Pruebas

```bash
cd player-src && npm test
```

```bash
node --test tests/*.test.mjs
```

| Suite | Pruebas | Cubre |
|---|---|---|
| `player-src/test/lib.test.js` | 17 | Pantallas y rutas, ventana visible, restauración por clave, ajustes y persistencia, controlador de cola, preview player, Style/Color/Sort Order/Play On |
| `tests/spotify.test.mjs` | 31 | Catálogo, autenticación y `api()`, contexto nativo y ventanas de URIs, fin de lista y Autoplay, relinking, saltos con selección pendiente, Connect (transferencia, comandos remotos, sondeo, seguimiento), adopción y `outsideItem` |
| `tests/sort-settings.test.mjs` | 3 | Orden A–Z, preferencias y `nativeContext` |
| `tests/radio.test.mjs` | 9 | Claves de listas y consultas, facetas y filas, cliente de la API (errores, Bearer), menú bajo demanda, adaptador de radio (sesiones, pausa en directo, reconexión, selecciones solapadas, desbloqueo) y adaptador combinado |

Las pruebas usan dobles del SDK y de `api()`: no necesitan red ni cuenta.

### 12.3 Caché y versiones de módulos

Los navegadores guardan en caché los módulos ES. En desarrollo, cada `import` lleva un `?v=<etiqueta>` que se cambia en cada entrega. El empaquetado **reescribe** todas las referencias a módulos con `?v=<sha256[:12]>` del contenido, de modo que cada despliegue invalida la caché de forma determinista.

### 12.4 Empaquetado y despliegue

```bash
python3 scripts/build_bundle.py
```

Reúne en `dist/site/` (o en `--out-dir`) los archivos públicos y `VERSION.txt` (build, fecha, rama, commit y si había cambios sin commit). Con `RADIO_API` en el entorno, escribe ese servidor de radio en `index.html`. Antes de escribirlos, **valida** que todas las referencias locales de HTML y JS existan en el paquete y que no haya rutas absolutas. El `Dockerfile` ejecuta este mismo paso y nginx sirve el resultado; ver [DEPLOY.md](../../DEPLOY.md).

```mermaid
flowchart LR
  SRC["player-src/ (Svelte)"] -- "npm run build" --> JS["kotty-player.js"]
  JS & PAGE["*.html, *.js, icons"] -- "build_bundle.py<br/>?v=hash · validación" --> SITE["/site"]
  SITE -- "imagen Docker (nginx)" --> WEB["tu dominio (HTTPS)"]
```

---

## 13. Seguridad

- **Sin secretos en el cliente.** Solo el Client ID, que es público; el Client Secret nunca se pide ni se guarda, y `authorize()` rechaza todo lo que no sean 32 caracteres hexadecimales.
- **PKCE S256 + `state`.** Se valida `state` y una antigüedad de 10 minutos, y la URL se limpia con `history.replaceState`.
- **`api()` limita los destinos** a `https://api.spotify.com/v1/`.
- **Tokens en `sessionStorage`.** No sobreviven a la pestaña, y `forget()` incrementa `sessionVersion` para descartar renovaciones en curso al desconectar.
- **Sin `innerHTML` con datos de Spotify.** Los nombres se insertan como texto (Svelte, `textContent` y `new Option()`).
- **Sin servidor propio para Spotify:** no hay datos de usuario fuera del navegador. El servidor de radio solo recibe qué emisora se escucha (y la IP); el token de cada sesión de radio vive en memoria y solo viaja a ese servidor.
- **Radio sin `innerHTML`:** los nombres de emisoras y títulos ICY (texto de terceros) se pintan como texto con Svelte.

---

## 14. Limitaciones conocidas

- **Cuenta Premium y DRM** obligatorios para reproducir. Los navegadores integrados en otras apps no funcionan.
- **Modo de desarrollo de Spotify.** Solo las cuentas añadidas en *User Management* pueden usar la app. Para un uso abierto haría falta solicitar *Extended Quota* a Spotify.
- **Solo playlists propias o colaborativas.** Spotify ya no permite leer los elementos de playlists ajenas.
- **Estado remoto por sondeo (1 s).** Los cambios hechos desde otra app tardan hasta un segundo en verse, y la cola remota solo se consulta al cambiar de pista.
- **Dispositivos fantasma.** Spotify puede listar un rato pestañas antiguas del Kotty Player. La app las oculta en su selector, pero no puede borrarlas de las apps de Spotify.
- **Tus Me Gusta** se reproduce por bloques de 100 URIs, sin contexto nativo.
- **Radio:** depende de que el servidor de radio esté en línea y acepte el origen de la página. Las emisoras son de un directorio comunitario: alguna puede estar caída. El título solo aparece si la emisora lo envía (ICY) y llega con hasta 15 s de retraso. Pausar no "congela" el directo.

---

## 15. Guía de extensión

### Añadir un color de carcasa

1. `player-src/src/lib/model.svelte.js`: añadir la clave a `CASE_COLORS`.
2. `player-src/src/lib/settings.js`: añadir su etiqueta a `CASE_COLOR_LABEL`.
3. `player-src/src/components/Player.svelte`: `.player[data-case='nuevo'] { --plastic: #…; }`.
4. `index.html` (`<option>`) y `connection-panel.js` (`LOOK_VALUES`).
5. Compilar, actualizar `main.js` (JSDoc) y documentar.

### Añadir una opción al menú Settings

1. `menu.js`: añadir el elemento a `case 'settings'` (`action: 'setting'`, `setting`, `value`).
2. `model.svelte.js › #changeSetting`: implementar el cambio. Si es del aparato, persistirlo con `saveSettings`; si es de la página, emitirlo con `onSettingChange`.
3. Añadir una prueba en `player-src/test/lib.test.js`.

### Escribir otro adaptador de reproducción

Implementar los *stores* y métodos de §6, por ejemplo para Apple Music, YouTube o archivos locales, y asignarlo a `kotty.playback`. `preview-player.js` es la referencia más sencilla.

### Convenciones

- **Lógica pura en `lib/`** (probada en Node); **componentes solo de vista**.
- **Comentarios y mensajes de commit en español**; identificadores en inglés.
- Cada cambio visible se registra en `CHANGELOG.md`. Al cambiar módulos, se actualiza la etiqueta `?v=` de las importaciones.

---

*iPod es una marca de Apple Inc. y Spotify es una marca de Spotify AB. Este proyecto no está afiliado a ninguna de las dos y no usa código, fuentes ni imágenes de Apple: la fuente ChicagoFLF es de dominio público y la imagen realista la generó con IA el autor del proyecto.*

## Regenerar las capturas del manual

Las capturas de `docs/manual/img` se generan con Playwright desde `tools/capturas/`. No entran en la imagen Docker ni en el ZIP.

```sh
cd tools/capturas
npm install && npm run instalar-navegador   # una vez (Chromium sin ventana, ~100 MB)
npm run capturas                            # todas
npm run capturas -- 17-panel-radio          # solo las indicadas
```

- El script sirve el repo en un puerto local y abre la app real (`index.html`) a 2×, con el estado inicial fijado en `localStorage` (estilo, color).
- **Nada sale a internet.** Las peticiones a la API de radio se responden con `tools/capturas/datos-radio.json` (géneros, países, idiomas, artistas y emisoras de ejemplo) y el resto se corta, así que las capturas salen iguales cada vez y `git diff` muestra solo cambios reales.
- El Kotty Player se maneja con el teclado (↑ ↓ Enter Esc) y se recorta con 20 px de margen; el panel se recorta a su caja.
- Para añadir una captura: una entrada en `SHOTS` de `capturas.mjs` con el nombre del archivo.
- **Radio conectando.** La captura `21-radio-buffering` elige una emisora cuya petición `POST /api/v1/play` nunca recibe respuesta, así que *Now Playing* se queda en **Buffering…**.
- **Spotify simulado.** Las capturas con Spotify conectado (`00`, `03`, `06`–`11`, `16`) no usan ninguna cuenta: `connectDemo()` le da al Kotty Player un catálogo inventado (`tools/capturas/datos-spotify.json`: artistas, canciones y playlists ficticios), el orden de menús, dispositivos de ejemplo (*Bocina de la sala*, *Laptop de trabajo*) y un adaptador de reproducción falso que solo cambia su estado (siempre en 1:23, sin audio), y pone el panel como quedaría tras conectar. Así nunca aparecen datos personales en el manual.

