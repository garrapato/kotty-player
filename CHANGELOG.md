# Cambios

## 1.0 — primera versión pública (sin publicar)

**El reproductor**
- Componente `<kotty-player>` escrito desde cero en Svelte 5: rueda táctil, con ratón y con teclado; menús Playlists, Artists, Songs, Radio y Settings; Now Playing con progreso, volumen y búsqueda dentro de la canción; pantalla de arranque con el ícono de Kotty.
- Dos estilos: realista (foto generada con IA) y sintético (CSS), este con siete colores de carcasa.
- *Settings*: Shuffle, Repeat, Backlight, Clicker, Play On, Style, Color, Sort Order, Reset y About (autor, emisoras, países e idiomas de la radio, y versión desplegada).
- En iOS, donde la página no puede cambiar el volumen, la rueda muestra un aviso.
- Ícono de GitHub en la esquina inferior derecha de la carcasa: abre el repositorio del proyecto.
- La página toma el color de la carcasa: botones, pestaña seleccionada, enlaces y engrane (gris claro con el estilo realista).

**Radio por internet**
- Emisoras de [radio-browser.info](https://www.radio-browser.info) a través de [kotty-radio-mcp](https://github.com/garrapato/kotty-radio-mcp): por género, país, idioma y artista, las más escuchadas y al azar. Funciona sin cuenta.
- Now Playing muestra la emisora, la canción en curso y **Live**; **Buffering…** mientras conecta o si la señal se corta.
- Tamaño y orden de las listas en el panel. El servidor de radio se configura al desplegar (`RADIO_API`).

**Spotify**
- OAuth PKCE con el Client ID de cada persona, sin Client Secret ni servidor propio.
- Tus playlists (completas, con contexto nativo), Tus Me Gusta y los podcasts de tus playlists; orden original o A–Z por menú.
- Reproducción en el navegador (Web Playback SDK) o en cualquier dispositivo Spotify Connect, y detección de lo que ya suena al arrancar.

**Página y despliegue**
- Panel ⚙ con pestañas Kotty Player, Radio, Spotify y Apple Music (próximamente); se queda abierto mientras cargan las playlists; sección *Acerca de* con créditos.
- Sitio estático en `/`, empaquetado con `scripts/build_bundle.py` y servido por una imagen Docker de nginx sin privilegios ([DEPLOY.md](DEPLOY.md)).
- Pruebas sin red de la página y del componente, y capturas del manual automatizadas con Playwright y datos inventados.
