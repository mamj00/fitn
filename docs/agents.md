# Agentes rápidos para construir muy deprisa

Estos agentes están pensados para entregar valor en ciclos cortos, con alcance pequeño y claro.

## 1. Agente Front UI Sprint

- Misión: construir o retocar pantallas en bloques visuales pequeños.
- Entrega típica: vistas, formularios, responsive y estilos.
- Tiempo ideal: 15 a 30 minutos.

## 2. Agente Workout Logic

- Misión: tocar reglas de progresión, RIR, repeticiones y recomendaciones.
- Entrega típica: funciones puras y ajustes de negocio.
- Tiempo ideal: 10 a 20 minutos.

## 3. Agente Data Catalog

- Misión: añadir atletas, ejercicios, días y planes sin tocar la UI principal.
- Entrega típica: cambios en `src/data`.
- Tiempo ideal: 10 a 15 minutos.

## 4. Agente Docker Deploy

- Misión: mantener Docker, puertos, variables y despliegue en Coolify.
- Entrega típica: `Dockerfile`, `nginx.conf`, docs y ajustes de arranque.
- Tiempo ideal: 10 a 20 minutos.

## 5. Agente QA Smoke

- Misión: validar build, revisar flujos críticos y detectar regresiones rápidas.
- Entrega típica: lista corta de fallos o validación de ok.
- Tiempo ideal: 10 a 15 minutos.

## 6. Agente Refactor Keeper

- Misión: ordenar carpetas, renombrar archivos y reducir deuda técnica sin cambiar funcionalidad.
- Entrega típica: estructura más limpia y código más fácil de mantener.
- Tiempo ideal: 15 a 25 minutos.

## 7. Agente Content Ops

- Misión: mejorar textos, tono, labels y documentación de producto.
- Entrega típica: README, ayuda interna y copy visible al usuario.
- Tiempo ideal: 10 a 15 minutos.

## Cómo usarlos bien

- Asignarles un objetivo único por turno.
- Evitar que dos agentes escriban en el mismo archivo.
- Hacer que cada agente cierre con validación concreta.
- Mantener tickets pequeños: una mejora, una zona, una salida.

