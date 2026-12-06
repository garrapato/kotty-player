# CLAUDE.md — kotty-player (Kotty Player)

**Kotty Player**: reproductor web inspirado en el iPod Classic (radio por internet y Spotify).
Sitio estático: `index.html` + módulos ES + el componente `<kotty-player>`. Antes de cambiar
nada, lee:

- `README.md`: archivos, cómo ejecutar (`python3 server.py`, puerto 8080), Spotify, radio y el componente.
- `docs/developer/MANUAL-TECNICO.md`: arquitectura, APIs, pruebas y empaquetado.
- `DEPLOY.md`: despliegue genérico (Docker, proxy, `RADIO_API`).

Reglas:
- `kotty-player.js` es compilado: no lo edites a mano. El código fuente está en `player-src/` (Svelte 5).
- La radio (`radio.js`, `radio-player.js`) consume la API web de radio-browser-mcp. Si cambias ese
  contrato, revisa también ese repo.
- Código propio desde cero: no reintroduzcas código, catálogos, audio, imágenes ni fuentes de Apple.
  Las capturas usan datos inventados (`tools/capturas/datos-*.json`).
- Este repo es público: nada de datos de un despliegue concreto (servidores, IPs, rutas, puertos
  propios, redes de Docker de un proxy). Eso vive fuera del repo.
- Pruebas sin red: `node --test tests/*.test.mjs` y `(cd player-src && npm test)`.
