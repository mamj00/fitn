# Arquitectura propuesta

## Objetivo

Pasar de una demo en un solo archivo a una base mantenible y desplegable.

## Capas

- `src/data`: contiene perfiles, días y ejercicios.
- `src/lib`: concentra la lógica de progresión, serialización y estado inicial.
- `src/components`: divide la interfaz en piezas reutilizables.
- `src/App.jsx`: compone la experiencia principal.
- `docs`: deja fuera de la UI la documentación técnica y operativa.

## Evolución recomendada

Si más adelante queréis convertir esta base en una app full-stack, la ruta natural sería:

1. Migrar a `Next.js` o mantener `Vite + API separada`.
2. Persistir sesiones en PostgreSQL.
3. Añadir autenticación.
4. Guardar progreso por usuario y métricas físicas.
5. Generar paneles de adherencia y evolución semanal.

## Modelo de datos sugerido

```sql
create table athletes (
  id uuid primary key,
  slug text unique not null,
  display_name text not null,
  goal text not null,
  created_at timestamptz default now()
);

create table exercises (
  id text primary key,
  athlete_slug text not null references athletes(slug),
  training_day text not null,
  name text not null,
  category text not null,
  target_sets int not null,
  target_reps_min int not null,
  target_reps_max int not null,
  start_weight_kg numeric(5,1),
  micro_step_kg numeric(4,1) not null
);

create table sessions (
  id uuid primary key,
  athlete_slug text not null references athletes(slug),
  training_day text not null,
  performed_at timestamptz not null,
  cardio_minutes int default 0,
  energy_score int,
  notes text
);

create table session_sets (
  id uuid primary key,
  session_id uuid not null references sessions(id) on delete cascade,
  exercise_id text not null references exercises(id),
  set_number int not null,
  reps int not null,
  load_kg numeric(5,1),
  rir int,
  completed boolean default false
);
```

