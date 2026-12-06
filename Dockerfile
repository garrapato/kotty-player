# Kotty Player (web estática) servido por nginx sin privilegios.
#
# Etapa 1: el empaquetado de scripts/build_bundle.py:
# solo los archivos publicables, con una versión común en los imports ?v=.
FROM python:3.13-alpine AS build
WORKDIR /src
COPY . .
ARG BUILD_REVISION=unknown
ARG BUILD_BRANCH=unknown
ARG BUILD_ENTRY=
# Servidor de radio de este despliegue (vacío: el de la página); ver .env.example.
ARG RADIO_API=
RUN BUILD_REVISION="$BUILD_REVISION" BUILD_BRANCH="$BUILD_BRANCH" BUILD_ENTRY="$BUILD_ENTRY" RADIO_API="$RADIO_API" \
    python3 scripts/build_bundle.py --out-dir /site \
 && chmod -R u=rwX,go=rX /site

# Etapa 2: nginx (Alpine slim) que corre como usuario sin root (uid 101) en el puerto 8080.
FROM nginxinc/nginx-unprivileged:1.29-alpine-slim
COPY deploy/nginx/site.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=0:0 /site /srv/kotty-player
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
