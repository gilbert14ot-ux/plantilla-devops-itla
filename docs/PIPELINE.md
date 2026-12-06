# Documentación del Pipeline CI/CD

El proyecto utiliza **GitHub Actions** para automatizar la validación de código, pruebas, construcción de contenedores, publicación en registro de imágenes y despliegue continuo.

## Flujo general

```text
Push / PR a main
   │
   ▼
[1. CI: Calidad y Pruebas]    ──(fallo)──► Alerta ntfy.sh
   ├─ npm ci
   ├─ npm run lint (ESLint)
   └─ npm test (Jest + cobertura)
   │
   ▼
[2. Docker, Smoke Test y GHCR] ──(fallo)──► Alerta ntfy.sh
   ├─ Build imagen Docker (Node 24 + SQLite)
   ├─ Smoke Test (/health y /metrics)
   └─ Push a ghcr.io (solo en push a main, tags: latest y sha-XXXX)
   │
   ▼
[3. Despliegue Continuo]      ──(solo en main)──► Disparo Webhook Render + Alerta éxito