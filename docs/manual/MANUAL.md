# Kotty Player — Manual de Usuario

**Versión 1.0.0-rc.1 (Release Candidate 1.0)** · Noviembre de 2026

<img src="img/00-app-completa.png" alt="El Kotty Player con el panel de configuración abierto" width="1152">

Esta aplicación web reproduce, en el navegador, la experiencia del **iPod Classic de primera generación**: la rueda, la pantalla y los menús. La música viene de **tu cuenta de Spotify**. Puedes escuchar tus playlists en el propio navegador o usar el iPod como control remoto de otros dispositivos, como el móvil, la computadora o un Echo de Alexa.

---

## Contenido

1. [Antes de empezar](#1-antes-de-empezar)
2. [Abrir la aplicación](#2-abrir-la-aplicación)
3. [Configuración inicial de Spotify (una sola vez)](#3-configuración-inicial-de-spotify-una-sola-vez)
4. [Conectar tu cuenta](#4-conectar-tu-cuenta)
5. [Conocer el Kotty Player](#5-conocer-el-kotty-player)
6. [Escuchar música](#6-escuchar-música)
7. [El menú Settings del Kotty Player](#7-el-menú-settings-del-kotty-player)
8. [Personalizar el aspecto](#8-personalizar-el-aspecto)
9. [Orden de los menús](#9-orden-de-los-menús)
10. [Reproducir en otros dispositivos (control remoto)](#10-reproducir-en-otros-dispositivos-control-remoto)
11. [Uso en el móvil](#11-uso-en-el-móvil)
12. [Privacidad y cierre de sesión](#12-privacidad-y-cierre-de-sesión)
13. [Solución de problemas](#13-solución-de-problemas)
14. [Referencia rápida](#14-referencia-rápida)

---

## 1. Antes de empezar

Necesitas:

| Requisito | Detalle |
|---|---|
| **Cuenta Spotify Premium** | Spotify solo permite reproducir desde otras aplicaciones con cuentas Premium. |
| **Navegador compatible** | Chrome, Edge, Firefox o Safari actualizados. Spotify protege el audio con DRM, así que no funcionan los navegadores integrados en otras apps (por ejemplo, el de Instagram o Facebook) ni algunos modos privados. |
| **Una "aplicación de Spotify" propia** | Es un registro gratuito en el portal de desarrolladores de Spotify que le da permiso a esta app para usar tu cuenta. Se crea una sola vez y tarda unos 5 minutos ([sección 3](#3-configuración-inicial-de-spotify-una-sola-vez)). |
| **Tus playlists** | El Kotty Player muestra las playlists **creadas por ti**, en las que eres propietario o colaborador, y tus canciones de **Tus Me Gusta**. Las playlists de otros usuarios que solo seguiste no aparecen. |

---

## 2. Abrir la aplicación

Abre en el navegador la dirección donde está publicada la app, por ejemplo:

```
https://player.kotty.ai
```

Verás el Kotty Player, con la **Radio** ya disponible aunque no hayas conectado Spotify, y, arriba a la derecha, el botón del **engrane ⚙**, que abre el panel de configuración. En el móvil, el engrane está **abajo a la derecha** ([sección 11](#11-uso-en-el-móvil)).

<img src="img/01-inicio.png" alt="Pantalla inicial: el Kotty Player y el engrane que abre el panel" width="1152">

---

## 3. Configuración inicial de Spotify (una sola vez)

Spotify pide que cada aplicación que usa tu cuenta tenga un **Client ID**, una clave pública de 32 caracteres. Para obtenerlo:

1. Entra en **[developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)** e inicia sesión con tu cuenta de Spotify. La primera vez tendrás que aceptar los términos para desarrolladores.
2. Pulsa **Create app** y completa:
   - **App name:** por ejemplo, `Mi Kotty Player`.
   - **App description:** por ejemplo, `Kotty Player en el navegador`.
   - **Redirect URI:** la dirección **exacta** de la página del Kotty Player, la misma que ves en el navegador. Por ejemplo, `https://player.kotty.ai/`, con la barra final. Pulsa **Add**.
   - **APIs used:** marca **Web API** y **Web Playback SDK**.
3. Acepta los términos y pulsa **Save**.
4. En la página de la app, entra en **Settings** y copia el **Client ID**.
5. Si la app está en **Development mode**, que es lo normal, entra en **User Management** y agrega el nombre y el correo de la cuenta de Spotify con la que vas a escuchar. Spotify solo deja usar la app a las cuentas de esa lista.

> ⚠️ **Usa solo el Client ID.** Spotify también muestra un **Client Secret**: **nunca** lo escribas en el Kotty Player ni lo compartas. Esta aplicación no lo necesita.

> 💡 La **Redirect URI** debe coincidir **carácter por carácter** con la dirección de la página: `https` y con la barra final (`https://player.kotty.ai/`). Si no coincide, Spotify mostrará el error *INVALID_CLIENT: Invalid redirect URI*. El panel del Kotty Player muestra la dirección exacta que debes registrar.

---

## 4. Conectar tu cuenta

1. Pulsa el **engrane ⚙** para abrir el panel y elige la pestaña **Spotify**.
2. Pega tu **Client ID** en el campo *Client ID de Spotify*.
3. Pulsa el botón del **enchufe** (Conectar Spotify).

   <img src="img/02-panel-conectar.png" alt="Panel, pestaña Spotify: campo Client ID y botón de conectar" width="352">

4. Spotify te pedirá iniciar sesión, si hace falta, y **aceptar los permisos**: leer tus playlists y tu biblioteca, y controlar la reproducción. Pulsa **Aceptar**.
5. Vuelves al Kotty Player con el panel abierto en la pestaña **Spotify**, y empieza la carga de tus playlists. Una barra muestra el avance, por ejemplo *"Cargando playlists 3 de 12…"*. Al terminar, la barra queda llena y el panel indica cuántas playlists y canciones están disponibles. El panel sigue abierto aunque toques el Kotty Player: ciérralo con el **engrane ⚙**, la **✕** o **Esc**.

Una vez conectado, el panel muestra los botones de la sesión y el selector de dispositivo:

<img src="img/03-panel-conectado.png" alt="Panel conectado: botones de sesión y selector «Reproducir en»" width="352">

| Icono | Botón | Para qué sirve |
|---|---|---|
| ↻ Flechas | **Actualizar mis playlists** | Vuelve a leer tu biblioteca, por ejemplo después de crear una playlist nueva en Spotify. |
| 🔊 Bocina | **Activar audio** | Desbloquea el sonido en navegadores que lo bloquean, sobre todo en iPhone. |
| ⎋ Puerta | **Desconectar** | Cierra la sesión en esta pestaña ([sección 12](#12-privacidad-y-cierre-de-sesión)). |
| 🔍 Lupa | **Buscar dispositivos** | Actualiza la lista de *Reproducir en* ([sección 10](#10-reproducir-en-otros-dispositivos-control-remoto)). |

> 💡 Si dejas el puntero sobre cualquier icono, aparece su nombre.

---

## 5. Conocer el Kotty Player

<img src="img/05-aspecto-sintetico.png" alt="El Kotty Player en estilo sintético, con sus controles" width="288">

### La rueda (Click Wheel)

| Control | Acción |
|---|---|
| **Girar sobre la rueda** (arrastrar en círculo con el ratón o el dedo) | Recorre los menús. En *Now Playing* cambia el volumen. |
| **menu** (arriba) | Regresa al menú anterior. |
| **⏮ / ⏭** (izquierda/derecha) | Canción anterior/siguiente. **Mantenlos pulsados** para retroceder o avanzar rápido dentro de la canción. |
| **▶❙❙** (abajo) | Reproducir/pausar. Si hay una canción resaltada en una lista, empieza a sonar. |
| **Botón central** | Selecciona la opción resaltada. En *Now Playing* alterna entre volumen y **posición de la canción** ([sección 6](#6-escuchar-música)). |

También puedes desplazarte con la **rueda del ratón** o deslizando dos dedos en el **trackpad** sobre el Kotty Player.

### Teclado (en computadora)

Haz clic una vez sobre el Kotty Player y usa:

| Tecla | Acción |
|---|---|
| ↑ ↓ | Recorrer el menú |
| Re Pág / Av Pág | Saltar una pantalla |
| Inicio / Fin | Ir al principio o al final de la lista |
| Enter | Seleccionar (botón central) |
| Esc o Retroceso | menu (regresar) |
| Barra espaciadora | Reproducir/pausar |
| ← → | Canción anterior/siguiente |

### Pantalla de arranque

Cada vez que se abre el Kotty Player, aparece unos segundos un logotipo con la pantalla iluminada, como al encender el aparato original. Cualquier botón la salta.

<img src="img/15-arranque.png" alt="Pantalla de arranque" width="288">

---

## 6. Escuchar música

### Elegir qué escuchar

El menú principal tiene:

- **Playlists:** tus playlists y **Tus Me Gusta**. Si tienes muchas canciones guardadas, Tus Me Gusta se divide en bloques de 100 (*Tus Me Gusta · 1–100*, *101–200*…). Al elegir una lista, aparecen sus canciones.
- **Artists:** todos los artistas de tu biblioteca y sus canciones. Los podcasts aparecen por programa.
- **Songs:** todas tus canciones, sin repetir.
- **Radio:** emisoras de radio por internet de todo el mundo ([más abajo](#radio-por-internet)). Funciona sin conectar Spotify.
- **Settings:** ajustes ([sección 7](#7-el-menú-settings-del-kotty-player)).
- **Now Playing:** aparece cuando hay algo sonando.

<img src="img/06-playlists.png" alt="Lista de playlists" width="288">

Elige una canción con el **botón central** o **▶❙❙**. Al terminar, sigue la siguiente de la misma lista y, al llegar al final, el Kotty Player se detiene, como el original.

### Now Playing

<img src="img/10-now-playing.png" alt="Now Playing" width="288">

- Arriba: la posición en la lista (*3 of 22*).
- Al centro: canción, artista y álbum.
- Abajo: la barra de progreso, el tiempo transcurrido y el restante.

**Volumen:** gira la rueda en *Now Playing* y aparece la barra de volumen. En iPhone y iPad el navegador no deja que una página cambie el volumen: usa los botones del aparato (el Kotty Player lo recuerda con *Use the volume buttons*).

<img src="img/16-volumen.png" alt="Barra de volumen" width="288">

**Ir a otra parte de la canción:** pulsa el **botón central** y gira la rueda para mover la posición. Si dejas de tocarla un par de segundos, vuelve al modo volumen.

### Radio por internet

**Radio** está en el menú principal aunque no hayas conectado Spotify. Tiene:

<img src="img/18-menu-radio.png" alt="Menú Radio: Genres, Countries, Languages, Artists, Top Stations y Shuffle Stations" width="288"> <img src="img/19-radio-artists.png" alt="Radio › Artists: lista de artistas" width="288">

- **Genres:** géneros (rock, jazz, salsa, ambient…).
- **Countries:** países.
- **Languages:** idiomas de las emisoras.
- **Artists:** artistas conocidos (Soda Stereo, Cerati…). Cada uno lleva a emisoras *parecidas*: de su género, país y época. No son emisoras que pongan solo a ese artista.
- **Top Stations:** las emisoras más escuchadas del mundo.
- **Shuffle Stations:** emisoras al azar, distintas cada vez que entras.

Dentro de un género, país o idioma aparecen sus emisoras más escuchadas.

**Cuántas y en qué orden:** en el panel ⚙ › **Radio** eliges el máximo de elementos de cada lista (25, 50 o 100; de inicio, 50) y el orden: *Como viene* (los más populares primero) o *Alfabético (A–Z)*. Se aplica a todas las listas de la radio al instante. Shuffle Stations siempre sale al azar, y cada artista llega como máximo a 20 emisoras.

<img src="img/17-panel-radio.png" alt="Panel, pestaña Radio: máximo de elementos y orden" width="352"> Elige una con el **botón central** o **▶❙❙**. Tarda uno o dos segundos en empezar: mientras se conecta, *Now Playing* dice **Buffering…** en lugar de la barra. También aparece si la señal se interrumpe por un momento (red lenta o emisora saturada), y desaparece en cuanto vuelve el audio.

<img src="img/21-radio-buffering.png" alt="Now Playing de una emisora mientras se conecta: dice Buffering… en lugar de la barra" width="288">

En *Now Playing* verás el nombre de la emisora, la canción que está sonando (si la emisora la informa; se actualiza cada pocos segundos) y el país y género. Abajo, en vez del tiempo restante, dice **Live**: es radio en directo, así que no se puede adelantar ni retroceder.

- **⏭ / ⏮** pasan a la emisora siguiente o anterior de la misma lista. Con **Shuffle** activado, saltan a una al azar.
- **▶❙❙** pausa. Al reanudar, vuelve al directo, no al punto donde pausaste.
- Al elegir una canción de Spotify, la radio se apaga, y al elegir una emisora se pausa Spotify.
- En el iPhone, la radio sigue sonando con la pantalla bloqueada o en otra app.

Las emisoras vienen de [radio-browser.info](https://www.radio-browser.info), un directorio comunitario, y llegan a través del servidor `music.kotty.ai`. Alguna emisora puede estar caída; si no suena, pasa a la siguiente con ⏭.

### Canciones fuera de tus playlists

Si suena algo que no está en tu biblioteca, por ejemplo algo que elegiste en la app de Spotify del móvil, el Kotty Player lo muestra igualmente con la indicación **Outside your playlists**. Los controles siguen funcionando.

<img src="img/11-fuera-de-playlists.png" alt="Canción fuera de tus playlists" width="288">

---

## 7. El menú Settings del Kotty Player

<img src="img/07-menu-settings.png" alt="Menú Settings" width="288">

| Opción | Valores | Descripción |
|---|---|---|
| **Shuffle** | Off / On | Orden aleatorio, como en Spotify. |
| **Repeat** | Off / One / All | Repetir nada, la canción actual o la lista completa. |
| **Backlight** | Off · 2, 5, 10, 20 Seconds · Always On | Cuánto tiempo queda iluminada la pantalla después de tocar un control. |
| **Clicker** | On / Off | Sonido de "clic" al girar la rueda. |
| **Play On** › | lista de dispositivos | Dónde suena la música ([sección 10](#10-reproducir-en-otros-dispositivos-control-remoto)). |
| **Style** | Realistic / Synthetic | Estilo del Kotty Player ([sección 8](#8-personalizar-el-aspecto)). |
| **Color** | White, Red, Blue, Orange, Yellow, Green, Steel | Color de la carcasa. Solo aparece con el estilo *Synthetic*. |
| **Sort Order** › | Original / A–Z | Orden de los menús ([sección 9](#9-orden-de-los-menús)). |
| **Reset All Settings** | Cancel / Reset | Restaura Shuffle, Repeat, Backlight y Clicker. No cambia el estilo, el color ni el orden. |
| **About** | — | Autor (*By Garrapato*), cuántas emisoras, países e idiomas hay en la radio, y la versión publicada. |

Cada pulsación del **botón central** sobre una opción pasa a su siguiente valor.

<img src="img/22-about.png" alt="Pantalla About: Kotty Player, By Garrapato, emisoras, países, idiomas y versión" width="288">

Los créditos completos están en el panel ⚙ › **Kotty Player** › *Acerca de*: el autor, el manifiesto del proyecto, los créditos (radio-browser.info, la fuente ChicagoFLF), el enlace al código y la versión publicada.

---

## 8. Personalizar el aspecto

Puedes cambiar el aspecto desde el **Kotty Player** (*Settings › Style* y *Settings › Color*) o desde el **panel ⚙ › Kotty Player › Aspecto**. Los dos están sincronizados, y la elección se guarda en el navegador.

<img src="img/12-panel-settings.png" alt="Panel, pestaña Kotty Player: aspecto y orden de los menús" width="352">

### Estilo

| Realista | Sintético |
|---|---|
| <img src="img/04-aspecto-realista.png" alt="Estilo realista" width="288"> | <img src="img/20-aspecto-sintetico-naranja.png" alt="Estilo sintético, carcasa naranja" width="288"> |
| Una imagen detallada del aparato original, con su marco cromado. | Dibujado por la propia app. Admite colores. |

### Colores de carcasa (estilo sintético)

<img src="img/13-colores.png" alt="Colores: blanco, rojo, azul, naranja, amarillo, verde y gris acero" width="840">

*Blanco · Rojo · Azul · Naranja · Amarillo · Verde · Gris acero*

La rueda toma el mismo color que la carcasa, con un relieve sutil.

---

## 9. Orden de los menús

Cada menú puede mostrarse en el **orden original** de Spotify o en **orden alfabético (A–Z)**:

- **Playlists:** el orden de tus playlists.
- **Artists:** el orden de los artistas.
- **Songs:** el orden de *Songs* y de las canciones dentro de cada playlist y cada artista.

Se cambia en *Settings › Sort Order* en el Kotty Player, o en el panel ⚙ › Kotty Player › *Orden de los menús de Spotify*. El orden de la radio se elige aparte, en el panel ⚙ › Radio (ver [Radio por internet](#radio-por-internet)).

<img src="img/08-sort-order.png" alt="Sort Order" width="288">

El cambio es inmediato y no interrumpe la canción que está sonando.

---

## 10. Reproducir en otros dispositivos (control remoto)

El Kotty Player puede hacer sonar la música **en cualquier dispositivo de tu cuenta con Spotify**: el móvil, la computadora, un Echo de Alexa, una bocina o una TV. En ese caso, el Kotty Player funciona como **control remoto**: la rueda y los botones controlan ese dispositivo.

### Elegir el dispositivo

**Desde el Kotty Player:** *Settings › Play On*. El dispositivo que suena lleva una ✓. **This Kotty Player** es el propio navegador.

<img src="img/09-play-on.png" alt="Play On en el Kotty Player" width="288">

**Desde el panel:** ⚙ › Spotify › **Reproducir en**. La lupa 🔍 actualiza la lista.

<img src="img/03-panel-conectado.png" alt="Reproducir en, en el panel" width="352">

Al elegir un dispositivo, la música pasa a él en uno o dos segundos y sigue sonando si estaba sonando. Para volver al navegador, elige **This Kotty Player** (o *Este Kotty Player* en el panel).

### Lo que conviene saber

- **Solo aparecen los dispositivos encendidos y con Spotify activo.** Abre la app de Spotify en el móvil o la computadora para que aparezcan.
- **Echo / Alexa:** primero vincula Spotify en la app de Alexa (*Más › Configuración › Música y podcasts › Spotify*) con la misma cuenta. Si el Echo no aparece en la lista, di *"Alexa, conecta Spotify"* o ponle algo una vez desde la app de Spotify.
- **Al abrir el Kotty Player,** si ya suena música en otro dispositivo, el Kotty Player la **detecta automáticamente**: se pone a controlar ese dispositivo y muestra la canción en *Now Playing*, sin interrumpirla.
- **Si cambias de dispositivo desde otra app,** por ejemplo desde Spotify en la computadora, el Kotty Player lo detecta y pasa a controlar el nuevo.
- Algunos dispositivos no permiten cambiar el volumen desde fuera; en ellos la rueda no lo cambia.
- Mientras controla otro dispositivo, el Kotty Player se actualiza **cada segundo**, así que puede tardar un instante en mostrar un cambio hecho desde otra app.

---

## 11. Uso en el móvil

En pantallas pequeñas, el Kotty Player ocupa casi todo el ancho y queda **arriba**. El **engrane ⚙ pasa a la esquina inferior derecha**, y el panel se abre por encima de él.

<img src="img/14-movil.png" alt="El Kotty Player en un móvil" width="312">

- **Gira la rueda con el dedo** en círculos y **toca** los botones.
- **iPhone:** si no suena nada al pulsar Play, abre el panel y pulsa la **bocina 🔊 (Activar audio)**. Después, vuelve a pulsar Play.
- **Para usarlo como "app",** en Safari pulsa *Compartir › Agregar a pantalla de inicio*. En Chrome para Android, usa *Menú › Agregar a la pantalla principal*.

> ℹ️ En el móvil, la dirección debe ser la pública con `https`, por ejemplo `https://player.kotty.ai/`, y debe estar registrada como **Redirect URI** ([sección 3](#3-configuración-inicial-de-spotify-una-sola-vez)).

---

## 12. Privacidad y cierre de sesión

- La app **no tiene servidor propio**: tu navegador habla directamente con Spotify. Nadie más ve tus datos.
- **El Client ID y la sesión se guardan solo en la pestaña actual.** Si cierras la pestaña, tendrás que volver a pegar el Client ID y pulsar el enchufe; Spotify normalmente no vuelve a pedir permisos.
- **Las preferencias** (estilo, color, orden, Backlight y Clicker) se guardan en el navegador y se mantienen entre visitas.
- **Desconectar** (⎋ en el panel) borra la sesión y el catálogo de la pestaña.
- Para **retirar el permiso por completo**, entra en [spotify.com/account/apps](https://www.spotify.com/account/apps/) y quita el acceso a tu app.

---

## 13. Solución de problemas

| Problema | Solución |
|---|---|
| *INVALID_CLIENT: Invalid redirect URI* | La dirección de la página no coincide con la **Redirect URI** registrada en Spotify. Cópiala exactamente como aparece en el panel ([sección 3](#3-configuración-inicial-de-spotify-una-sola-vez)). |
| *Spotify denegó el acceso* / error 403 | La cuenta no es **Premium**, o no está agregada en **User Management** de tu app de Spotify. |
| *Este navegador no puede reproducir audio protegido (DRM)* | Abre la página en Chrome, Edge, Firefox o Safari, fuera de apps como Instagram o Facebook y de modos privados. |
| No suena nada en iPhone | Pulsa **Activar audio** (🔊) en el panel y vuelve a pulsar Play. Revisa también que el interruptor de silencio esté apagado. |
| En el iPhone la rueda no cambia el volumen | iOS no deja que las páginas web cambien el volumen, en Safari ni en Chrome. Usa los botones de volumen del iPhone. Sí funciona al controlar otro dispositivo de Spotify. |
| Falta una playlist | Solo aparecen las playlists **tuyas** o en las que colaboras. Si la acabas de crear, pulsa **Actualizar mis playlists** (↻). |
| *La reproducción cambió fuera de esta playlist* | Se eligió otra canción desde otra app. El Kotty Player la muestra como *Outside your playlists*; elige una canción en el Kotty Player para volver a tu lista. |
| El Echo u otro dispositivo no aparece | Abre Spotify en ese dispositivo o ponle algo desde la app, y pulsa la lupa 🔍. En un Echo, comprueba que Spotify está vinculado en la app de Alexa. |
| *El dispositivo de Spotify se desconectó* | Recarga la página. |
| Ves varios "Kotty Player" en la app de Spotify | Son pestañas anteriores que Spotify todavía recuerda. Desaparecen solas en un rato y no afectan al uso. |
| Radio dice *No Connection* o *Unavailable* | No se pudo contactar con el servidor de radio. Comprueba la conexión, vuelve con **menu** y entra otra vez para reintentar. |
| Una emisora no suena (*No se pudo reproducir la emisora*) | La emisora está caída o no responde. Pasa a otra con ⏭. |
| *Demasiadas peticiones a la radio* | Cambiaste de emisora muchas veces en un minuto. Espera un momento. |
| No ves los últimos cambios tras una actualización | Recarga la página sin caché: **Cmd+Shift+R** en Mac o **Ctrl+F5** en Windows. |

---

## 14. Referencia rápida

**Panel ⚙**

| Icono | Función |
|---|---|
| ⚙ | Abrir/cerrar el panel |
| 🔌 Enchufe | Conectar Spotify |
| ↻ Flechas | Actualizar mis playlists |
| 🔊 Bocina | Activar audio |
| ⎋ Puerta | Desconectar |
| 🔍 Lupa | Buscar dispositivos |
| ✕ | Cerrar el panel |

**Kotty Player**

| Quiero… | Hago… |
|---|---|
| Moverme por los menús | Girar la rueda |
| Entrar o elegir | Botón central |
| Regresar | **menu** |
| Reproducir/pausar | **▶❙❙** |
| Cambiar de canción | **⏮ / ⏭** |
| Avanzar dentro de la canción | Mantener **⏭**, o botón central en *Now Playing* y girar |
| Subir/bajar volumen | Girar la rueda en *Now Playing* |
| Cambiar de dispositivo | *Settings › Play On* |
| Cambiar estilo o color | *Settings › Style / Color* |

---

*Kotty Player — Manual de Usuario, versión 1.0.0-rc.1. Inspirado en el iPod Classic. iPod es una marca de Apple Inc. y Spotify es una marca de Spotify AB; este proyecto no está afiliado a ninguna de las dos. Requiere una cuenta Spotify Premium. Las emisoras de radio provienen de [radio-browser.info](https://www.radio-browser.info), directorio comunitario libre y abierto.*
