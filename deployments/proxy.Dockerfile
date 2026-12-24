FROM node:24-alpine AS wake
WORKDIR /app

COPY --from=oven/bun:1.4.5-alpine /usr/local/bin/bun /usr/local/bin/bun
COPY package.json bun.lock ./
COPY web/apps/web/package.json ./web/apps/web/
COPY web/packages/ui/package.json ./web/packages/ui/
COPY web/apps/wake/package.json web/apps/wake/tsconfig.json ./web/apps/wake/
RUN bun install --frozen-lockfile --filter @catena/wake
COPY web/apps/wake/astro.config.mjs ./web/apps/wake/
COPY web/apps/wake/src ./web/apps/wake/src
COPY web/packages/ui/src ./web/packages/ui/src
RUN bun run --cwd web/apps/wake build

FROM caddy:builder AS builder

ARG CADDY_PLUGINS=

COPY --chmod=755 deployments/proxy-build.sh /proxy-build.sh
RUN sh /proxy-build.sh

FROM caddy:alpine

COPY --from=builder /usr/local/bin/caddy-custom /usr/bin/caddy
COPY --from=wake /app/web/apps/wake/dist/index.html /srv/catena-wake/index.html
COPY deployments/Caddyfile /etc/caddy/Caddyfile
