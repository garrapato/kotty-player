# Kotty Player

Reproductor web inspirado en el iPod Classic: radio por internet de todo el mundo y tu biblioteca de Spotify, con la rueda y los menús del aparato original. Sin cuentas propias, sin recomendaciones y sin perfil: la curiosidad la pones tú.

**Pruébalo en https://player.kotty.ai.** La radio funciona sin cuenta; para Spotify hace falta una cuenta Premium y un Client ID propio ([Manual de Usuario](docs/manual/MANUAL.md)).

<img src="docs/manual/img/01-inicio.png" alt="Kotty Player en el navegador, con el engrane del panel de configuración" width="720">

## Manifiesto: escuchar fuera de la caja de resonancia

### El problema

En 2020, cinco investigadores de la propia Spotify publicaron un estudio con los hábitos de escucha de más de 100 millones de personas: [*Algorithmic Effects on the Diversity of Consumption on Spotify*](docs/Caja_de_Resonancia.pdf) (Anderson, Maystre, Mehrotra, Anderson y Lalmas, *The Web Conference 2020*). Midieron qué tan variada es la música de cada oyente y compararon dos maneras de escuchar:

- **La orgánica**, la que eliges tú: buscas, armas tus playlists, recorres tu biblioteca.
- **La programada**, la que elige el algoritmo: playlists personalizadas o radios generadas a partir de una canción.

Esto es lo que encontraron:

- **Para casi todos, lo que escuchan por su cuenta es más diverso que lo que les programa el algoritmo.** Los autores califican la diferencia de "llamativa".
- **Quienes amplían sus gustos con los años lo hacen alejándose de lo programado** y volviendo a su biblioteca y a sus propias playlists.
- **Recomendar "lo más parecido a ti" funciona sobre todo con quien ya escucha poco variado.** En su experimento, ordenar por relevancia aumentó las reproducciones un 26 % en esos oyentes y solo un 10 % en los más diversos. El sistema premia y refuerza al especialista.
- **Paradójicamente, los oyentes más diversos son los que más se quedan y más pagan:** hasta 25 puntos menos de abandono y hasta 35 puntos más de suscripción.

Los autores son prudentes: describen asociaciones, no causas demostradas. Pero la tensión que señalan es clara. Lo que satisface hoy, más de lo mismo, va estrechando con el tiempo lo que escuchamos. Eso es una **caja de resonancia**: un espacio donde suena cada vez más fuerte lo que ya sonaba y donde lo distinto deja de llegar. Eli Pariser lo llamó *filtro burbuja*, y el estudio parte de esa idea.

No es un problema de una empresa ni de la música. Es el modo en que se diseñan hoy casi todas las plataformas: optimizar el clic de hoy, aunque se empobrezca lo que descubriremos mañana. Y la diversidad de contenidos no es un lujo. Es la condición para encontrarnos con lo que todavía no sabemos que nos gusta, con otras lenguas, otros países y otras épocas.

### La respuesta

Kotty Player nació de una pregunta: **¿cómo sería escuchar música hoy con la filosofía de un aparato que no sabía nada de ti?**

