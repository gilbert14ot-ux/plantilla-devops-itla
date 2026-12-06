# Imagen base de Node.js 24
FROM node:24-bookworm-slim

WORKDIR /app

# Instalar herramientas necesarias para compilar better-sqlite3
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copiar archivos de dependencias
COPY package.json package-lock.json ./

# Instalar dependencias de producción
RUN npm ci --omit=dev

# Copiar archivos de la aplicación
COPY src ./src
COPY public ./public
COPY database/database.js ./database/database.js

# Preparar permisos para SQLite
RUN mkdir -p /app/database \
    && chown -R node:node /app

ENV PORT=3000

EXPOSE 3000

# Persistencia de SQLite
VOLUME ["/app/database"]

USER node

# Comprobar estado de la aplicación
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://localhost:' + (process.env.PORT || 3000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "src/server.js"]