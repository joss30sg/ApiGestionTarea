# Imágenes Chainguard: se ejecutan como usuario no root (65532), por eso los archivos se copian con --chown

# ── Build stage ──
FROM cgr.dev/chainguard/node:latest-dev AS build
WORKDIR /app

COPY --chown=65532:65532 package.json package-lock.json* ./
RUN npm install --legacy-peer-deps

COPY --chown=65532:65532 . .
RUN npm run web:build

# ── Dependencias de producción ──
# La imagen de runtime es distroless (sin shell ni npm): las dependencias se instalan aquí
FROM cgr.dev/chainguard/node:latest-dev AS deps
WORKDIR /app
COPY --chown=65532:65532 package.json package-lock.json* ./
RUN npm install --legacy-peer-deps --omit=dev && npm cache clean --force && mkdir -p logs

# ── Runtime stage ──
FROM cgr.dev/chainguard/node:latest AS runtime
WORKDIR /app

COPY --from=deps --chown=65532:65532 /app/node_modules ./node_modules
COPY --from=deps --chown=65532:65532 /app/logs ./logs
COPY --chown=65532:65532 package.json server.js ./
COPY --from=build --chown=65532:65532 /app/dist ./dist

ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD ["/usr/bin/node", "-e", "fetch('http://localhost:8080/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

# El entrypoint de la imagen ya es /usr/bin/node
CMD ["server.js"]