- **Navegas; no te sirven.** Hay menús (Playlists, Artists, Songs, Radio) y nada más. No hay "Para ti", ni portada personalizada, ni reproducción automática de lo "parecido". Lo que suena lo eliges tú.
- **Tu biblioteca, no la del algoritmo.** De Spotify solo aparecen tus playlists, las que colaboras y tus Me gusta: justo la escucha orgánica que, según el estudio, abre los gustos.
- **La radio como ventana al mundo.** Decenas de miles de emisoras del directorio comunitario [radio-browser.info](https://www.radio-browser.info), por género, país e idioma, programadas por personas de otras culturas. *Shuffle Stations* elige al azar, sin mirar tu historial.
- **Reglas a la vista.** El menú Artists sugiere emisoras según el género, el país y la época de cada artista, con un diccionario público, no con un perfil de tu comportamiento. Las listas salen tal como vienen o en orden alfabético.
- **Sin perfil propio.** El reproductor no tiene cuentas ni guarda un historial tuyo en un servidor: tus ajustes viven en tu navegador. (Spotify, como siempre, registra lo que reproduces con tu cuenta).

No es una cruzada contra los algoritmos. El propio estudio pide recomendadores que cuiden la diversidad a largo plazo. Esta es otra parte de la respuesta: un espacio donde la curiosidad la pones tú.

### Un homenaje

Mi *alma mater* tecnológica fue una Apple //e. A principios de los años ochenta, en el Centro de Cómputo de una universidad pública del centro de México, me tocó el manual que nadie quería, el del Monitor de la ROM, y con él aprendí a mirar debajo de las abstracciones. Lo cuento en [*El peligro invisible del Vibe Coding*](docs/El_peligro_invisible_del_Vibe_Coding_V2.pdf) (CC BY 4.0).

Años después, el iPod llevó la claridad de Apple a la música: mil canciones en el bolsillo y una rueda para recorrerlas. Kotty Player retoma esa sencillez (la rueda, los menús, la tipografía Chicago, recreada libremente como ChicagoFLF) como homenaje.

Las dos historias comparten una lección. En aquel ensayo les pido a las nuevas generaciones: *"No dejen que la herramienta les robe la curiosidad"*. Un algoritmo que decide por nosotros qué escuchar también puede robárnosla. Este reproductor es mi manera de devolverla.

*Kotty Player no es un producto de Apple ni de Spotify, ni está afiliado a ellas. iPod es una marca de Apple Inc. y Spotify es una marca de Spotify AB. El estudio citado se publicó bajo licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ([doi:10.1145/3366423.3380281](https://doi.org/10.1145/3366423.3380281)); se incluye en `docs/` con su atribución original.*

## Probarlo en tu equipo

```sh
git clone https://github.com/garrapato/kotty-player.git && cd kotty-player
python3 server.py        # http://127.0.0.1:8080/
```

Requiere Python 3. El servidor solo escucha en el equipo local y sirve la carpeta del proyecto; también sirve cualquier otro servidor HTTP estático (abrir el HTML con `file://` no carga los módulos). La radio funciona de inmediato. Para Spotify, registra `http://127.0.0.1:8080/` como Redirect URI en tu app (ver [Spotify](#spotify)).

## Documentación

- 📖 **[Manual de Usuario](docs/manual/MANUAL.md)**: cómo acceder, conectar tu cuenta de Spotify y configurar el Kotty Player.
- 🛠️ **[Manual Técnico](docs/developer/MANUAL-TECNICO.md)**: arquitectura, APIs, diagramas, construcción y pruebas.
- 🚀 **[Desplegar](DEPLOY.md)**: el sitio en tu propio servidor, con Docker o sin él.
- 📝 **[Cambios](CHANGELOG.md)**.

## Archivos

- `index.html`: la aplicación: el Kotty Player, el panel ⚙, la radio y Spotify.
- `kotty-player.js`: componente `<kotty-player>` compilado (no editar a mano). Su código fuente está en `player-src/`.
- `player-src/`: código fuente del Kotty Player en Svelte 5 (ver [Componente](#componente-del-kotty-player-player-src)).
- `spotify*.js`, `radio*.js`, `connection-panel.js`, `sort-settings.js`, `storage-migration.js`: la página (sin framework).
- `icons/`: el ícono de Kotty (`kotty-icon.svg`) y los favicons generados a partir de él, en SVG y PNG de 16, 32 y 180 píxeles; incluye apple-touch-icon. La misma cara es el logo de la pantalla de arranque.
- `server.py`: servidor HTTP local para desarrollo (sin caché).
- `scripts/build_bundle.py`: reúne en `dist/site/` solo los archivos publicables, con una versión común en los imports (`?v=<hash>`) y `VERSION.txt`. Es el mismo paso que hace el `Dockerfile`.
- `tests/`, `player-src/test/`: pruebas (ver [Pruebas](#pruebas)). `tools/capturas/`: capturas del manual con Playwright.

### Código propio, desde cero

El proyecto nació explorando el iPod que Apple Music mostraba en su página de error. De aquella etapa no queda nada: el componente se escribió desde cero en Svelte 5, sin código, catálogos, audio, imágenes ni fuentes de Apple. Las capturas del manual usan datos inventados (`tools/capturas/datos-*.json`).

Lo que no es código del proyecto está acreditado: la fuente ChicagoFLF (dominio público), la foto del estilo realista (generada con IA por el autor) y el ícono de Kotty (del autor).

## Spotify

1. Crear una app en https://developer.spotify.com/dashboard, con Web API y Web Playback SDK, y registrar exactamente `http://127.0.0.1:8080/` como Redirect URI. Spotify exige IP de loopback, no `localhost`, para retorno HTTP.
2. En modo desarrollo, autorizar la cuenta Premium en los usuarios de la app si hace falta.
3. Introducir solo el Client ID y conectar la cuenta; no se usa Client Secret.
4. Se consultan todas las playlists de tu propiedad y todas sus páginas. La carga muestra progreso y reúne canciones y episodios únicos en un catálogo común. Playlists guardadas de otros usuarios y colaborativas ajenas se excluyen.
5. Elegir la playlist desde el menú Playlists del Kotty Player. Las listas de más de 100 elementos usan el contexto nativo Spotify con la URI seleccionada, sin truncarse. Spotify gestiona avance automático, shuffle y repeat del contexto original. Cambios posteriores de la lista en Spotify pueden requerir actualizar el catálogo.
6. Usar **Actualizar mis playlists** para releer el catálogo; en iPhone, **Activar audio** si el navegador bloquea la reproducción.

Las entradas repetidas comparten metadatos entre listas; una misma URI aparece una vez dentro de cada lista. Las listas vacías siguen en el menú. Archivos locales y elementos no disponibles se omiten; podcasts aparecen en Songs y Artists los agrupa por programa. No se consulta la biblioteca de podcasts seguidos fuera de playlists. Si una lista devuelve 403/404, se informa y se conservan las demás. Un límite de consultas (429) detiene la carga para poder reintentar después.

Songs y Artists permiten elegir cualquier canción aunque el menú supere 100 elementos. El adaptador conserva los índices del catálogo completo y envía a Spotify una ventana de hasta 100 pistas que contiene la selección. La reproducción automática y shuffle se limitan a esa ventana; elegir otra canción crea su ventana. Para reproducción continua de una playlist completa, entra desde **Playlists**, que conserva el contexto nativo de Spotify.

Se guardan tokens y catálogo en sessionStorage de esta pestaña; para catálogos que superen su cuota se conserva una copia en memoria hasta recargar. La caché se asocia al usuario y se elimina al desconectar. Actualizar siempre consulta Spotify de nuevo. No se descargan audios ni se escribe la biblioteca en archivos del servidor. Desconectar limpia la sesión local y el SDK; revocar el permiso de la app se hace desde la cuenta Spotify.

OAuth PKCE valida state y vencimiento de 10 minutos. Los tokens se renuevan sin Client Secret. API restringida al origen Spotify; permisos de lectura de playlists y control de reproducción, sin escritura de playlists. El Kotty Player recibe el catálogo en memoria mediante `kotty.catalog`.

Para probar en un iPhone, usa una URL HTTPS pública y regístrala como Redirect URI exacta: `127.0.0.1` en el iPhone apunta al teléfono, no a tu computadora.

Archivos: `index.html` (página), `spotify.js` (interfaz), `spotify-auth.js` (OAuth/API), `spotify-player.js` (catálogo/reproductor), `spotify-library.js` (propiedad, paginación y combinación).

Referencias: [PKCE](https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow), [Redirect URI](https://developer.spotify.com/documentation/web-api/concepts/redirect_uri), [SDK](https://developer.spotify.com/documentation/web-playback-sdk/reference), [playlist items](https://developer.spotify.com/documentation/web-api/reference/get-playlists-items), [contexto de reproducción](https://developer.spotify.com/documentation/web-api/reference/start-a-users-playback).

### Tus Me Gusta

Se consulta `/me/tracks` con el permiso `user-library-read`. Para concederlo, recargar la página, pulsar Desconectar y Conectar Spotify, y aceptar el permiso en Spotify. Se leen todas las páginas de canciones guardadas; si superan 100 se muestran entradas Tus Me Gusta · 1–100, 101–200, etc., porque esta colección no es una playlist normal con contexto nativo. Cada bloque se reproduce con sus URIs, sin crear ni modificar playlists en la cuenta.

### Límites conocidos

“La reproducción cambió fuera de esta playlist. Selecciona otra canción en el Kotty Player.” significa que el SDK comunicó una URI que no está en la cola del Kotty Player. Puede aparecer al controlar Spotify desde otro cliente, por recomendaciones automáticas o por estados tardíos durante un cambio de lista. Seleccionar una pista en el Kotty Player lo sincroniza.

## Radio por internet

El menú principal del Kotty Player de `index.html` tiene **Radio**: Genres, Countries, Languages, Top Stations y Shuffle Stations, con emisoras de [radio-browser.info](https://www.radio-browser.info). Funciona sin conectar Spotify.

Los datos y el audio vienen de un servidor [radio-browser-mcp](https://github.com/garrapato/radio-browser-mcp) con su API web activada; por defecto, `https://music.kotty.ai` (otro servidor se configura con `RADIO_API` al desplegar, ver [DEPLOY.md](DEPLOY.md#3-radio)):

- `GET /api/v1/tags|countries|languages|artists|stations` para los menús, que se cargan al abrirlos.
- `GET /api/v1/recommend?artist=` para las emisoras de un artista de *Artists*: emisoras parecidas (género, país y época), como máximo 20.
- `POST /api/v1/play` crea una sesión por emisora, y un `<audio>` reproduce su MP3 desde `/listen/…`. Es HTTP normal, así que en iPhone sigue sonando en segundo plano.
- `GET /api/v1/sessions/:id` da el título que envía la emisora (cada 15 s) y `DELETE` cierra la sesión al cambiar de emisora o salir.
- `GET /api/v1/stats` da los totales del directorio (emisoras, países e idiomas) para *Settings › About*.

El servidor debe aceptar el origen de la página (`WEB_ALLOWED_ORIGINS`). Para desarrollo local, apunta la página a otro servidor desde la consola del navegador:

```js
localStorage.setItem('kotty-player.radio.api', 'http://127.0.0.1:8787'); // vacío o eliminado: el servidor del despliegue
```

y arranca radio-browser-mcp con `WEB_API=true WEB_ALLOWED_ORIGINS=http://127.0.0.1:8080`.

La pestaña **Radio** del panel tiene dos ajustes para todas las listas de la radio: **máximo de elementos** (25, 50 o 100) y **orden** (como viene, es decir, los más populares primero, o A–Z). El A–Z ordena los más populares que caben; Shuffle Stations no se ordena. Cambiar el orden o bajar el máximo no hace peticiones; subirlo recarga en segundo plano las listas de emisoras que estaban llenas. Se guardan en `localStorage` (`kotty-player.radio.settings.v1`).

Archivos: `radio-settings.js` (ajustes de la radio: validación y persistencia), `radio.js` (cliente de la API y datos del menú Radio) y `radio-player.js` (adaptador de reproducción de la radio y adaptador combinado radio + Spotify). En el componente: propiedad `kotty.radio`, evento `player-radio-open` y los stores opcionales `isLive` y `liveTitle` del adaptador. Detalles en el [Manual Técnico](docs/developer/MANUAL-TECNICO.md#radio-por-internet).

## Reproducir en otros dispositivos

En `index.html`, el panel ⚙ › Spotify tiene **Reproducir en**: elige cualquier dispositivo Spotify Connect de tu cuenta (móvil, computadora, Echo, bocinas…) y el Kotty Player pasa a controlarlo. Mientras suena en otro dispositivo, el Kotty Player consulta su estado cada segundo. Si otra app cambia el dispositivo, el Kotty Player lo sigue. "Este Kotty Player" devuelve el audio al navegador.

También se elige en el menú del propio Kotty Player: **Settings › Play On**, donde el dispositivo que suena lleva una ✓. El componente recibe la lista en `kotty.devices` (`[{ id, name, local, current, restricted }]`, o `null` para ocultar la entrada), avisa con `player-devices-open` al abrir el submenú y con `player-setting-change` (`{ setting: 'device', value: id }`) al elegir.

Los dispositivos solo aparecen si tienen Spotify abierto o están despiertos. Un Echo necesita Spotify vinculado en la app de Alexa; si no aparece, basta con decirle "Alexa, conecta Spotify" o ponerle algo una vez desde la app de Spotify.

Al conectar, si ya suena algo en otro dispositivo, el Kotty Player lo detecta y lo adopta: sigue ese dispositivo y muestra la canción en **Now Playing** sin reiniciarla. Si no está en tus playlists, Now Playing indica "Outside your playlists".

## Panel de configuración

El engrane fijo en la esquina superior derecha abre y cierra un panel flotante con cuatro pestañas:

- **Kotty Player:** aspecto y orden de los menús de Spotify.
- **Radio:** tamaño y orden de las listas de la radio.
- **Spotify:** Client ID, conexión/desconexión, actualización de playlists, activación de audio, *Reproducir en*, estado e instrucciones.
- **Apple Music:** de momento solo un aviso de *Próximamente*.

El panel solo se cierra con el engrane, su botón ✕ o Escape (popover manual): un clic fuera no lo cierra, así que sigue a la vista mientras cargan las playlists. Al volver de Spotify se abre solo en la pestaña Spotify, y al terminar la carga la barra queda llena. Cerrarlo no desconecta Spotify. `connection-panel.js` sincroniza el estado accesible del botón con el popover.

### Orden de los menús

Desde el engrane, abrir la pestaña Kotty Player y elegir Orden original o Alfabético (A–Z) por separado para Playlists, Artistas y Canciones. El ajuste de Canciones ordena Songs y las pistas dentro de cada playlist y artista, incluidos podcasts. El contexto de reproducción Spotify conserva su orden original; la ordenación es del listado del Kotty Player. Desactivar A–Z restaura el orden del catálogo cargado. La comparación usa español, ignora diferencias de mayúsculas/acentos y ordena números naturalmente.

Las preferencias se guardan en localStorage de este navegador/origen, independientemente de la sesión Spotify. Si el almacenamiento está bloqueado, se aplican durante la visita y se informa. La ordenación no modifica playlists remotas ni reinicia la cola actual. Los cambios publican los datos del menú en el store del componente sin remontarlo ni reiniciar el reproductor o su cola activa. El catálogo cacheado conserva el orden de origen. `sort-settings.js` contiene normalización, persistencia y ordenación; `connection-panel.js` gestiona pestañas y controles con navegación por teclado.

Al cambiar el orden se conserva el elemento seleccionado por ID, aunque pase a otra fila. El avance automático del contexto nativo de Spotify sigue siendo el de la playlist original.

Play/Pause: en un listado de pistas, si hay otra pista resaltada, Play inicia esa selección aunque hubiera audio cargado. Sobre la pista actual o en Now Playing, pausa y reanuda. La fixture de interfaz (`tests/player-fixture.html`) incluye dos pistas y un SDK simulado para repetirlo sin cuenta.

Al seleccionar otra canción, el adaptador espera la confirmación de su URI por el SDK antes de terminar el inicio. Los ajustes de reproducción que ya coinciden no se reenvían: hacerlo durante el cambio podía restaurar la pista anterior en Spotify.

## Componente del Kotty Player (`player-src/`)

Escrito desde cero en Svelte 5. Reproduce el aspecto del iPod de primera generación con CSS y SVG propios; no usa código, fuentes ni imágenes de Apple.

```sh
cd player-src
npm install      # solo la primera vez
npm run build    # genera ../kotty-player.js (sin minificar, legible)
npm run watch    # recompila al guardar
npm test         # pruebas de la lógica en Node
```

Uso:

```js
import './kotty-player.js';
const kotty = document.createElement('kotty-player');
kotty.catalog = catalog;    // { songs, artists, playlists }; se puede reemplazar en cualquier momento
kotty.playback = adapter;   // adaptador de reproducción: Spotify, radio o ambos combinados
document.body.append(kotty);
kotty.destroy();            // al retirarlo: libera las suscripciones al adaptador
```

El tamaño se ajusta con la variable CSS `--player-width` (por defecto `min(320px, 100vw - 32px)`: 320 × 528 px en los dos estilos). En móviles (hasta 480 px de ancho), las páginas lo amplían para ocupar todo el ancho menos 12 px por lado, sin pasar del alto de la pantalla.

Al conectarse, el Kotty Player muestra una pantalla de arranque durante 2 segundos, con la luz encendida. Cualquier control la salta sin ejecutar ninguna acción.

- `kotty.bootLogo = 'img/logo.svg'` cambia el logo. La imagen se usa como silueta (SVG o PNG con transparencia) y se pinta con el gris del resaltado (`#3C3B3B`). Debe servirse desde el mismo origen o con CORS, porque se aplica como máscara CSS. Sin valor, se dibuja la cara de Kotty (`icons/kotty-icon.svg`).
- `kotty.skin` elige el aspecto. `'photo'` (por defecto, "realista") usa una imagen de un iPod Classic (`player-src/src/assets/ipod-photo.webp`, generada con IA por el autor del proyecto) y pone encima la pantalla real y una rueda invisible que recibe los toques. `'drawn'` ("sintético") es el Kotty Player dibujado solo con CSS. En `index.html` se elige en ⚙ › Settings › Aspecto y se guarda en el navegador.
- `kotty.caseColor` elige el color de la carcasa del estilo sintético: `'white'` (por defecto), `'red'`, `'blue'`, `'orange'`, `'yellow'`, `'green'` o `'steel'` (gris acero). La carcasa de color es plana y la rueda toma el mismo color con un relieve sutil. En `index.html` se elige en el mismo apartado del panel.
- El menú Settings del propio Kotty Player también muestra **Style**, **Color** (solo en el sintético) y **Sort Order** (si `kotty.sortSettings` no es `null`). Al cambiarlos, el Kotty Player emite `player-setting-change` con `{ setting, value }` (`'skin'`, `'caseColor'` o `'sort'`), y la página los guarda; en `index.html` el panel ⚙ queda sincronizado en ambos sentidos.
- `kotty.version = '0123c39'` y `kotty.radioStats = { stations, countries, languages }` se muestran en *Settings › About*, junto a *By Garrapato*. La página pone el commit desplegado (de `VERSION.txt`) y los totales de la radio (`/api/v1/stats`).
- `kotty.bootDuration = 0` desactiva la pantalla de arranque. Asígnalo antes de insertar el elemento en la página.

No se incluye el logo de Apple: es una marca registrada y el componente no usa recursos de Apple.

Organización:

- `src/main.js`: define `<kotty-player>` y monta la interfaz en su shadow DOM.
- `src/lib/model.svelte.js`: todo el comportamiento (navegación, rueda, botones, ajustes, luz de fondo).
- `src/lib/menu.js`: contenido de cada pantalla, cola de reproducción y selección conservada por ID. Sin dependencias de Svelte.
- `src/lib/queue-controller.js`: envía las selecciones al adaptador de una en una.
- `src/lib/settings.js`: ajustes del dispositivo guardados en localStorage (luz de fondo y clic).
- `src/components/`: carcasa, pantalla, listas, Now Playing, About y rueda.

Controles: girar la rueda (arrastrando en círculo o con la rueda del ratón) desplaza la selección; en Now Playing cambia el volumen, y tras pulsar el botón central avanza o retrocede en la canción. Mantener ⏮/⏭ también avanza o retrocede. Teclado: ↑/↓ desplazan, Intro selecciona, Esc o Retroceso vuelven, espacio reproduce o pausa, ←/→ cambian de canción.

Shuffle y Repeat reflejan el estado del adaptador (Spotify es la fuente de verdad) y solo se envían cuando el usuario los cambia.

Fuente: ChicagoFLF 2.1, versión libre de Chicago de Robin Casady, de dominio público (`player-src/src/assets/ChicagoFLF-LICENSE.txt`). Se descargó de fontlibrary.org verificando la SHA-256 publicada por el paquete AUR `ttf-chicagoflf`. Va incrustada en `kotty-player.js` y se registra en el documento con `FontFace`, porque Chrome ignora `@font-face` dentro del shadow DOM.

## Pruebas

```sh
node --test tests/*.test.mjs            # la página: Spotify, radio, ajustes (Node.js 22 o posterior)
(cd player-src && npm test)             # el componente: menús, cola, ajustes
(cd tools/capturas && npm install && npm run capturas)   # regenera docs/manual/img (Playwright)
```

Ninguna prueba usa la red ni una cuenta real. `tests/player-fixture.html` simula varias playlists y un episodio, sin conexión ni audio de Spotify.

### iPhone y iPad

El componente añade estilos dentro de su shadow DOM para navegadores que soportan `-webkit-touch-callout` (WebKit en iOS): desactiva el reflejo y contiene el repintado de la pantalla, para evitar líneas verticales intermitentes al actualizar el progreso. En iOS el volumen solo cambia con los botones del aparato: la rueda muestra un aviso en lugar de la barra.

## Créditos

- [radio-browser.info](https://www.radio-browser.info): directorio comunitario, libre y abierto, de emisoras de radio por internet. Toda la Radio del reproductor sale de sus datos, a través de [radio-browser-mcp](https://github.com/garrapato/radio-browser-mcp).
- ChicagoFLF: fuente de dominio público de Robin Casady.
- iPod es una marca de Apple Inc. y Spotify es una marca de Spotify AB; este proyecto no está afiliado a ninguna de las dos.

Creado por [Garrapato](https://github.com/Garrapato).

## Licencia

El código y los recursos propios (componente, página, íconos, foto del estilo realista, manuales y capturas) se publican bajo la licencia [MIT](LICENSE). Quedan fuera, con su propia licencia:

- `player-src/src/assets/ChicagoFLF.ttf`: dominio público ([`ChicagoFLF-LICENSE.txt`](player-src/src/assets/ChicagoFLF-LICENSE.txt)).
- `docs/Caja_de_Resonancia.pdf`: el estudio de Anderson et al., [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), con su atribución original.
- `docs/El_peligro_invisible_del_Vibe_Coding_V2.pdf`: ensayo de Garrapato, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): puedes compartirlo y adaptarlo citando al autor.

iPod y Spotify son marcas de sus dueños; la licencia no concede derechos sobre ellas.
