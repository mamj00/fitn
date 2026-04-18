# Fitn Tracker

Aplicación React estructurada para seguir rutinas de gimnasio, registrar series y recibir recomendaciones de progresión de carga.

## Qué cambié

- Convertí el archivo suelto en un proyecto real con `src`, `components`, `data`, `lib` y `docs`.
- Separé la lógica de progresión, el catálogo de ejercicios y la UI.
- Preparé un `Dockerfile` multi-stage listo para Coolify.
- Definí puertos distintos para no repetirlos:
  - desarrollo: `4173`
  - preview local: `4174`
  - arranque local tipo producción: `3000`
  - contenedor Coolify/nginx: `8080`

## Ejecutar en local

```bash
npm install
npm run dev
```

Abrirá la app en `http://localhost:4173`.

## Build local

```bash
npm run build
npm run preview
```

Preview local en `http://localhost:4174`.

## Docker para Coolify

Este repositorio ya queda listo para desplegarse con `Dockerfile`.

- Puerto interno del contenedor: `8080`
- Framework detectado por Coolify: `Dockerfile / Static React app`
- Healthcheck recomendado: `/`

Comando de build usado por la imagen:

```bash
npm ci && npm run build
```

## Estructura

```text
fitn/
  docker/
    nginx.conf
  docs/
    agents.md
    architecture.md
  legacy/
    gym_rutina_pareja_app.original.jsx
  src/
    components/
    data/
    lib/
    App.jsx
    main.jsx
    styles.css
  Dockerfile
  index.html
  package.json
  vite.config.js
```

## Documentación

- Arquitectura: [docs/architecture.md](C:/Users/mamj/Downloads/fitn/docs/architecture.md)
- Agentes rápidos: [docs/agents.md](C:/Users/mamj/Downloads/fitn/docs/agents.md)

