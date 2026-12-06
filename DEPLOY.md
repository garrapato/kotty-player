# Desplegar Kotty Player

Kotty Player es un sitio **estático**: HTML, módulos ES e íconos, sin servidor de aplicación ni base de datos. Spotify se habla desde el navegador; la radio viene de un servidor [radio-browser-mcp](https://github.com/garrapato/radio-browser-mcp).

La instancia pública está en **https://player.kotty.ai**. Para probar en tu equipo basta `python3 server.py` (ver el [README](README.md#probarlo-en-tu-equipo)).

```text
navegador ──HTTPS──▶ tu proxy (nginx, Caddy…) ──▶ contenedor kotty-player:8080 (página)
navegador ──HTTPS──▶ servidor de radio: /api/v1/… y /listen/…  (radio-browser-mcp)
```

## 1. Contenedor

Imagen mínima (unos 15 MB): nginx sin root sobre Alpine slim, con sistema de archivos de solo lectura, sin capabilities y con `no-new-privileges`.

```sh
git clone https://github.com/garrapato/kotty-player.git && cd kotty-player
cp .env.example .env          # opcional: puerto, servidor de radio, dirección pública
BUILD_REVISION=$(git rev-parse HEAD) BUILD_BRANCH=$(git branch --show-current) docker compose up -d --build
docker compose ps                         # STATUS: healthy
curl -s http://127.0.0.1:8090/healthz     # ok
```

`BUILD_REVISION` y `BUILD_BRANCH` solo sirven para que `VERSION.txt` (y *Settings › About*) indiquen el commit desplegado. Para actualizar: `git pull` y el mismo `docker compose up -d --build`.

| Variable (`.env`) | Por defecto | Para qué |
|---|---|---|
| `PLAYER_PORT` | `8090` | Puerto en `127.0.0.1` donde se publica el contenedor. |
| `RADIO_API` | *(vacío)* | Servidor de radio de este despliegue. Vacío: `https://music.kotty.ai`. Se escribe en `index.html` al construir la imagen. |
| `BUILD_ENTRY` | *(vacío)* | Dirección pública, solo informativa (`VERSION.txt`). |

El `.env` y el `docker-compose.override.yml` son de cada servidor: git los ignora, así que `git pull` no los toca.

## 2. Proxy HTTPS

El contenedor escucha solo en `127.0.0.1`; delante va un proxy con tu dominio y su certificado. [`deploy/nginx/proxy.example.conf`](deploy/nginx/proxy.example.conf) es un ejemplo para nginx: cambia `player.example.com` por tu dominio.

- **Proxy en el mismo host, fuera de Docker:** `proxy_pass http://127.0.0.1:8090;`.
- **Proxy en otro contenedor:** conéctalos a la misma red con un `docker-compose.override.yml` junto al `docker-compose.yml`. Compose lo mezcla solo:

  ```yaml
  services:
    kotty-player:
      networks: [proxy]
  networks:
    proxy:
      external: true
      name: mi-red-del-proxy
  ```

El sitio solo atiende `GET` y `HEAD`. La raíz `/` es la app (`index.html`).

## 3. Radio

La página usa por defecto `https://music.kotty.ai`, que solo acepta las peticiones de los orígenes que tiene autorizados. En otro dominio necesitas **tu propio servidor de radio**:

1. Despliega [radio-browser-mcp](https://github.com/garrapato/radio-browser-mcp) con su API web (`WEB_API=true`) y tu dominio en `WEB_ALLOWED_ORIGINS` (por ejemplo, `https://player.example.com`). Su documentación de despliegue explica el proxy de `/api/` y `/listen/`.
2. Pon su dirección en `RADIO_API` y reconstruye la imagen (`docker compose up -d --build`).

Sin servidor de radio, la app funciona igual con Spotify; el menú Radio muestra *No Connection*.

## 4. Spotify

Cada persona usa **su propio Client ID** de Spotify (lo introduce en el panel ⚙). En su app de [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) debe registrar como Redirect URI la dirección exacta de tu sitio, con la barra final: `https://player.example.com/`. El [Manual de Usuario](docs/manual/MANUAL.md#3-configuración-inicial-de-spotify-una-sola-vez) lo explica paso a paso.

## 5. Comprobar

```sh
curl -s https://player.example.com/VERSION.txt                          # build y commit
curl -s -o /dev/null -w "%{http_code}\n" https://player.example.com/    # 200
curl -s -H "Origin: https://player.example.com" "https://radio.example.com/api/v1/stats"   # totales de la radio
```

Abre el sitio, entra en *Radio › Genres* y en *Settings › About*: debe mostrar el commit y los totales de la radio.

## Sin Docker

`python3 scripts/build_bundle.py --out-dir dist/site` genera el sitio publicable (con `RADIO_API` y `BUILD_*` como variables de entorno, si hacen falta). Sírvelo con cualquier servidor estático; [`deploy/nginx/site.conf`](deploy/nginx/site.conf) tiene las cabeceras y la caché que usa la imagen.
