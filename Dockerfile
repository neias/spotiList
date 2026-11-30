# SpotiList — zero-dependency Node server (node:sqlite, node:http)
# Node 24: node:sqlite is available without the --experimental-sqlite flag.
FROM node:24-alpine

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4173 \
    MULTI_USER=true \
    DATA_DIR=/app/data

WORKDIR /app
COPY package.json ./
COPY src ./src
COPY public ./public

# auth.db (accounts/sessions) + users/<id>.db (one library per user) — mount a persistent volume.
RUN mkdir -p /app/data && chown -R node:node /app
USER node
VOLUME ["/app/data"]

EXPOSE 4173
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" >/dev/null || exit 1

CMD ["node", "src/server.js"]
