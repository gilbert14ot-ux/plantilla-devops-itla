# Proyecto DevOps — Electiva 1 (ITLA 2026-C-3)

Aplicación web de gestión de tareas desarrollada con Node.js, Express y SQLite. El proyecto implementa prácticas de integración continua (CI), pruebas automatizadas, análisis estático, contenedorización con Docker y monitoreo básico.

## 1. Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| Node.js 24 | Entorno de ejecución |
| Express | Desarrollo del backend y API REST |
| SQLite | Persistencia de datos |
| better-sqlite3 | Conexión con la base de datos |
| HTML, CSS y JavaScript | Interfaz web |
| Jest y Supertest | Pruebas automatizadas |
| ESLint | Análisis estático del código |
| Docker | Contenedorización |
| Git y GitHub | Control de versiones y repositorio |
| GitHub Actions | Integración continua |

## 2. Arquitectura del proyecto

La aplicación está organizada de la siguiente manera:

- `src/app.js`: configuración de Express, rutas de la API, métricas y registros.
- `src/server.js`: inicia el servidor.
- `public/index.html`: interfaz web de gestión de tareas.
- `database/database.js`: configuración y creación de la base de datos SQLite.
- `tests/app.test.js`: pruebas automatizadas.
- `eslint.config.js`: configuración del análisis estático.
- `Dockerfile`: instrucciones para construir la imagen Docker.
- `.github/workflows/ci.yml`: configuración del pipeline de GitHub Actions.

## 3. Funcionalidades

El sistema permite:

- Consultar las tareas registradas.
- Crear nuevas tareas.
- Marcar tareas como completadas o pendientes.
- Eliminar tareas.
- Guardar los datos de forma persistente mediante SQLite.

### Endpoints de la API

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/tareas` | Consultar todas las tareas |
| POST | `/api/tareas` | Crear una tarea |
| PATCH | `/api/tareas/:id` | Cambiar el estado de una tarea |
| DELETE | `/api/tareas/:id` | Eliminar una tarea |
| GET | `/health` | Comprobar el estado de la aplicación |
| GET | `/metrics` | Consultar métricas básicas |

## 4. Requisitos de instalación

Para ejecutar el proyecto localmente se necesita:

- Node.js 24.
- npm.
- Git.

Para ejecutar el proyecto mediante contenedores también se necesita Docker Desktop.

## 5. Instalación y ejecución local

Clonar el repositorio:

```bash
git clone https://github.com/gilbert14ot-ux/plantilla-devops-itla.git
```

Entrar en la carpeta:

```bash
cd plantilla-devops-itla
```

Instalar las dependencias:

```bash
npm ci
```

Ejecutar las pruebas automatizadas:

```bash
npm test
```

Ejecutar el análisis estático:

```bash
npm run lint
```

Iniciar el servidor:

```bash
npm start
```

La aplicación estará disponible en:

`http://localhost:3000`

## 6. Pruebas automatizadas

El proyecto utiliza Jest y Supertest para comprobar el funcionamiento de la API.

Actualmente cuenta con 9 pruebas automatizadas que verifican:

- Consulta de tareas.
- Creación de tareas.
- Validación de títulos obligatorios.
- Eliminación de tareas.
- Manejo de tareas inexistentes.
- Cambio del estado de una tarea.
- Funcionamiento del endpoint de salud.
- Consulta de métricas.

La ejecución de las pruebas genera un informe de cobertura.

## 7. Contenedorización con Docker

El proyecto utiliza Docker para ejecutar la aplicación en un entorno aislado.

Construir la imagen:

```bash
docker build -t plantilla-devops-itla .
```

Crear y ejecutar el contenedor:

```bash
docker run -d --name devops-app -p 3000:3000 -v devops-data:/app/database plantilla-devops-itla
```

El volumen `devops-data` permite conservar la base de datos SQLite aunque el contenedor sea eliminado y creado nuevamente.

Consultar los contenedores activos:

```bash
docker ps
```

Consultar los registros de la aplicación:

```bash
docker logs devops-app
```

## 8. Integración continua (CI) con GitHub Actions

El proyecto cuenta con un workflow ubicado en `.github/workflows/ci.yml`.

Este pipeline se ejecuta automáticamente cuando se realiza un `push` a la rama `main` o se crea un Pull Request dirigido a dicha rama.

### Etapas del pipeline

1. **Descarga del repositorio:** obtiene el código fuente desde GitHub.
2. **Configuración de Node.js:** prepara el entorno de ejecución.
3. **Instalación de dependencias:** instala los paquetes mediante `npm ci`.
4. **Análisis estático:** ejecuta ESLint para detectar problemas en el código.
5. **Pruebas automatizadas:** ejecuta Jest y genera el informe de cobertura.
6. **Construcción Docker:** verifica que la imagen de la aplicación pueda construirse correctamente.

El resultado de cada ejecución puede consultarse desde la pestaña Actions del repositorio.

## 9. Monitoreo básico

La aplicación incorpora mecanismos básicos de monitoreo:

- **Health check:** el endpoint `/health` permite comprobar si la aplicación responde correctamente.
- **Logs estructurados:** registra las solicitudes HTTP en formato JSON, incluyendo método, ruta, código de respuesta y tiempo de ejecución.
- **Métricas:** el endpoint `/metrics` muestra el número de solicitudes, errores, tareas registradas y tiempo de actividad.

Los registros también pueden consultarse mediante `docker logs devops-app`.

## 10. Repositorio

GitHub:

https://github.com/gilbert14ot-ux/plantilla-devops-itla

## 11. Despliegue, Operaciones y Documentación DevOps
- **Aplicación en producción (Render):** https://plantilla-devops-itla-latest.onrender.com
- **Imagen Docker pública (GHCR):** `ghcr.io/gilbert14ot-ux/plantilla-devops-itla:latest`
- **Canal de alertas (ntfy.sh):** https://ntfy.sh/itla-devops-gilbert-2026
- **Documentación del pipeline CI/CD:** [docs/PIPELINE.md](docs/PIPELINE.md)
- **Manual de operaciones y lecciones aprendidas:** [docs/MANUAL_OPERACIONES.md](docs/MANUAL_OPERACIONES.md)
